// Task 0015: two settings that live in config files no other test reads. The page declares the
// language the app starts in, and `npm run typecheck` checks every TypeScript project, so a DOM type
// in a component test cannot slip past it (owner, gate 3 of task 0003).
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { HTML_LANG } from "../../src/ui/lang.ts";

const root = resolve(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(join(root, file), "utf8");

describe("index.html", () => {
  it("declares Swiss Standard German, the language the app starts in", () => {
    const tags = read("index.html").match(/<html\b[^>]*>/g);
    expect(tags).toEqual([`<html lang="${HTML_LANG.de}">`]);
    expect(HTML_LANG.de).toBe("de-CH");
  });
});

describe("npm run typecheck", () => {
  it("runs tsc on every project tsconfig.json references, each once, in the same order", () => {
    const projects = [...read("tsconfig.json").matchAll(/"path":\s*"\.\/([^"]+)"/g)].map((m) => m[1]);
    expect(projects).toEqual(["tsconfig.app.json", "tsconfig.node.json", "tsconfig.component.json", "tsconfig.walk.json"]);
    const { scripts } = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
    expect(scripts.typecheck?.split(" && ")).toEqual(projects.map((project) => `tsc -p ${project}`));
  });
});
