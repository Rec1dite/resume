<script lang="ts">
    import { faCheck, faChevronDown } from "@fortawesome/free-solid-svg-icons";
    import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
    import Fa from "svelte-fa";
    import { onMount } from "svelte";

    export let label: string;
    export let allLabel: string;
    export let options: { value: string; label: string }[] = [];
    export let selected: string[] = [];
    export let align: "left" | "right" = "left";
    export let icon: IconDefinition | undefined = undefined;

    let rootEl: HTMLDivElement;
    let triggerEl: HTMLButtonElement;
    let open = false;

    $: summary = selected.length === 0
        ? allLabel
        : selected.length === 1
            ? (options.find((option) => option.value === selected[0])?.label ?? selected[0])
            : `${selected.length} selected`;

    function toggle(value: string) {
        selected = selected.includes(value)
            ? selected.filter((item) => item !== value)
            : [...selected, value];
    }

    function onDocumentPointerDown(e: PointerEvent) {
        if (open && rootEl && !rootEl.contains(e.target as Node)) open = false;
    }

    function onKeydown(e: KeyboardEvent) {
        if (e.key === "Escape" && open) {
            e.stopPropagation();
            open = false;
            triggerEl?.focus();
        }
    }

    onMount(() => {
        document.addEventListener("pointerdown", onDocumentPointerDown, true);
        return () => document.removeEventListener("pointerdown", onDocumentPointerDown, true);
    });
</script>

<div class="root" bind:this={rootEl} on:keydown={onKeydown}>
    <button
        type="button"
        class="trigger"
        class:open
        bind:this={triggerEl}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${summary}`}
        on:click={() => (open = !open)}
    >
        {#if icon}
            <span class="triggerIcon"><Fa {icon} /></span>
        {/if}
        <span>{summary}</span>
        <span class="chevron"><Fa icon={faChevronDown} /></span>
    </button>

    {#if open}
        <div class="menu" class:right={align === "right"} role="listbox" aria-multiselectable="true" aria-label={label}>
            <div class="menuLabel">{label}</div>

            <button
                type="button"
                class="option"
                class:selected={selected.length === 0}
                role="option"
                aria-selected={selected.length === 0}
                on:click={() => (selected = [])}
            >
                <span class="check"><Fa icon={faCheck} /></span>
                <span>{allLabel}</span>
            </button>

            {#each options as option (option.value)}
                {@const isSelected = selected.includes(option.value)}
                <button
                    type="button"
                    class="option"
                    class:selected={isSelected}
                    role="option"
                    aria-selected={isSelected}
                    on:click={() => toggle(option.value)}
                >
                    <span class="check"><Fa icon={faCheck} /></span>
                    <span>{option.label}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .root {
        position: relative;
        display: inline-block;
    }

    .trigger {
        display: inline-flex;
        align-items: center;
        gap: 0.45em;
        height: 2.75rem;
        box-sizing: border-box;
        padding: 0 0.75em;
        border: 1px solid var(--surface2);
        border-radius: 10px;
        background: var(--crust);
        color: var(--text);
        font: inherit;
        font-size: 0.9em;
        line-height: 1.2;
        cursor: pointer;
        white-space: nowrap;
        touch-action: manipulation;
    }
    .trigger:hover,
    .trigger.open {
        border-color: var(--blue);
    }
    .trigger:focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 2px;
    }

    .triggerIcon {
        display: flex;
        color: var(--subtext0);
    }
    .chevron {
        display: flex;
        color: var(--overlay1);
        transition: transform 0.15s ease;
    }
    .trigger.open .chevron {
        transform: rotate(180deg);
    }

    .menu {
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        z-index: 200;
        min-width: 11em;
        max-width: min(80vw, 20em);
        max-height: 18em;
        overflow-y: auto;
        padding: 0.3em;
        border: 1px solid var(--surface1);
        border-radius: 10px;
        background: var(--crust);
        box-shadow: 0 8px 24px #000000aa;
    }
    .menu.right {
        left: auto;
        right: 0;
    }

    .menuLabel {
        padding: 0.35em 0.6em;
        color: var(--overlay1);
        font-size: 0.75em;
        letter-spacing: 0.06em;
        text-transform: uppercase;
    }

    .option {
        display: flex;
        align-items: center;
        gap: 0.5em;
        width: 100%;
        padding: 0.4em 0.6em;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--text);
        font: inherit;
        font-size: 0.9em;
        text-align: left;
        cursor: pointer;
    }
    .option:hover,
    .option:focus-visible {
        background: var(--surface0);
        outline: none;
    }
    .option.selected {
        color: var(--blue);
    }

    .check {
        display: flex;
        width: 0.9em;
        color: var(--blue);
        opacity: 0;
    }
    .option.selected .check {
        opacity: 1;
    }
</style>
