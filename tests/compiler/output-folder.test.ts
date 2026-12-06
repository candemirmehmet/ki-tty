// Task 0008 fix rounds (owner): the compiler never deletes a file; each run writes into a new folder it
// creates itself. A build uses exactly the folder its own compile created; only the dev server looks
// up the newest folder. Everything here happens under fresh temporary directories.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import type { Plugin } from "vite";
import { describe, expect, it } from "vitest";
import { CONTENT_DIR_ENV, contentFilesOf, newestContentFolder, newFolderName, nextContentFolder } from "../../tools/content/folders.ts";
import { buildSite } from "../../tools/content/site.ts";
import { contentData } from "../../tools/content/vite-plugin.ts";
import { compile, filesIn, fixtures, readJson, root, srcWith, tempDir } from "./helpers.ts";

const good = join(fixtures, "good");
const DRAFT = /^fixture-draft\./;

// Name, size, mtime and bytes of everything under `dir`, to prove nothing else changed.
function snapshot(dir: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    const path = join(entry.parentPath, entry.name);
    const stat = statSync(path);
    result[path] = entry.isFile() ? `${stat.size} ${stat.mtimeMs} ${readFileSync(path, "hex")}` : `dir ${stat.mtimeMs}`;
  }
  return result;
}

function errorOf(fn: () => unknown): Error {
  try {
    fn();
  } catch (error) {
    return error as Error;
  }
  throw new Error("expected an error");
}

/** A content root holding the folders `names`, each compiled from `src` (release when the name says so). */
function contentRoot(...folders: [name: string, release: boolean][]): string {
  const dir = join(tempDir(), "content");
  mkdirSync(dir);
  for (const [name, release] of folders) expect(compile(good, { out: join(dir, name), release }).ok).toBe(true);
  return dir;
}

const T1 = "2026-12-06T10-00-00-000Z";
const T2 = "2026-12-06T10-00-01-000Z";
const T3 = "2026-12-06T10-00-02-000Z";

describe("a fresh output folder", () => {
  it("is refused when it already exists, empty or not, and nothing in it changes", () => {
    const empty = join(tempDir(), "out");
    mkdirSync(empty);
    const full = join(tempDir(), "out");
    mkdirSync(full);
    writeFileSync(join(full, "fixture-draft.structure.json"), "{}");
    for (const out of [empty, full]) {
      const before = snapshot(out);
      const result = compile(good, { out });
      expect(result.ok).toBe(false);
      expect(result.diagnostics.find((d) => d.kind === "error")?.message).toMatch(/already exists/);
      expect(snapshot(out)).toEqual(before);
    }
  });

  it("is refused when its parent folder is missing", () => {
    const result = compile(good, { out: join(tempDir(), "missing", "out") });
    expect(result.ok).toBe(false);
    expect(result.diagnostics.find((d) => d.kind === "error")?.message).toMatch(/cannot create/);
  });

  it("is the only thing a compile adds; nothing beside it is written or removed", () => {
    const parent = tempDir();
    mkdirSync(join(parent, "older"));
    writeFileSync(join(parent, "older", "fixture-draft.de.json"), "hand placed");
    writeFileSync(join(parent, "modules.json"), "not json");
    const before = snapshot(parent);
    expect(compile(good, { out: join(parent, "new") }).ok).toBe(true);
    const after = snapshot(parent);
    const added = Object.keys(after).filter((path) => !(path in before));
    expect(added.every((path) => path.startsWith(join(parent, "new")))).toBe(true);
    for (const [path, value] of Object.entries(before)) {
      if (path === parent) continue;
      expect(after[path], path).toBe(value);
    }
  });

  it("is named by the time, so names sort as builds happened", () => {
    expect(newFolderName(new Date("2026-12-06T10:00:01.000Z"))).toBe(T2);
    expect([T3, T1, T2].sort()).toEqual([T1, T2, T3]);
  });
});

