<script lang="ts">
    import { faBook, faCodeFork, faStar } from "@fortawesome/free-solid-svg-icons";
    import Fa from "svelte-fa";

    // GitHub's unauthenticated API allows 60 requests/hour, and
    // svelte-repo-card spent one on every render. This component:
    //  - renders immediately from bundled fallback data + localStorage cache
    //  - revalidates with If-None-Match, and GitHub does not count 304s
    //  - leaves the card visible if the API is unavailable or rate-limited
    type RepoInfo = {
        name: string;
        url: string;
        description?: string;
        language?: string;
        langColor?: string;
        stars?: number;
        forks?: number;
        homepage?: string;
        source?: { name: string; url: string };
    };

    type GitHubRepo = {
        name: string;
        html_url: string;
        description: string | null;
        language: string | null;
        stargazers_count: number;
        forks_count: number;
        homepage: string | null;
        source?: { full_name: string; html_url: string } | null;
    };

    type CacheEntry = {
        data: RepoInfo;
        etag?: string;
        checkedAt: number;
    };

    const FALLBACKS: Record<string, Partial<RepoInfo>> = {
        "rec1dite/annix": {
            description: "Dead simple package management for your NixOS config",
        },
        "rec1dite/knack": {
            description: "Solving the knapsack problem with a genetic algorithm and ant colony optimization (I'm sure _nobody's_ done this before)",
        },
        "rec1dite/espr": {
            description: "A simple polybar module to remind you when loadshedding is scheduled.",
        },
        "rec1dite/feetpics": {
            description: "An FTP auto-backupper for your projects",
        },
        "rec1dite/splparser": {
            description: "A top-down recursive-descent parser for the SPL mock programming language.",
        },
        "rec1dite/cobwebs": {
            description: "A collection of small WebGL projects / experiments",
        },
    };

    const LANGUAGE_COLORS: Record<string, string> = {
        C: "#555555",
        "C++": "#f34b7d",
        "C#": "#178600",
        CSS: "#563d7c",
        Go: "#00ADD8",
        HTML: "#e34c26",
        Java: "#b07219",
        JavaScript: "#f1e05a",
        Lua: "#000080",
        PHP: "#4F5D95",
        Python: "#3572A5",
        Rust: "#dea584",
        Shell: "#89e051",
        Svelte: "#ff3e00",
        TypeScript: "#3178c6",
    };

    const CACHE_KEY = "repo-cards:v1";
    const RATE_LIMIT_KEY = "repo-cards:rate-limited-until";
    const MAX_AGE = 6 * 60 * 60 * 1000; // revalidate at most every 6 hours
    const RATE_LIMIT_RETRY = 10 * 60 * 1000;

    let cache: Record<string, CacheEntry> | null = null;
    let rateLimitedUntil = readStoredNumber(RATE_LIMIT_KEY);
    const inflight = new Map<string, Promise<RepoInfo | null>>();

    function readStoredNumber(key: string) {
        try {
            return Number(localStorage.getItem(key)) || 0;
        } catch {
            return 0;
        }
    }

    function rememberRateLimit(until: number) {
        rateLimitedUntil = until;
        try {
            localStorage.setItem(RATE_LIMIT_KEY, String(until));
        } catch {
            // In-memory value still suppresses retries for this visit.
        }
    }

    function readCache() {
        if (cache) return cache;

        cache = {};
        try {
            const raw = localStorage.getItem(CACHE_KEY);
            if (raw) cache = JSON.parse(raw);
        } catch {
            // Storage unavailable or corrupt: keep using fallback data.
        }
        return cache;
    }

    function cacheKey(slug: string) {
        return slug.toLowerCase();
    }

    function writeCache(slug: string, entry: CacheEntry) {
        const all = readCache();
        all[cacheKey(slug)] = entry;
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(all));
        } catch {
            // Storage unavailable: the in-memory cache still works for this visit.
        }
    }

    function getEntry(slug: string) {
        return readCache()[cacheKey(slug)];
    }

    function fallbackFor(slug: string): RepoInfo {
        return {
            name: slug.split("/")[1] ?? slug,
            url: `https://github.com/${slug}`,
            ...FALLBACKS[slug.toLowerCase()],
        };
    }

    async function fetchRepo(slug: string, entry?: CacheEntry): Promise<RepoInfo | null> {
        try {
            const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
            if (entry?.etag) headers["If-None-Match"] = entry.etag;

            const res = await fetch(`https://api.github.com/repos/${slug}`, { headers, cache: "no-store" });

            if (res.status === 304) {
                if (entry) writeCache(slug, { ...entry, checkedAt: Date.now() });
                return entry?.data ?? null;
            }

            if (res.status === 403 || res.status === 429) {
                const reset = Number(res.headers.get("x-ratelimit-reset"));
                rememberRateLimit(reset > 0 ? reset * 1000 : Date.now() + RATE_LIMIT_RETRY);
                return null;
            }

            if (!res.ok) return null;

            const repo = await res.json() as GitHubRepo;
            const data: RepoInfo = {
                name: repo.name,
                url: repo.html_url || `https://github.com/${slug}`,
                description: repo.description ?? undefined,
                language: repo.language ?? undefined,
                langColor: repo.language ? LANGUAGE_COLORS[repo.language] : undefined,
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                homepage: repo.homepage || undefined,
                source: repo.source
                    ? { name: repo.source.full_name, url: repo.source.html_url }
                    : undefined,
            };

            writeCache(slug, {
                data,
                etag: res.headers.get("etag") ?? undefined,
                checkedAt: Date.now(),
            });
            return data;
        } catch {
            // Offline or blocked: the card keeps showing fallback/cached details.
            return null;
        }
    }

    function refresh(slug: string) {
        const entry = getEntry(slug);
        if (entry && Date.now() - entry.checkedAt < MAX_AGE) {
            return Promise.resolve(entry.data);
        }
        if (Date.now() < rateLimitedUntil) return Promise.resolve(null);

        const pending = inflight.get(cacheKey(slug));
        if (pending) return pending;

        const request = fetchRepo(slug, entry).finally(() => inflight.delete(cacheKey(slug)));
        inflight.set(cacheKey(slug), request);
        return request;
    }

    export let slug: string;

    let info = fallbackFor(slug);
    let loadId = 0;

    $: {
        const currentSlug = slug;
        const id = ++loadId;

        info = { ...fallbackFor(currentSlug), ...getEntry(currentSlug)?.data };

        refresh(currentSlug).then((live) => {
            if (id === loadId && live) info = live;
        });
    }
