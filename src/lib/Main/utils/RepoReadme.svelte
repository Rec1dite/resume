<script lang="ts">
    import DOMPurify from "dompurify";
    import { marked } from "marked";
    import RepoCard from "./RepoCard.svelte";

    export let slug: string;

    const README_FILES = ["README.md", "readme.md", "Readme.md", "README.markdown", "readme.markdown"];
    const CACHE_KEY = "repo-readmes:v1";
    const MAX_AGE = 6 * 60 * 60 * 1000;
    const MISSING_AGE = 24 * 60 * 60 * 1000;

    type CacheEntry = { text: string; checkedAt: number; missing?: boolean };

    let cache: Record<string, CacheEntry> | null = null;
    const inflight = new Map<string, Promise<string>>();

    let html = "";
    let loadId = 0;

    $: {
        const current = slug;
        const id = ++loadId;
        const cached = cachedText(current);

        html = cached ? render(cached, current) : "";

        loadReadme(current).then((text) => {
            if (id !== loadId || !text) return;
            html = render(text, current);
        });
    }

    function readCache() {
        if (cache) return cache;
        cache = {};
        try {
            const raw = localStorage.getItem(CACHE_KEY);
            if (raw) cache = JSON.parse(raw);
        } catch {
            // Storage unavailable.
        }
        return cache;
    }

    function writeCache(key: string, entry: CacheEntry) {
        const all = readCache();
        all[key.toLowerCase()] = entry;
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(all));
        } catch {
            // In-memory cache is still usable for this visit.
        }
    }

    function cachedText(slug: string) {
        return readCache()[slug.toLowerCase()]?.text ?? "";
    }

    function loadReadme(slug: string): Promise<string> {
        const key = slug.toLowerCase();
        const entry = readCache()[key];

        if (entry && Date.now() - entry.checkedAt < (entry.missing ? MISSING_AGE : MAX_AGE)) {
            return Promise.resolve(entry.text);
        }

        const pending = inflight.get(key);
        if (pending) return pending;

        const request = fetchReadme(slug).finally(() => inflight.delete(key));
        inflight.set(key, request);
        return request;
    }

    async function fetchReadme(slug: string): Promise<string> {
        for (const file of README_FILES) {
            try {
                const res = await fetch(
                    `https://raw.githubusercontent.com/${slug}/HEAD/${file}`,
                    { cache: "no-store" }
                );

                if (res.ok) {
                    const text = await res.text();
                    if (text.trim()) {
                        writeCache(slug, { text, checkedAt: Date.now() });
                        return text;
                    }
                } else if (res.status !== 404) {
                    break;
                }
            } catch {
                break;
            }
        }

        writeCache(slug, { text: "", checkedAt: Date.now(), missing: true });
        return "";
    }

    function render(markdown: string, repo: string) {
        try {
            const raw = marked.parse(markdown, { gfm: true, breaks: false }) as string;
            const clean = DOMPurify.sanitize(raw, {
                USE_PROFILES: { html: true },
                ADD_ATTR: ["target", "rel", "loading", "decoding", "id", "open"],
            });
            return rewriteUrls(clean, repo);
        } catch {
            return "";
        }
    }

    function rewriteUrls(content: string, repo: string) {
        const doc = new DOMParser().parseFromString(content, "text/html");
        const rawBase = `https://raw.githubusercontent.com/${repo}/HEAD/`;
        const blobBase = `https://github.com/${repo}/blob/HEAD/`;
        const usedIds = new Map<string, number>();

        for (const heading of Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"))) {
            const text = heading.textContent?.trim().toLowerCase() ?? "";
            let id = text.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");
            if (!id) continue;

            const seen = usedIds.get(id) ?? 0;
            usedIds.set(id, seen + 1);
            if (seen) id = `${id}-${seen}`;
            heading.id = id;
        }

        for (const img of Array.from(doc.querySelectorAll("img[src]"))) {
            const src = img.getAttribute("src") ?? "";
            if (isRelative(src)) img.setAttribute("src", resolve(src, rawBase));
            img.setAttribute("loading", "lazy");
            img.setAttribute("decoding", "async");
        }

        for (const link of Array.from(doc.querySelectorAll("a[href]"))) {
            const href = link.getAttribute("href") ?? "";
            if (href.startsWith("#")) continue;

            if (isRelative(href)) link.setAttribute("href", resolve(href, blobBase));
            link.setAttribute("target", "_blank");
            link.setAttribute("rel", "noopener noreferrer");
        }

        return doc.body.innerHTML;
    }

    function isRelative(url: string) {
        return !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url);
    }

    function resolve(url: string, base: string) {
        try {
            return new URL(url.replace(/^\.?\//, ""), base).href;
        } catch {
            return base + url.replace(/^\.?\//, "");
        }
    }

    // Keep in-page README anchors inside the modal. Letting the URL hash change
    // would trigger the app's project routing and dismiss the dialog.
    function readmeLinks(node: HTMLElement) {
        const onClick = (event: MouseEvent) => {
            const link = (event.target as Element | null)?.closest?.("a[href^='#']");
            if (!link) return;

            event.preventDefault();
            const id = link.getAttribute("href")?.slice(1);
            if (!id) return;

            const target = node.querySelector<HTMLElement>(`#${CSS.escape(decodeURIComponent(id))}`);
            target?.scrollIntoView({ block: "start", behavior: "smooth" });
        };

        node.addEventListener("click", onClick);
        return { destroy: () => node.removeEventListener("click", onClick) };
    }
</script>

{#if html}
    <div class="readme" use:readmeLinks>{@html html}</div>
{:else}
    <div class="fallback">
        <RepoCard {slug} />
    </div>
{/if}

<style>
    .fallback {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        padding: 1em;
        overflow: auto;
    }

    .readme {
        width: 100%;
        height: 100%;
        overflow: auto;
        overscroll-behavior: contain;
        padding: 1.2em 1.4em 2em;
        color: var(--subtext1);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
        font-size: 0.92em;
        line-height: 1.6;
        overflow-wrap: break-word;
        text-align: start;
        scrollbar-width: thin;
        scrollbar-color: var(--surface1) transparent;
    }

    /* The global site styles apply a font/colour to every element, so reset
       inherited values inside the rendered markdown. */
    .readme :global(*) {
        font-family: inherit;
        color: inherit;
    }

    .readme :global(h1),
    .readme :global(h2),
    .readme :global(h3),
    .readme :global(h4),
    .readme :global(h5),
    .readme :global(h6) {
        margin: 1.4em 0 0.6em;
        color: var(--text);
        font-weight: 600;
        line-height: 1.25;
    }
    .readme :global(h1) {
        font-size: 1.8em;
        border-bottom: 1px solid var(--surface1);
        padding-bottom: 0.3em;
    }
    .readme :global(h2) {
        font-size: 1.4em;
        border-bottom: 1px solid var(--surface1);
        padding-bottom: 0.25em;
    }
    .readme :global(h3) { font-size: 1.15em; }
    .readme :global(h4) { font-size: 1em; }
    .readme :global(h5), .readme :global(h6) { font-size: 0.9em; }
    .readme > :global(:first-child) { margin-top: 0; }

    .readme :global(p),
    .readme :global(ul),
    .readme :global(ol),
    .readme :global(blockquote),
    .readme :global(table),
    .readme :global(pre) {
        margin: 0 0 1em;
    }

    .readme :global(a) {
        color: var(--blue);
        text-decoration: none;
    }
    .readme :global(a:hover) {
        text-decoration: underline;
    }

    .readme :global(img) {
        max-width: 100%;
        height: auto;
    }

    .readme :global(ul),
    .readme :global(ol) {
        padding-left: 1.6em;
    }
    .readme :global(li + li) {
        margin-top: 0.25em;
    }

    .readme :global(code) {
        padding: 0.15em 0.35em;
        border-radius: 4px;
        background: var(--surface0);
        color: var(--text);
        font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
        font-size: 0.88em;
    }
    .readme :global(pre) {
        padding: 0.85em 1em;
        border: 1px solid var(--surface1);
        border-radius: 6px;
        background: var(--crust);
        overflow: auto;
    }
    .readme :global(pre code) {
        padding: 0;
        border: 0;
        background: transparent;
        font-size: 0.85em;
    }

    .readme :global(blockquote) {
        padding: 0 1em;
        color: var(--overlay1);
        border-left: 0.25em solid var(--surface2);
    }

    .readme :global(hr) {
        border: 0;
        border-top: 1px solid var(--surface1);
        margin: 1.5em 0;
    }

    .readme :global(table) {
        display: block;
        width: max-content;
        max-width: 100%;
        border-collapse: collapse;
        overflow: auto;
    }
    .readme :global(th),
    .readme :global(td) {
        padding: 0.4em 0.75em;
        border: 1px solid var(--surface1);
    }
    .readme :global(th) {
        background: var(--surface0);
        color: var(--text);
    }

    .readme :global(details) {
        margin: 0 0 1em;
        padding: 0.5em 0.75em;
        border: 1px solid var(--surface1);
        border-radius: 6px;
    }
</style>
