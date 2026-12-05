import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
import type { Rolldown } from "vite";

const root = resolve(import.meta.dirname, "../..");

// Any absolute URL (http, https) or protocol-relative reference ("//host/...") points at another host.
const remoteUrl = /https?:\/\/|(?:src|href)\s*=\s*["']\/\//i;

function remoteReferences(html: string): string[] {
  return html.split("\n").filter((line) => remoteUrl.test(line));
}

describe("index.html", () => {
  it("references no other host", async () => {
    const html = await readFile(join(root, "index.html"), "utf8");
    expect(remoteReferences(html)).toEqual([]);
  });
});

describe("the build", () => {
  let outDir: string;
  let builtHtml: string;
  let moduleIds: string[];

  beforeAll(async () => {
    outDir = await mkdtemp(join(tmpdir(), "ki-tty-build-"));
    const result = await build({
      root,
      configFile: join(root, "vite.config.ts"),
      logLevel: "silent",
      build: { outDir, emptyOutDir: true },
    });
    const outputs = (Array.isArray(result) ? result : [result]) as Rolldown.RolldownOutput[];
    moduleIds = outputs.flatMap((o) =>
      o.output.flatMap((item) => (item.type === "chunk" ? item.moduleIds : [])),
    );
    builtHtml = await readFile(join(outDir, "index.html"), "utf8");
  }, 120_000);

  afterAll(async () => {
    if (outDir) await rm(outDir, { recursive: true, force: true });
  });

  it("writes a dist/index.html that references no other host", () => {
    expect(builtHtml).toContain('<div id="root">');
    expect(remoteReferences(builtHtml)).toEqual([]);
  });

  it("bundles no module from the frozen reference folder (decision D10)", () => {
    expect(moduleIds.length).toBeGreaterThan(0);
    const fromPrototype = moduleIds.filter((id) => id.startsWith(join(root, "prototype") + sep));
    expect(fromPrototype).toEqual([]);
  });
});
