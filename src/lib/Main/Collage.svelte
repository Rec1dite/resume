<script context="module" lang="ts">
    type CollageItemProps = { [key: string]: any };
    export type CollageItemComponent = { component: ConstructorOfATypedSvelteComponent };
    export type CollageItemElement = { element: string };

    export type CollageItem = { key?: string } & (CollageItemComponent | CollageItemElement) & CollageItemProps;
</script>

<script lang="ts">
    import { afterUpdate, onMount, tick } from "svelte";

    export let gap = "10px";
    export let maxColumnWidth = 250;
    export let minColumns = 1;

    export let content: CollageItem[] = [];
    export let hoverScale = 1;

    let galleryEl: HTMLDivElement;
    let galleryWidth = 0;
    let columnCount = 0;
    let columnWidth = 0;
    let layoutHeight = 0;
    let positions: { x: number; y: number }[] = [];
    let ready = false;

    // Filtering changes: animate surviving tiles to their new slots, fade in
    // new tiles, and fade out removed ones.
    let previousKeys: string | null = null;
    let previousKeyList: string[] = [];
    let layoutVersion = 0;
    let lastColumnCount = 0;
    let lastColumnWidth = 0;

    function itemKey(item: CollageItem, index: number) {
        return item.key ?? `#${index}`;
    }

    function tileIn(node: HTMLElement) {
        return {
            duration: 220,
            css: (t: number) => `opacity: ${t}; transform: translateY(${(1 - t) * 8}px) scale(${0.985 + t * 0.015});`,
        };
    }

    function tileOut(node: HTMLElement) {
        node.dataset.exiting = "true";
        return {
            duration: 180,
            css: (t: number) => `opacity: ${t}; transform: translateY(${(1 - t) * 8}px) scale(${0.985 + t * 0.015});`,
        };
    }

    $: gapPx = Math.max(0, parseFloat(gap) || 0);
    $: columnCount = galleryWidth > 0
        ? Math.max(minColumns, Math.round((galleryWidth + gapPx) / (Math.max(maxColumnWidth, 1) + gapPx)), 1)
        : 0;
    $: columnWidth = columnCount > 0
        ? (galleryWidth - gapPx * (columnCount - 1)) / columnCount
        : 0;
    $: layoutKey = `${Math.round(galleryWidth)}:${columnCount}:${content.map((item, i) => item.key ?? `#${i}`).join("|")}`;
    $: if (layoutKey) scheduleLayout();

    let layoutFrame = 0;
    let layoutTimer: ReturnType<typeof setTimeout> | undefined;

    function scheduleLayout(delay = 0) {
        clearTimeout(layoutTimer);
        cancelAnimationFrame(layoutFrame);

        const run = async () => {
            await tick();
            layout();
        };

        if (delay > 0) {
            layoutTimer = setTimeout(() => (layoutFrame = requestAnimationFrame(run)), delay);
        } else {
            layoutFrame = requestAnimationFrame(run);
        }
    }

    // Place each tile in the shortest column, then swap the bottom tiles of
    // column pairs while that reduces the difference in column heights.
    function packColumns(heights: number[], count: number) {
        const columns = Array.from({ length: count }, () => [] as number[]);
        const totals = Array(count).fill(0);

        heights.forEach((height, index) => {
            let column = 0;
            for (let c = 1; c < count; c++) {
                if (totals[c] < totals[column]) column = c;
            }

            columns[column].push(index);
            totals[column] += height + gapPx;
        });

        let spread = Math.max(...totals) - Math.min(...totals);
        const SWAP_WINDOW = 3; // only shuffle the bottom tiles, keeping the top row intact

        for (let pass = 0; pass < count * 3; pass++) {
            let improved = false;

            for (let a = 0; a < count; a++) {
                for (let b = a + 1; b < count; b++) {
                    const startA = Math.max(1, columns[a].length - SWAP_WINDOW);
                    const startB = Math.max(1, columns[b].length - SWAP_WINDOW);

                    let bestSwap: [number, number] | null = null;
                    let bestSpread = spread;

                    for (let ai = startA; ai < columns[a].length; ai++) {
                        for (let bi = startB; bi < columns[b].length; bi++) {
                            const heightA = heights[columns[a][ai]] + gapPx;
                            const heightB = heights[columns[b][bi]] + gapPx;
                            const nextA = totals[a] - heightA + heightB;
                            const nextB = totals[b] - heightB + heightA;
                            const others = totals.filter((_, index) => index !== a && index !== b);
                            const nextSpread = Math.max(nextA, nextB, ...others) - Math.min(nextA, nextB, ...others);

                            if (nextSpread < bestSpread) {
                                bestSpread = nextSpread;
                                bestSwap = [ai, bi];
                            }
                        }
                    }

                    if (bestSwap) {
                        const [ai, bi] = bestSwap;
                        const itemA = columns[a][ai];
                        const itemB = columns[b][bi];
                        const heightA = heights[itemA] + gapPx;
                        const heightB = heights[itemB] + gapPx;

                        totals[a] = totals[a] - heightA + heightB;
                        totals[b] = totals[b] - heightB + heightA;
                        columns[a][ai] = itemB;
                        columns[b][bi] = itemA;
                        spread = bestSpread;
                        improved = true;
                    }
                }
            }

            if (!improved) break;
        }

        return { columns, totals };
    }

    async function layout() {
        if (!galleryEl || columnCount <= 0) return;

        const version = ++layoutVersion;
        const keys = content.map(itemKey);
        const keyString = keys.join("|");
        const changed = previousKeys !== null && previousKeys !== keyString;
        // A simultaneous resize changes the valid horizontal range; don't
        // animate from positions computed for the old geometry.
        const dimensionsChanged = columnCount !== lastColumnCount || Math.abs(columnWidth - lastColumnWidth) > 0.5;
        lastColumnCount = columnCount;
        lastColumnWidth = columnWidth;
        const oldPositions = new Map<string, { x: number; y: number }>();

        if (changed) {
            previousKeyList.forEach((key, index) => {
                const position = positions[index];
                if (position) oldPositions.set(key, position);
            });
        }

        previousKeys = keyString;
        previousKeyList = keys;

        // Svelte's clientWidth binding inserts a hidden resize iframe as a child,
        // so query the tiles explicitly instead of relying on child index order.
        // Exiting tiles are still in the DOM during their outro; ignore them.
        const items = Array.from(
            galleryEl.querySelectorAll<HTMLElement>(":scope > .item:not([data-exiting])")
        );
        const heights = items.map((item) => item.offsetHeight);

        const { columns, totals } = packColumns(heights, columnCount);
        const cursor = Array(columnCount).fill(0);
        const next: { x: number; y: number }[] = new Array(heights.length);

        columns.forEach((column, c) => {
            for (const index of column) {
                next[index] = { x: c * (columnWidth + gapPx), y: cursor[c] };
                cursor[c] += heights[index] + gapPx;
            }
        });

        positions = next;
        layoutHeight = heights.length ? Math.max(0, Math.max(...totals) - gapPx) : 0;
        ready = true;

        if (!changed || dimensionsChanged || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const moves: { element: HTMLElement; dx: number; dy: number }[] = [];

        items.forEach((element, index) => {
            const previous = oldPositions.get(keys[index]);
            const position = next[index];
            if (!previous || !position) return;

            const dx = previous.x - position.x;
            const dy = previous.y - position.y;
            if (!dx && !dy) return;

            moves.push({ element, dx, dy });
        });

        if (!moves.length) return;

        // Wait for the new left/top values to be painted before starting the
        // transform animation, otherwise the first frame is offset twice.
        await tick();
        if (version !== layoutVersion) return;

        for (const { element, dx, dy } of moves) {
            if (!element.isConnected) continue;
            element.animate?.(
                [
                    { transform: `translate(${dx}px, ${dy}px)` },
                    { transform: "translate(0px, 0px)" },
                ],
                { duration: 240, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }
            );
        }
    }

    let itemObserver: ResizeObserver | undefined;
    let observedKey = "";

    // Watch the rendered tiles so image loads / font swaps can rebalance the layout.
    function observeItems() {
        if (!itemObserver || !galleryEl) return;

        const key = content.map((item, i) => item.key ?? `#${i}`).join("|");
        if (key === observedKey) return;
        observedKey = key;

        itemObserver.disconnect();
        for (const el of Array.from(
            galleryEl.querySelectorAll(":scope > .item:not([data-exiting])")
        )) {
            itemObserver.observe(el);
        }
    }

    afterUpdate(observeItems);

    onMount(() => {
        itemObserver = new ResizeObserver(() => scheduleLayout(120));

        // Read the width immediately, then keep it in sync with viewport/layout changes.
        galleryWidth = galleryEl.clientWidth;
        const onResize = () => {
            if (galleryEl && galleryEl.clientWidth !== galleryWidth) {
                galleryWidth = galleryEl.clientWidth;
            }
        };
        window.addEventListener("resize", onResize);

        observeItems();

        return () => {
            window.removeEventListener("resize", onResize);
            itemObserver?.disconnect();
            clearTimeout(layoutTimer);
        };
    });
</script>

<div
    id="gallery"
    class:ready
    bind:this={galleryEl}
    bind:clientWidth={galleryWidth}
    style="height: {layoutHeight}px; --gap: {gap}; --hoverScale: {hoverScale};"
>
    {#each content as item, i (itemKey(item, i))}
        <div
            class="item {hoverScale === 1 ? "" : "hover"}"
            class:unplaced={!positions[i]}
            style="width: {columnWidth}px; left: {positions[i]?.x ?? -9999}px; top: {positions[i]?.y ?? 0}px;"
            in:tileIn
            out:tileOut
        >
            {#if item.component}
                <svelte:component this={item.component} {...item.props} />
            {:else if item.element}
                <svelte:element this={item.element} {...item.props} />
            {/if}
        </div>
    {/each}
</div>

<style>
    #gallery {
        position: relative;
        width: 100%;
    }

    #gallery:not(.ready) .item {
        visibility: hidden;
    }

    #gallery .item {
        position: absolute;
        top: 0;
        left: 0;
        line-height: 0;
    }

    #gallery .item.unplaced {
        visibility: hidden;
    }

    @media (hover: hover) and (pointer: fine) {
        .hover {
            opacity: 0.9;
            transition: all 0.2s;
        }
        .hover:hover {
            opacity: 1;
            transform: scale(var(--hoverScale));
            z-index: 100;
        }
    }
</style>
