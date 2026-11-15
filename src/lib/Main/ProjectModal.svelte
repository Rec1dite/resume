<script context="module" lang="ts">
    export type ProjectLinkType = "github" | "youtube" | "website" | "download" | "document";
    export type ProjectSource = {
        type: ProjectLinkType;
        url: string;
    };
    export type ProjectCollaborator = {
        name: string;
        url: string;
    };
    export type ShowcaseReel = {
        yt?: string;
        img?: string;
        gh?: string;
        caption: string;
    };

    export type ProjectData = {
        title: string;
        desc: string;
        tags?: string[];
        priority?: number; // lower no. placed higher in list
        thumbnailImg?: string; // img/vid URL
        githubRepo?: string;

        year?: number | [number, number|null];
        showcase?: ShowcaseReel[]; // img/vid URL's
        sources?: ProjectSource[];
        collaborators?: ProjectCollaborator[]
    };

    export type ModalData = {
        enabled: boolean;
        project: ProjectData | null;
    };

    const linkTypeToIcon: Record<ProjectLinkType, IconDefinition> = {
        github: faGithub,
        youtube: faYoutube,
        website: faHome,
        download: faDownload,
        document: faFile
    };
</script>

<script lang="ts">
    import { faClose, faDownload, faFile, faHome, faPlay, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
    import Fa from "svelte-fa";
    import { getContext, onMount } from "svelte";
    import type { Writable } from "svelte/store";
    import { faGithub, faYoutube } from "@fortawesome/free-brands-svg-icons";
    import RepoReadme from "./utils/RepoReadme.svelte";
    import { markModalClosed } from "./utils/modalGuard";
    import { imageSrc } from "../../content/generated/imageVariants";

    const modalStore = getContext<Writable<ModalData>>("modalStore");
    $: project = $modalStore.project;

    let selectedReel = 0;
    let reelsEl: HTMLDivElement | null = null;
    let closeButton: HTMLButtonElement;
    let dialogEl: HTMLDivElement;

    // Close on pointerdown rather than click: it cannot be lost to a cancelled
    // click (scroll gestures, touch delays) and ignores stray stopPropagation.
    function onPointerDown(e: PointerEvent) {
        if (e.button !== 0) return;

        const target = e.target as Element | null;
        if (!target) return;

        if (dialogEl?.contains(target)) {
            if (target.closest(".closeButton")) hide();
            return;
        }

        hide();
    }

    onMount(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        document.body.classList.add("modal-open");
        document.addEventListener("pointerdown", onPointerDown, true);
        closeButton?.focus();

        return () => {
            document.removeEventListener("pointerdown", onPointerDown, true);
            document.body.classList.remove("modal-open");
            previouslyFocused?.focus?.();
        };
    });

    function hide() {
        if (!$modalStore.enabled) return;

        markModalClosed();
        modalStore.set({ enabled: false, project: null });

        if (window.location.hash) {
            history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        }
    }

    function onWindowKeydown(e: KeyboardEvent) {
        if (e.key === "Escape") hide();
    }

    function selectReel(i: number) {
        if (dragMoved) return;
        selectedReel = i;
    }

    // Drag-to-scroll the reel strip. Touch input is left to native scrolling.
    const DRAG_THRESHOLD = 4; // px
    let dragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartScroll = 0;

    function beginDrag(e: PointerEvent) {
        if (e.button !== 0 || e.pointerType === "touch") return;

        dragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartScroll = reelsEl?.scrollLeft ?? 0;
    }

    function tryDrag(e: PointerEvent) {
        if (!dragging || !reelsEl) return;

        const delta = e.clientX - dragStartX;
        if (!dragMoved && Math.abs(delta) < DRAG_THRESHOLD) return;

        dragMoved = true;
        e.preventDefault();
        reelsEl.scrollLeft = dragStartScroll - delta;
    }

    function endDrag() {
        dragging = false;
        // Clear after the click event that follows pointerup, so a drag never selects a reel.
        if (dragMoved) setTimeout(() => dragMoved = false);
    }

    function onWheel(e: WheelEvent) {
        if (!reelsEl || e.ctrlKey) return;

        const maxScroll = reelsEl.scrollWidth - reelsEl.clientWidth;
        if (maxScroll <= 1) return;

        const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (rawDelta === 0) return;

        const delta = rawDelta * (
            e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
            e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? reelsEl.clientWidth : 1
        );

        const atStart = reelsEl.scrollLeft <= 0 && delta < 0;
        const atEnd = reelsEl.scrollLeft >= maxScroll - 1 && delta > 0;
        if (atStart || atEnd) return;

        e.preventDefault();
        reelsEl.scrollLeft += delta;
    }
