// Task 0022: MULTI practice items. The cards come from a named card generator; each card shows its
// face's text template filled from the draw, belongs when its face's `belongs` holds, and hands the
// widget the props its face names. Slips are card sets, one yes/no expression per card.
import { describe, expect, it } from "vitest";
import {
  CARD_COLLISION,
  cardGenerators,
  createRandom,
  instantiate,
  MAX_DRAW_ATTEMPTS,
  MULTI_SLIP_COLLISION,
  NO_RIGHT_CARD,
  PracticeError,
} from "../../src/practice/index.ts";
import type { CardGenerator, PracticeItem } from "../../src/practice/index.ts";
import { PracticeEntry, Task } from "../../src/schemas/story.ts";
import type { Step } from "../../src/schemas/story.ts";
import { practiceFixture } from "../helpers/practice-fixtures.ts";

const swap = practiceFixture("swap-multi");
const add = practiceFixture("add-choice");
const seeds = [0, 1, 2, 3, 42, 1234, 99999, 0xffffffff];
const SIGNS: Record<string, string> = { plus: "+", times: "×", minus: "−", divide: ":" };

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

function answerStep(item: PracticeItem): AnswerStep {
  const step = item.task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (step === undefined) throw new Error("no answer step");
  return step;
}

function multi(item: PracticeItem): { correct: string[]; step: AnswerStep } {
  const step = answerStep(item);
  if (step.check.type !== "MULTI") throw new Error("a MULTI step");
  return { correct: step.check.correct, step };
}

function num(value: unknown): number {
  if (typeof value !== "number") throw new Error(`${String(value)} is not a number`);
  return value;
}

function errorOf(run: () => unknown): PracticeError {
  try {
    run();
  } catch (error) {
    if (error instanceof PracticeError) return error;
    throw error;
  }
  throw new Error("expected a PracticeError");
}

/** The face of each card, read back from its props. */
function faces(step: AnswerStep): Map<string, string> {
  const cards = (step.props?.cards ?? {}) as Record<string, { sign: string }>;
  return new Map(Object.entries(cards).map(([id, props]) => [id, props.sign]));
}

/** An entry derived from the fixture, still valid under the schema. */
function variant(change: (entry: PracticeEntry) => object): PracticeEntry {
  return PracticeEntry.parse(change(structuredClone(swap)));
}

