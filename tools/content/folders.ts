// Compiled-content folders. The compiler never deletes or overwrites: every compile writes a new
// folder, by default build/content/<time>, and old folders stay until a person removes them.
// A build is handed the exact folder its own compile made (site.ts); only the dev server looks up
// the newest folder, and nextContentFolder keeps "newest" true by refusing a new default folder that
// would not sort last.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export const CONTENT_ROOT = resolve(import.meta.dirname, "../../build/content");

/** Review sheets inside a compiled folder (task 0011): for the parent, never served or copied into a build. */
export const REVIEW_FOLDER = "review";

const FOLDER = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

/** A folder name that sorts in time order: 2026-12-06T10-00-01-000Z. */
export function newFolderName(date: Date = new Date()): string {
  return date.toISOString().replaceAll(":", "-").replace(".", "-");
}

function compiledFolders(root: string): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && FOLDER.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}

/** The path for a new default folder, or why there is none: an existing folder sorts at or after it. */
export function nextContentFolder(root: string, now: Date = new Date()): { ok: true; out: string } | { ok: false; message: string } {
  const name = newFolderName(now);
  const later = compiledFolders(root).filter((existing) => existing >= name);
  const last = later.at(-1);
  if (last !== undefined) {
    return {
      ok: false,
      message: `${join(root, last)} sorts at or after the new folder ${name}, so the dev server would serve it instead; move it out of ${root} (or check the clock)`,
    };
  }
  return { ok: true, out: join(root, name) };
}

export function newestContentFolder(root: string = CONTENT_ROOT): string {
  const newest = compiledFolders(root).at(-1);
  if (newest === undefined) throw new Error(`no compiled content in ${root}; run npm run content first`);
  return join(root, newest);
}

interface Marker {
  release: boolean;
  modules: { id: string; review: "draft" | "approved" }[];
}

function isMarker(value: unknown): value is Marker {
  if (typeof value !== "object" || value === null) return false;
  const { release, modules } = value as Record<string, unknown>;
  return (
    typeof release === "boolean" &&
    Array.isArray(modules) &&
    modules.every((m) => typeof m?.id === "string" && (m.review === "draft" || m.review === "approved"))
  );
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return undefined;
  }
}

/**
 * The files to serve from `folder`. Throws unless the folder is complete: modules.json (written last)
 * lists exactly the files present. A release also needs `release: true` and every module approved.
 */
export function contentFilesOf(folder: string, { release }: { release: boolean }): string[] {
  const fail = (why: string): never => {
    throw new Error(`${folder}: ${why}`);
  };
  const marker = readJson(join(folder, "modules.json"));
  if (!isMarker(marker)) return fail("incomplete or damaged (no valid modules.json); run npm run content again");
  if (release && !marker.release) fail("not a release build; run npm run build:release");

  const expected = new Set(["modules.json", "voice-manifest.json"]);
  for (const { id } of marker.modules) for (const suffix of ["structure", "de", "tr"]) expected.add(`${id}.${suffix}.json`);
  // review/ is skipped only as a real folder: a file or a link of that name is unexpected.
  const files = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => !(entry.name === REVIEW_FOLDER && entry.isDirectory()))
    .map((entry) => entry.name)
    .sort();
  for (const file of files) if (!expected.has(file)) fail(`unexpected file ${file}; run npm run content again`);
  for (const file of expected) if (!files.includes(file)) fail(`incomplete or damaged: ${file} is missing`);

  if (release) {
    for (const { id, review } of marker.modules) {
      const structure = readJson(join(folder, `${id}.structure.json`)) as { review?: unknown } | undefined;
      if (review !== "approved" || structure?.review !== "approved") fail(`${id} is a draft and cannot be released`);
    }
  }
  return files;
}
