// Task 0009: instantiate(entry, band, seed) turns a practice entry into a Task the runner plays like a
// scenario, plus the drawn values that fill its card on screen (schema.md section 4, ADR-0022).
import { describe, expect, it } from "vitest";
import { renderLine } from "../../src/engine/line/index.ts";
import {
  DISTRACTOR_COLLISION,
  instantiate,
  MAX_DRAW_ATTEMPTS,
  PracticeError,
  SLIP_COLLISION,
  WHY_NOT_ONE,
} from "../../src/practice/index.ts";
import type { PracticeItem } from "../../src/practice/index.ts";
import { Task } from "../../src/schemas/story.ts";
import type { PracticeEntry, Step } from "../../src/schemas/story.ts";
import { practiceFixture } from "../helpers/practice-fixtures.ts";

const add = practiceFixture("add-choice");
const pairs = practiceFixture("pairs-choice");
const seeds = [0, 1, 2, 3, 42, 1234, 99999, 0xffffffff];

function errorOf(run: () => unknown): PracticeError {
  try {
    run();
  } catch (error) {
    if (error instanceof PracticeError) return error;
    throw error;
  }
  throw new Error("expected a PracticeError");
}

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;
type WhyStep = Extract<Step, { kind: "why" }>;

function answerStep(item: PracticeItem): AnswerStep {
  const step = item.task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (step === undefined) throw new Error("no answer step");
  return step;
}

/** The number each card shows, by card id. */
function cardValues(step: AnswerStep): Map<string, number> {
  return new Map((step.options ?? []).map((option) => [option.id, Number(option.text.de)]));
}

function num(value: unknown): number {
  if (typeof value !== "number") throw new Error(`${String(value)} is not a number`);
  return value;
}