describe("MULTI items", () => {
  it("gives a task that passes the schema, with three or four cards, for every band and seed", () => {
    for (const band of ["warmup", "climb"] as const) {
      for (const seed of seeds) {
        const item = instantiate(swap, band, seed);
        expect(Task.safeParse(item.task).error?.issues).toBeUndefined();
        const { step } = multi(item);
        expect([3, 4]).toContain(step.options?.length);
        expect(step.options?.map((o) => o.id)).toEqual(step.options?.map((_, i) => `card-${i + 1}`));
      }
    }
  });

  it("fills each card's text template from the draw in both languages, spoken forms included", () => {
    const item = instantiate(swap, "climb", 42);
    const a = num(item.params.a);
    const b = num(item.params.b);
    const { step } = multi(item);
    const byId = faces(step);
    for (const option of step.options ?? []) {
      const face = byId.get(option.id) ?? "";
      const sign = SIGNS[face];
      expect(option.text.de).toBe(`${a} ${sign} ${b}`);
      expect(option.text.tr).toBe(`${a} ${sign} ${b}`);
      expect(option.text.sayDe).toMatch(new RegExp(`^${a} \\D+ ${b}$`));
      expect(option.text.sayTr).toMatch(new RegExp(`^${a} \\D+ ${b}$`));
    }
  });

  it("marks right exactly the cards whose belongs holds: plus and times", () => {
    for (const seed of seeds) {
      const { correct, step } = multi(instantiate(swap, "warmup", seed));
      const byId = faces(step);
      const expected = [...byId].filter(([, face]) => face === "plus" || face === "times").map(([id]) => id);
      expect(correct).toEqual(expected);
      expect(correct.length).toBeGreaterThan(0);
    }
  });

  it("stores the slip as the card set its expression picks, with its own reaction", () => {
    for (const seed of seeds) {
      const { step } = multi(instantiate(swap, "warmup", seed));
      const byId = faces(step);
      const chosen = [...byId].filter(([, face]) => face !== "divide").map(([id]) => id);
      expect(step.expectedSlips).toEqual([{ answer: chosen, reaction: swap.slips[0]?.reaction }]);
    }
  });

  it("hands the widget each card's props from the draw, keyed by card id", () => {
    const item = instantiate(swap, "warmup", 3);
    const { step } = multi(item);
    const cards = step.props?.cards as Record<string, unknown>;
    expect(Object.keys(cards)).toEqual(step.options?.map((o) => o.id));
    for (const props of Object.values(cards)) {
      expect(props).toEqual({ left: item.params.a, right: item.params.b, sign: expect.any(String) });
    }
  });

  it("shuffles the cards by the seed, so an id never shows which cards belong", () => {
    const places = new Set<string>();
    for (let seed = 0; seed < 200; seed++) places.add(multi(instantiate(swap, "warmup", seed)).correct.join(","));
    expect(places.size).toBeGreaterThan(4);
  });

  it("is the same item for the same entry, band and seed", () => {
    for (const seed of seeds) expect(instantiate(swap, "climb", seed)).toEqual(instantiate(swap, "climb", seed));
  });

  it("never gives two cards with the same text", () => {
    for (let seed = 0; seed < 300; seed++) {
      const texts = (multi(instantiate(swap, "warmup", seed)).step.options ?? []).map((o) => o.text.de);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });

  it("leaves out a slip whose expression picks no card in this draw", () => {
    const entry = variant((e) => ({
      ...e,
      slips: [{ answer: "face == divide", reaction: { de: "Probe geteilt", tr: "Deneme bölü" } }],
    }));
    const lengths = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
      const { step } = multi(instantiate(entry, "warmup", seed));
      const divide = [...faces(step)].filter(([, face]) => face === "divide").map(([id]) => id);
      expect(step.expectedSlips ?? []).toEqual(divide.length === 0 ? [] : [{ answer: divide, reaction: expect.anything() }]);
      lengths.add(divide.length);
    }
    expect([...lengths].sort()).toEqual([0, 1]);
  });
});

describe("rejected MULTI draws count toward the cap", () => {
  // Without the divide face and its card constraint, so the rejection tested is the one most counted.
  const variant = (change: (entry: PracticeEntry) => object): PracticeEntry =>
    PracticeEntry.parse(
      change({
        ...structuredClone(swap),
        bands: { warmup: { a: [2, 9], b: [2, 9], cards: [3, 3] } },
        cards: { generator: "face-cards", faces: { plus: swap.cards?.faces.plus, times: swap.cards?.faces.times, minus: swap.cards?.faces.minus } },
      } as PracticeEntry),
    );
  const cap = (entry: PracticeEntry) => errorOf(() => instantiate(entry, "warmup", 1));
  const total = (error: PracticeError) => (error.rejections ?? []).reduce((sum, r) => sum + r.count, 0);

  it("rejects a draw where two cards show the same text", () => {
    const entry = variant((e) => {
      const faces = e.cards?.faces ?? {};
      return { ...e, slips: [], cards: { ...e.cards, faces: { plus: faces.plus, again: faces.plus, times: faces.times } } };
    });
    const error = cap(entry);
    expect(error.kind).toBe("rejection-cap");
    expect(error.constraint).toBe(CARD_COLLISION);
    expect(total(error)).toBe(MAX_DRAW_ATTEMPTS);
  });

  it("rejects a draw where a slip set equals the right set", () => {
    const error = cap(
      variant((e) => ({ ...e, slips: [{ answer: "face == plus or face == times", reaction: { de: "x", tr: "y" } }] })),
    );
    expect(error.constraint).toBe(MULTI_SLIP_COLLISION);
    expect(total(error)).toBe(MAX_DRAW_ATTEMPTS);
  });

  it("rejects a draw where two slip sets are equal", () => {
    // Every card, twice: never empty, and never the right set, since the minus card is always drawn.
    const slip = { answer: "a == a", reaction: { de: "x", tr: "y" } };
    const error = cap(variant((e) => ({ ...e, slips: [slip, { ...slip, answer: "b == b" }] })));
    expect(error.constraint).toBe(MULTI_SLIP_COLLISION);
  });

  it("rejects a draw where no card belongs", () => {
    const entry = variant((e) => ({
      ...e,
      cards: {
        ...e.cards,
        faces: Object.fromEntries(Object.entries(e.cards?.faces ?? {}).map(([name, face]) => [name, { ...face, belongs: "a == b" }])),
      },
    }));
    const error = cap(entry);
    expect(error.constraint).toBe(NO_RIGHT_CARD);
    expect(total(error)).toBe(MAX_DRAW_ATTEMPTS);
  });

  it("lists a card constraint by its text, with the entry's own constraints", () => {
    const entry = variant((e) => ({ ...e, cards: { ...e.cards, constraints: ["face == minus"] } }));
    const error = cap(entry);
    expect(error.constraint).toBe("face == minus");
    expect(error.rejections?.map((r) => r.constraint)).toEqual(
      expect.arrayContaining(["a != b", "face == minus", CARD_COLLISION, NO_RIGHT_CARD, MULTI_SLIP_COLLISION]),
    );
    expect(total(error)).toBe(MAX_DRAW_ATTEMPTS);
  });
});