</script>

<svelte:window
    on:keydown={onWindowKeydown}
    on:pointermove={tryDrag}
    on:pointerup={endDrag}
    on:pointercancel={endDrag}
    on:blur={endDrag}
/>

<div class="blocker" role="presentation">
    <div class="project" bind:this={dialogEl} role="dialog" aria-modal="true" aria-labelledby="project-title">
        <button class="closeButton" bind:this={closeButton} on:click={hide} aria-label="Close project" title="Close">
            <Fa icon={faClose} scale={2} />
        </button>

        {#if project}
            <div class="visuals" class:hasReels={!!project.showcase?.length}>
                {#if project.showcase?.length}
                    {@const selected = project.showcase[selectedReel]}
                    <div class="showing" class:repo={!!selected?.gh}>
                        {#if selected?.yt}
                            <iframe
                                class="media"
                                src="https://www.youtube-nocookie.com/embed/{selected.yt}"
                                title={selected.caption}
                                frameborder="0"
                                allow="clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowfullscreen
                            />
                        {:else if selected?.img}
                            <img class="media" src={imageSrc(selected.img, true)} alt={selected.caption} decoding="async">
                        {:else if selected?.gh}
                            <div class="media repoMedia">
                                <RepoReadme slug={selected.gh} />
                            </div>
                        {:else}
                            <div class="media mediaError">No media</div>
                        {/if}

                        {#if selected?.caption && !selected?.gh}
                            <div class="caption">
                                {selected.caption}
                            </div>
                        {/if}
                    </div>
                    <div class="reelsBox" class:singleRepo={!!selected?.gh && project.showcase.length === 1}>
                        <div
                            class="reels"
                            class:dragging
                            bind:this={reelsEl}
                            on:pointerdown={beginDrag}
                            on:wheel={onWheel}
                            on:dragstart|preventDefault
                        >
                            {#each project.showcase as reel, i}
                                <button
                                    type="button"
                                    class="reel"
                                    class:selected={i === selectedReel}
                                    on:click={() => selectReel(i)}
                                    title={reel.caption}
                                    aria-label={reel.caption}
                                    aria-pressed={i === selectedReel}
                                >
                                    {#if reel?.yt}
                                        <img class="media" src="https://img.youtube.com/vi/{reel.yt}/0.jpg" alt="" loading="lazy" decoding="async" draggable="false">
                                        <div class="flex absolute top-0 left-0 w-full h-full justify-center items-center z-10 select-none">
                                            <Fa icon={faPlay} scale={1.2} />
                                        </div>
                                    {:else if reel?.img}
                                        <img class="media" src={imageSrc(reel.img)} alt="" loading="lazy" decoding="async" draggable="false">
                                    {:else if reel?.gh}
                                        <div class="flex absolute top-0 left-0 w-full h-full justify-center items-center z-10 select-none">
                                            <Fa icon={faGithub} scale={1.2} />
                                        </div>
                                    {/if}
                                </button>
                            {/each}
                        </div>
                    </div>
                {:else if project.thumbnailImg}
                    <div class="showing">
                        <img class="media" src={imageSrc(project.thumbnailImg, true)} alt={project.title} decoding="async">
                    </div>
                {/if}
            </div>

            <div class="text">
                <div id="project-title" class="title">{project.title}</div>
                {#if project.year}
                    <div class="year">
                        {#if typeof project.year === "number"}
                            ({project.year})
                        {:else if typeof project.year === "object"}
                        {@const [from, to] = project.year}
                            ({from} - {to ?? "..."})
                        {/if}
                    </div>
                {/if}
                <br />
                {#if project.sources?.length}
                    <div class="sources">
                        <b class="font-semibold">Links:</b><br />
                        {#each project.sources as source}
                        <a href={source.url} target="_blank" rel="noopener noreferrer">
                            <Fa style="display: inline-block; margin-right: 0.2em;" icon={linkTypeToIcon[source.type]}/>
                            <u>{source.url}</u>
                        </a>
                        <br />
                        {/each}
                    </div>
                {/if}
                {#if project.collaborators?.length}
                    <div class="collaborators">
                        <b class="font-semibold">Collaborators:</b><br />
                        {#each project.collaborators as collaborator}
                        <a class="inline-block px-1" href={collaborator.url} target="_blank" rel="noopener noreferrer">
                            <u>{collaborator.name}</u>
                        </a>
                        {/each}
                    </div>
                {/if}
                {#if project.tags?.length}
                    <ul class="tags" aria-label="Tags">
                        {#each project.tags as tag}
                            <li class="tag">{tag}</li>
                        {/each}
                    </ul>
                {/if}
                <hr />
                <div class="description">{project.desc}</div>
            </div>
        {:else}
            <div class="text">ERR: No project data</div>
        {/if}
    </div>
</div>

<style>
    .blocker {
        position: fixed;
        inset: 0;
        z-index: 10000;
        backdrop-filter: blur(4px) brightness(0.8) saturate(1.2);
        -webkit-backdrop-filter: blur(4px) brightness(0.8) saturate(1.2);
        cursor: pointer;
    }
    .project {
        --inset: min(80px, 5vw);

        position: absolute;
        display: grid;

        grid-template-columns: 1.618033fr 1fr;

        top: var(--inset);
        left: var(--inset);

        overflow: hidden;

        width: calc(100vw - 2 * var(--inset));
        height: calc(100vh - 2 * var(--inset));
        height: calc(100dvh - 2 * var(--inset));

        background: var(--base);
        border-radius: 10px;

        box-shadow: 0px 0px 20px rgba(0, 0, 0, 0.4);
        cursor: default;
    }
    .closeButton {
        position: absolute;
        z-index: 20;
        top: 12px;
        right: 12px;
        padding: 12px;
        border: 0;
        background: transparent;
        color: var(--text);
        cursor: pointer;
        touch-action: manipulation;
    }
    .closeButton:focus-visible {
        outline: 2px solid var(--blue);
        border-radius: 4px;
    }

    .visuals {
        display: grid;
        grid-template-rows: minmax(0, 1fr) 5rem;
        min-height: 0;
        padding: 1em;
        overflow: hidden;
        box-shadow: 0 2px 12px #00000080;
    }
    .visuals:not(.hasReels) {
        grid-template-rows: minmax(0, 1fr);
    }
    .visuals .showing {
        display: block;
        position: relative;
        min-height: 0;
        background-color: var(--crust);
        border-radius: 10px;

        padding: 0;
        margin-bottom: 1em;
        box-shadow: 0 4px 10px #00000080;

        overflow: hidden;
    }
    .visuals:not(.hasReels) .showing {
        margin-bottom: 0;
    }
    .visuals .showing .caption {
        position: absolute;
        width: 100%;
        left: 0;
        bottom: 0;
        text-align: center;
        color: white;
        background: linear-gradient(transparent 0%, #00000088 100%);
        pointer-events: none;
    }
    .visuals .reelsBox {
        width: 100%;
        height: 100%;
        min-height: 0;

        overflow: hidden;
    }
    .visuals .reelsBox .reels {
        --gap: 6px;
        display: flex;
        max-width: 100%;
        width: min-content;
        height: 100%;
        margin: auto;

        align-items: center;
        gap: var(--gap);
        background-color: var(--crust);
        padding: var(--gap);
        border-radius: var(--gap);
        box-shadow: 0 0 10px #000000;

        overflow-x: auto;
        overflow-y: hidden;
        overscroll-behavior-x: contain;
        scroll-behavior: auto;
        cursor: grab;

        scrollbar-width: thin;
        scrollbar-color: var(--surface1) transparent;
    }
    .visuals .reelsBox .reels.dragging {
        cursor: grabbing;
    }
    .visuals .reelsBox .reels::-webkit-scrollbar {
        height: 6px;
    }
    .visuals .reelsBox .reels::-webkit-scrollbar-track {
        background: transparent;
    }
    .visuals .reelsBox .reels::-webkit-scrollbar-thumb {
        background: var(--surface1);
        border-radius: 3px;
    }
    .visuals .reelsBox .reels .reel {
        position: relative;
        flex: 0 0 6em;
        width: 6em;
        height: 100%;

        padding: 0;
        border: 0;
        border-radius: 0.3em;
        overflow: hidden;
        background-color: var(--crust);

        user-select: none;
        cursor: pointer;
    }
    .visuals .reelsBox .reels .reel.selected {
        outline: 1px solid var(--red);
        outline-offset: 1px;
    }
    .visuals .reelsBox .reels .reel:focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 1px;
    }

    .media {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
    .repoMedia {
        padding: 0;
        overflow: hidden;
    }
    .repoMedia :global(.card) {
        max-width: 100%;
    }
    .mediaError {
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .text {
        min-height: 0;
        padding: 2.6em 2em 2em 1em;
        overflow-y: auto;
        overflow-wrap: anywhere;
        overscroll-behavior: contain;
    }
    .text div {
        display: inline-block;
        /* border: 1px solid magenta; */
    }
    .text .title {
        font-family: "Offside";
        font-size: clamp(2rem, 6vw, 3rem);
        line-height: 1.05;
        margin-bottom: 1.2rem;
        /* border: 1px solid magenta; */
    }
    .text .year {
        float: right;
        font-family: "Jost";
        font-style: italic;
        font-weight: 200;
        line-height: 1rem;
        margin-top: 2rem;
        margin-right: 1em;
    }
    .text .sources {
        font-weight: 250;
        margin-left: 1rem;
        margin-bottom: 1rem;
    }
    .text .collaborators {
        font-weight: 250;
        margin-left: 1rem;
    }
    .text .tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35em;
        margin: 0.9rem 0 0 1rem;
        padding: 0;
        list-style: none;
    }
    .text .tags .tag {
        display: inline-flex;
        align-items: center;
        padding: 0.15em 0.55em;
        border: 1px solid #89b4fa66;
        border-radius: 999px;
        background: #89b4fa1f;
        color: var(--blue);
        font-size: 0.78em;
        font-weight: 400;
        line-height: 1.5;
    }
    .text hr {
        border-top: 1px solid var(--text);
        margin: 2rem 0px;
    }
    .text .description {
        white-space: pre-line;
        font-weight: 320;
    }

    @media (max-height: 600px) {
        .visuals {
            grid-template-rows: minmax(0, 1fr) 3.5rem;
        }
        .text {
            padding: 1.5em 1.25em;
        }
        .text .title {
            font-size: 2rem;
            margin-bottom: 0.5rem;
        }
        .text .year {
            margin-top: 1rem;
        }
        .text hr {
            margin: 1rem 0;
        }
    }

    /* Phones and small tablets: one full-screen scroll surface instead of
       nested media/text scroll areas. */
    @media (max-width: 960px) {
        .project {
            top: 0;
            left: 0;
            display: flex;
            flex-direction: column;
            width: 100%;
            height: 100dvh;
            border-radius: 0;
            overflow-x: hidden;
            overflow-y: auto;
            overscroll-behavior: contain;
            -webkit-overflow-scrolling: touch;
        }

        .closeButton {
            position: fixed;
            z-index: 30;
            top: max(10px, env(safe-area-inset-top));
            right: max(10px, env(safe-area-inset-right));
            padding: 10px;
            border-radius: 999px;
            background: #11111bcc;
            backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px);
        }

        .visuals {
            display: block;
            flex: 0 0 auto;
            padding: calc(0.75em + env(safe-area-inset-top)) 0.75em 0.75em;
            overflow: visible;
            box-shadow: none;
        }
        .visuals .showing {
            height: 40dvh;
            min-height: 200px;
            max-height: 420px;
            margin-bottom: 0.6em;
        }
        .visuals .showing.repo {
            height: auto;
            min-height: 0;
            max-height: none;
        }
        .visuals .reelsBox {
            height: 4.5rem;
        }
        /* A lone README reel adds no choice, and the expanded README would
           otherwise push the strip far down the page. */
        .visuals .reelsBox.singleRepo {
            display: none;
        }

        .text {
            flex: 0 0 auto;
            padding: 1em 1.25em calc(2em + env(safe-area-inset-bottom));
            overflow: visible;
        }

        .repoMedia {
            height: auto;
            overflow: visible;
        }
        .project .repoMedia :global(.readme) {
            height: auto;
            overflow: visible;
            padding: 1em 1.1em 1.5em;
        }
        .project .repoMedia :global(.fallback) {
            height: auto;
            min-height: 10rem;
            padding: 1em 1em 1.5em;
        }
    }
</style>
