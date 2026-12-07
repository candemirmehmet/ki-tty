// One compile as `npm run content` runs it: prints every diagnostic and a summary, and returns the
// folder it wrote. Without `out`, the folder is a new one under the content root (folders.ts).
// With `--show`, the same compile writes nothing and prints one item instead (show.ts).
import { join, resolve } from "node:path";
import { APP_NAME } from "../../src/app-info.ts";
import { isSeed } from "../../src/practice/index.ts";
import { Level } from "../../src/schemas/story.ts";
import { compileContent, formatDiagnostic } from "./compiler.ts";
import type { CompileResult } from "./compiler.ts";
import { CONTENT_ROOT, nextContentFolder, REVIEW_FOLDER } from "./folders.ts";
import { findPractice, showItem } from "./show.ts";

export interface ContentRun {
  readonly src?: string;
  /** A folder that must not exist yet; a new folder under `contentRoot` if left out. */
  readonly out?: string;
  readonly release: boolean;
  readonly contentRoot?: string;
  readonly now?: Date;
}

export interface ShowRequest {
  /** A practice entry id, or the name of the one named generator an entry uses. */
  readonly generator: string;
  readonly band: Level;
  readonly seed: number;
}

const root = resolve(import.meta.dirname, "../..");
const DEFAULT_SRC = resolve(root, "content/src");
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// `createParent` for a default folder: the content root is made only by a compile that succeeds.
function compileFrom(run: Omit<ContentRun, "out">, out?: { path: string; createParent: boolean }): CompileResult {
  const src = run.src ?? DEFAULT_SRC;
  const result = compileContent({
    src,
    ...(out === undefined ? {} : { out: out.path, createParent: out.createParent }),
    release: run.release,
    allowMissingSrc: run.src === undefined,
    allowFixtureGenerators: resolve(src) !== DEFAULT_SRC,
  });
  for (const diagnostic of result.diagnostics) console.error(formatDiagnostic(diagnostic));
  return result;
}

function failed(result: CompileResult): { ok: false; message: string } {
  const message = `${plural(result.diagnostics.filter((d) => d.kind === "error").length, "error")}; nothing written`;
  console.error(`${APP_NAME} content: ${message}.`);
  return { ok: false, message };
}

export function runContent(run: ContentRun): { ok: true; out: string } | { ok: false; message: string } {
  let out = run.out;
  if (out === undefined) {
    const next = nextContentFolder(run.contentRoot ?? CONTENT_ROOT, run.now);
    if (!next.ok) {
      console.error(`${APP_NAME} content: ${next.message}`);
      return next;
    }
    out = next.out;
  }

  const result = compileFrom(run, { path: out, createParent: run.out === undefined });
  if (!result.ok) return failed(result);
  const warnings = result.diagnostics.filter((d) => d.kind === "warning").length;
  console.log(`${APP_NAME} content: ${plural(result.modules.length, "module")} compiled into ${out}, ${plural(warnings, "warning")}.`);
  // One line per sheet, so the parent can open each from the terminal (task 0023).
  for (const id of result.modules) console.log(`${APP_NAME} content: review sheet ${join(out, REVIEW_FOLDER, `${id}.md`)}`);
  return { ok: true, out };
}

/** `--show`: compiles with every check and test draw, writes nothing, and prints the item to stdout. */
export function runShow(run: Omit<ContentRun, "out" | "contentRoot" | "now">, show: ShowRequest): { ok: boolean } {
  const result = compileFrom(run);
  if (!result.ok) return failed(result);
  const found = findPractice(result.practice, show.generator);
  if (!found.ok) {
    console.error(`${APP_NAME} content: ${found.message}`);
    return found;
  }
  try {
    process.stdout.write(showItem(found.source, show.band, show.seed));
  } catch (error) {
    console.error(`${APP_NAME} content: ${(error as Error).message}`);
    return { ok: false };
  }
  return { ok: true };
}

/** The `--show`, `--band` and `--seed` options together, or why they do not fit. */
export function showRequest(values: { show?: string; band?: string; seed?: string }): ShowRequest | undefined | string {
  const { show, band, seed } = values;
  if (show === undefined) return band === undefined && seed === undefined ? undefined : "--band and --seed belong to --show";
  const level = Level.safeParse(band);
  if (!level.success) return `--show needs --band, one of ${Level.options.join(", ")}`;
  const number = seed !== undefined && /^\d+$/.test(seed) ? Number(seed) : Number.NaN;
  if (!isSeed(number)) return "--show needs --seed, a whole number from 0 to 4294967295";
  return { generator: show, band: level.data, seed: number };
}
