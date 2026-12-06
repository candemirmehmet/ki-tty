// Task 0022: the compiler type-checks a MULTI entry's card expressions statically (task 0008), and
// compiles the MULTI fixture of content/fixtures/practice/ with no error.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cardGenerators, instantiate, MULTI_SLIP_COLLISION } from "../../src/practice/index.ts";
import type { CardGenerator } from "../../src/practice/index.ts";
import { Module } from "../../src/schemas/story.ts";
import type { PracticeEntry } from "../../src/schemas/story.ts";
import type { Diagnostic } from "../../tools/content/compiler.ts";
import { showItem } from "../../tools/content/show.ts";
import { testDraws } from "../../tools/content/test-draws.ts";
import type { PracticeSource } from "../../tools/content/test-draws.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import { compile, root, srcFrom, srcWith, tempDir } from "./helpers.ts";

function errorsOf(result: ReturnType<typeof compile>) {
  return result.diagnostics.filter((d) => d.kind === "error");
}

describe("MULTI card expressions", () => {
  it("compiles the swap-multi fixture with no error", () => {
    const src = join(tempDir(), "src");
    mkdirSync(src);
    copyFileSync(join(root, "content/fixtures/practice/swap-multi.yaml"), join(src, "swap-multi.yaml"));
    const result = compile(src);
    expect(errorsOf(result)).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("reports each card expression of the wrong type and each name clash, by field", () => {
    const errors = errorsOf(compile(srcWith("cases/multi-types.yaml")));
    expect(errors.map((e) => e.field)).toEqual([
      "params.face",
      "cards.faces.a",
      "cards.constraints.0",
      "cards.faces.plus.belongs",
      "cards.faces.plus.props.same",
      "slips.0.answer",
    ]);
    expect(errors.find((e) => e.field === "cards.faces.plus.belongs")?.message).toMatch(/"a \+ 1" is a number; it must be yes or no/);
    expect(errors.find((e) => e.field === "cards.faces.plus.props.same")?.message).toMatch(/yes or no/);
  });
});

// Fix round of task 0022: card expressions are checked strictly, by name, against the card generator's
// declared values; the test draws build MULTI items; --show prints MULTI cards from the filled task.
const SWAP = "practice/swap-multi.yaml";

describe("MULTI names, checked before any draw", () => {
  it.each([
    ["a misspelt name in belongs", "belongs: a + b == b + a", "belongs: a + bb == bb + a", "cards.faces.plus.belongs", /Unknown name "bb"/],
    ["a misspelt name in a card constraint", "face != divide or", "face != divid or", "cards.constraints.0", /Unknown name "divid"/],
    ["a misspelt name in a slip", "face == minus", "face == minu", "slips.0.answer", /Unknown name "minu"/],
    ["a misspelt name in a prop", "props: { left: a,", "props: { left: aa,", "cards.faces.plus.props.left", /Unknown name "aa"/],
    ["a bare word as a prop", "sign: face }", "sign: plus }", "cards.faces.plus.props.sign", /"plus" is a bare word/],
    ["an unregistered card generator", "generator: face-cards", "generator: no-such-cards", "cards.generator", /not registered/],
    ["an unknown placeholder in a face text", 'de: "{a} + {b}"', 'de: "{a} + {zz}"', "cards.faces.plus.text.de", /\{zz\}/],
  ])("%s is an error", (_what, from, to, field, message) => {
    const result = compile(srcFrom({ [SWAP]: [[from, to]] }));
    const errors = errorsOf(result);
    expect(errors.map((e) => e.field)).toEqual([field]);
    expect(errors[0]?.message).toMatch(message);
  });

  it("refuses a word prop from a oneOf list holding a word that is not a name", () => {
    const result = compile(
      srcFrom({ [SWAP]: [["      b: { int: band.b }\n", '      b: { int: band.b }\n      w: { oneOf: ["zwei Wörter"] }\n'], ["sign: face }", "sign: w }"]] }),
    );
    expect(errorsOf(result).map((e) => e.field)).toEqual(["cards.faces.plus.props.sign"]);
  });

  it("refuses a card value the card generator declares under a parameter's name, before any draw", () => {
    // The shipped list is the one the compiler reads; this test file runs in its own worker.
    const registry = cardGenerators as Record<string, CardGenerator>;
    registry["test-values"] = { values: ["a"], draw: (_random, _band, faces) => faces.slice(0, 2).map((face) => ({ face, values: { a: 1 } })) };
    try {
      const errors = errorsOf(compile(srcFrom({ [SWAP]: [["generator: face-cards", "generator: test-values"]] })));
      expect(errors.map((e) => [e.field, e.message])).toContainEqual(["cards.generator", expect.stringMatching(/value a, which is also a parameter or derived name/)]);
    } finally {
      delete registry["test-values"];
    }
  });

  it("lets card expressions name what a named generator gives, which is known only per draw", () => {
    const result = compile(
      srcFrom({
        [SWAP]: [
          ["    checker: MULTI\n", "    checker: MULTI\n    generator: fixture-pairs\n"],
          ["warmup: { a: [2, 9], b: [2, 9], cards: [3, 4] }", "warmup: { a: [2, 9], b: [2, 9], cards: [3, 4], pair: [2, 9] }"],
          ["climb: { a: [2, 20], b: [2, 20], cards: [3, 4] }", "climb: { a: [2, 20], b: [2, 20], cards: [3, 4], pair: [2, 9] }"],
          ["belongs: a + b == b + a", "belongs: first + b == b + first"],
        ],
      }),
      { allowFixtureGenerators: true },
    );
    expect(errorsOf(result)).toEqual([]);
  });

  it("refuses a fixture card generator in content/src/, where the test draws read cards.generator", () => {
    const module = Module.parse(readYamlFile(join(root, "content/fixtures", SWAP)));
    const [entry] = module.entries;
    if (entry?.kind !== "practice" || entry.cards === undefined) throw new Error("no MULTI entry");
    const named = { ...module, entries: [{ ...entry, cards: { ...entry.cards, generator: "fixture-cards" } }] };
    const diagnostics: Diagnostic[] = [];
    testDraws("swap-multi.yaml", named, { checks: [], setsDir: tempDir(), allowFixtureGenerators: false }, diagnostics);
    expect(diagnostics.map((d) => [d.field, d.message])).toEqual([["cards.generator", expect.stringMatching(/fixture generator/)]]);
  });
});

describe("MULTI test draws", () => {
  it("build MULTI items and report a draw-time error with band and seed: a fraction prop", () => {
    const errors = errorsOf(compile(srcFrom({ [SWAP]: [["props: { left: a,", "props: { left: a / b,"]] })));
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toMatchObject({ entryId: "fixture.swap-multi", band: "warmup" });
    expect(errors[0]?.seed).toEqual(expect.any(Number));
    expect(errors[0]?.message).toMatch(/left/);
  });

  it("report a MULTI rejection that no draw passes", () => {
    const errors = errorsOf(compile(srcFrom({ [SWAP]: [["face == plus or face == times or face == minus", "face == plus or face == times"]] })));
    expect(errors[0]?.message).toContain(MULTI_SLIP_COLLISION);
  });

  it("ask the same required fields as instantiate, by checker", () => {
    const errors = errorsOf(compile(srcFrom({ "practice/add-choice.yaml": [["checker: CHOICE", "checker: ORDER"]] })));
    expect(errors.map((e) => [e.field, e.message])).toEqual([["checker", expect.stringMatching(/ORDER are not built yet/)]]);
  });
});

/** The test-drawn source of a MULTI entry, as the compiler makes it (with its ranges, task 0011). */
function sourceOf(entry: PracticeEntry): PracticeSource {
  const module = Module.parse(readYamlFile(join(root, "content/fixtures", SWAP)));
  const diagnostics: Diagnostic[] = [];
  const [source] = testDraws(SWAP, { ...module, entries: [entry] }, { checks: [], setsDir: tempDir(), allowFixtureGenerators: true }, diagnostics);
  expect(diagnostics).toEqual([]);
  if (source === undefined) throw new Error("no test-drawn source");
  return source;
}

describe("--show of a MULTI item", () => {
  it("prints the cards from the filled task", () => {
    const [raw] = Module.parse(readYamlFile(join(root, "content/fixtures", SWAP))).entries;
    if (raw?.kind !== "practice" || raw.cards === undefined) throw new Error("no MULTI entry");
    const plus = raw.cards.faces.plus;
    if (plus === undefined) throw new Error("no plus face");
    const entry = { ...raw, cards: { ...raw.cards, faces: { ...raw.cards.faces, plus: { ...plus, text: { ...plus.text, de: "{a} {tr:artı} {b}" } } } } };
    const text = showItem(sourceOf(entry), "warmup", 1);
    const cards = text.split("\n").find((line) => line.startsWith("cards: ")) ?? "";
    expect(cards).toMatch(/card-1 /);
    expect(cards).not.toContain("{");
    const answer = text.split("\n").find((line) => line.startsWith("answer: ")) ?? "";
    expect(answer).toMatch(/^answer: \[[^{]+\]$/);
  });

  it("labels each slip with its own expression when an earlier slip picks no card and is left out", () => {
    const [raw] = Module.parse(readYamlFile(join(root, "content/fixtures", SWAP))).entries;
    if (raw?.kind !== "practice") throw new Error("no practice entry");
    const slip = (answer: string) => ({ answer, reaction: { de: `Probe ${answer}`, tr: `Deneme ${answer}` } });
    const entry = { ...raw, slips: [slip("face == divide"), slip("face == minus")] };
    const source = sourceOf(entry);
    const seen = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const item = instantiate(entry, "warmup", seed);
      const step = item.task.steps.find((s) => "check" in s);
      const signs = Object.values((step?.props?.cards ?? {}) as Record<string, { sign: string }>).map((p) => p.sign);
      const { a, b } = item.params as { a: number; b: number };
      const expected = [
        ...(signs.includes("divide") ? [`[${a} : ${b}] (face == divide)`] : []),
        ...(signs.includes("minus") ? [`[${a} − ${b}] (face == minus)`] : []),
      ];
      const text = showItem(source, "warmup", seed);
      expect(text.split("\n").find((line) => line.startsWith("slips: "))).toBe(`slips: ${expected.length === 0 ? "none" : expected.join(", ")}`);
      seen.add(`${signs.includes("divide")} ${signs.includes("minus")}`);
    }
    // Both slips shown, and the minus slip shown alone after a left-out divide slip.
    expect(seen).toContain("true true");
    expect(seen).toContain("false true");
  });
});

// The merge with task 0011: a MULTI module gets a review sheet that names its cards' rules. The full
// MULTI layout of the sheet is task 0023.
describe("the review sheet of a MULTI module", () => {
  it("compiles the MULTI fixture and states the answer key of its cards", () => {
    const result = compile(srcFrom({ [SWAP]: [] }));
    expect(errorsOf(result)).toEqual([]);
    const sheet = readFileSync(join(result.out, "review", "swap-multi.md"), "utf8");
    expect(sheet).not.toContain("[object Object]");
    const derived = sheet.slice(sheet.indexOf("#### Derived values"), sheet.indexOf("#### Ranges over the test draws"));
    expect(derived.split("\n").filter((line) => line.startsWith("- "))).toEqual([
      "- `total = a + b`",
      "- Answer: every card whose face's belongs holds; the cards come from the card generator `face-cards`",
      "- Face `plus` belongs when: `a + b == b + a`",
      "- Face `times` belongs when: `a * b == b * a`",
      "- Face `minus` belongs when: `a - b == b - a`",
      "- Face `divide` belongs when: `a / b == b / a`",
      "- Card constraint: `face != divide or whole(a / b)`",
      "- Slip 1: `face == plus or face == times or face == minus`",
    ]);
    // Each sample lists only the item's own cards; face templates of cards it did not draw stay in the tables above.
    expect(sheet).not.toMatch(/^\| `fixture\.swap-multi\.cards\.faces\.\w+\.text` \| \d/m);
  });
});
