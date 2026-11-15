/**
 * Generates capped WebP variants + tiny inline blur placeholders for every
 * image under src/content/projects.
 *
 * Runs automatically before `pnpm dev`, `pnpm build` and `pnpm check`. Outputs
 * are cached by source mtime/size, so only new or changed images are processed.
 *
 * Requires ImageMagick (`magick`, or ImageMagick 6's `convert`) on PATH.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const exec = promisify(execFile);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = join(ROOT, "src/content/projects");
const GENERATED_DIR = join(ROOT, "src/content/generated");
const IMAGE_DIR = join(GENERATED_DIR, "images");
const MANIFEST_PATH = join(GENERATED_DIR, "imageVariants.ts");
const CACHE_PATH = join(GENERATED_DIR, "image-cache.json");

// Bump when the processing pipeline changes to invalidate the cache.
const PIPELINE_VERSION = 1;
const CARD_MAX = 640;
const FULL_MAX = 1600;
const BLUR_SIZE = 28;
const CONCURRENCY = 4;
const IMAGE_RE = /\.(png|jpe?g|webp)$/i;

const force = process.argv.includes("--force");

async function findTools() {
    try {
        await exec("magick", ["-version"]);
        return { convert: ["magick"], identify: ["magick", "identify"] };
    } catch {
        // ImageMagick 6 exposes `convert` and `identify` separately.
    }

    try {
        await exec("convert", ["-version"]);
        await exec("identify", ["-version"]);
        return { convert: ["convert"], identify: ["identify"] };
    } catch {
        // Fall through to the error below.
    }

    throw new Error(
        "ImageMagick is required to generate image variants (looked for `magick`, or `convert` + `identify`).\n" +
        "Install it, or add `pkgs.imagemagick` to the dev shell."
    );
}

async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];

    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        if (entry.name.startsWith(".")) continue;

        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await walk(path)));
        } else if (IMAGE_RE.test(entry.name)) {
            files.push(path);
        }
    }

    return files;
}

async function pool(items, limit, worker) {
    const results = new Array(items.length);
    let next = 0;

    await Promise.all(
        Array.from({ length: Math.min(limit, items.length) }, async () => {
            while (next < items.length) {
                const index = next++;
                results[index] = await worker(items[index], index);
            }
        })
    );

    return results;
}

async function loadCache() {
    try {
        return JSON.parse(await readFile(CACHE_PATH, "utf8"));
    } catch {
        return {};
    }
}

async function run(tool, args) {
    return exec(tool[0], [...tool.slice(1), ...args]);
}

async function produce(tools, input, rel, previous) {
    const source = await stat(input);
    const signature = `${Math.round(source.mtimeMs)}:${source.size}:${PIPELINE_VERSION}`;

    if (!force && previous?.signature === signature) {
        const cardPath = join(IMAGE_DIR, "card", `${rel}.webp`);
        const fullPath = join(IMAGE_DIR, "full", `${rel}.webp`);

        if (existsSync(cardPath) && existsSync(fullPath)) {
            return { ...previous, reused: true };
        }
    }

    const cardPath = join(IMAGE_DIR, "card", `${rel}.webp`);
    const fullPath = join(IMAGE_DIR, "full", `${rel}.webp`);
    const blurPath = join(tmpdir(), `resume-blur-${process.pid}-${rel.replace(/[^a-z0-9]+/gi, "-")}.webp`);

    await Promise.all([
        mkdir(dirname(cardPath), { recursive: true }),
        mkdir(dirname(fullPath), { recursive: true }),
    ]);

    try {
        await run(tools.convert, [
            input, "-auto-orient",
            "-resize", `${CARD_MAX}x${CARD_MAX}>`,
            "-strip", "-quality", "80",
            cardPath,
        ]);
        await run(tools.convert, [
            input, "-auto-orient",
            "-resize", `${FULL_MAX}x${FULL_MAX}>`,
            "-strip", "-quality", "82",
            fullPath,
        ]);
        await run(tools.convert, [
            input, "-auto-orient",
            "-resize", `${BLUR_SIZE}x${BLUR_SIZE}`,
            "-strip", "-quality", "40",
            blurPath,
        ]);

        const { stdout } = await run(tools.identify, ["-format", "%w %h", cardPath]);
        const [width, height] = stdout.trim().split(/\s+/).map(Number);
        const blur = `data:image/webp;base64,${(await readFile(blurPath)).toString("base64")}`;

        return { signature, width, height, blur, reused: false };
    } finally {
        await rm(blurPath, { force: true });
    }
}

async function main() {
    const tools = await findTools();
    const files = await walk(SOURCE_DIR);
    const previous = force ? {} : await loadCache();
    const next = {};
    let generated = 0;

    const results = await pool(files, CONCURRENCY, async (file) => {
        const rel = relative(SOURCE_DIR, file).split(sep).join("/");
        const entry = await produce(tools, file, rel, previous[rel]);
        next[rel] = { signature: entry.signature, width: entry.width, height: entry.height, blur: entry.blur };
        if (!entry.reused) generated++;
        return { rel, entry };
    });

    // Drop cache entries for images that no longer exist.
    for (const rel of Object.keys(previous)) {
        if (!next[rel]) {
            await rm(join(IMAGE_DIR, "card", `${rel}.webp`), { force: true });
            await rm(join(IMAGE_DIR, "full", `${rel}.webp`), { force: true });
        }
    }

    const imports = [];
    const entries = [];

    results.forEach(({ rel, entry }, index) => {
        imports.push(`import original${index} from ${JSON.stringify(`../projects/${rel}`)};`);
        imports.push(`import card${index} from ${JSON.stringify(`./images/card/${rel}.webp`)};`);
        imports.push(`import full${index} from ${JSON.stringify(`./images/full/${rel}.webp`)};`);
        entries.push(
            `    [original${index}]: { src: card${index}, full: full${index}, blur: ${JSON.stringify(entry.blur)}, width: ${entry.width}, height: ${entry.height} },`
        );
    });

    const manifest = `// AUTO-GENERATED by scripts/generate-images.mjs - do not edit.
${imports.join("\n")}

export type ImageVariant = {
    /** Capped variant used for gallery tiles. */
    src: string;
    /** Capped variant used for the larger modal media view. */
    full: string;
    /** Tiny inline data URL shown blurred while the real image loads. */
    blur: string;
    width: number;
    height: number;
};

export const imageVariants: Record<string, ImageVariant> = {
${entries.join("\n")}
};

/** Resolve an imported image URL to its capped variant, if one exists. */
export function imageSrc(src: string | undefined, large = false) {
    if (!src) return src;
    const variant = imageVariants[src];
    return variant ? (large ? variant.full : variant.src) : src;
}

export function imageMeta(src: string | undefined) {
    return src ? imageVariants[src] : undefined;
}
`;

    const previousManifest = await readFile(MANIFEST_PATH, "utf8").catch(() => "");
    if (previousManifest !== manifest) {
        await writeFile(MANIFEST_PATH, manifest);
    }

    await writeFile(CACHE_PATH, JSON.stringify(next, null, 2));
    console.log(`[images] ${files.length} image variants ready (${generated} generated, ${files.length - generated} cached).`);
}

main().catch((error) => {
    console.error(`[images] ${error.message}`);
    process.exit(1);
});
