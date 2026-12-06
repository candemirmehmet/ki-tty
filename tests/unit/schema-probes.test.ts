// Regression tests from the tester's 31 schema probes of task 0002 (owner, gate 3 of task 0002, sent
// to task 0008). The probe script is gone; the cases are re-derived from the tester's entry in the
// Log of docs/tasks/0002-one-schema-for-both-kinds.md, in its order. Placeholder lines: test data.
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import * as S from "../../src/schemas/story.ts";

const line = (de: string, tr: string) => ({ de, tr });
const reactions = { rightReaction: line("Richtig", "Doğru"), gentleReaction: line("Sanft", "Nazik") };

function task(): Record<string, unknown> {
  return {
    id: "probe.task",
    module: "M1",
    bigIdea: "m1.swap",
    level: "climb",
    purpose: "training",
    production: false,
    metaMoment: "none",
    bubble: line("Blase", "Balon"),
    card: line("Karte", "Kart"),
    channels: [{ channel: "screen", awayFromScreen: false, safety: "none", prompt: line("Auftrag", "Görev") }],
    hints: [line("Eins", "Bir"), line("Zwei", "İki")],
    steps: [answerStep()],
  };
}

function answerStep(): Record<string, unknown> {
  return {
    kind: "decide",
    widget: "cards",
    options: [{ id: "x", text: line("X", "X") }, { id: "y", text: line("Y", "Y") }],
    check: { type: "CHOICE", correct: "x" },
    ...reactions,
  };
}

function whyStep(): Record<string, unknown> {
  return {
    kind: "why",
    widget: "why-cards",
    prompt: line("Warum", "Neden"),
    options: [
      { id: "r", text: line("Grund", "Sebep"), correct: true },
      { id: "w", text: line("Falsch", "Yanlış sebep"), correct: false },
    ],
    ...reactions,
  };
}

function practice(): Record<string, unknown> {
  return {
    kind: "practice",
    id: "probe.practice",
    bigIdea: "m1.swap",
    widget: "swap-cards",
    checker: "MULTI",
    params: { a: { int: "band.a" } },
    bands: { warmup: { a: [1, 9] } },
    constraints: [],
    derive: {},
    card: line("{a}", "{a}"),
    slips: [],
    hints: [line("Eins", "Bir"), line("Zwei", "İki")],
  };
}

function paths(result: z.ZodSafeParseResult<unknown>): string[] {
  expect(result.success).toBe(false);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.map(String).join("."));
}

function unknownKeysAt(result: z.ZodSafeParseResult<unknown>, path: string): string[] {
  expect(result.success).toBe(false);
  if (result.success) return [];
  return result.error.issues
    .filter((issue) => issue.code === "unrecognized_keys" && issue.path.map(String).join(".") === path)
    .flatMap((issue) => (issue.code === "unrecognized_keys" ? issue.keys : []));
}

describe("probes 1 to 16: every named schema of task 0002 is an exported Zod schema and type", () => {
  // Checked by `tsc --noEmit` (npm run typecheck); at run time these are no-ops.
  it("each exported type equals z.infer of its schema", () => {
    expectTypeOf<S.Lang>().toEqualTypeOf<z.infer<typeof S.Lang>>();
    expectTypeOf<S.Level>().toEqualTypeOf<z.infer<typeof S.Level>>();
    expectTypeOf<S.Channel>().toEqualTypeOf<z.infer<typeof S.Channel>>();
    expectTypeOf<S.Purpose>().toEqualTypeOf<z.infer<typeof S.Purpose>>();
    expectTypeOf<S.ToolId>().toEqualTypeOf<z.infer<typeof S.ToolId>>();
    expectTypeOf<S.Mood>().toEqualTypeOf<z.infer<typeof S.Mood>>();
    expectTypeOf<S.MetaMoment>().toEqualTypeOf<z.infer<typeof S.MetaMoment>>();
    expectTypeOf<S.Line>().toEqualTypeOf<z.infer<typeof S.Line>>();
    expectTypeOf<S.ChannelOption>().toEqualTypeOf<z.infer<typeof S.ChannelOption>>();
    expectTypeOf<S.WhyOption>().toEqualTypeOf<z.infer<typeof S.WhyOption>>();
    expectTypeOf<S.Check>().toEqualTypeOf<z.infer<typeof S.Check>>();
    expectTypeOf<S.Step>().toEqualTypeOf<z.infer<typeof S.Step>>();
    expectTypeOf<S.Task>().toEqualTypeOf<z.infer<typeof S.Task>>();
    expectTypeOf<S.ScenarioEntry>().toEqualTypeOf<z.infer<typeof S.ScenarioEntry>>();
    expectTypeOf<S.PracticeEntry>().toEqualTypeOf<z.infer<typeof S.PracticeEntry>>();
    expectTypeOf<S.Module>().toEqualTypeOf<z.infer<typeof S.Module>>();
  });

  it('Check["type"] is exactly the thirteen formats, and a negative control fails', () => {
    type Thirteen =
      | "NUM" | "CHOICE" | "MULTI" | "ORDER" | "SORT" | "BUILD" | "GRID"
      | "EXPR" | "LIST" | "PROOF" | "TYPED_TR" | "MYWAY" | "COMPARE";
    expectTypeOf<S.Check["type"]>().toEqualTypeOf<Thirteen>();
    // @ts-expect-error negative control: twelve formats are not the thirteen
    expectTypeOf<S.Check["type"]>().toEqualTypeOf<Exclude<Thirteen, "COMPARE">>();
    // @ts-expect-error negative control: Line is not ChannelOption
    expectTypeOf<S.Line>().toEqualTypeOf<z.infer<typeof S.ChannelOption>>();
  });

  const named = {
    Lang: S.Lang,
    Level: S.Level,
    Channel: S.Channel,
    Purpose: S.Purpose,
    ToolId: S.ToolId,
    Mood: S.Mood,
    MetaMoment: S.MetaMoment,
    Line: S.Line,
    ChannelOption: S.ChannelOption,
    WhyOption: S.WhyOption,
    Check: S.Check,
    Step: S.Step,
    Task: S.Task,
    ScenarioEntry: S.ScenarioEntry,
    PracticeEntry: S.PracticeEntry,
    Module: S.Module,
  };
  it.each(Object.entries(named))("%s", (_, schema) => {
    expect(schema).toBeInstanceOf(z.ZodType);
  });
});

