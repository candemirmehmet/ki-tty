import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Plan 0001 criterion: no code is ever built from strings. Searched: src/ and tools/content/.
const root = resolve(import.meta.dirname, "../..");
const searched = ["src", "tools/content"];

const forbidden: [string, RegExp][] = [
  ["eval(", /\beval\s*\(/],
  ["new Function", /\bnew\s+Function\b/],
  // Function("...") builds code without `new`, as does globalThis.Function(...).
  ["Function(", /(?<!\bnew\s+)\bFunction\s*\(/],
  ["[\"eval\"]", /\[\s*["'`](?:eval|Function)["'`]\s*\]/],
  ["string timer", /\bset(?:Timeout|Interval)\s*\(\s*["'`]/],
  // A relative string literal is bundled at build time, so no string becomes code (P2 lazy stories, A10); any other
  // specifier (a variable, a template, a full URL, a sum) is still code chosen at run time.
  ["dynamic import(", /\bimport\s*\((?!\s*["']\.\.?\/[^"'\n$]*["']\s*[,)])/],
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
    expect(hits('const m = await import("./generator.ts");')).toEqual([]);
    expect(hits('lazyStory(() => import("../stories/apples/Story.tsx").then((m) => m.X));')).toEqual([]);
    expect(hits("const m = await import(name);")).toEqual(["dynamic import("]);
    expect(hits("const m = await import(`./stories/${id}.ts`);")).toEqual(["dynamic import("]);
    expect(hits('const m = await import("./" + id);')).toEqual(["dynamic import("]);
    expect(hits('const m = await import("https://example.com/x.js");')).toEqual(["dynamic import("]);
    expect(hits('import { evaluate } from "./evaluate.ts";\nevaluate(tree, params, symbols);')).toEqual([]);
    expect(hits('import type { Expr } from "./parse.ts"; const url = import.meta.url;')).toEqual([]);
    // Task 0008 (owner, gate 3 of task 0003): the wider forms.
    expect(hits('const f = Function("return 1");')).toEqual(["Function("]);
    expect(hits('const f = globalThis.Function ("return 1");')).toEqual(["Function("]);
    expect(hits('globalThis["eval"](code);')).toEqual(['["eval"]']);
    expect(hits("window[ 'eval' ](code);")).toEqual(['["eval"]']);
    expect(hits('setTimeout("tick()", 10);')).toEqual(["string timer"]);
    expect(hits("setInterval(`tick()`, 10);")).toEqual(["string timer"]);
    expect(hits("const isFunction = (x: unknown): x is Function => typeof x === \"function\"; isFunction(1);")).toEqual([]);
    expect(hits("setTimeout(() => done(), 10); const name = record[\"evaluate\"];")).toEqual([]);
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
