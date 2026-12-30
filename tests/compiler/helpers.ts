// Shared by the compiler tests: fixture sources copied into a temporary directory, and the compiler
// run in-process or as `node tools/content/compile.ts`. Output always goes to a fresh folder under a
// temporary directory, never to the repository's build/content/.
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { afterAll } from "vitest";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { compileContent } from "../../tools/content/compiler.ts";
import type { CompileOptions, CompileResult } from "../../tools/content/compiler.ts";

export const root = resolve(import.meta.dirname, "../..");
export const fixtures = join(root, "content/fixtures/compiler");

// Removed once per test file, not per test: compileOnce() shares folders across a file's tests.
// Without this they pile up in the OS temp folder (8,000+ folders, 26 GB seen).
const made: string[] = [];
afterAll(() => {
  for (const dir of made.splice(0)) {
    if (!existsSync(dir)) continue;
    // Some tests make their folder read-only (frozen below); rmSync cannot empty it until it is writable again.
    chmodSync(dir, 0o755);
    for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue; // chmod follows links, and a dangling one throws ENOENT
      chmodSync(join(entry.parentPath, entry.name), entry.isDirectory() ? 0o755 : 0o644);
    }
    rmSync(dir, { recursive: true, force: true });
  }
}, 120_000); // build folders hold every voice clip; removing them takes longer than the default hook timeout

export function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "ki-tty-compiler-"));
  made.push(dir);
  return dir;
}

/** A fresh source directory holding copies of the named fixtures (paths under content/fixtures/compiler/). */
export function srcWith(...files: string[]): string {
  const dir = join(tempDir(), "src");
  mkdirSync(dir);
  for (const file of files) copyFileSync(join(fixtures, file), join(dir, basename(file)));
  return dir;
}

/**
 * A fresh source directory with copies of fixture files (paths under content/fixtures/), each edit
 * `[from, to]` applied to its file; an edit that matches nothing is an error, so a test cannot pass
 * on an unedited copy.
 */
export function srcFrom(files: Readonly<Record<string, readonly (readonly [string, string])[]>>): string {
  const dir = join(tempDir(), "src");
  mkdirSync(dir);
  for (const [file, edits] of Object.entries(files)) {
    let text = readFileSync(join(root, "content/fixtures", file), "utf8");
    for (const [from, to] of edits) {
      if (!text.includes(from)) throw new Error(`${file} does not contain ${JSON.stringify(from)}`);
      text = text.replace(from, to);
    }
    writeFileSync(join(dir, basename(file)), text);
  }
  return dir;
}

export function compile(src: string, options: Partial<CompileOptions> = {}): CompileResult & { out: string } {
  const out = options.out ?? join(tempDir(), "out");
  return { ...compileContent({ src, out, ...options }), out };
}

/** The options a shared compile may take: each one is part of its key. */
type SharedOptions = Pick<Partial<CompileOptions>, "release" | "allowFixtureGenerators" | "checks">;
type Compiled = CompileResult & { out: string };

// A test file has its own copy of this module, so a shared compile runs once per test file.
const shared = new Map<string, Compiled>();

function frozen<T>(value: T): T {
  if (typeof value !== "object" || value === null || Object.isFrozen(value)) return value;
  const proto: unknown = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== Array.prototype) return value;
  Object.freeze(value);
  for (const part of Object.values(value)) frozen(part);
  return value;
}

/** Makes a compiled folder read-only, so a test that writes into a shared one fails instead of leaking. */
function lock(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    chmodSync(join(entry.parentPath, entry.name), entry.isDirectory() ? 0o555 : 0o444);
  }
  chmodSync(dir, 0o555);
}

function once(key: unknown[], options: SharedOptions, src: () => string): Compiled {
  const id = JSON.stringify([key, options.release ?? false, options.allowFixtureGenerators ?? false, options.checks?.map((c) => c.code) ?? null]);
  let result = shared.get(id);
  if (result === undefined) {
    result = frozen(compile(src(), options));
    if (result.ok) lock(result.out);
    shared.set(id, result);
  }
  return result;
}

/**
 * compile() of a source folder that no test changes, run once per test file for the same options.
 * The result is frozen and its folder read-only; a test that changes the folder takes compiledCopy().
 */
export function compileOnce(src: string, options: SharedOptions = {}): Compiled {
  return once([src], options, () => src);
}

/** compile(srcFrom(files)), run once per test file for the same edits and options; frozen as compileOnce(). */
export function compileFromOnce(files: Parameters<typeof srcFrom>[0], options: SharedOptions = {}): Compiled {
  return once(Object.entries(files), options, () => srcFrom(files));
}

/**
 * A fresh, writable copy at `out` of what compileOnce() wrote, for a test that needs the folder under
 * a name of its own or changes it. As a compile, it needs `out` new and its parent there.
 */
export function compiledCopy(src: string, out: string, options: SharedOptions = {}): Compiled {
  const result = compileOnce(src, options);
  if (result.ok) copyTree(result.out, out);
  return { ...result, out };
}

// File by file, not cpSync: a copy must not inherit the read-only mode of the shared folder.
function copyTree(from: string, to: string): void {
  mkdirSync(to);
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (entry.isDirectory()) copyTree(join(from, entry.name), join(to, entry.name));
    else writeFileSync(join(to, entry.name), readFileSync(join(from, entry.name)));
  }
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