describe("probes 17 to 19: steps of a task refuse task-level keys at steps.N", () => {
  const taskKeys = {
    level: "climb",
    purpose: "training",
    tool: "VE",
    production: false,
    metaMoment: "none",
    channels: [],
    hints: [],
  };
  const keys = Object.keys(taskKeys).sort();
  // The step with task keys sits second, so the path proves which step is meant.
  const inTask = (step: Record<string, unknown>) =>
    S.Task.safeParse({ ...task(), steps: [answerStep(), { ...step, ...taskKeys }] });

  it("17: an answer step", () => {
    expect(unknownKeysAt(inTask(answerStep()), "steps.1").sort()).toEqual(keys);
  });
  it("18: a why step", () => {
    expect(unknownKeysAt(inTask(whyStep()), "steps.1").sort()).toEqual(keys);
  });
  it("19: a scene step", () => {
    expect(unknownKeysAt(inTask({ kind: "scene", lines: [line("Zeile", "Satır")] }), "steps.1").sort()).toEqual(keys);
  });
});

describe("probes 20 to 22: a why step requires widget and both reactions", () => {
  it.each(["widget", "rightReaction", "gentleReaction"])("%s", (key) => {
    const step = whyStep();
    delete step[key];
    expect(paths(S.Step.safeParse(step))).toContain(key);
  });
});

describe("probes 23 to 31", () => {
  it("23: steps keep their order and each its own check", () => {
    const t = task();
    const second = { ...answerStep(), check: { type: "CHOICE", correct: "y" } };
    t.steps = [answerStep(), whyStep(), second];
    const parsed = S.Task.parse(t);
    expect(parsed.steps.map((step) => step.kind)).toEqual(["decide", "why", "decide"]);
    const checks = parsed.steps.flatMap((step) => ("check" in step && step.check ? [step.check] : []));
    expect(checks).toEqual([{ type: "CHOICE", correct: "x" }, { type: "CHOICE", correct: "y" }]);
  });

  it("24: a practice entry without kind fails at entries.0.kind", () => {
    const entry = practice();
    delete entry.kind;
    expect(paths(S.Module.safeParse({ id: "m", review: "draft", entries: [entry] }))).toContain("entries.0.kind");
  });

  it("25: the compiled Task refuses a list of meta moments", () => {
    expect(paths(S.Task.safeParse({ ...task(), metaMoment: ["compare", "steepness"] }))).toContain("metaMoment");
  });

  it("26: the compiled Task refuses four hints", () => {
    const four = [line("1", "1"), line("2", "2"), line("3", "3"), line("4", "4")];
    expect(paths(S.Task.safeParse({ ...task(), hints: four }))).toContain("hints");
  });

  it("27: the compiled Task refuses empty channels", () => {
    expect(paths(S.Task.safeParse({ ...task(), channels: [] }))).toContain("channels");
  });

  it("28: a parameter in two forms fails at params.a", () => {
    const entry = { ...practice(), params: { a: { int: "band.a", oneOf: [1, 2] } } };
    expect(paths(S.PracticeEntry.safeParse(entry))).toContain("params.a");
  });

  it("29: a band [5, 4] fails", () => {
    const entry = { ...practice(), bands: { warmup: { a: [5, 4] } } };
    expect(paths(S.PracticeEntry.safeParse(entry))).toContain("bands.warmup.a");
  });

  it("30: a band [3, 3] passes", () => {
    expect(S.PracticeEntry.safeParse({ ...practice(), bands: { warmup: { a: [3, 3] } } }).success).toBe(true);
  });

  it("31: tr as a parameter name fails beside a generator too", () => {
    const entry = { ...practice(), generator: "fixture-pairs", params: { tr: { oneOf: ["x"] } } };
    expect(paths(S.PracticeEntry.safeParse(entry))).toContain("params.tr");
  });
});
