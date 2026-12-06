// One compile as `npm run content` runs it: prints every diagnostic and a summary, and returns the
// folder it wrote. Without `out`, the folder is a new one under the content root (folders.ts).
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { APP_NAME } from "../../src/app-info.ts";
import { compileContent, formatDiagnostic } from "./compiler.ts";
import { CONTENT_ROOT, nextContentFolder } from "./folders.ts";

export interface ContentRun {
  readonly src?: string;
  /** A folder that must not exist yet; a new folder under `contentRoot` if left out. */
  readonly out?: string;
  readonly release: boolean;
  readonly contentRoot?: string;
  readonly now?: Date;
}

const root = resolve(import.meta.dirname, "../..");
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function runContent(run: ContentRun): { ok: true; out: string } | { ok: false; message: string } {
  let out = run.out;
  if (out === undefined) {
    const contentRoot = run.contentRoot ?? CONTENT_ROOT;
    mkdirSync(contentRoot, { recursive: true });
    const next = nextContentFolder(contentRoot, run.now);
    if (!next.ok) {
      console.error(`${APP_NAME} content: ${next.message}`);
      return next;
    }
    out = next.out;
  }

  const result = compileContent({
    src: run.src ?? resolve(root, "content/src"),
    out,
    release: run.release,
    allowMissingSrc: run.src === undefined,
  });
  for (const diagnostic of result.diagnostics) console.error(formatDiagnostic(diagnostic));
  const errors = result.diagnostics.filter((d) => d.kind === "error").length;
  const warnings = result.diagnostics.filter((d) => d.kind === "warning").length;
  if (!result.ok) {
    const message = `${plural(errors, "error")}; nothing written`;
    console.error(`${APP_NAME} content: ${message}.`);
    return { ok: false, message };
  }
  console.log(`${APP_NAME} content: ${plural(result.modules.length, "module")} compiled into ${out}, ${plural(warnings, "warning")}.`);
  return { ok: true, out };
}
