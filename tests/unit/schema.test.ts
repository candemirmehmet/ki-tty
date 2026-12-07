// Task 0002: the one schema for scenarios and practice (plan 0001 section 3.3, decisions D6, D7, D8;
// docs/content/schema.md sections 2 to 5). One valid example per kind, then one invalid example per
// rule, each failing at the expected field path.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  Check,
  Line,
  MetaMoment,
  Module,
  ParamName,
  PracticeEntry,
  ScenarioEntry,
  SetFile,
  Task,
  UNSAFE_NAMES,
} from "../../src/schemas/story.ts";
import { readYaml } from "../../tools/content/yaml.ts";

type Path = readonly PropertyKey[];

// Every issue path of a failed parse, joined with dots, so a test can name the field it expects.
function failurePaths(result: z.ZodSafeParseResult<unknown>): string[] {
  expect(result.success, "expected the parse to fail").toBe(false);
  if (result.success) return [];
  return result.error.issues.map((issue) => (issue.path as Path).map(String).join("."));
}

function expectFailureAt(result: z.ZodSafeParseResult<unknown>, path: string): void {
  expect(failurePaths(result)).toContain(path);
}

// A strict object reports a misspelt key as unrecognized at the object's own path.
function expectUnknownKey(result: z.ZodSafeParseResult<unknown>, path: string, key: string): void {
  expect(result.success, "expected the parse to fail").toBe(false);
  const hits = (result.error?.issues ?? []).filter(
    (issue) =>
      issue.code === "unrecognized_keys" &&
      (issue.path as Path).map(String).join(".") === path &&
      issue.keys.includes(key),
  );
  expect(hits, `expected unrecognized key ${key} at "${path}"`).toHaveLength(1);
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

const line = (de: string, tr: string) => ({ de, tr });

// Placeholder lines: test data, not child-facing text.
const validScenario = {
  kind: "scenario",
  id: "test.climb.swap-detective",
  module: "M1",
  bigIdea: "m1.swap",
  level: "climb",
  purpose: "training",
  tool: "VE",
  production: false,
  metaMoment: "none",
  bubble: line("Test Sprechblase", "Test balon"),
  card: line("Test Karte", "Test kart"),
  channels: [
    {
      channel: "screen",
      awayFromScreen: false,
      safety: "none",
      prompt: line("Test Auftrag", "Test görev"),
    },
  ],
  hints: [line("Hinweis eins", "İpucu bir"), line("Hinweis zwei", "İpucu iki")],
  steps: [
    {
      kind: "do",
      widget: "swap-cards",
      props: { columns: 3 },
      options: [
        { id: "plus", text: line("3 + 4", "3 + 4") },
        { id: "times", text: line("3 × 4", "3 × 4") },
        { id: "minus", text: line("7 - 4", "7 - 4") },
      ],
      check: { type: "MULTI", correct: ["plus", "times"] },
      expectedSlips: [{ answer: ["plus", "times", "minus"], reaction: line("Test Patzer", "Test hata") }],
      rightReaction: line("Mhm, genau.", "Hı hı, evet."),
      gentleReaction: line("Schauen wir nochmal.", "Bir daha bakalım."),
    },
    {
      kind: "why",
      widget: "why-cards",
      prompt: line("Warum?", "Neden?"),
      options: [
        { id: "a", text: line("Grund A", "Sebep A"), correct: true },
        {
          id: "b",
          text: line("Grund B", "Sebep B"),
          correct: false,
          misconception: "order never matters",
          reaction: line("Test Reaktion", "Test tepki"),
        },
      ],
      rightReaction: line("Genau.", "Evet."),
      gentleReaction: line("Nochmal.", "Bir daha."),
    },
  ],
};

const validOpener = {
  kind: "scenario",
  id: "test.opener",
  module: "M1",
  bigIdea: "m1.swap",
  level: "warmup",
  purpose: "staunen",
  production: false,
  metaMoment: "none",
  bubble: line("Hallo", "Merhaba"),
  card: line("Test Karte", "Test kart"),
  channels: [
    { channel: "story", awayFromScreen: false, safety: "none", prompt: line("Test", "Test") },
  ],
  steps: [{ kind: "scene", lines: [line("Eine Szene.", "Bir sahne.")] }],
};

const validPractice = {
  kind: "practice",
  id: "test.swap-or-not",
  bigIdea: "m1.swap",
  widget: "swap-cards",
  checker: "MULTI",
  params: {
    op: { oneOf: ["plus", "times", "minus", "divide"] },
    a: { int: "band.a" },
    b: { int: "band.b" },
  },
  bands: {
    warmup: { a: [2, 12], b: [2, 12] },
    climb: { a: [2, 20], b: [2, 20] },
  },
  constraints: ["a != b", "op != divide or whole(a / b)", "op != times or a * b <= 100"],
  derive: { keeps: "op == plus or op == times" },
  card: line("Test {a} und {b}", "Test {a:acc} ve {b:dat}"),
  slips: [{ answer: "op == minus", reaction: line("Test Patzer", "Test hata") }],
  hints: [line("Hinweis eins", "İpucu bir"), line("Hinweis zwei", "İpucu iki"), line("Drei", "Üç")],
};

const validModule = {
  id: "test-module",
  review: "draft",
  entries: [validScenario, validOpener, validPractice],
};

describe("valid examples", () => {
  it("parses a scenario with a do step and a why step", () => {
    const result = ScenarioEntry.safeParse(validScenario);
    expect(result.error?.issues).toBeUndefined();
    expect(result.success).toBe(true);
  });

  it("parses a scene-only opener with no hints and no reactions", () => {
    expect(ScenarioEntry.safeParse(validOpener).error?.issues).toBeUndefined();
  });

  it("parses a practice entry", () => {
    expect(PracticeEntry.safeParse(validPractice).error?.issues).toBeUndefined();
  });

  it("parses a practice entry that names a generator instead of params", () => {
    const entry: Record<string, unknown> = clone(validPractice);
    delete entry.params;
    entry.generator = "fixture-pairs";
    expect(PracticeEntry.safeParse(entry).error?.issues).toBeUndefined();
  });

  it("parses a module holding both kinds", () => {
    expect(Module.safeParse(validModule).error?.issues).toBeUndefined();
  });

  it("parses a task (the compiled shape) without the kind field", () => {
    const task: Record<string, unknown> = clone(validScenario);
    delete task.kind;
    expect(Task.safeParse(task).error?.issues).toBeUndefined();
  });
});

describe("Check covers all thirteen answer formats (schema.md section 5)", () => {
  const examples: unknown[] = [
    { type: "NUM", exact: 12 },
    { type: "NUM", range: [10, 20] },
    { type: "NUM", consistentWith: "a * b" },
    { type: "CHOICE", correct: "b" },
    { type: "MULTI", correct: ["a", "c"] },
    { type: "ORDER", accepted: [["a", "b", "c"], ["c", "b", "a"]] },
    { type: "SORT", groups: { even: ["2", "4"], odd: ["3"] } },
    { type: "BUILD", property: "coinSum", target: 150 },
    { type: "GRID", rule: "latin-square" },
    { type: "EXPR", numbers: [2, 3, 4, 6], ops: ["+", "-", "×", ":"], target: 24 },
    { type: "LIST", valid: "a + b == 10", sameIfSwapped: true, full: [[1, 9], [2, 8]] },
    { type: "PROOF", needed: ["s1", "s2"], distractors: ["d1"] },
    { type: "TYPED_TR", accepted: ["sıra"] },
    { type: "MYWAY" },
    { type: "COMPARE", ways: [{ by: "Lina", text: line("Lina rechnet so.", "Lina böyle hesaplıyor.") }] },
  ];

  it.each(examples)("accepts %j", (example) => {
    expect(Check.safeParse(example).error?.issues).toBeUndefined();
  });

  it("names all thirteen types", () => {
    const types = new Set(examples.map((e) => (e as { type: string }).type));
    expect(types.size).toBe(13);
  });

  it("rejects an unknown checker type at `type`", () => {
    expectFailureAt(Check.safeParse({ type: "GUESS" }), "type");
  });

  it("EXPR keeps to section 5.1: whole numbers and the four operations only", () => {
    expectFailureAt(
      Check.safeParse({ type: "EXPR", numbers: [2, 2.5], ops: ["+"], target: 24 }),
      "numbers.1",
    );
    expectFailureAt(
      Check.safeParse({ type: "EXPR", numbers: [2, 2], ops: ["^"], target: 24 }),
      "ops.0",
    );
  });

  it("NUM needs exactly one of exact, range or consistentWith", () => {
    expect(failurePaths(Check.safeParse({ type: "NUM" })).length).toBeGreaterThan(0);
    expect(failurePaths(Check.safeParse({ type: "NUM", exact: 3, range: [1, 4] })).length).toBeGreaterThan(0);
  });
});

describe("module and entries (schema.md section 2)", () => {
  it("a module requires id", () => {
    const mod: Record<string, unknown> = clone(validModule);
    delete mod.id;
    expectFailureAt(Module.safeParse(mod), "id");
  });

  it("a module requires review: draft | approved", () => {
    const missing: Record<string, unknown> = clone(validModule);
    delete missing.review;
    expectFailureAt(Module.safeParse(missing), "review");
    expectFailureAt(Module.safeParse({ ...clone(validModule), review: "final" }), "review");
  });

  it("every entry requires kind: scenario | practice", () => {
    const entry: Record<string, unknown> = clone(validScenario);
    delete entry.kind;
    expectFailureAt(Module.safeParse({ ...clone(validModule), entries: [entry] }), "entries.0.kind");
    const wrong = { ...clone(validScenario), kind: "story" };
    expectFailureAt(Module.safeParse({ ...clone(validModule), entries: [wrong] }), "entries.0.kind");
  });
});

describe("Line", () => {
  it("accepts every allowed key", () => {
    const full = {
      de: "3 + 4",
      tr: "3 + 4",
      sayDe: "drei plus vier",
      sayTr: "üç artı dört",
      mood: "curious",
      claim: true,
      audio: "parent",
      nativeCheck: "both",
      aboutWord: true,
    };
    expect(Line.safeParse(full).error?.issues).toBeUndefined();
  });

  // Task 0023 (owner, gate 3 of task 0011): the mark says which language the native speaker reads.
  it("takes nativeCheck as de, tr or both, and nothing else", () => {
    for (const lang of ["de", "tr", "both"]) {
      expect(Line.safeParse({ de: "Hallo", tr: "Merhaba", nativeCheck: lang }).success, lang).toBe(true);
    }
    for (const value of [true, false, "", "DE", "german", ["de", "tr"]]) {
      expectFailureAt(Line.safeParse({ de: "Hallo", tr: "Merhaba", nativeCheck: value }), "nativeCheck");
    }
  });

  it("rejects any other key, so a typo cannot pass silently", () => {
    const result = Line.safeParse({ de: "Hallo", tr: "Merhaba", sayDE: "Hallo" });
    expect(result.success).toBe(false);
    const keys = result.error?.issues.flatMap((issue) =>
      issue.code === "unrecognized_keys" ? issue.keys : [],
    );
    expect(keys).toContain("sayDE");
  });

  it.each(["de", "tr", "sayDe", "sayTr"])("rejects empty %s", (field) => {
    expectFailureAt(Line.safeParse({ de: "Hallo", tr: "Merhaba", [field]: "" }), field);
  });

  it("rejects a typo inside a task line at its path", () => {
    const task = clone(validScenario);
    (task.bubble as Record<string, unknown>).moood = "happy";
    expectFailureAt(ScenarioEntry.safeParse(task), "bubble");
  });
});

describe("steps (decision D6, SPEC section 11)", () => {
  it("a task needs a non-empty list of steps", () => {
    expectFailureAt(ScenarioEntry.safeParse({ ...clone(validScenario), steps: [] }), "steps");
    const noSteps: Record<string, unknown> = clone(validScenario);
    delete noSteps.steps;
    expectFailureAt(ScenarioEntry.safeParse(noSteps), "steps");
  });

  it("a step names a step type of SPEC section 11", () => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>).kind = "quiz";
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.kind");
  });

  it.each(["widget", "check", "rightReaction", "gentleReaction"])(
    "an answer step requires %s",
    (field) => {
      const task = clone(validScenario);
      delete (task.steps[0] as Record<string, unknown>)[field];
      expectFailureAt(ScenarioEntry.safeParse(task), `steps.0.${field}`);
    },
  );

  it("an expected slip needs an answer and a reaction", () => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>).expectedSlips = [{ answer: "minus" }];
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.expectedSlips.0.reaction");
  });

  it("a widget reference may carry props, but props must be an object", () => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>).props = "cards";
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.props");
  });

  it("a why step carries a prompt", () => {
    const task = clone(validScenario);
    delete (task.steps[1] as Record<string, unknown>).prompt;
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.1.prompt");
  });

  it("a why step carries at least two why options", () => {
    const task = clone(validScenario);
    const why = task.steps[1] as { options: unknown[] };
    why.options = why.options.slice(0, 1);
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.1.options");
  });

  it("a why step has exactly one correct option (schema.md section 5)", () => {
    const task = clone(validScenario);
    const why = task.steps[1] as { options: { correct: boolean }[] };
    why.options[1]!.correct = true;
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.1.options");
  });

  it("a step may mark KI-tty as deliberately wrong with kittyWrong (rule 12)", () => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>).kittyWrong = true;
    expect(ScenarioEntry.safeParse(task).error?.issues).toBeUndefined();
    (task.steps[0] as Record<string, unknown>).kittyWrong = "yes";
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.kittyWrong");
  });
});

