<script lang="ts">
    import { getContext, onMount } from "svelte";
    import type { Writable } from "svelte/store";
    import type { ModalData, ProjectData } from "./ProjectModal.svelte";
    import RepoCard from "./utils/RepoCard.svelte";
    import { isModalReopenBlocked } from "./utils/modalGuard";
    import { imageMeta, imageSrc } from "../../content/generated/imageVariants";

    export let project: ProjectData;
    export let projectId: string;

    const modalStore = getContext<Writable<ModalData>>("modalStore");

    let imgEl: HTMLImageElement | undefined;
    let loaded = false;

    $: image = imageMeta(project.thumbnailImg);
    $: imageUrl = imageSrc(project.thumbnailImg);
    $: if (imageUrl) loaded = false;

    onMount(() => {
        // A cached image can finish before the load listener is attached.
        if (imgEl?.complete) loaded = true;
    });

    function openModal() {
        if (isModalReopenBlocked()) return;

        modalStore.set({ enabled: true, project });
        if (window.location.hash !== `#${projectId}`) {
            history.pushState(null, "", `#${projectId}`);
        }
    }

    function handleClick(e: MouseEvent) {
        // Repo cards contain GitHub links, but the card itself should open the modal.
        if ((e.target as Element)?.closest("a")) e.preventDefault();
        openModal();
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        openModal();
    }
</script>

<div
    class="frame"
    role="button"
    tabindex="0"
    aria-label={`Open ${project.title} details`}
    on:click={handleClick}
    on:keydown={handleKeydown}
>
    <div class="content">
        {#if project.thumbnailImg}
            <span
                class="thumb"
                style:aspect-ratio={image ? `${image.width} / ${image.height}` : undefined}
            >
                {#if image}
                    <span
                        class="blur"
                        style:background-image={`url("${image.blur}")`}
                        aria-hidden="true"
                    ></span>
                {/if}
                <img
                    bind:this={imgEl}
                    src={imageUrl}
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    class:loaded
                    on:load={() => (loaded = true)}
                    on:error={() => (loaded = true)}
                >
            </span>
            <div class="caption">
                {project.title}
            </div>
        {:else if project.githubRepo}
            <RepoCard slug={project.githubRepo} />
        {:else}
            <div class="blankThumb">
                {project.title}
            </div>
        {/if}
    </div>
</div>

<style>
    .frame {
        position: relative;
        display: inline-block;
        width: 100%;
        border-radius: 1em;
        overflow: hidden;
        text-align: center;
        border: 4px solid var(--base);
        cursor: pointer;
    }

    .frame:focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 2px;
    }

    .frame .thumb {
        position: relative;
        display: block;
        overflow: hidden;
        background: var(--crust);
    }

    .frame .thumb .blur {
        position: absolute;
        inset: -10%;
        background-size: cover;
        background-position: center;
        filter: blur(14px);
        transform: scale(1.1);
    }

    .frame .thumb img {
        position: relative;
        display: block;
        width: 100%;
        height: auto;
        opacity: 0;
        transition: opacity 320ms ease;
    }

    .frame .thumb img.loaded {
        opacity: 1;
    }

    .frame .blankThumb {
        width: 100%;
        height: 4em;
        background-color: var(--crust);
        color: white;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 2em;

        font-style: italic;
    }

    .frame .caption {
        position: absolute;
        z-index: 10000;
        bottom: 0;
        width: 100%;
        text-align: center;
        line-height: 1em;
        padding: 0.4em;
        background: linear-gradient(transparent 0%, #00000044 40%, #00000088 100%);

        /* background-color: var(--base); */
        color: white;
    }
</style>