describe("the values handed to the runner", () => {
  it("hold only the names the item's lines use", () => {
    const item = instantiate(swap, "warmup", 5);
    expect(item.values).toEqual({ a: item.params.a, b: item.params.b });
    expect(item.values).not.toHaveProperty("total");
  });

  it("leave out a CHOICE item's right number when no line shows it", () => {
    const item = instantiate(add, "warmup", 5);
    expect(item.values).toEqual({ a: item.params.a, b: item.params.b });
    expect(item.values).not.toHaveProperty("sum");
  });

  it("are empty when no line has a placeholder", () => {
    const item = instantiate(variant((e) => ({ ...e, card: { de: "Probekarte", tr: "Deneme kartı" } })), "warmup", 5);
    expect(item.values).toEqual({});
  });
});

describe("the card generator", () => {
  // Declares every value name its cards carry, so each case below fails for its own reason only.
  const testCards = (cards: unknown, values?: readonly string[]): CardGenerator => ({
    values: values ?? [...new Set((Array.isArray(cards) ? cards : []).flatMap((card: { values?: object }) => Object.keys(card.values ?? {})))],
    draw: () => cards as ReturnType<CardGenerator["draw"]>,
  });
  const withGenerator = (generator: CardGenerator) => ({
    cardGenerators: { ...cardGenerators, "face-cards": generator },
  });
  const fails = (cards: unknown, values?: readonly string[]) =>
    errorOf(() => instantiate(swap, "warmup", 1, withGenerator(testCards(cards, values))));

  it("face-cards picks a count from the band range cards of different faces, in a seeded order", () => {
    const faceCards = cardGenerators["face-cards"];
    if (faceCards === undefined) throw new Error("face-cards is registered");
    expect(faceCards.values).toEqual([]);
    const counts = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      const cards = faceCards.draw(createRandom(seed), { cards: [2, 3] }, ["p", "q", "r", "s"]);
      counts.add(cards.length);
      expect(new Set(cards.map((c) => c.face)).size).toBe(cards.length);
      for (const card of cards) expect(card.values).toEqual({});
    }
    expect([...counts].sort()).toEqual([2, 3]);
  });

  it.each([
    ["no range cards", {}],
    ["more cards than faces", { cards: [5, 5] as const }],
    ["fewer than two cards", { cards: [1, 2] as const }],
  ])("face-cards refuses a band with %s", (_what, band) => {
    expect(() => cardGenerators["face-cards"]?.draw(createRandom(1), band, ["p", "q"])).toThrow(PracticeError);
  });

  it("gives each card's own values to its text, belongs and props", () => {
    const perCard: CardGenerator = {
      values: ["c"],
      draw: (random) => [
        { face: "plus", values: { c: random.int(30, 39) } },
        { face: "minus", values: { c: random.int(40, 49) } },
      ],
    };
    const entry = variant((e) => ({
      ...e,
      cards: {
        generator: "per-card",
        faces: {
          plus: { text: { de: "{c} gross", tr: "{c} büyük" }, belongs: "c < 40", props: { value: "c + 1" } },
          minus: { text: { de: "{c} klein", tr: "{c} küçük" }, belongs: "c < 40", props: { value: "c + 1" } },
        },
      },
      slips: [],
    }));
    const { step, correct } = multi(instantiate(entry, "warmup", 9, { cardGenerators: { "per-card": perCard } }));
    const big = step.options?.find((o) => o.text.de.endsWith("gross"));
    expect(correct).toEqual([big?.id]);
    const value = Number(big?.text.de.split(" ")[0]);
    expect((step.props?.cards as Record<string, unknown>)[big?.id ?? ""]).toEqual({ value: value + 1 });
  });

  it.each([
    ["a face the entry does not have", [{ face: "nope", values: {} }, { face: "plus", values: {} }]],
    ["fewer than two cards", [{ face: "plus", values: {} }]],
    ["a value that is not a whole number", [{ face: "plus", values: { c: 1.5 } }, { face: "minus", values: {} }]],
    ["a value named like a parameter", [{ face: "plus", values: { a: 1 } }, { face: "minus", values: {} }]],
    ["a value named face", [{ face: "plus", values: { face: 1 } }, { face: "minus", values: {} }]],
    ["a value named __proto__", [{ face: "plus", values: JSON.parse('{"__proto__": 1}') }, { face: "minus", values: {} }]],
    ["a value named constructor", [{ face: "plus", values: { constructor: 1 } }, { face: "minus", values: {} }]],
    ["no list", { face: "plus" }],
    ["a value it does not declare", [{ face: "plus", values: { c: 1 } }, { face: "minus", values: { c: 2 } }], []],
    ["a declared value left out", [{ face: "plus", values: { c: 1 } }, { face: "minus", values: {} }], ["c"]],
  ])("refuses a card generator output with %s", (_what, cards, values?: readonly string[]) => {
    const error = fails(cards, values);
    expect(error.kind).toBe("generator-output");
    expect(error.entryId).toBe("fixture.swap-multi");
    expect(Object.prototype).not.toHaveProperty("c");
  });

  it("refuses a card generator that is not registered", () => {
    const entry = variant((e) => ({ ...e, cards: { ...e.cards, generator: "nope" } }));
    expect(errorOf(() => instantiate(entry, "warmup", 1)).kind).toBe("unknown-generator");
  });
});