describe("instantiate", () => {
  it.each([
    ["add-choice", add],
    ["pairs-choice", pairs],
  ] as const)("gives a task that passes the schema, for every band and seed (%s)", (_name, entry) => {
    for (const band of ["warmup", "climb"] as const) {
      for (const seed of seeds) {
        const item = instantiate(entry, band, seed);
        expect(Task.safeParse(item.task).error?.issues).toBeUndefined();
      }
    }
  });

  it("records the generator id, the band and the seed", () => {
    const item = instantiate(add, "climb", 42);
    expect(item.generator).toBe("fixture.add-choice");
    expect(item.band).toBe("climb");
    expect(item.seed).toBe(42);
  });

  it("is the same task and values for the same entry, band and seed", () => {
    for (const seed of seeds) {
      expect(instantiate(pairs, "warmup", seed)).toEqual(instantiate(pairs, "warmup", seed));
    }
  });

  it("copies the task fields from the entry and takes the level from the band", () => {
    const { task } = instantiate(add, "climb", 7, { module: "add-choice" });
    expect(task.id).toBe("fixture.add-choice");
    expect(task.module).toBe("add-choice");
    expect(task.level).toBe("climb");
    expect(task.bigIdea).toBe(add.bigIdea);
    expect(task.purpose).toBe("training");
    expect(task.production).toBe(false);
    expect(task.metaMoment).toBe("none");
    expect(task.channels).toEqual(add.channels);
    expect(task.bubble).toEqual(add.bubble);
    expect(task.hints).toEqual(add.hints);
    const step = answerStep(instantiate(add, "climb", 7));
    expect(step.kind).toBe("do");
    expect(step.widget).toBe("select-cards");
    expect(step.rightReaction).toEqual(add.rightReaction);
    expect(step.gentleReaction).toEqual(add.gentleReaction);
  });

  it("keeps the card a template that renderLine fills per language from the item's values", () => {
    const item = instantiate(add, "warmup", 5);
    expect(item.task.card).toEqual(add.card);
    const a = num(item.values.a);
    const b = num(item.values.b);
    expect(renderLine(item.task.card?.de ?? "", "de", item.values)).toEqual([{ lang: "de", text: `Probekarte ${a} und ${b}` }]);
    expect(renderLine(item.task.card?.tr ?? "", "tr", item.values)[0]?.text).toMatch(new RegExp(`^Deneme kartı ${a} ve ${b}'`));
  });

  it("gives as the item's values only the drawn values its lines show (task 0022)", () => {
    const item = instantiate(add, "warmup", 9);
    expect(Object.keys(item.params).sort()).toEqual(["a", "b"]);
    // The card shows a and b; sum, the right card's number, stays out of the runner's view.
    expect(item.values).toEqual(item.params);
  });

  it("derives the checker parameters and the expected slips from the draw", () => {
    for (const seed of seeds) {
      const item = instantiate(add, "climb", seed);
      const a = num(item.values.a);
      const b = num(item.values.b);
      const step = answerStep(item);
      const cards = cardValues(step);
      if (step.check.type !== "CHOICE") throw new Error("a CHOICE step");
      expect(cards.get(step.check.correct)).toBe(a + b);
      expect(step.expectedSlips).toHaveLength(1);
      const slip = step.expectedSlips?.[0];
      expect(cards.get(String(slip?.answer))).toBe(a * b);
      expect(slip?.reaction).toEqual(add.slips[0]?.reaction);
      expect([...cards.values()].sort((x, y) => x - y)).toEqual([a + b, a * b, a + b + 1].sort((x, y) => x - y));
    }
  });

  it("shows each card's number in both languages and gives the cards ids that do not tell which is right", () => {
    const step = answerStep(instantiate(add, "warmup", 3));
    for (const option of step.options ?? []) {
      expect(option.text.de).toMatch(/^\d+$/);
      expect(option.text.tr).toBe(option.text.de);
      expect(option.id).toMatch(/^card-\d+$/);
    }
  });

  it("puts the right card in different places across seeds", () => {
    const places = new Set(
      seeds.map((seed) => {
        const step = answerStep(instantiate(add, "climb", seed));
        const { check } = step;
        return check.type === "CHOICE" ? (step.options ?? []).findIndex((o) => o.id === check.correct) : -1;
      }),
    );
    expect(places.size).toBeGreaterThan(1);
  });

  it("speaks the claim before the answer step, marked as a claim, and marks KI-tty wrong when it does not hold", () => {
    let wrong = 0;
    for (const seed of seeds) {
      const item = instantiate(pairs, "warmup", seed);
      const [scene, , why] = item.task.steps;
      expect(scene).toEqual({ kind: "scene", lines: [{ ...pairs.claim?.line, claim: true }] });
      const holds = num(item.values.first) > num(item.values.second);
      expect(answerStep(item).kittyWrong).toBe(!holds);
      if (!holds) wrong += 1;
      expect(why?.kind).toBe("why");
    }
    expect(wrong).toBeGreaterThan(0);
    expect(wrong).toBeLessThan(seeds.length);
  });

  it("takes each why option's correctness from the draw, so exactly one reason is right", () => {
    for (const seed of seeds) {
      const item = instantiate(pairs, "climb", seed);
      const why = item.task.steps[2] as WhyStep;
      const right = why.options.filter((o) => o.correct).map((o) => o.id);
      expect(right).toEqual([num(item.values.first) > num(item.values.second) ? "first-bigger" : "second-bigger"]);
      expect(why.options.map((o) => o.misconception)).toEqual(["order", "order"]);
      expect(why.prompt).toEqual(pairs.why?.prompt);
    }
  });

  it("leaves out the claim scene and the why step when the entry has neither", () => {
    expect(instantiate(add, "warmup", 1).task.steps.map((s) => s.kind)).toEqual(["do"]);
  });

  it("puts the task in the module given, and in a module named like the entry when none is given", () => {
    expect(instantiate(add, "warmup", 1).task.module).toBe("fixture.add-choice");
  });
});

// Gate 4 of task 0022: the card order of a CHOICE item for fixed seeds, as on main before MULTI items
// moved cardOrder to random.ts, so the order cannot change unnoticed.
describe("CHOICE card order", () => {
  it.each([
    ["add-choice", 1, ["15", "9", "8"], "card-3", ["card-1"]],
    ["add-choice", 7, ["11", "24", "10"], "card-3", ["card-2"]],
    ["add-choice", 42, ["24", "11", "10"], "card-3", ["card-1"]],
    ["pairs-choice", 1, ["10", "7", "6"], "card-3", ["card-1"]],
    ["pairs-choice", 7, ["6", "11", "5"], "card-3", ["card-2"]],
    ["pairs-choice", 42, ["5", "4", "3"], "card-3", ["card-1"]],
  ])("%s, warmup, seed %i shows its cards in the order pinned", (name, seed, texts, correct, slips) => {
    const step = answerStep(instantiate(practiceFixture(name), "warmup", seed));
    expect(step.options?.map((o) => o.text.de)).toEqual(texts);
    expect(step.check).toEqual({ type: "CHOICE", correct });
    expect(step.expectedSlips?.map((s) => s.answer)).toEqual(slips);
  });
});