describe("scene steps and scene-only tasks", () => {
  it("a scene step carries no check", () => {
    const task = clone(validOpener);
    (task.steps[0] as Record<string, unknown>).check = { type: "CHOICE", correct: "a" };
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.check");
  });

  it.each(["rightReaction", "gentleReaction"])("a scene step rejects %s instead of dropping it", (field) => {
    const task = clone(validOpener);
    (task.steps[0] as Record<string, unknown>)[field] = line("Genau.", "Evet.");
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.0", field);
  });

  it("a scene-only task needs no card", () => {
    const task: Record<string, unknown> = clone(validOpener);
    delete task.card;
    expect(ScenarioEntry.safeParse(task).error?.issues).toBeUndefined();
  });

  it("a scene-only task still needs a bubble", () => {
    const task: Record<string, unknown> = clone(validOpener);
    delete task.bubble;
    expectFailureAt(ScenarioEntry.safeParse(task), "bubble");
  });

  it("a task with an answer step needs a card", () => {
    const task: Record<string, unknown> = clone(validScenario);
    delete task.card;
    expectFailureAt(ScenarioEntry.safeParse(task), "card");
  });

  it("a scene step needs at least one line", () => {
    const task = clone(validOpener);
    (task.steps[0] as Record<string, unknown>).lines = [];
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.lines");
  });

  it("a task with an answer step needs hints", () => {
    const task: Record<string, unknown> = clone(validScenario);
    delete task.hints;
    expectFailureAt(ScenarioEntry.safeParse(task), "hints");
  });
});