</script>

<div class="card">
    <div class="header">
        <span class="name">
            <Fa icon={faBook} />
            <a href={info.url} target="_blank" rel="noopener noreferrer">{info.name}</a>
        </span>
    </div>

    {#if info.source}
        <div class="small">
            Forked from <a href={info.source.url} target="_blank" rel="noopener noreferrer">{info.source.name}</a>
        </div>
    {/if}

    {#if info.homepage}
        <div class="homepage small">
            <a href={info.homepage} target="_blank" rel="noopener noreferrer">{info.homepage}</a>
        </div>
    {/if}

    {#if info.description}
        <div class="description">{info.description}</div>
    {/if}

    {#if info.language || (info.stars ?? 0) > 0 || (info.forks ?? 0) > 0}
        <div class="meta small">
            {#if info.language}
                <span class="lang">
                    <span class="lang-color" style="background-color: {info.langColor ?? '#8b949e'}"></span>
                    <span>{info.language}</span>
                </span>
            {/if}
            {#if (info.stars ?? 0) > 0}
                <span class="icon-container" aria-label={`${info.stars} stars`}>
                    <Fa icon={faStar} />
                    <span>{info.stars}</span>
                </span>
            {/if}
            {#if (info.forks ?? 0) > 0}
                <span class="icon-container" aria-label={`${info.forks} forks`}>
                    <Fa icon={faCodeFork} />
                    <span>{info.forks}</span>
                </span>
            {/if}
        </div>
    {/if}
</div>

<style>
    .card {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
        border: 1px solid var(--base);
        border-radius: 6px;
        background: var(--crust);
        padding: 1.25em;
        line-height: 1.5;
        color: var(--text);
        text-align: start;
    }

    a {
        color: var(--blue);
        text-decoration: none;
    }
    a:hover {
        text-decoration: underline;
    }

    .header {
        margin-bottom: 0.6em;
    }
    .name {
        display: flex;
        align-items: center;
        font-weight: 600;
        color: var(--blue);
    }
    .name :global(svg) {
        flex: 0 0 auto;
        width: 1em;
        fill: var(--text);
    }
    .name a {
        margin-left: 0.35em;
        overflow-wrap: anywhere;
    }

    .small {
        font-size: 0.85em;
    }
    .homepage a {
        overflow-wrap: anywhere;
    }

    .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 0.6em;
    }
    .meta > span:not(:last-child) {
        margin-right: 1em;
    }
    .lang {
        display: inline-flex;
        align-items: center;
    }
    .lang-color {
        display: inline-block;
        width: 1em;
        height: 1em;
        margin-right: 0.35em;
        border-radius: 100%;
    }
    .icon-container {
        display: inline-flex;
        align-items: center;
    }
    .icon-container :global(svg) {
        width: 1em;
        fill: var(--text);
        margin-right: 0.25em;
    }
</style>
