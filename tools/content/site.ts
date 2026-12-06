// `npm run build` and `npm run build:release`: compile into a new folder, then build the app from
// exactly that folder, handed to the Vite plugin in code (appConfig). Nothing guesses a folder, and
// no environment variable is read or changed, so a hand-set one cannot point a build elsewhere.
import { resolve } from "node:path";
import { build } from "vite";
import { appConfig } from "../../vite.config.ts";
import { runContent } from "./cli.ts";
import type { ContentRun } from "./cli.ts";

const root = resolve(import.meta.dirname, "../..");

export async function buildSite(
  run: Omit<ContentRun, "out"> & { outDir?: string },
): Promise<{ ok: true; content: string } | { ok: false; message: string }> {
  const content = runContent(run);
  if (!content.ok) return content;
  try {
    await build({
      ...appConfig({ folder: content.out }),
      root,
      configFile: false,
      mode: run.release ? "release" : "production",
      ...(run.outDir === undefined ? {} : { build: { outDir: run.outDir, emptyOutDir: true } }),
    });
    return { ok: true, content: content.out };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}
