// `npm run build` and `npm run build:release`: compile into a new folder, then build the app from
// exactly that folder, handed to the Vite plugin through CONTENT_DIR_ENV. Nothing guesses a folder.
import { join, resolve } from "node:path";
import { build } from "vite";
import { runContent } from "./cli.ts";
import type { ContentRun } from "./cli.ts";
import { CONTENT_DIR_ENV } from "./folders.ts";

const root = resolve(import.meta.dirname, "../..");

export async function buildSite(
  run: Omit<ContentRun, "out"> & { outDir?: string },
): Promise<{ ok: true; content: string } | { ok: false; message: string }> {
  const content = runContent(run);
  if (!content.ok) return content;
  const saved = process.env[CONTENT_DIR_ENV];
  process.env[CONTENT_DIR_ENV] = content.out;
  try {
    await build({
      root,
      configFile: join(root, "vite.config.ts"),
      mode: run.release ? "release" : "production",
      ...(run.outDir === undefined ? {} : { build: { outDir: run.outDir, emptyOutDir: true } }),
    });
    return { ok: true, content: content.out };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  } finally {
    if (saved === undefined) delete process.env[CONTENT_DIR_ENV];
    else process.env[CONTENT_DIR_ENV] = saved;
  }
}
