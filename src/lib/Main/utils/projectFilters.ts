import type { ProjectData } from "../ProjectModal.svelte";

export type ProjectEntry = {
    id: string;
    project: ProjectData;
};

export type ProjectFilters = {
    query: string;
    tags: string[];
    years: string[];
};

export type RankedProject = ProjectEntry & {
    score: number;
    index: number;
};

const WORD_BOUNDARY = /[\s\-_/.,:;()[\]{}]/;
const WORD_SPLIT = /[^\p{L}\p{N}+#]+/u;

function isBoundary(text: string, index: number) {
    if (index === 0) return true;

    const prev = text[index - 1];
    const curr = text[index];
    return WORD_BOUNDARY.test(prev) || (prev === prev.toLowerCase() && curr !== curr.toLowerCase());
}

/** Score a fuzzy match inside a single word, e.g. "cobw" -> "Cobwebs". */
function wordScore(query: string, word: string): number {
    const w = word.toLowerCase();
    let score = 0;
    let from = 0;
    let previous = -2;
    let first = -1;

    for (let i = 0; i < query.length; i++) {
        const index = w.indexOf(query[i], from);
        if (index === -1) return -1;

        if (first === -1) first = index;
        score += 3;
        if (index === previous + 1) score += 8;
        score -= Math.min(index - from, 6) * 0.2;

        from = index + 1;
        previous = index;
    }

    if (first === 0) score += 8;
    return score;
}

/**
 * Exact substring matches rank highest. Otherwise the query may match as a
 * subsequence of a single word, so long descriptions don't match unrelated
 * queries just by containing the right letters somewhere.
 */
export function fuzzyScore(query: string, text: string): number {
    const q = query.toLowerCase();
    const t = text.toLowerCase();
    if (!q) return 0;
    if (!t) return -1;

    const exact = t.indexOf(q);
    if (exact !== -1) {
        return 120 - Math.min(exact, 40) + (isBoundary(text, exact) ? 20 : 0);
    }

    let best = -1;
    for (const word of text.split(WORD_SPLIT)) {
        if (word.length < q.length) continue;
        const score = wordScore(q, word);
        if (score > best) best = score;
    }

    return best;
}

export function projectYears(project: ProjectData): number[] {
    const year = project.year;
    if (year == null) return [];

    if (typeof year === "number") return [year];

    const [from, to] = year;
    if (!Number.isFinite(from)) return [];

    const end = to ?? new Date().getFullYear();
    if (!Number.isFinite(end) || end < from) return [from];

    const years: number[] = [];
    for (let y = from; y <= end; y++) years.push(y);
    return years;
}

export function collectTags(entries: ProjectEntry[]): string[] {
    return [...new Set(entries.flatMap(({ project }) => project.tags ?? []))]
        .sort((a, b) => a.localeCompare(b));
}

export function collectYears(entries: ProjectEntry[]): number[] {
    return [...new Set(entries.flatMap(({ project }) => projectYears(project)))]
        .sort((a, b) => b - a);
}

export function scoreProject(project: ProjectData, query: string): number | null {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return 0;

    const fields = [
        { text: project.title, weight: 6 },
        { text: (project.tags ?? []).join(" "), weight: 3 },
        { text: project.desc, weight: 1.5 },
        { text: (project.sources ?? []).map((s) => `${s.type} ${s.url}`).join(" "), weight: 1.5 },
        { text: (project.showcase ?? []).map((s) => s.caption).join(" "), weight: 1.5 },
        { text: (project.collaborators ?? []).map((c) => c.name).join(" "), weight: 1 },
        { text: [projectYears(project).join(" "), project.githubRepo ?? ""].join(" "), weight: 1.2 },
    ];

    let total = 0;

    for (const term of terms) {
        let best = -1;

        for (const field of fields) {
            if (!field.text) continue;
            const score = fuzzyScore(term, field.text);
            if (score >= 0) best = Math.max(best, score * field.weight);
        }

        if (best < 0) return null;
        total += best;
    }

    return total;
}

export function rankProjects(entries: ProjectEntry[], filters: ProjectFilters): RankedProject[] {
    const tagSet = new Set(filters.tags);
    const yearSet = new Set(filters.years);
    const query = filters.query.trim();
    const ranked: RankedProject[] = [];

    entries.forEach((entry, index) => {
        const { project } = entry;

        if (tagSet.size && !(project.tags ?? []).some((tag) => tagSet.has(tag))) return;
        if (yearSet.size && !projectYears(project).some((year) => yearSet.has(String(year)))) return;

        const score = scoreProject(project, query);
        if (score === null) return;

        ranked.push({ ...entry, score, index });
    });

    ranked.sort((a, b) => (b.score - a.score) || (a.index - b.index));
    return ranked;
}
