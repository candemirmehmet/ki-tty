// Task 0010: the compiler instantiates every practice entry with the fixed seeds of TEST_DRAW_SEEDS
// per band, renders every line of each item in both languages and runs every registered check on it.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { instantiate } from "../../src/practice/index.ts";
import { Module } from "../../src/schemas/story.ts";
import type { PracticeEntry, SetEntry } from "../../src/schemas/story.ts";
import type { CheckInput, ContentCheck } from "../../tools/content/checks.ts";
import { formatDiagnostic } from "../../tools/content/compiler.ts";
import { TEST_DRAW_SEEDS } from "../../tools/content/test-draws.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import { compile, root, srcFrom } from "./helpers.ts";

const ADD = "practice/add-choice.yaml";
const PAIRS = "practice/pairs-choice.yaml";

function errorsOf(result: ReturnType<typeof compile>) {
  return result.diagnostics.filter((d) => d.kind === "error");
}

function entryOf(file: string): PracticeEntry {
  const [entry] = Module.parse(readYamlFile(join(root, "content/fixtures", file))).entries;
  if (entry?.kind !== "practice") throw new Error("no practice entry");
  return entry;
}

function recorder(seen: CheckInput[]): ContentCheck {
  return { code: "STUB_SEEN", kind: "warning", run: (input) => (seen.push(input), []) };
}

// Fails on add-choice items whose first number is 7, so only some seeds fail.
const sevenCheck: ContentCheck = {
  code: "STUB_SEVEN",
  kind: "error",
  run: (input) =>
    input.lines
      .filter((l) => l.field === "card" && l.line.de.startsWith("Probekarte 7 "))
      .map((l) => ({ entryId: l.entryId, field: l.field, message: `the card is "${l.line.de}"` })),
};