describe("metaMoment (SPEC 16: at most one per task)", () => {
  it("accepts each of the four values", () => {
    for (const value of ["none", "tool-pick", "compare", "steepness"]) {
      expect(MetaMoment.safeParse(value).success).toBe(true);
    }
  });

  it("rejects a list", () => {
    expectFailureAt(
      ScenarioEntry.safeParse({ ...clone(validScenario), metaMoment: ["compare", "steepness"] }),
      "metaMoment",
    );
  });

  it("rejects a value outside the four", () => {
    expectFailureAt(ScenarioEntry.safeParse({ ...clone(validScenario), metaMoment: "reflect" }), "metaMoment");
  });
});

describe("hints and channels", () => {
  it("rejects four hints", () => {
    const task = clone(validScenario);
    task.hints = [line("1", "1"), line("2", "2"), line("3", "3"), line("4", "4")];
    expectFailureAt(ScenarioEntry.safeParse(task), "hints");
  });

  it("rejects one hint", () => {
    const task = clone(validScenario);
    task.hints = [line("1", "1")];
    expectFailureAt(ScenarioEntry.safeParse(task), "hints");
  });

  it("rejects four hints on a practice entry", () => {
    const entry = clone(validPractice);
    entry.hints = [line("1", "1"), line("2", "2"), line("3", "3"), line("4", "4")];
    expectFailureAt(PracticeEntry.safeParse(entry), "hints");
  });

  it("rejects an empty channels list", () => {
    expectFailureAt(ScenarioEntry.safeParse({ ...clone(validScenario), channels: [] }), "channels");
  });
});