describe("MULTI entries that cannot become an item", () => {
  it("refuses a MULTI entry without cards, naming what is missing", () => {
    const { cards: _cards, ...rest } = swap;
    const error = errorOf(() => instantiate(rest as PracticeEntry, "warmup", 1));
    expect(error.kind).toBe("incomplete-entry");
    expect(error.message).toMatch(/cards/);
  });

  it("still refuses other checkers", () => {
    expect(errorOf(() => instantiate({ ...swap, checker: "NUM" }, "warmup", 1)).kind).toBe("unsupported-checker");
  });

  it("refuses a card text with a name the draw does not have", () => {
    const entry = variant((e) => ({
      ...e,
      cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...e.cards?.faces.plus, text: { de: "{zz}", tr: "{zz}" } } } },
    }));
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("card-value");
    expect(error.message).toMatch(/\{zz\}/);
  });

  it("refuses a prop that is yes or no, which could tell which cards belong", () => {
    const entry = variant((e) => ({
      ...e,
      cards: {
        ...e.cards,
        faces: { ...e.cards?.faces, plus: { ...e.cards?.faces.plus, props: { same: "a + b == b + a" } } },
      },
    }));
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("card-value");
    expect(error.message).toMatch(/same/);
  });
});

describe("the schema for MULTI entries", () => {
  it("accepts the fixture", () => {
    expect(PracticeEntry.safeParse(swap).error?.issues).toBeUndefined();
  });

  it.each([
    ["cards on a CHOICE entry", { ...add, cards: swap.cards }, "cards"],
    ["an answer on a MULTI entry", { ...swap, answer: "a" }, "answer"],
    ["distractors on a MULTI entry", { ...swap, distractors: ["a"] }, "distractors"],
    ["an unknown key in a face", { ...swap, cards: { ...swap.cards, faces: { plus: { ...swap.cards?.faces.plus, colour: "red" } } } }, "cards"],
    ["no faces", { ...swap, cards: { ...swap.cards, faces: {} } }, "cards"],
    ["a face named tr", { ...swap, cards: { ...swap.cards, faces: { tr: swap.cards?.faces.plus } } }, "cards"],
  ])("refuses %s", (_what, entry, path) => {
    const result = PracticeEntry.safeParse(entry);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => String(i.path[0]))).toContain(path);
  });
});

