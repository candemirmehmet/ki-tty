import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Plan 0001 criterion: no code is ever built from strings. Searched: src/ and tools/content/.
const root = resolve(import.meta.dirname, "../..");
const searched = ["src", "tools/content"];

const forbidden: [string, RegExp][] = [
  ["eval(", /\beval\s*\(/],
  ["new Function", /\bnew\s+Function\b/],
  ["dynamic import(", /\bimport\s*\(/],
];

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

function hits(text: string): string[] {
  return forbidden.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
}

describe("no code built from strings", () => {
  it("the search recognises each forbidden form and passes ordinary code", () => {
    expect(hits('const x = eval("1 + 1");')).toEqual(["eval("]);
    expect(hits("window.eval (code)")).toEqual(["eval("]);
    expect(hits('const f = new Function("a", "return a");')).toEqual(["new Function"]);
    expect(hits('const m = await import("./generator.ts");')).toEqual(["dynamic import("]);
    expect(hits('import { evaluate } from "./evaluate.ts";\nevaluate(tree, params, symbols);')).toEqual([]);
    expect(hits('import type { Expr } from "./parse.ts"; const url = import.meta.url;')).toEqual([]);
  });

  it("finds none in src/ or tools/content/", () => {
    const files = searched.flatMap((dir) => filesUnder(join(root, dir)));
    expect(files.length).toBeGreaterThan(0);
    const found = files.flatMap((file) =>
      hits(readFileSync(file, "utf8")).map((label) => `${relative(root, file)}: ${label}`),
    );
    expect(found).toEqual([]);
  });
});