describe("practice entries (schema.md section 4)", () => {
  it.each([
    "id",
    "bigIdea",
    "widget",
    "checker",
    "bands",
    "constraints",
    "derive",
    "card",
    "slips",
    "hints",
  ])("requires %s", (field) => {
    const entry: Record<string, unknown> = clone(validPractice);
    delete entry[field];
    expectFailureAt(PracticeEntry.safeParse(entry), field);
  });

  describe("what an item needs to become a task (task 0009)", () => {
    const line = { de: "Probe", tr: "Deneme" };
    const item = {
      purpose: "training",
      production: false,
      metaMoment: "none",
      channels: [{ channel: "screen", awayFromScreen: false, safety: "none", prompt: line }],
      step: "do",
      // An answer and distractors belong to CHOICE; a MULTI entry has cards (task 0022).
      checker: "CHOICE",
      answer: "a + b",
      distractors: ["a + b + 1"],
      claim: { line, holds: "a > b" },
      why: {
        widget: "why-cards",
        prompt: line,
        options: [
          { id: "x", text: line, correct: "a > b" },
          { id: "y", text: line, correct: false, misconception: "order" },
        ],
        rightReaction: line,
        gentleReaction: line,
      },
    };

    it("parses an entry with every item field, a why reason's correctness as an expression or yes/no", () => {
      expect(PracticeEntry.safeParse({ ...clone(validPractice), ...item }).error?.issues).toBeUndefined();
    });

    it("parses an entry without them, for entries that only draw", () => {
      expect(PracticeEntry.safeParse(clone(validPractice)).error?.issues).toBeUndefined();
    });

    it.each([
      ["claim", { claim: { ...item.claim, wrong: true } }, "wrong"],
      ["why", { why: { ...item.why, hint: line } }, "hint"],
    ] as const)("rejects an unknown key in %s", (path, fields, key) => {
      expectUnknownKey(PracticeEntry.safeParse({ ...clone(validPractice), ...item, ...fields }), path, key);
    });

    it.each([
      ["a step kind that is not an answer step", { step: "scene" }, "step"],
      ["a why step with one reason", { why: { ...item.why, options: [item.why.options[0]] } }, "why.options"],
      ["empty channels", { channels: [] }, "channels"],
      ["an empty answer", { answer: "" }, "answer"],
    ] as const)("rejects %s", (_what, fields, path) => {
      expectFailureAt(PracticeEntry.safeParse({ ...clone(validPractice), ...item, ...fields }), path);
    });
  });

  it("requires params unless it names a generator", () => {
    const entry: Record<string, unknown> = clone(validPractice);
    delete entry.params;
    expectFailureAt(PracticeEntry.safeParse(entry), "params");
  });

  it("checker is one of the thirteen formats", () => {
    expectFailureAt(PracticeEntry.safeParse({ ...clone(validPractice), checker: "GUESS" }), "checker");
  });

  it("bands require warmup", () => {
    const entry = clone(validPractice);
    entry.bands = { climb: { a: [2, 20], b: [2, 20] } } as typeof entry.bands;
    expectFailureAt(PracticeEntry.safeParse(entry), "bands.warmup");
  });

  it("bands accept only the four levels", () => {
    const entry = clone(validPractice);
    (entry.bands as Record<string, unknown>).hill = { a: [2, 20], b: [2, 20] };
    expectFailureAt(PracticeEntry.safeParse(entry), "bands");
  });

  it("a band range has min not above max", () => {
    const entry = clone(validPractice);
    entry.bands.climb.a = [20, 2];
    expectFailureAt(PracticeEntry.safeParse(entry), "bands.climb.a");
  });

  it("a band range is a pair of whole numbers", () => {
    const entry = clone(validPractice);
    (entry.bands.warmup as Record<string, unknown>).a = [2, 12, 20];
    expectFailureAt(PracticeEntry.safeParse(entry), "bands.warmup.a");
  });

  it("an int parameter names a band range that every band defines", () => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>).c = { int: "band.c" };
    expectFailureAt(PracticeEntry.safeParse(entry), "params.c.int");
  });

  it("an int parameter has the form band.<name>", () => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>).a = { int: "a" };
    expectFailureAt(PracticeEntry.safeParse(entry), "params.a.int");
  });

  it("a parameter is { int }, { oneOf } or { set }, nothing else", () => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>).a = { range: [1, 2] };
    expectFailureAt(PracticeEntry.safeParse(entry), "params.a");
  });

  it("accepts a set parameter", () => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>).cards = { set: "fixture-set" };
    expect(PracticeEntry.safeParse(entry).error?.issues).toBeUndefined();
  });

  it("oneOf needs at least one choice", () => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>).op = { oneOf: [] };
    expectFailureAt(PracticeEntry.safeParse(entry), "params.op.oneOf");
  });

  it.each(["de", "tr"])("rejects the parameter name %s", (name) => {
    const entry = clone(validPractice);
    (entry.params as Record<string, unknown>)[name] = { oneOf: [1, 2] };
    expectFailureAt(PracticeEntry.safeParse(entry), `params.${name}`);
  });

  it.each(["de", "tr"])("rejects the derived value name %s", (name) => {
    const entry = clone(validPractice);
    (entry.derive as Record<string, unknown>)[name] = "a + b";
    expectFailureAt(PracticeEntry.safeParse(entry), `derive.${name}`);
  });

  // Task 0010: one rule for parameter, derived value and generator output names (UNSAFE_NAMES).
  it.each(["__proto__", "constructor", "prototype"])("rejects %s as a parameter or derived value name", (name) => {
    const entry = clone(validPractice);
    Object.defineProperty(entry.params, name, { value: { oneOf: [1, 2] }, enumerable: true });
    expectFailureAt(PracticeEntry.safeParse(entry), `params.${name}`);
    const derived = clone(validPractice);
    Object.defineProperty(derived.derive, name, { value: "a + b", enumerable: true });
    expectFailureAt(PracticeEntry.safeParse(derived), `derive.${name}`);
    expect(ParamName.safeParse(name).success).toBe(false);
    expect(UNSAFE_NAMES).toContain(name);
  });

  it("rejects a derived value named like a parameter, which would replace the drawn value", () => {
    const entry = clone(validPractice);
    (entry.derive as Record<string, unknown>).a = "b + 1";
    expectFailureAt(PracticeEntry.safeParse(entry), "derive.a");
  });

  it("keeps constraints, derived values and slip answers as strings", () => {
    const entry = clone(validPractice);
    (entry.constraints as unknown[])[0] = 3;
    expectFailureAt(PracticeEntry.safeParse(entry), "constraints.0");
    const derive = clone(validPractice);
    (derive.derive as Record<string, unknown>).keeps = true;
    expectFailureAt(PracticeEntry.safeParse(derive), "derive.keeps");
  });
});