describe("fix round of task 0022", () => {
  const withPlusProps = (props: Record<string, string>, change: (e: PracticeEntry) => object = (e) => e) =>
    variant((e) => {
      const changed = change(e) as PracticeEntry;
      return {
        ...changed,
        cards: { ...changed.cards, faces: { ...changed.cards?.faces, plus: { ...changed.cards?.faces.plus, props } } },
      };
    });

  it("refuses a prop that is not a whole number, like a derived value", () => {
    const entry = withPlusProps({ half: "a / b" });
    // a != b, so a / b is a fraction for most draws; every seed that gives one fails.
    const error = errorOf(() => {
      for (let seed = 0; seed < 50; seed++) instantiate(entry, "warmup", seed);
    });
    expect(error.kind).toBe("card-value");
    expect(error.message).toMatch(/half/);
    expect(error.message).toMatch(/whole number/);
  });

  it("keeps a whole negative prop, such as a swapped minus result", () => {
    const item = instantiate(withPlusProps({ back: "b - a" }), "warmup", 1);
    const props = Object.values(multi(item).step.props?.cards as Record<string, { back?: number }>).find((p) => p.back !== undefined);
    expect(props?.back).toBe(num(item.params.b) - num(item.params.a));
  });

  it("refuses a word prop that is not a name, so no free text reaches the widget", () => {
    const entry = withPlusProps({ word: "w" }, (e) => ({ ...e, params: { ...e.params, w: { oneOf: ["zwei Wörter"] } } }));
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("card-value");
    expect(error.message).toMatch(/word/);
  });

  it("passes a word prop that is a name", () => {
    const entry = withPlusProps({ word: "w" }, (e) => ({ ...e, params: { ...e.params, w: { oneOf: ["calm"] } } }));
    const props = Object.values(multi(instantiate(entry, "warmup", 1)).step.props?.cards as Record<string, { word?: string }>);
    expect(props.map((p) => p.word)).toContain("calm");
  });

  it("refuses a named generator output called face in an entry with cards", () => {
    const entry = variant((e) => ({ ...e, generator: "face-out" }));
    const error = errorOf(() => instantiate(entry, "warmup", 1, { generators: { "face-out": () => ({ face: 3 }) } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toMatch(/face/);
  });

  it.each([
    ["a face named __proto__", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: JSON.parse(`{"__proto__": ${JSON.stringify(e.cards?.faces.plus)}}`) } }), "cards"],
    [
      "a prop named __proto__",
      (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...e.cards?.faces.plus, props: JSON.parse('{"__proto__": "a"}') } } } }),
      "cards",
    ],
    ["a band range named __proto__", (e: PracticeEntry) => ({ ...e, bands: { warmup: JSON.parse('{"a": [2, 9], "b": [2, 9], "cards": [3, 4], "__proto__": [1, 2]}') } }), "bands"],
    ["an int parameter from band.constructor", (e: PracticeEntry) => ({ ...e, params: { ...e.params, c: { int: "band.constructor" } } }), "params"],
    ["a cards range below 2", (e: PracticeEntry) => ({ ...e, bands: { ...e.bands, warmup: { a: [2, 9], b: [2, 9], cards: [1, 3] } } }), "bands"],
  ])("the schema refuses %s with an error, never dropping it", (_what, change, path) => {
    const result = PracticeEntry.safeParse(change(structuredClone(swap)));
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => String(i.path[0]))).toContain(path);
  });
});