describe("the newest folder, which only the dev server looks up", () => {
  it("is the newest; a release build after a draft build holds no draft files", () => {
    const dir = contentRoot([T1, false], [T2, true]);
    expect(filesIn(join(dir, T1)).some((f) => DRAFT.test(f))).toBe(true);
    const newest = newestContentFolder(dir);
    expect(newest).toBe(join(dir, T2));
    const files = contentFilesOf(newest, { release: true });
    expect(files).toContain("fixture-good.structure.json");
    expect(files.some((f) => DRAFT.test(f))).toBe(false);
  });

  it("a release refuses a newest folder from a normal build, and never falls back to an older one", () => {
    const dir = contentRoot([T1, true], [T2, false]);
    expect(errorOf(() => contentFilesOf(newestContentFolder(dir), { release: true })).message).toMatch(/not a release build/);
    // A normal build serves it, drafts included.
    expect(contentFilesOf(newestContentFolder(dir), { release: false })).toContain("fixture-draft.de.json");
  });

  it("a missing or damaged modules.json fails closed, even with a good older folder", () => {
    for (const damage of [undefined, "{ not json", JSON.stringify({ modules: [] }), JSON.stringify({ release: "yes", modules: [] })]) {
      const dir = contentRoot([T1, true], [T2, true]);
      const marker = join(dir, T2, "modules.json");
      if (damage === undefined) {
        // A run that stopped before its last write: the folder holds no modules.json yet.
        const partial = join(dir, T3);
        mkdirSync(partial);
        writeFileSync(join(partial, "fixture-draft.structure.json"), readFileSync(join(dir, T2, "fixture-good.structure.json")));
      } else {
        writeFileSync(marker, damage);
      }
      for (const release of [true, false]) {
        expect(() => contentFilesOf(newestContentFolder(dir), { release })).toThrow(/incomplete or damaged/);
      }
    }
  });

  it("a release refuses a draft structure file or a stray file even under a release marker", () => {
    const forged = contentRoot([T1, true]);
    const structure = join(forged, T1, "fixture-good.structure.json");
    writeFileSync(structure, readFileSync(structure, "utf8").replace('"review": "approved"', '"review": "draft"'));
    expect(errorOf(() => contentFilesOf(join(forged, T1), { release: true })).message).toMatch(/draft/);

    const stray = contentRoot([T1, true]);
    writeFileSync(join(stray, T1, "fixture-draft.de.json"), "{}");
    expect(errorOf(() => contentFilesOf(join(stray, T1), { release: true })).message).toMatch(/fixture-draft\.de\.json/);
  });

  it("is an error when there is no compiled folder at all", () => {
    expect(() => newestContentFolder(join(tempDir(), "none"))).toThrow(/npm run content/);
    const empty = join(tempDir(), "content");
    mkdirSync(empty);
    mkdirSync(join(empty, "not-a-build"));
    expect(() => newestContentFolder(empty)).toThrow(/npm run content/);
  });
});

describe("the Vite plugin in a build", () => {
  async function viteBuild(folder: string | undefined, mode: string): Promise<string> {
    const outDir = join(tempDir(), "dist");
    await build({
      configFile: false,
      root,
      mode,
      logLevel: "silent",
      plugins: [react(), contentData(folder === undefined ? {} : { folder })],
      build: { outDir, emptyOutDir: true },
    });
    return outDir;
  }

  it("copies exactly the folder it is given, even when a newer one exists", async () => {
    const dir = contentRoot([T1, true], [T2, false]);
    const dist = await viteBuild(join(dir, T1), "release");
    const data = filesIn(join(dist, "data"));
    expect(data).toEqual(filesIn(join(dir, T1)));
    expect(data.some((f) => DRAFT.test(f))).toBe(false);
    expect(readJson(join(dist, "data"), "modules.json")).toMatchObject({ release: true });
  });

  it("fails a release build when the given folder is a normal build", async () => {
    const dir = contentRoot([T1, false]);
    await expect(viteBuild(join(dir, T1), "release")).rejects.toThrow(/not a release build/);
  });

  it("fails every build when no folder is given; it never looks for one", async () => {
    contentRoot([T1, true]);
    const saved = process.env[CONTENT_DIR_ENV];
    delete process.env[CONTENT_DIR_ENV];
    try {
      for (const mode of ["production", "release"]) {
        await expect(viteBuild(undefined, mode)).rejects.toThrow(/npm run build/);
      }
    } finally {
      if (saved !== undefined) process.env[CONTENT_DIR_ENV] = saved;
    }
  });

  it("fails on a damaged given folder", async () => {
    const dir = contentRoot([T1, false]);
    writeFileSync(join(dir, T1, "modules.json"), "{ not json");
    await expect(viteBuild(join(dir, T1), "production")).rejects.toThrow(/incomplete or damaged/);
  });
});

