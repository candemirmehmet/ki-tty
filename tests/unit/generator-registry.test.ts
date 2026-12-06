// Task 0004: named generators live in one list, src/practice/generators/index.ts. An entry with
// `generator: <name>` gets its parameters from that function, given the random source and the band.
// Also the import boundaries: src/practice/ never imports src/ui/, and src/engine/ never imports
// src/practice/generators/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { createRandom, draw, generators, PracticeError } from "../../src/practice/index.ts";
import type { BandRanges, NamedGenerator, RandomSource } from "../../src/practice/index.ts";
import type { PracticeEntry } from "../../src/schemas/story.ts";
import { drawFixture, root, toyPair } from "../helpers/practice-fixtures.ts";

const base = drawFixture("draw-good");
const { params: _params, ...withoutParams } = base;
const generated: PracticeEntry = {
  ...withoutParams,
  id: "fixture.generated",
  generator: "toy-pair",
  constraints: ["a != b"],
  derive: { sum: "a + b" },
};
const testGenerators = { ...generators, "toy-pair": toyPair };

function errorOf(run: () => unknown): PracticeError {
  try {
    run();
  } catch (error) {
    if (error instanceof PracticeError) return error;
    throw error;
  }
  throw new Error("expected a PracticeError");
}

describe("named generators", () => {
  it("the shipped list is one object of named functions", () => {
    for (const [name, generator] of Object.entries(generators)) {
      expect(typeof generator, name).toBe("function");
    }
  });

  it("registers the fixture generator of task 0009 as fixture-pairs: two different numbers from the band range pair", () => {
    const fixturePairs = generators["fixture-pairs"];
    if (fixturePairs === undefined) throw new Error("fixture-pairs is registered");
    for (let seed = 0; seed < 200; seed++) {
      const { first, second } = fixturePairs(createRandom(seed), { pair: [1, 3] });
      expect([1, 2, 3]).toContain(first);
      expect([1, 2, 3]).toContain(second);
      expect(first).not.toBe(second);
    }
  });

  it.each([
    ["no range pair", {}],
    ["a range of one number", { pair: [4, 4] as const }],
  ])("fixture-pairs refuses a band with %s", (_what, band) => {
    const fixturePairs = generators["fixture-pairs"];
    expect(() => fixturePairs?.(createRandom(1), band)).toThrow(PracticeError);
  });

  it("the toy generator is registered only in tests", () => {
    expect(Object.keys(generators)).not.toContain("toy-pair");
  });

  it("gives the entry its parameters from the named function, with the random source and the band", () => {
    const calls: { random: RandomSource; band: BandRanges }[] = [];
    const spy: NamedGenerator = (random, band) => {
      calls.push({ random, band });
      return toyPair(random, band);
    };
    const result = draw(generated, "climb", 11, { generators: { "toy-pair": spy } });
    expect(calls.length).toBeGreaterThan(0);
    expect(calls[0]?.band).toEqual(base.bands.climb);
    expect(typeof calls[0]?.random.int).toBe("function");
    const { a, b } = result.params;
    if (typeof a !== "number" || typeof b !== "number") throw new Error("a and b are numbers");
    expect(a).toBeGreaterThanOrEqual(2);
    expect(a).toBeLessThanOrEqual(20);
    expect(a).not.toBe(b);
    expect(result.derived.sum).toBe(a + b);
  });

  it("is deterministic for the same entry, band and seed", () => {
    for (const seed of [0, 5, 99]) {
      expect(draw(generated, "warmup", seed, { generators: testGenerators })).toEqual(
        draw(generated, "warmup", seed, { generators: testGenerators }),
      );
    }
  });

  it("combines a generator's parameters with the entry's own", () => {
    const entry: PracticeEntry = { ...generated, params: { op: { oneOf: ["plus", "minus"] } } };
    const result = draw(entry, "warmup", 3, { generators: testGenerators });
    expect(Object.keys(result.params).sort()).toEqual(["a", "b", "op"]);
  });

  it("refuses a generator parameter that the entry also defines, naming the entry and the parameter", () => {
    const entry: PracticeEntry = { ...generated, params: { a: { int: "band.a" } } };
    const error = errorOf(() => draw(entry, "warmup", 3, { generators: testGenerators }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toContain("fixture.generated");
    expect(error.message).toContain("a");
  });

  it("refuses a generator that returns something other than whole numbers, words or lists of them", () => {
    const bad: NamedGenerator = () => ({ a: 1.5 });
    const error = errorOf(() => draw(generated, "warmup", 1, { generators: { "toy-pair": bad } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toContain("toy-pair");
  });

  it.each(["de", "tr", "a-b", "1x", ""])("refuses the parameter name %j from a generator, naming the generator and the name", (name) => {
    const bad: NamedGenerator = () => ({ [name]: 3 });
    const error = errorOf(() => draw(generated, "warmup", 1, { generators: { "toy-pair": bad } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toContain("toy-pair");
    expect(error.message).toContain(JSON.stringify(name));
  });

  it.each(["__proto__", "constructor", "prototype"])("refuses the output name %s, naming the generator and the name", (name) => {
    // A computed key makes an own property, as JSON.parse would.
    const bad: NamedGenerator = () => ({ a: 1, b: 2, [name]: [1, 2] });
    const error = errorOf(() => draw(generated, "warmup", 1, { generators: { "toy-pair": bad } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toContain("toy-pair");
    expect(error.message).toContain(name);
  });

  it("refuses a generator output named like a derived value (task 0010)", () => {
    const entry: PracticeEntry = { ...generated, derive: { b: "a + 1" } };
    const error = errorOf(() => draw(entry, "warmup", 1, { generators: testGenerators }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toContain("returns b, which the entry also defines");
  });

  it("builds params as a plain object whose prototype no output can change", () => {
    const result = draw(generated, "warmup", 1, { generators: testGenerators });
    expect(Object.getPrototypeOf(result.params)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(result.derived)).toBe(Object.prototype);
  });

  it("an unknown name is an error naming the entry", () => {
    const error = errorOf(() => draw({ ...generated, generator: "no-such" }, "warmup", 1));
    expect(error.kind).toBe("unknown-generator");
    expect(error.entryId).toBe("fixture.generated");
    expect(error.message).toContain("fixture.generated");
    expect(error.message).toContain("no-such");
  });

  it("does not take a name from the object prototype as a generator", () => {
    expect(errorOf(() => draw({ ...generated, generator: "toString" }, "warmup", 1)).kind).toBe("unknown-generator");
  });
});

// Import specifiers in a TypeScript file: `from "x"`, `import "x"` and `export ... from "x"`.
function importsOf(text: string): string[] {
  return [...text.matchAll(/\b(?:from|import)\s*["']([^"']+)["']/g)].map((match) => match[1] ?? "");
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

// Files under `from` whose relative imports resolve into the directory `forbidden`.
function crossings(from: string, forbidden: string): string[] {
  const target = resolve(root, forbidden);
  const inside = (path: string): boolean => path === target || path.startsWith(target + sep);
  return filesUnder(resolve(root, from))
    .filter((file) => /\.tsx?$/.test(file))
    .flatMap((file) =>
      importsOf(readFileSync(file, "utf8"))
        .filter((spec) => spec.startsWith(".") && inside(resolve(dirname(file), spec)))
        .map((spec) => `${relative(root, file)} imports ${spec}`),
    );
}

describe("import boundaries", () => {
  it("the search reads every import form", () => {
    expect(importsOf('import { a } from "../ui/x.ts";\nimport "./side.ts";\nexport * from "./y.ts";\nimport type { T } from \'./t.ts\';')).toEqual([
      "../ui/x.ts",
      "./side.ts",
      "./y.ts",
      "./t.ts",
    ]);
  });

  it("the search finds a crossing that exists: src/practice/ imports src/engine/", () => {
    expect(crossings("src/practice", "src/engine")).not.toEqual([]);
  });

  it("nothing under src/practice/ imports from src/ui/", () => {
    expect(crossings("src/practice", "src/ui")).toEqual([]);
  });

  it("nothing under src/engine/ imports from src/practice/generators/", () => {
    expect(crossings("src/engine", "src/practice/generators")).toEqual([]);
  });
});