// Fix round after gate 4 of task 0022: the names rule at draw time, the face rule, and cases that pin
// what the tester's mutations showed unguarded.
describe("gate 4 fix round of task 0022", () => {
  /** An entry from the fixture, handed on as it is: it may skip the schema, as a direct caller can. */
  const raw = (change: (entry: PracticeEntry) => object): PracticeEntry => change(structuredClone(swap)) as PracticeEntry;
  const plusOf = (e: PracticeEntry) => e.cards?.faces.plus;
  const protoKeys = () => Object.getOwnPropertyNames(Object.prototype).sort().join(",");

  it.each([
    ["a prop named constructor", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...plusOf(e), props: JSON.parse('{"left": "a", "constructor": "b"}') } } } }), "constructor"],
    ["a prop named __proto__", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...plusOf(e), props: JSON.parse('{"left": "a", "__proto__": "b"}') } } } }), "__proto__"],
    ["a prop named de", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...plusOf(e), props: { de: "a" } } } } }), "de"],
    ["a prop named 1st", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, plus: { ...plusOf(e), props: { "1st": "a" } } } } }), "1st"],
    ["a face named constructor", (e: PracticeEntry) => ({ ...e, cards: { generator: "face-cards", faces: { constructor: plusOf(e), times: e.cards?.faces.times, minus: e.cards?.faces.minus } } }), "constructor"],
    ["a face named prototype", (e: PracticeEntry) => ({ ...e, cards: { generator: "face-cards", faces: { prototype: plusOf(e), times: e.cards?.faces.times, minus: e.cards?.faces.minus } } }), "prototype"],
    ["a face named __proto__", (e: PracticeEntry) => ({ ...e, cards: { generator: "face-cards", faces: JSON.parse(`{"__proto__": ${JSON.stringify(plusOf(e))}, "times": ${JSON.stringify(e.cards?.faces.times)}, "minus": ${JSON.stringify(e.cards?.faces.minus)}}`) } }), "__proto__"],
    ["a face named tr", (e: PracticeEntry) => ({ ...e, cards: { generator: "face-cards", faces: { tr: plusOf(e), times: e.cards?.faces.times, minus: e.cards?.faces.minus } } }), "tr"],
    ["a band range named constructor", (e: PracticeEntry) => ({ ...e, bands: { warmup: JSON.parse('{"a": [2, 9], "b": [2, 9], "cards": [3, 3], "constructor": [1, 2]}') } }), "constructor"],
    ["a band range named __proto__", (e: PracticeEntry) => ({ ...e, bands: { warmup: JSON.parse('{"a": [2, 9], "b": [2, 9], "cards": [3, 3], "__proto__": [1, 2]}') } }), "__proto__"],
  ])("instantiate refuses %s, as the schema does", (_what, change, name) => {
    const before = protoKeys();
    const entry = raw((e) => change({ ...e, bands: { warmup: { a: [2, 9], b: [2, 9], cards: [3, 3] } } } as PracticeEntry));
    expect(PracticeEntry.safeParse(entry).success).toBe(false);
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("name");
    expect(error.message).toContain(JSON.stringify(name));
    expect(error.entryId).toBe("fixture.swap-multi");
    expect(protoKeys()).toBe(before);
  });

  // Fix round 0 (review N1): the names rule covers every band's range names, as schema.md says, not only the drawn band's.
  it("instantiate refuses a bad range name in a band it does not draw", () => {
    const entry = raw((e) => ({ ...e, bands: { warmup: { a: [2, 9], b: [2, 9], cards: [3, 3] }, climb: JSON.parse('{"a": [2, 20], "b": [2, 20], "cards": [3, 4], "constructor": [1, 2]}') } }));
    expect(PracticeEntry.safeParse(entry).success).toBe(false);
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("name");
    expect(error.message).toContain('"constructor" is not a range name of band climb');
  });

  // Fix round 1 (review N11): an entry that reaches draw without the schema may hold a band with no ranges;
  // the names check skips it, and drawing another band still builds an item.
  it.each([
    ["undefined", undefined],
    ["null", null],
  ])("instantiate draws warmup when the climb band is %s", (_what, climb) => {
    const entry = raw((e) => ({ ...e, bands: { warmup: { a: [2, 9], b: [2, 9], cards: [3, 3] }, climb } }));
    const item = instantiate(entry, "warmup", 1);
    expect(item.band).toBe("warmup");
    expect(Object.keys(item.params).sort()).toEqual(["a", "b"]);
  });

  it.each([
    ["a parameter named face", (e: PracticeEntry) => ({ ...e, params: { ...e.params, face: { int: "band.a" } } }), /face/],
    ["a derived value named face", (e: PracticeEntry) => ({ ...e, derive: { ...e.derive, face: "a + b" } }), /face/],
    ["a face named like a parameter", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, a: plusOf(e) } } }), /\ba\b/],
    ["a face named like a derived value", (e: PracticeEntry) => ({ ...e, cards: { ...e.cards, faces: { ...e.cards?.faces, total: plusOf(e) } } }), /total/],
  ])("instantiate refuses %s in an entry with cards, which card expressions could not tell apart", (_what, change, name) => {
    const entry = raw(change);
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("name");
    expect(error.message).toMatch(name);
  });

  it("keeps face an ordinary name in an entry without cards", () => {
    const entry = PracticeEntry.parse({ ...structuredClone(add), params: { ...add.params, face: { oneOf: [1] } } });
    expect(instantiate(entry, "warmup", 1).params.face).toBe(1);
  });

  it("shows the cards in a seeded order, not the order the card generator returns them", () => {
    const fixed: CardGenerator = {
      values: [],
      draw: () => ["plus", "times", "minus"].map((face) => ({ face, values: {} })),
    };
    const orders = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
      const { step } = multi(instantiate(swap, "warmup", seed, { cardGenerators: { "face-cards": fixed } }));
      orders.add([...faces(step).values()].join(","));
    }
    expect(orders.size).toBe(6);
  });

  it("rejects a draw where two cards differ in German but show the same Turkish text", () => {
    const entry = raw((e) => ({
      ...e,
      slips: [],
      bands: { warmup: { a: [2, 9], b: [2, 9], cards: [3, 3] } },
      cards: {
        generator: "face-cards",
        faces: {
          plus: plusOf(e),
          times: { ...e.cards?.faces.times, text: { ...e.cards?.faces.times?.text, tr: plusOf(e)?.text.tr } },
          minus: e.cards?.faces.minus,
        },
      },
    }));
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("rejection-cap");
    expect(error.constraint).toBe(CARD_COLLISION);
  });

  it("builds the item when two slips both pick no card, leaving both out", () => {
    const never = (answer: string) => ({ answer, reaction: { de: "Probe nie", tr: "Deneme hiç" } });
    const entry = variant((e) => ({ ...e, slips: [never("a == b"), never("b == a")] }));
    for (const seed of seeds) expect(multi(instantiate(entry, "warmup", seed)).step.expectedSlips).toEqual([]);
  });

  it.each([
    ["face", /face/],
    ["a", /which the draw also has/],
    ["total", /which the draw also has/],
  ])("refuses a card value named %s that every card carries and the generator declares", (name, message) => {
    const generator: CardGenerator = {
      values: [name],
      draw: () => ["plus", "times", "minus"].map((face) => ({ face, values: { [name]: 1 } })),
    };
    const error = errorOf(() => instantiate(swap, "warmup", 1, { cardGenerators: { "face-cards": generator } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toMatch(message);
  });

  it.each(["constructor", "toString", "__proto__", "hasOwnProperty"])("refuses the card generator name %s, which only an object's prototype has", (name) => {
    const entry = variant((e) => ({ ...e, cards: { ...e.cards, generator: name } }));
    expect(errorOf(() => instantiate(entry, "warmup", 1)).kind).toBe("unknown-generator");
  });

  it.each(["toString", "constructor", "hasOwnProperty", "__proto__"])("refuses a card generator that returns the face %s, which the faces object only inherits", (face) => {
    const generator: CardGenerator = { values: [], draw: () => [{ face, values: {} }, { face: "plus", values: {} }] };
    const error = errorOf(() => instantiate(swap, "warmup", 1, { cardGenerators: { "face-cards": generator } }));
    expect(error.kind).toBe("generator-output");
    expect(error.message).toMatch(new RegExp(face));
  });
});