describe("npm run build and build:release (buildSite)", () => {
  // A source folder with fixture-good set back to draft and the approved yaml-words module.
  function draftedSource(): string {
    const src = srcWith("good/fixture-good.yaml", "cases/yaml-words.yaml");
    const file = join(src, "fixture-good.yaml");
    writeFileSync(file, readFileSync(file, "utf8").replace("review: approved", "review: draft"));
    return src;
  }

  it("compile into a fresh folder and build from exactly that folder", async () => {
    const contentDir = join(tempDir(), "content");
    const outDir = join(tempDir(), "dist");
    const result = await buildSite({ src: draftedSource(), contentRoot: contentDir, release: true, outDir, now: new Date(Date.UTC(2026, 11, 6, 10)) });
    expect(result.ok).toBe(true);
    expect(filesIn(contentDir)).toEqual(["2026-12-06T10-00-00-000Z"]);
    expect(filesIn(join(outDir, "data"))).toEqual(filesIn(join(contentDir, "2026-12-06T10-00-00-000Z")));
    expect(filesIn(join(outDir, "data")).some((f) => f.startsWith("fixture-good."))).toBe(false);
    expect(process.env[CONTENT_DIR_ENV]).toBeUndefined();
  });

  it("the reviewer's probe: a hand-made 2099 release folder is never shipped", async () => {
    const contentDir = contentRoot(["2099-01-01T00-00-00-000Z", true]);
    expect(filesIn(join(contentDir, "2099-01-01T00-00-00-000Z"))).toContain("fixture-good.structure.json");
    const outDir = join(tempDir(), "dist");
    const before = snapshot(contentDir);
    const result = await buildSite({ src: draftedSource(), contentRoot: contentDir, release: true, outDir });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/2099-01-01T00-00-00-000Z/);
    expect(snapshot(contentDir)).toEqual(before);
    expect(existsSync(outDir)).toBe(false);
  });

  it("refuses a default folder when an existing one sorts at or after it", () => {
    const contentDir = contentRoot([T2, false]);
    for (const now of [new Date("2026-12-06T10:00:01.000Z"), new Date("2026-12-06T10:00:00.000Z")]) {
      const next = nextContentFolder(contentDir, now);
      expect(next.ok).toBe(false);
      if (!next.ok) expect(next.message).toContain(T2);
    }
    // Names that are not compiled folders are not counted, as the newest lookup ignores them too.
    mkdirSync(join(contentDir, "zzz-notes"));
    expect(nextContentFolder(contentDir, new Date("2026-12-06T10:00:02.000Z"))).toEqual({ ok: true, out: join(contentDir, T3) });
    expect(filesIn(contentDir)).toEqual([T2, "zzz-notes"]);
  });
});

describe("the Vite plugin in the dev server", () => {
  it("serves /data/ from the newest folder in the dev server", () => {
    const dir = contentRoot([T1, false]);
    let handler: ((req: { url?: string }, res: FakeResponse, next: () => void) => void) | undefined;
    const plugin = contentData({ root: dir }) as Plugin & { configureServer: (server: unknown) => void };
    plugin.configureServer({ middlewares: { use: (fn: typeof handler) => (handler = fn) } });

    const res = new FakeResponse();
    handler!({ url: "/data/fixture-good.de.json" }, res, () => expect.unreachable());
    expect(res.body).toBe(readFileSync(join(dir, T1, "fixture-good.de.json"), "utf8"));
    expect(res.headers["Content-Type"]).toMatch(/json/);

    // A newer compile is picked up without restarting.
    expect(compile(good, { out: join(dir, T2), release: true }).ok).toBe(true);
    const missing = new FakeResponse();
    handler!({ url: "/data/fixture-draft.de.json" }, missing, () => expect.unreachable());
    expect(missing.statusCode).toBe(404);

    let passed = false;
    handler!({ url: "/src/main.tsx" }, new FakeResponse(), () => (passed = true));
    expect(passed).toBe(true);
  });
});

class FakeResponse {
  statusCode = 200;
  headers: Record<string, string> = {};
  body = "";
  setHeader(name: string, value: string): void {
    this.headers[name] = value;
  }
  end(body?: string | Buffer): void {
    this.body = body === undefined ? "" : String(body);
  }
}