describe("typed answer cards on CHOICE and MULTI steps", () => {
  const choiceStep = {
    kind: "decide",
    widget: "choice-cards",
    options: [
      { id: "yes", text: line("Ja", "Evet") },
      { id: "no", text: line("Nein", "Hayır") },
    ],
    check: { type: "CHOICE", correct: "yes" },
    rightReaction: line("Genau.", "Evet."),
    gentleReaction: line("Nochmal.", "Bir daha."),
  };
  const withStep = (step: unknown) => ({ ...clone(validScenario), steps: [step] });

  it("accepts a CHOICE step whose correct id is an option", () => {
    expect(ScenarioEntry.safeParse(withStep(clone(choiceStep))).error?.issues).toBeUndefined();
  });

  it("a CHOICE step needs options", () => {
    const step: Record<string, unknown> = clone(choiceStep);
    delete step.options;
    expectFailureAt(ScenarioEntry.safeParse(withStep(step)), "steps.0.options");
  });

  it("a MULTI step needs options", () => {
    const task = clone(validScenario);
    delete (task.steps[0] as Record<string, unknown>).options;
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.options");
  });

  it("a CHOICE correct id must be one of the options", () => {
    const step = { ...clone(choiceStep), check: { type: "CHOICE", correct: "maybe" } };
    expectFailureAt(ScenarioEntry.safeParse(withStep(step)), "steps.0.check.correct");
  });

  it("every MULTI correct id must be one of the options", () => {
    const task = clone(validScenario);
    (task.steps[0] as { check: unknown }).check = { type: "MULTI", correct: ["plus", "divide"] };
    expectFailureAt(ScenarioEntry.safeParse(task), "steps.0.check.correct.1");
  });

  it("option ids are unique within the step", () => {
    const step = clone(choiceStep);
    step.options[1]!.id = "yes";
    expectFailureAt(ScenarioEntry.safeParse(withStep(step)), "steps.0.options.1.id");
  });

  it("an option text is a Line", () => {
    const step = clone(choiceStep);
    (step.options[0] as Record<string, unknown>).text = "Ja";
    expectFailureAt(ScenarioEntry.safeParse(withStep(step)), "steps.0.options.0.text");
  });

  it("options belong only to CHOICE and MULTI steps", () => {
    const step = { ...clone(choiceStep), check: { type: "NUM", exact: 3 } };
    expectFailureAt(ScenarioEntry.safeParse(withStep(step)), "steps.0.options");
  });
});

