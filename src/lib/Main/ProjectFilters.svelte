<script lang="ts">
    import { faCalendarDays, faMagnifyingGlass, faTag, faXmark } from "@fortawesome/free-solid-svg-icons";
    import Fa from "svelte-fa";
    import MultiSelect from "./utils/MultiSelect.svelte";

    export let tags: string[] = [];
    export let years: number[] = [];
    export let selectedTags: string[] = [];
    export let selectedYears: string[] = [];
    export let query = "";
    export let resultCount = 0;
    export let totalCount = 0;

    let searchEl: HTMLInputElement;

    $: tagOptions = tags.map((tag) => ({ value: tag, label: tag }));
    $: yearOptions = years.map((year) => ({ value: String(year), label: String(year) }));
    $: active = query.trim() !== "" || selectedTags.length > 0 || selectedYears.length > 0;

    function clearAll() {
        query = "";
        selectedTags = [];
        selectedYears = [];
    }

    function onGlobalKeydown(e: KeyboardEvent) {
        if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
        if (document.body.classList.contains("modal-open")) return;

        const target = e.target as HTMLElement | null;
        if (target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName))) return;

        e.preventDefault();
        searchEl?.focus();
    }
</script>

<svelte:window on:keydown={onGlobalKeydown} />

<div class="filters" class:active>
    <div class="searchRow">
        <div class="search">
            <span class="searchIcon"><Fa icon={faMagnifyingGlass} /></span>
            <input
                bind:this={searchEl}
                bind:value={query}
                type="text"
                inputmode="search"
                placeholder="Search projects…"
                aria-label="Search projects"
                autocomplete="off"
                spellcheck="false"
                on:keydown={(e) => {
                    if (e.key === "Escape") {
                        query = "";
                        searchEl?.blur();
                    }
                }}
            />
            {#if query}
                <button type="button" class="clearSearch" on:click={() => (query = "")} aria-label="Clear search">
                    <Fa icon={faXmark} />
                </button>
            {/if}
        </div>

        <div class="controls">
            <MultiSelect label="Tags" allLabel="All tags" options={tagOptions} bind:selected={selectedTags} icon={faTag} />
            <MultiSelect label="Years" allLabel="All years" options={yearOptions} bind:selected={selectedYears} align="right" icon={faCalendarDays} />
            {#if active}
                <button type="button" class="clearAll" on:click={clearAll}>Clear</button>
            {/if}
        </div>
    </div>

    {#if active}
        <div class="activeRow">
            {#each selectedTags as tag (tag)}
                <button type="button" class="chip" title={`Remove ${tag}`} on:click={() => (selectedTags = selectedTags.filter((t) => t !== tag))}>
                    <span>{tag}</span>
                    <Fa icon={faXmark} />
                </button>
            {/each}
            {#each selectedYears as year (year)}
                <button type="button" class="chip" title={`Remove ${year}`} on:click={() => (selectedYears = selectedYears.filter((y) => y !== year))}>
                    <span>{year}</span>
                    <Fa icon={faXmark} />
                </button>
            {/each}
            <span class="count">{resultCount} of {totalCount}</span>
        </div>
    {/if}
</div>

<style>
    .filters {
        width: 100%;
        max-width: 72rem;
        margin: 0 auto 1.25em;
        padding: 0 1rem;
    }
    @media (min-width: 640px) {
        .filters {
            padding: 0 1.5rem;
        }
    }
    @media (min-width: 1280px) {
        .filters {
            padding: 0;
        }
    }

    .searchRow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.6em;
    }

    .search {
        display: flex;
        align-items: center;
        flex: 1 1 16rem;
        min-width: 0;
        height: 2.75rem;
        box-sizing: border-box;
        padding: 0 0.75em;
        border: 1px solid var(--surface1);
        border-radius: 10px;
        background: var(--crust);
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .search:focus-within {
        border-color: var(--blue);
        box-shadow: 0 0 0 2px #89b4fa33;
    }

    .searchIcon {
        display: flex;
        margin-right: 0.55em;
        color: var(--overlay0);
    }

    .search input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--text);
        font: inherit;
    }
    .search input::placeholder {
        color: var(--overlay0);
    }

    .clearSearch {
        display: flex;
        padding: 0.3em;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--overlay1);
        cursor: pointer;
    }
    .clearSearch:hover {
        background: var(--surface0);
        color: var(--text);
    }

    .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5em;
    }

    .clearAll {
        height: 2.75rem;
        box-sizing: border-box;
        padding: 0 0.75em;
        border: 1px solid var(--surface2);
        border-radius: 10px;
        background: transparent;
        color: var(--subtext0);
        font: inherit;
        font-size: 0.9em;
        cursor: pointer;
    }
    .clearAll:hover {
        border-color: var(--blue);
        color: var(--text);
    }

    .activeRow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4em;
        margin-top: 0.6em;
    }

    .chip {
        display: inline-flex;
        align-items: center;
        gap: 0.35em;
        padding: 0.2em 0.55em;
        border: 1px solid #89b4fa66;
        border-radius: 999px;
        background: #89b4fa1f;
        color: var(--blue);
        font: inherit;
        font-size: 0.8em;
        cursor: pointer;
    }
    .chip:hover {
        background: #89b4fa33;
    }

    .count {
        margin-left: auto;
        color: var(--overlay1);
        font-size: 0.8em;
        white-space: nowrap;
    }
</style>
