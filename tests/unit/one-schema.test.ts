// Plan 0001 section 4: the schema exists once. Zod object schemas, and the types Task, Line and Check,
// are defined only in src/schemas/story.ts; the compiler (tools/content/) and the engine (src/engine/)
// both import it, so data and engine cannot drift apart.
import { globSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const SCHEMA = "src/schemas/story.ts";

const code = (folder: string) =>
  globSync(`${folder}/**/*.{ts,tsx}`, { cwd: root })
    .sort()
    .map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));

const shipped = [...code("src"), ...code("tools/content")].filter(({ file }) => file !== SCHEMA);

// A value import of zod (a type-only import names no schema), or a call that builds an object schema.
const ZOD_VALUE_IMPORT = /^import\s+(?!type\b)[^;]*from\s+["']zod["']/m;
const OBJECT_SCHEMA = /\bz\s*\.\s*(?:object|strictObject|looseObject|interface)\s*\(/;
const OWN_TYPE = /\b(?:type|interface|class)\s+(?:Task|Line|Check)\b/;
const IMPORTS_SCHEMA = /from\s+["'](?:\.\.\/)+(?:src\/)?schemas\/story\.ts["']/;

describe("one schema", () => {
  it("searches the shipped code", () => {
    expect(shipped.length).toBeGreaterThan(20);
    expect(shipped.some(({ file }) => file.startsWith("tools/content/"))).toBe(true);
  });

  it("builds no Zod schema outside src/schemas/story.ts", () => {
    expect(shipped.filter(({ text }) => ZOD_VALUE_IMPORT.test(text) || OBJECT_SCHEMA.test(text)).map((f) => f.file)).toEqual([]);
  });

  it("defines Task, Line and Check only in src/schemas/story.ts", () => {
    expect(shipped.filter(({ text }) => OWN_TYPE.test(text)).map((f) => f.file)).toEqual([]);
    const schema = readFileSync(join(root, SCHEMA), "utf8");
    for (const name of ["Task", "Line", "Check"]) expect(schema).toMatch(new RegExp(`export type ${name} = z\\.infer<typeof ${name}>`));
  });

  it("is imported by both the compiler and the engine", () => {
    const importers = shipped.filter(({ text }) => IMPORTS_SCHEMA.test(text)).map((f) => f.file);
    expect(importers.some((file) => file.startsWith("tools/content/"))).toBe(true);
    expect(importers.some((file) => file.startsWith("src/engine/"))).toBe(true);
  });

  it("the patterns catch what they are for (negative controls)", () => {
    expect(ZOD_VALUE_IMPORT.test('import { z } from "zod";')).toBe(true);
    expect(ZOD_VALUE_IMPORT.test('import type { z } from "zod";')).toBe(false);
    expect(OBJECT_SCHEMA.test("const X = z.strictObject({ a: z.string() });")).toBe(true);
    expect(OWN_TYPE.test("export interface Task { id: string }")).toBe(true);
    expect(OWN_TYPE.test("export type Line = { de: string };")).toBe(true);
    expect(OWN_TYPE.test("type TaskList = Task[];")).toBe(false);
    expect(IMPORTS_SCHEMA.test('import type { Check } from "../../schemas/story.ts";')).toBe(true);
    expect(IMPORTS_SCHEMA.test('import { Module } from "../../src/schemas/story.ts";')).toBe(true);
  });
});