describe("strict objects: a misspelt key fails at its object's path", () => {
  it("module: reveiw", () => {
    const mod: Record<string, unknown> = clone(validModule);
    mod.reveiw = "draft";
    expectUnknownKey(Module.safeParse(mod), "", "reveiw");
  });

  it.each(["reportback", "lifebridge"])("scenario entry: %s", (key) => {
    const task: Record<string, unknown> = clone(validScenario);
    task[key] = line("Test", "Test");
    expectUnknownKey(ScenarioEntry.safeParse(task), "", key);
  });

  it("task: lifebridge", () => {
    const task: Record<string, unknown> = clone(validScenario);
    delete task.kind;
    task.lifebridge = line("Test", "Test");
    expectUnknownKey(Task.safeParse(task), "", "lifebridge");
  });

  it("channel option: materail", () => {
    const task = clone(validScenario);
    (task.channels[0] as Record<string, unknown>).materail = ["Papier"];
    expectUnknownKey(ScenarioEntry.safeParse(task), "channels.0", "materail");
  });

  it.each(["kittywrong", "expectedSlip", "prop"])("answer step: %s", (key) => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>)[key] = true;
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.0", key);
  });

  it("expected slip: reactoin", () => {
    const task = clone(validScenario);
    const step = task.steps[0] as { expectedSlips: Record<string, unknown>[] };
    step.expectedSlips[0]!.reactoin = line("Test", "Test");
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.0.expectedSlips.0", "reactoin");
  });

  it("answer option: txt", () => {
    const task = clone(validScenario);
    const step = task.steps[0] as { options: Record<string, unknown>[] };
    step.options[0]!.txt = "Test";
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.0.options.0", "txt");
  });

  it("scene step: line", () => {
    const task = clone(validOpener);
    (task.steps[0] as Record<string, unknown>).line = line("Test", "Test");
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.0", "line");
  });

  it("why step: promt", () => {
    const task = clone(validScenario);
    (task.steps[1] as Record<string, unknown>).promt = line("Test", "Test");
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.1", "promt");
  });

  it("why option: misconeption", () => {
    const task = clone(validScenario);
    const why = task.steps[1] as { options: Record<string, unknown>[] };
    why.options[1]!.misconeption = "order";
    expectUnknownKey(ScenarioEntry.safeParse(task), "steps.1.options.1", "misconeption");
  });

  it.each([
    [{ type: "NUM", exact: 3, tolerance: 1 }, "tolerance"],
    [{ type: "CHOICE", correct: "a", corect: "b" }, "corect"],
    [{ type: "MULTI", correct: ["a"], exact: true }, "exact"],
    [{ type: "ORDER", accepted: [["a"]], acepted: [] }, "acepted"],
    [{ type: "SORT", groups: {}, group: {} }, "group"],
    [{ type: "BUILD", property: "count", target: 3, targt: 4 }, "targt"],
    [{ type: "GRID", rule: "latin-square", size: 4 }, "size"],
    [{ type: "EXPR", numbers: [2], ops: ["+"], target: 2, glue: true }, "glue"],
    [{ type: "LIST", valid: "a > 0", full: [], sameifSwapped: true }, "sameifSwapped"],
    [{ type: "PROOF", needed: ["s1"], distractor: ["d1"] }, "distractor"],
    [{ type: "TYPED_TR", accepted: ["sıra"], accept: ["sira"] }, "accept"],
    [{ type: "MYWAY", mode: "draw" }, "mode"],
    [{ type: "COMPARE", ways: [], way: [] }, "way"],
  ])("check %j", (check, key) => {
    expectUnknownKey(Check.safeParse(check), "", key);
  });

  it("compare way: txt", () => {
    const check = { type: "COMPARE", ways: [{ by: "Lina", text: line("Test", "Test"), txt: "x" }] };
    expectUnknownKey(Check.safeParse(check), "ways.0", "txt");
  });

  it("practice entry: generater", () => {
    const entry: Record<string, unknown> = clone(validPractice);
    entry.generater = "fixture-pairs";
    expectUnknownKey(PracticeEntry.safeParse(entry), "", "generater");
  });

  it("practice slip: reactoin", () => {
    const entry = clone(validPractice);
    (entry.slips[0] as Record<string, unknown>).reactoin = line("Test", "Test");
    expectUnknownKey(PracticeEntry.safeParse(entry), "slips.0", "reactoin");
  });

  it("a module entry reports the key under its entry", () => {
    const mod = clone(validModule);
    (mod.entries[0] as Record<string, unknown>).lifebridge = line("Test", "Test");
    expectUnknownKey(Module.safeParse(mod), "entries.0", "lifebridge");
  });

  it("the widget's own props stay open", () => {
    const task = clone(validScenario);
    (task.steps[0] as Record<string, unknown>).props = { columns: 3, anyLayoutKey: true };
    expect(ScenarioEntry.safeParse(task).error?.issues).toBeUndefined();
  });
});