describe("slip collisions", () => {
  it("rejects a draw where a slip equals the answer, counted toward the rejection cap", () => {
    // Only 2 and 2: a * b is always a + b.
    const entry: PracticeEntry = { ...add, bands: { warmup: { a: [2, 2], b: [2, 2] } } };
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.kind).toBe("rejection-cap");
    expect(error.constraint).toBe(SLIP_COLLISION);
    expect(error.rejections).toEqual([
      { constraint: SLIP_COLLISION, count: MAX_DRAW_ATTEMPTS },
      { constraint: DISTRACTOR_COLLISION, count: 0 },
    ]);
  });

  it("rejects a draw where two slips are equal", () => {
    const [slip] = add.slips;
    if (slip === undefined) throw new Error("fixture has a slip");
    const entry: PracticeEntry = { ...add, slips: [slip, { ...slip, answer: "b * a" }] };
    expect(errorOf(() => instantiate(entry, "warmup", 1)).constraint).toBe(SLIP_COLLISION);
  });

  it("rejects a draw where a distractor equals the answer or a slip", () => {
    // 2 and 3: a * b is 6, and so is a + b + 1.
    const entry: PracticeEntry = { ...add, bands: { warmup: { a: [2, 2], b: [3, 3] } } };
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.constraint).toBe(DISTRACTOR_COLLISION);
    expect(error.rejections?.[0]).toEqual({ constraint: DISTRACTOR_COLLISION, count: MAX_DRAW_ATTEMPTS });
  });

  it("lists the entry's own constraints with the collision tests", () => {
    const entry: PracticeEntry = { ...add, constraints: ["a >= 0"], bands: { warmup: { a: [2, 2], b: [2, 2] } } };
    expect(errorOf(() => instantiate(entry, "warmup", 1)).rejections?.map((r) => r.constraint).sort()).toEqual(
      ["a >= 0", DISTRACTOR_COLLISION, SLIP_COLLISION].sort(),
    );
  });

  it("never gives an item whose cards repeat a number, where the band allows collisions", () => {
    for (let seed = 0; seed < 300; seed++) {
      const values = [...cardValues(answerStep(instantiate(add, "warmup", seed))).values()];
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("rejects a draw where not exactly one why reason is right", () => {
    const why = pairs.why;
    if (why === undefined) throw new Error("fixture has a why step");
    const entry: PracticeEntry = { ...pairs, why: { ...why, options: why.options.map((o) => ({ ...o, correct: "first > 0" })) } };
    const error = errorOf(() => instantiate(entry, "warmup", 1));
    expect(error.constraint).toBe(WHY_NOT_ONE);
  });
});

describe("entries that cannot become a task", () => {
  it.each(["purpose", "production", "metaMoment", "channels", "step", "answer", "bubble", "rightReaction", "gentleReaction"])(
    "refuses an entry without %s, naming the entry and the field",
    (field) => {
      const entry = { ...add } as Record<string, unknown>;
      delete entry[field];
      const error = errorOf(() => instantiate(entry as PracticeEntry, "warmup", 1));
      expect(error.kind).toBe("incomplete-entry");
      expect(error.entryId).toBe("fixture.add-choice");
      expect(error.message).toContain(field);
    },
  );

  it("refuses a checker it cannot build items for yet, naming the entry and the checker", () => {
    // MULTI has an item shape since task 0022; ORDER has none yet.
    const error = errorOf(() => instantiate({ ...add, checker: "ORDER" }, "warmup", 1));
    expect(error.kind).toBe("unsupported-checker");
    expect(error.message).toContain("fixture.add-choice");
    expect(error.message).toContain("ORDER");
  });

  it.each([
    ["a negative number", "a - b - 100"],
    ["yes or no", "a > b"],
  ])("refuses a card value that is %s, naming the entry, band and seed", (_what, answer) => {
    const error = errorOf(() => instantiate({ ...add, answer }, "warmup", 4));
    expect(error.kind).toBe("card-value");
    expect(error.entryId).toBe("fixture.add-choice");
    expect(error.band).toBe("warmup");
    expect(error.message).toContain("seed 4");
  });

  it("refuses a claim whose holds is a number", () => {
    const claim = pairs.claim;
    if (claim === undefined) throw new Error("fixture has a claim");
    const error = errorOf(() => instantiate({ ...pairs, claim: { ...claim, holds: "gap" } }, "warmup", 1));
    expect(error.kind).toBe("expression");
    expect(error.message).toContain("gap");
  });

  it("refuses an answer that does not parse, naming the entry", () => {
    const error = errorOf(() => instantiate({ ...add, answer: "a +" }, "warmup", 1));
    expect(error.kind).toBe("expression");
    expect(error.message).toContain("fixture.add-choice");
  });
});
