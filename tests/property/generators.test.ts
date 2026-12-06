// Task 0010 (plan 0001 section 4): every practice entry of the folders the compiler must accept is
// drawn 1,000 times per band and each item is checked against the entry and against an oracle in
// tests/oracles/<generator-id>.ts, worked out apart from the entry's expressions. The content checks
// on each item's text run in the compiler (tests/compiler/test-draws.test.ts).
// content/fixtures/draw/ (draw-only entries of task 0004) and content/fixtures/compiler/cases/
// (deliberately broken compiler inputs) hold no playable generator, so they are not searched.
import { existsSync, globSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { checkerFor } from "../../src/engine/checkers/index.ts";
import { evaluate, parse } from "../../src/engine/expr/index.ts";
import type { Params } from "../../src/engine/expr/index.ts";
import { instantiate } from "../../src/practice/index.ts";
import type { PracticeItem } from "../../src/practice/index.ts";
import { Level, Module, UI_MODULE_ID } from "../../src/schemas/story.ts";
import type { PracticeEntry, Step } from "../../src/schemas/story.ts";
import { TEST_DRAW_SEEDS } from "../../tools/content/test-draws.ts";
import { readYamlFile } from "../../tools/content/yaml.ts";
import type { DrawnParams, Oracle } from "../helpers/oracle.ts";

const root = resolve(import.meta.dirname, "../..");
const GENERATOR_FOLDERS = ["content/src", "content/fixtures/practice", "content/fixtures/compiler/good"];

const generators: { file: string; entry: PracticeEntry }[] = GENERATOR_FOLDERS.flatMap((folder) =>
  globSync(`${folder}/**/*.yaml`, { cwd: root })
    .sort()
    .flatMap((file) => {
      const raw = readYamlFile(join(root, file)) as { id?: unknown };
      // The ui module (task 0015) has lines and no entries, so no generators.
      if (raw.id === UI_MODULE_ID) return [];
      const module = Module.parse(raw);
      return module.entries.flatMap((entry) => (entry.kind === "practice" ? [{ file, entry }] : []));
    }),
);

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

function answerStep(item: PracticeItem): AnswerStep {
  const step = item.task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (step === undefined) throw new Error("no answer step");
  return step;
}

function symbolsOf(entry: PracticeEntry): string[] {
  return Object.values(entry.params ?? {}).flatMap((p) => ("oneOf" in p ? p.oneOf.filter((v) => typeof v === "string") : []));
}

function value(source: string, scope: Params, symbols: readonly string[]): number | boolean {
  const parsed = parse(source);
  if (!parsed.ok) throw parsed.error;
  return evaluate(parsed.tree, scope, symbols);
}

function scalars(params: DrawnParams): Params {
  return Object.fromEntries(Object.entries(params).filter((pair): pair is [string, number | string] => typeof pair[1] !== "object"));
}

async function oracleOf(id: string): Promise<Oracle | undefined> {
  const file = join(root, "tests/oracles", `${id}.ts`);
  if (!existsSync(file)) return undefined;
  return ((await import(pathToFileURL(file).href)) as { oracle: Oracle }).oracle;
}

describe("practice generators", () => {
  it("are found in the fixture folders", () => {
    expect(generators.map((g) => g.entry.id)).toEqual(expect.arrayContaining(["fixture.add-choice", "fixture.pairs-choice"]));
  });

  it("draw at least 1,000 items per band", () => {
    expect(TEST_DRAW_SEEDS.length).toBeGreaterThanOrEqual(1000);
    expect(new Set(TEST_DRAW_SEEDS).size).toBe(TEST_DRAW_SEEDS.length);
  });
});

describe.each(generators)("$entry.id ($file)", ({ entry }) => {
  const bands = Level.options.filter((level) => entry.bands[level] !== undefined);
  const symbols = symbolsOf(entry);

  it("has an oracle in tests/oracles/", async () => {
    const oracle = await oracleOf(entry.id);
    expect(oracle, `tests/oracles/${entry.id}.ts is missing`).toBeDefined();
    if (entry.claim !== undefined) expect(oracle?.claimHolds, "the entry has a claim, so its oracle needs claimHolds").toBeDefined();
    if (entry.generator !== undefined) expect(oracle?.inBand, "the entry names a generator, so its oracle needs inBand").toBeDefined();
    if (entry.checker === "MULTI") expect(oracle?.cardBelongs, "a MULTI entry's oracle needs cardBelongs").toBeDefined();
    else expect(oracle?.answer, "a CHOICE entry's oracle needs answer").toBeDefined();
  });

  it.each(bands)("holds for every item of band %s", async (band) => {
    const oracle = await oracleOf(entry.id);
    if (oracle === undefined) return expect.fail(`tests/oracles/${entry.id}.ts is missing`);
    const ranges = entry.bands[band] ?? {};
    for (const seed of TEST_DRAW_SEEDS) {
      const at = `${entry.id}, band ${band}, seed ${seed}`;
      const item = instantiate(entry, band, seed);
      const scope = scalars(item.params);

      for (const source of entry.constraints) {
        if (value(source, scope, symbols) !== true) expect.fail(`${at}: the constraint "${source}" does not hold`);
      }
      for (const [name, param] of Object.entries(entry.params ?? {})) {
        if (!("int" in param)) continue;
        const [min, max] = ranges[param.int.slice("band.".length)] ?? [Number.NaN, Number.NaN];
        const drawn = item.params[name];
        if (typeof drawn !== "number" || drawn < min || drawn > max) expect.fail(`${at}: ${name} = ${String(drawn)} is not in [${min}, ${max}]`);
      }
      if (oracle.inBand !== undefined && !oracle.inBand(item.params, ranges)) {
        expect.fail(`${at}: the generator's values ${JSON.stringify(item.params)} are not in the band`);
      }

      const step = answerStep(item);
      if (entry.checker === "MULTI") {
        checkMulti(at, step, item, oracle);
      } else {
        checkChoice(at, entry, step, item, oracle, { ...scope, ...derivedOf(entry, scope, symbols) }, symbols);
      }

      if (entry.claim !== undefined) {
        const holds: boolean | undefined = oracle.claimHolds?.(item.params);
        if (step.kittyWrong !== !holds) expect.fail(`${at}: kittyWrong is ${String(step.kittyWrong)}, but the claim holds: ${String(holds)}`);
      }
    }
  });
});

// Derived values are worked out here from the drawn parameters; the item's values hold only what its
// lines show (task 0022).
function derivedOf(entry: PracticeEntry, scope: Params, symbols: readonly string[]): Params {
  return Object.fromEntries(Object.entries(entry.derive).map(([name, source]) => [name, value(source, scope, symbols)]));
}

function checkChoice(at: string, entry: PracticeEntry, step: AnswerStep, item: PracticeItem, oracle: Oracle, scope: Params, symbols: readonly string[]): void {
  const answer = value(entry.answer ?? "", scope, symbols);
  const expected = oracle.answer?.(item.params);
  if (expected === undefined) return expect.fail(`${at}: the oracle has no answer`);
  if (answer !== expected) expect.fail(`${at}: the entry's answer is ${String(answer)}, the oracle's ${expected}`);

  const cardOf = new Map((step.options ?? []).map((o) => [o.id, Number(o.text.de)]));
  const right = [...cardOf].filter(([, n]) => n === expected).map(([id]) => id);
  if (right.length !== 1) expect.fail(`${at}: ${right.length} cards show the answer ${expected}`);
  const checker = checkerFor(step.check.type);
  if (checker(right[0]!, step).kind !== "right") expect.fail(`${at}: the checker does not take the card showing ${expected}`);

  const slips = (step.expectedSlips ?? []).map((slip) => cardOf.get(String(slip.answer)));
  if (new Set([expected, ...slips]).size !== slips.length + 1) {
    expect.fail(`${at}: a slip ${JSON.stringify(slips)} equals the answer ${expected} or another slip`);
  }
}

// A MULTI item: the oracle names the right cards from each card as shown; the checker takes exactly
// that set; the cards differ; each slip is a set of cards, not empty, unlike the right set and the others.
function checkMulti(at: string, step: AnswerStep, item: PracticeItem, oracle: Oracle): void {
  if (step.check.type !== "MULTI") return expect.fail(`${at}: a MULTI entry gave a ${step.check.type} step`);
  const props = (step.props?.cards ?? {}) as Record<string, Readonly<Record<string, unknown>>>;
  const options = step.options ?? [];
  const right = options.filter((o) => oracle.cardBelongs?.({ text: o.text, props: props[o.id] ?? {} }, item.params)).map((o) => o.id);
  if (right.length === 0) expect.fail(`${at}: no card belongs`);
  if (JSON.stringify(step.check.correct) !== JSON.stringify(right)) {
    expect.fail(`${at}: the item's right cards are ${JSON.stringify(step.check.correct)}, the oracle's ${JSON.stringify(right)}`);
  }
  if (checkerFor("MULTI")(right, step).kind !== "right") expect.fail(`${at}: the checker does not take the right cards`);
  for (const lang of ["de", "tr"] as const) {
    const texts = options.map((o) => o.text[lang]);
    if (new Set(texts).size !== texts.length) expect.fail(`${at}: two cards show the same text ${JSON.stringify(texts)}`);
  }
  const sets = [right, ...(step.expectedSlips ?? []).map((slip) => [slip.answer].flat().map(String).sort())].map((ids) => ids.join(","));
  if (sets.slice(1).some((ids) => ids === "")) expect.fail(`${at}: a slip picks no card`);
  if (new Set(sets).size !== sets.length) expect.fail(`${at}: a slip set equals the right set or another slip set: ${JSON.stringify(sets)}`);
}