describe("verified set files (schema.md section 4): one kind per set, no words", () => {
  it.each([
    ["whole numbers", [24, 12, 0]],
    ["lists of whole numbers", [[1, 2, 3, 4], [2, 2, 3, 3]]],
  ])("accepts a set of %s", (_label, entries) => {
    expect(SetFile.safeParse({ verifier: "v", entries }).error?.issues).toBeUndefined();
  });

  it.each([
    ["words", ["plus", "minus"]],
    ["a word among numbers", [1, "plus"]],
    ["numbers and lists mixed", [24, [1, 2, 3, 4]]],
    ["an empty list as an entry", [[]]],
    ["a fraction", [1.5]],
    ["a number beyond the safe range", [2 ** 53]],
    ["no entries", []],
  ])("refuses a set of %s", (_label, entries) => {
    expect(SetFile.safeParse({ verifier: "v", entries }).success).toBe(false);
  });

  it("refuses an unknown key", () => {
    expectUnknownKey(SetFile.safeParse({ verifier: "v", entries: [1], note: "x" }), "", "note");
  });
});

// Task 0022, gate 4: the example of section 4 parses as printed, so the document cannot drift from
// the schema again.
describe("the practice example in schema.md section 4", () => {
  it("is a practice entry that passes the schema as printed", () => {
    const doc = readFileSync(resolve(import.meta.dirname, "../../docs/content/schema.md"), "utf8");
    const section = doc.slice(doc.indexOf("## 4. Practice generators"));
    const block = /```yaml\n([\s\S]*?)```/.exec(section)?.[1];
    if (block === undefined) throw new Error("no yaml block in section 4");
    const entries = readYaml(block);
    expect(Array.isArray(entries) && entries.length).toBe(1);
    const [entry] = entries as unknown[];
    const result = PracticeEntry.safeParse(entry);
    expect(result.error?.issues).toBeUndefined();
    expect(result.data).toMatchObject({ id: "m1.swap-or-not", checker: "MULTI", cards: { generator: "face-cards" } });
  });
});
