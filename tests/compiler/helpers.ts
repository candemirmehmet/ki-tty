// Shared by the compiler tests: fixture sources copied into a temporary directory, and the compiler
// run in-process or as `node tools/content/compile.ts`. Output always goes to a temporary directory,
// never to public/data/.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { compileContent } from "../../tools/content/compiler.ts";
import type { CompileOptions, CompileResult } from "../../tools/content/compiler.ts";

export const root = resolve(import.meta.dirname, "../..");
export const fixtures = join(root, "content/fixtures/compiler");

export function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "ki-tty-compiler-"));
}

/** A fresh source directory holding copies of the named fixtures (paths under content/fixtures/compiler/). */
export function srcWith(...files: string[]): string {
  const dir = join(tempDir(), "src");
  mkdirSync(dir);
  for (const file of files) copyFileSync(join(fixtures, file), join(dir, basename(file)));
  return dir;
}

export function compile(src: string, options: Partial<CompileOptions> = {}): CompileResult & { out: string } {
  const out = options.out ?? join(tempDir(), "out");
  return { ...compileContent({ src, out, ...options }), out };
}

export function runCli(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, ["tools/content/compile.ts", ...args], { cwd: root, encoding: "utf8" });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

export function readJson(dir: string, file: string): unknown {
  return JSON.parse(readFileSync(join(dir, file), "utf8"));
}

export function filesIn(dir: string): string[] {
  return readdirSync(dir).sort();
}

export interface LanguageFile {
  module: string;
  lang: string;
  lines: Record<string, { text: string; hash: string }>;
}

export interface ManifestLine {
  id: string;
  lang: string;
  say: string;
  mood: string | null;
  parts: { lang: string; text: string }[];
  hash: string;
  audio?: string;
}