describe("test draws", () => {
  it("run every check on every item of every band, its lines filled in both languages", () => {
    const seen: CheckInput[] = [];
    const result = compile(srcFrom({ [ADD]: [], [PAIRS]: [] }), { checks: [recorder(seen)], allowFixtureGenerators: true });
    expect(errorsOf(result)).toEqual([]);
    const items = seen.filter((input) => input.item !== undefined);
    // Two modules, two bands each.
    expect(items).toHaveLength(2 * 2 * TEST_DRAW_SEEDS.length);
    expect(seen.filter((input) => input.item === undefined)).toHaveLength(2);

    const first = items.find((i) => i.item?.band === "climb" && i.item.seed === TEST_DRAW_SEEDS[5] && i.module.id === "add-choice");
    const item = instantiate(entryOf(ADD), "climb", TEST_DRAW_SEEDS[5]!);
    expect(first?.tasks).toHaveLength(1);
    expect(first?.practice.map((p) => p.id)).toEqual(["fixture.add-choice"]);
    const card = first?.lines.find((l) => l.field === "card");
    expect(card).toMatchObject({
      id: "fixture.add-choice.card",
      entryId: "fixture.add-choice",
      line: { de: `Probekarte ${item.params.a} und ${item.params.b}` },
    });
    expect(card?.line.tr).toMatch(new RegExp(`^Deneme kartı ${item.params.a} ve ${item.params.b}'`));
    // Every line of the item, spoken ones too, reaches the check; no placeholder is left.
    expect(first?.lines.map((l) => l.field)).toEqual(
      expect.arrayContaining(["bubble", "card", "hints.0", "steps.0.options.0.text", "steps.0.rightReaction", "steps.0.expectedSlips.0.reaction"]),
    );
    for (const input of items) for (const l of input.lines) expect(`${l.line.de}${l.line.tr}`).not.toMatch(/[{}]/);
    // The claim and the why step of pairs-choice are part of the item too.
    const pairs = items.find((i) => i.module.id === "pairs-choice");
    expect(pairs?.lines.map((l) => l.field)).toEqual(expect.arrayContaining(["steps.0.lines.0", "steps.2.prompt"]));
  });

  it("a check that fails for some seeds only names file, entry, band, seed and check code", () => {
    const result = compile(srcFrom({ [ADD]: [] }), { checks: [sevenCheck] });
    expect(result.ok).toBe(false);
    const errors = errorsOf(result);
    // One error per entry, band, check and field, naming the first seed that failed.
    expect(errors.map((e) => [e.code, e.entryId, e.band, e.field])).toEqual([
      ["STUB_SEVEN", "fixture.add-choice", "warmup", "card"],
      ["STUB_SEVEN", "fixture.add-choice", "climb", "card"],
    ]);
    const entry = entryOf(ADD);
    for (const error of errors) {
      expect(error.file).toMatch(/add-choice\.yaml$/);
      const seed = error.seed!;
      expect(TEST_DRAW_SEEDS).toContain(seed);
      expect(instantiate(entry, error.band as "warmup", seed).params.a).toBe(7);
      const earlier = TEST_DRAW_SEEDS.slice(0, TEST_DRAW_SEEDS.indexOf(seed));
      expect(earlier.every((s) => instantiate(entry, error.band as "warmup", s).params.a !== 7)).toBe(true);
      expect(error.message).toMatch(/and at \d+ more seeds/);
      expect(formatDiagnostic(error)).toMatch(
        new RegExp(`^error STUB_SEVEN in .*add-choice\\.yaml, entry fixture\\.add-choice, band ${error.band}, seed ${seed}, field card: `),
      );
    }
  });

  // The card's spoken form: a placeholder in any other spoken line is SPOKEN_NUMBER before any draw (task 0013).
  it("an unknown placeholder in a spoken line fails the build, naming the seed", () => {
    const result = compile(srcFrom({ [ADD]: [['card: { de: "Probekarte {a} und {b}",', 'card: { de: "Probekarte {a} und {b}", sayDe: "Probekarte {zzz}",']] }));
    expect(result.ok).toBe(false);
    const [error] = errorsOf(result);
    expect(error).toMatchObject({ entryId: "fixture.add-choice", band: "warmup", seed: TEST_DRAW_SEEDS[0], field: "card.sayDe" });
    expect(error?.message).toMatch(/unknown name in \{zzz\}/);
  });

  it("an item that cannot be built is an error naming entry, band and seed", () => {
    const result = compile(srcFrom({ [ADD]: [["distractors: [sum + 1]", "distractors: [0 - sum]"]] }));
    const [error] = errorsOf(result);
    expect(error).toMatchObject({ entryId: "fixture.add-choice", band: "warmup", seed: TEST_DRAW_SEEDS[0] });
    expect(error?.message).toMatch(/a card shows a whole number 0 or above/);
  });

  it("a band with fewer than RECENT_DRAWS + 1 distinct draws is a warning", () => {
    const narrow = compile(srcFrom({ [ADD]: [["warmup: { a: [2, 9], b: [2, 9] }", "warmup: { a: [2, 2], b: [4, 5] }"]] }));
    expect(errorsOf(narrow)).toEqual([]);
    const warnings = narrow.diagnostics.filter((d) => d.kind === "warning");
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ code: "NARROW_BAND", entryId: "fixture.add-choice", band: "warmup", field: "bands.warmup" });
    expect(warnings[0]?.message).toMatch(/only 2 different draws/);

    const enough = compile(srcFrom({ [ADD]: [["warmup: { a: [2, 9], b: [2, 9] }", "warmup: { a: [2, 2], b: [4, 7] }"]] }));
    expect(enough.diagnostics.filter((d) => d.kind === "warning")).toEqual([]);
  });

  it("every entry needs the fields an item is built from (no incomplete-entry reaches a build)", () => {
    const result = compile(srcFrom({ [ADD]: [["    purpose: training\n", ""], ["    step: do\n", ""]] }));
    expect(errorsOf(result).map((e) => [e.entryId, e.field])).toEqual([
      ["fixture.add-choice", "purpose"],
      ["fixture.add-choice", "step"],
    ]);
    expect(errorsOf(result)[0]?.message).toMatch(/an item needs it/);
  });

  it("an entry may name a fixture-* generator only where fixtures are allowed", () => {
    const refused = compile(srcFrom({ [PAIRS]: [] }));
    expect(errorsOf(refused).map((e) => [e.entryId, e.field])).toEqual([["fixture.pairs-choice", "generator"]]);
    expect(errorsOf(refused)[0]?.message).toMatch(/fixture-pairs.*content\/src/);
    expect(compile(srcFrom({ [PAIRS]: [] }), { allowFixtureGenerators: true }).ok).toBe(true);
  });
});

describe("names (task 0010: one rule in the schema and at draw time)", () => {
  it("__proto__ or constructor as a parameter, or a derived value named like a parameter, is an error", () => {
    const proto = compile(srcFrom({ [ADD]: [["      a: { int: band.a }", "      __proto__: { int: band.a }\n      a: { int: band.a }"]] }));
    expect(errorsOf(proto).map((e) => [e.entryId, e.field])).toEqual([["fixture.add-choice", "params.__proto__"]]);
    const ctor = compile(srcFrom({ [ADD]: [["      sum: a + b", "      sum: a + b\n      constructor: a"]] }));
    expect(errorsOf(ctor).map((e) => e.field)).toEqual(["derive.constructor"]);
    const same = compile(srcFrom({ [ADD]: [["      sum: a + b", "      sum: a + b\n      b: a + 1"]] }));
    expect(errorsOf(same).map((e) => e.field)).toEqual(["derive.b"]);
    expect(errorsOf(same)[0]?.message).toMatch(/b is a parameter/);
  });
});

describe("verified sets in the test draws", () => {
  const verifiers = { "toy-sum-is-ten": (entry: SetEntry) => Array.isArray(entry) && entry.reduce((s, n) => s + n, 0) === 10 };

  function withSets(edits: readonly (readonly [string, string])[] = []): string {
    const src = srcFrom({ "compiler/cases/set-choice.yaml": edits });
    mkdirSync(join(dirname(src), "sets"));
    for (const name of ["toy-good.json", "toy-broken.json"]) {
      copyFileSync(join(root, "content/fixtures/sets", name), join(dirname(src), "sets", name));
    }
    return src;
  }

  it("load from the sets folder beside the source folder, and fill a card with the picked list", () => {
    const seen: CheckInput[] = [];
    const result = compile(withSets(), { verifiers, checks: [recorder(seen)] });
    expect(errorsOf(result)).toEqual([]);
    const cards = seen.flatMap((i) => i.lines.filter((l) => i.item !== undefined && l.field === "card").map((l) => l.line.de));
    expect(cards.some((card) => /^Probekarte \d, \d und \d$/.test(card))).toBe(true);
  });

  it("a set with one wrong entry is an error naming the set, the wrong entry and the practice entry", () => {
    const result = compile(withSets([["set: toy-good", "set: toy-broken"]]), { verifiers });
    const [error] = errorsOf(result);
    expect(error).toMatchObject({ entryId: "set-choice.gen", field: "params.pair.set" });
    expect(error?.message).toMatch(/toy-broken.*\[3,6\].*index 2/);
  });

  it("a set name that is not a plain file name, or a missing set, is an error", () => {
    expect(errorsOf(compile(withSets([["set: toy-good", "set: ../sets/toy-good"]]), { verifiers }))[0]?.message).toMatch(/plain name/);
    expect(errorsOf(compile(withSets([["set: toy-good", "set: toy-none"]]), { verifiers }))[0]?.message).toMatch(/cannot read the set file .*toy-none\.json \(ENOENT\)/);
  });
});
