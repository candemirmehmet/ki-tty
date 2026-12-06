// Task 0007: the task runner, a pure and deterministic state machine for one task. A scenario is
// passed in as written; a practice item is instantiated first and passed in the same way.
// Fixture tasks are written here; test lines are labels, not child-facing text.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { checkers } from "../../src/engine/checkers/index.ts";
import {
  check,
  deselect,
  hint,
  proceed,
  react,
  reduce,
  select,
  skip,
  start,
  undo,
  view,
  widget,
} from "../../src/engine/runner/index.ts";
import type { Action, Phase, RunnerState, RunnerView } from "../../src/engine/runner/index.ts";
import { Task } from "../../src/schemas/story.ts";
import type { Line } from "../../src/schemas/story.ts";

const root = resolve(import.meta.dirname, "../..");

function line(label: string): Line {
  return { de: label, tr: label };
}

const channels = [
  { channel: "screen" as const, awayFromScreen: false, safety: "none" as const, prompt: line("channel prompt") },
];

const base = {
  module: "fixture",
  bigIdea: "fixture-idea",
  purpose: "training" as const,
  production: false,
  metaMoment: "none" as const,
  channels,
};

// M1-W shape: a warmup with swap cards, MULTI, then a light why step.
const m1wShaped = Task.parse({
  ...base,
  id: "fixture.m1w-shaped",
  level: "warmup",
  bubble: line("m1w bubble"),
  card: line("m1w card"),
  hints: [line("m1w hint strategy"), line("m1w hint picture"), line("m1w hint first step")],
  steps: [
    {
      kind: "do",
      widget: "swap-cards",
      props: { columns: 3 },
      options: [
        { id: "plus", text: line("m1w option plus") },
        { id: "times", text: line("m1w option times") },
        { id: "minus", text: line("m1w option minus") },
      ],
      check: { type: "MULTI", correct: ["plus", "times"] },
      expectedSlips: [{ answer: ["plus"], reaction: line("m1w slip only plus") }],
      rightReaction: line("m1w right"),
      gentleReaction: line("m1w gentle"),
    },
    {
      kind: "why",
      widget: "select-cards",
      prompt: line("m1w why prompt"),
      options: [
        { id: "same-things", text: line("m1w why correct"), correct: true, reaction: line("m1w why correct reaction") },
        {
          id: "never-changes",
          text: line("m1w why misconception"),
          correct: false,
          misconception: "swap-always",
          reaction: line("m1w why misconception reaction"),
        },
      ],
      rightReaction: line("m1w why right"),
      gentleReaction: line("m1w why gentle"),
    },
  ],
});

// Two answer steps: a CHOICE, then a MULTI with its own bubble and card. Not a warmup.
const twoStep = Task.parse({
  ...base,
  id: "fixture.two-step",
  level: "climb",
  bubble: line("two bubble"),
  card: line("two card"),
  hints: [line("two hint strategy"), line("two hint picture")],
  steps: [
    {
      kind: "decide",
      widget: "select-cards",
      options: [
        { id: "a", text: line("two option a") },
        { id: "b", text: line("two option b") },
        { id: "c", text: line("two option c") },
      ],
      check: { type: "CHOICE", correct: "b" },
      expectedSlips: [{ answer: "c", reaction: line("two slip c") }],
      rightReaction: line("two right 1"),
      gentleReaction: line("two gentle 1"),
    },
    {
      kind: "do",
      widget: "select-cards",
      bubble: line("two step 2 bubble"),
      card: line("two step 2 card"),
      options: [
        { id: "x", text: line("two option x") },
        { id: "y", text: line("two option y") },
      ],
      check: { type: "MULTI", correct: ["y"] },
      rightReaction: line("two right 2"),
      gentleReaction: line("two gentle 2"),
    },
  ],
});

// An opener: scenes only, no card, no hints.
const sceneOnly = Task.parse({
  ...base,
  id: "fixture.scene-only",
  level: "warmup",
  bubble: line("scene bubble"),
  steps: [
    { kind: "scene", lines: [line("scene line 1"), line("scene line 2")] },
    { kind: "scene", widget: "picture", lines: [line("scene line 3")] },
  ],
});

// Four why options, one without its own reaction, for the shuffle and the fallback.
const whyFour = Task.parse({
  ...base,
  id: "fixture.why-four",
  level: "climb",
  bubble: line("four bubble"),
  card: line("four card"),
  hints: [line("four hint 1"), line("four hint 2"), line("four hint 3")],
  steps: [
    {
      kind: "why",
      widget: "select-cards",
      prompt: line("four prompt"),
      options: [
        { id: "w1", text: line("four w1"), correct: true },
        { id: "w2", text: line("four w2"), correct: false, misconception: "m2", reaction: line("four w2 reaction") },
        { id: "w3", text: line("four w3"), correct: false, misconception: "m3" },
        { id: "w4", text: line("four w4"), correct: false, misconception: "m4", reaction: line("four w4 reaction") },
      ],
      rightReaction: line("four right"),
      gentleReaction: line("four gentle"),
    },
  ],
});

// NUM has no checker yet: the registry throws a CheckerError for it.
const numTask = Task.parse({
  ...base,
  id: "fixture.num",
  level: "warmup",
  bubble: line("num bubble"),
  card: line("num card"),
  hints: [line("num hint 1"), line("num hint 2")],
  steps: [
    {
      kind: "do",
      widget: "number-pad",
      check: { type: "NUM", exact: 7 },
      rightReaction: line("num right"),
      gentleReaction: line("num gentle"),
    },
  ],
});

const fixtures = { m1wShaped, twoStep, sceneOnly, whyFour, numTask };

function run(state: RunnerState, ...actions: Action[]): RunnerState {
  return actions.reduce(reduce, state);
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

/** Every key anywhere inside a value. */
function keysOf(value: unknown, skip: readonly string[] = []): string[] {
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) =>
    skip.includes(key) ? [key] : [key, ...keysOf(child, skip)],
  );
}

/** Every Line-shaped object anywhere inside a value. */
function linesIn(value: unknown): Line[] {
  if (value === null || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  if (typeof record["de"] === "string" && typeof record["tr"] === "string") return [record as Line];
  return Object.values(record).flatMap(linesIn);
}

const SEED = 12345;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("states and transitions", () => {
  it("starts with the bubble and card shown on the first step", () => {
    const state = start(m1wShaped, { seed: SEED });
    expect(state.phase).toBe("bubble");
    expect(state.step).toBe(0);
    const v = view(state);
    expect(v.bubble).toEqual([m1wShaped.bubble]);
    expect(v.card).toEqual(m1wShaped.card);
    expect(v.options.map((o) => o.id)).toEqual(["plus", "times", "minus"]);
    expect(v.widget).toBe("swap-cards");
    expect(v.props).toEqual({ columns: 3 });
  });

  it("every transition is pure: a frozen state is not changed and the same input gives the same output", () => {
    const transitions: [string, (s: RunnerState) => RunnerState][] = [
      ["select", (s) => select(s, "plus")],
      ["deselect", (s) => deselect(s, "plus")],
      ["widget", (s) => widget(s, { swap: "minus" })],
      ["undo", undo],
      ["check", check],
      ["react", react],
      ["proceed", proceed],
      ["hint", hint],
      ["skip", skip],
    ];
    const states = [
      start(m1wShaped, { seed: SEED }),
      run(start(m1wShaped, { seed: SEED }), { type: "select", id: "plus" }),
      run(start(m1wShaped, { seed: SEED }), { type: "select", id: "plus" }, { type: "check" }),
      run(start(m1wShaped, { seed: SEED }), { type: "select", id: "plus" }, { type: "check" }, { type: "react" }),
    ];
    for (const state of states) {
      const snapshot = structuredClone(state);
      deepFreeze(state);
      for (const [name, transition] of transitions) {
        const once = transition(state);
        expect(transition(state), name).toEqual(once);
        expect(state, name).toEqual(snapshot);
      }
    }
  });

  it("bubble to working: her first action starts working", () => {
    const state = select(start(m1wShaped, { seed: SEED }), "plus");
    expect(state.phase).toBe("working");
    expect(view(state).selected).toEqual(["plus"]);
    expect(view(state).bubble).toEqual([]);
  });

  it("bubble to working: proceed also starts working on an answer step", () => {
    expect(proceed(start(m1wShaped, { seed: SEED })).phase).toBe("working");
  });

  it("working to committed: check", () => {
    const state = check(select(start(m1wShaped, { seed: SEED }), "plus"));
    expect(state.phase).toBe("committed");
    expect(view(state).bubble).toEqual([]);
    expect(view(state).canUndo).toBe(false);
  });

  it("committed to reaction: react shows the attempt's reaction", () => {
    const state = react(check(select(start(m1wShaped, { seed: SEED }), "plus")));
    expect(state.phase).toBe("reaction");
    expect(view(state).bubble).toEqual([line("m1w slip only plus")]);
  });

  it("reaction to why: after a right answer, proceed opens the why step", () => {
    const state = run(
      start(m1wShaped, { seed: SEED }),
      { type: "select", id: "plus" },
      { type: "select", id: "times" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(state.phase).toBe("why");
    expect(state.step).toBe(1);
    expect(view(state).bubble).toEqual([line("m1w why prompt")]);
    expect(view(state).selected).toEqual([]);
  });

  it("reaction to working: after a slip or a gentle reaction she tries again, her selection kept", () => {
    const state = run(start(m1wShaped, { seed: SEED }), { type: "select", id: "plus" }, { type: "check" }, { type: "react" }, { type: "continue" });
    expect(state.phase).toBe("working");
    expect(state.step).toBe(0);
    expect(view(state).selected).toEqual(["plus"]);
    expect(view(state).canUndo).toBe(false);
  });

  it("why to done: a right why answer ends the task", () => {
    const state = run(
      start(m1wShaped, { seed: SEED }),
      { type: "select", id: "plus" },
      { type: "select", id: "times" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "select", id: "same-things" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(state.phase).toBe("done");
    const v = view(state);
    expect(v.bubble).toEqual([]);
    expect(v.options).toEqual([]);
    expect(v.canCheck).toBe(false);
    expect(v.canAskHint).toBe(false);
    expect(v.canSkip).toBe(false);
  });

  it("a scene step shows its lines and proceed moves on; a scene-only task ends after its scenes", () => {
    let state = start(sceneOnly, { seed: SEED });
    expect(state.phase).toBe("bubble");
    expect(view(state).bubble).toEqual([sceneOnly.bubble, line("scene line 1"), line("scene line 2")]);
    expect(view(state).card).toBeUndefined();
    expect(view(state).canCheck).toBe(false);
    state = proceed(state);
    expect(state.phase).toBe("bubble");
    expect(view(state).bubble).toEqual([line("scene line 3")]);
    expect(view(state).widget).toBe("picture");
    state = proceed(state);
    expect(state.phase).toBe("done");
  });

  it("a later answer step opens with its own bubble and card", () => {
    const state = run(
      start(twoStep, { seed: SEED }),
      { type: "select", id: "b" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(state.phase).toBe("bubble");
    expect(state.step).toBe(1);
    expect(view(state).bubble).toEqual([line("two step 2 bubble")]);
    expect(view(state).card).toEqual(line("two step 2 card"));
  });

  it("an action in a state that does not take it changes nothing", () => {
    const opening = start(m1wShaped, { seed: SEED });
    expect(react(opening)).toBe(opening);
    expect(undo(opening)).toBe(opening);
    const committed = check(select(opening, "plus"));
    expect(select(committed, "times")).toBe(committed);
    expect(check(committed)).toBe(committed);
    expect(proceed(committed)).toBe(committed);
    const scene = start(sceneOnly, { seed: SEED });
    expect(check(scene)).toBe(scene);
    expect(select(scene, "anything")).toBe(scene);
  });
});

describe("the why step's bubble", () => {
  it("keeps the prompt while she chooses; a retry shows the prompt only, never the task's opening", () => {
    const opening = start(whyFour, { seed: SEED });
    expect(view(opening).bubble).toEqual([whyFour.bubble, line("four prompt")]);
    expect(view(select(opening, "w3")).bubble).toContainEqual(line("four prompt"));
    const retry = proceed(react(check(select(opening, "w3"))));
    expect(retry.phase).toBe("why");
    expect(view(retry).bubble).toEqual([line("four prompt")]);
    expect(view(select(retry, "w2")).bubble).toEqual([line("four prompt")]);
    expect(view(undo(select(retry, "w2"))).bubble).toEqual([line("four prompt")]);
  });

  it("a later why step shows its prompt on entry, while she chooses and after a gentle reaction", () => {
    const why = run(
      start(m1wShaped, { seed: SEED }),
      { type: "select", id: "plus" },
      { type: "select", id: "times" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(view(why).bubble).toEqual([line("m1w why prompt")]);
    expect(view(select(why, "never-changes")).bubble).toEqual([line("m1w why prompt")]);
    const retry = proceed(react(check(select(why, "never-changes"))));
    expect(view(retry).bubble).toEqual([line("m1w why prompt")]);
  });
});

describe("working", () => {
  it("select, deselect and opaque widget actions change the working state", () => {
    let state = start(m1wShaped, { seed: SEED });
    state = widget(state, { swap: "minus" });
    expect(state.phase).toBe("working");
    expect(view(state).widgetActions).toEqual([{ swap: "minus" }]);
    state = select(state, "plus");
    state = select(state, "times");
    expect(view(state).selected).toEqual(["plus", "times"]);
    state = deselect(state, "plus");
    expect(view(state).selected).toEqual(["times"]);
    expect(view(state).widgetActions).toEqual([{ swap: "minus" }]);
  });

  it("a CHOICE step and a why step hold one selection: a new pick replaces the old", () => {
    const choice = select(select(start(twoStep, { seed: SEED }), "a"), "c");
    expect(view(choice).selected).toEqual(["c"]);
    const why = select(select(start(whyFour, { seed: SEED }), "w2"), "w3");
    expect(view(why).selected).toEqual(["w3"]);
  });

  it("selecting an unknown option or one already selected, or deselecting one not selected, changes nothing", () => {
    const state = select(start(m1wShaped, { seed: SEED }), "plus");
    expect(select(state, "nope")).toBe(state);
    expect(select(state, "plus")).toBe(state);
    expect(deselect(state, "times")).toBe(state);
  });

  it("undo reverts the last action, whatever its kind", () => {
    const opening = start(m1wShaped, { seed: SEED });
    const one = select(opening, "plus");
    const two = widget(one, { swap: "plus" });
    const three = deselect(two, "plus");
    expect(view(undo(three))).toEqual(view(two));
    expect(view(undo(two))).toEqual(view(one));
    expect(view(undo(undo(three)))).toEqual(view(one));
  });

  it("undo before Prüfen is free and leaves nothing on the path", () => {
    const opening = start(m1wShaped, { seed: SEED });
    const undone = undo(widget(select(opening, "minus"), { swap: "minus" }));
    const cleared = undo(undone);
    expect(cleared.path).toEqual([]);
    expect(cleared.actions).toEqual([]);
    expect(cleared.base).toEqual([]);
    expect(view(cleared).selected).toEqual([]);
    expect(view(cleared).widgetActions).toEqual([]);
    expect({ ...cleared, phase: "bubble" }).toEqual(opening);
    expect(view(cleared).canUndo).toBe(false);
  });

  it("a commit cannot be undone; its widget actions stay in place for the next try", () => {
    const state = run(
      start(m1wShaped, { seed: SEED }),
      { type: "widget", action: { swap: "minus" } },
      { type: "select", id: "plus" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(undo(state)).toBe(state);
    expect(view(state).widgetActions).toEqual([{ swap: "minus" }]);
    const next = select(state, "times");
    expect(view(undo(next)).selected).toEqual(["plus"]);
  });

  it("Prüfen needs one pick on a CHOICE or why step and at least one on a MULTI step", () => {
    const choice = start(twoStep, { seed: SEED });
    expect(view(choice).canCheck).toBe(false);
    expect(check(choice)).toBe(choice);
    expect(view(select(choice, "a")).canCheck).toBe(true);
    const why = start(whyFour, { seed: SEED });
    expect(view(why).canCheck).toBe(false);
    expect(check(why)).toBe(why);
    const multi = start(m1wShaped, { seed: SEED });
    expect(view(multi).canCheck).toBe(false);
    expect(check(multi)).toBe(multi);
    const emptied = deselect(select(multi, "plus"), "plus");
    expect(view(emptied).canCheck).toBe(false);
    expect(check(emptied)).toBe(emptied);
    expect(check(emptied).path).toEqual([]);
    expect(view(select(multi, "plus")).canCheck).toBe(true);
    expect(check(select(multi, "plus")).phase).toBe("committed");
  });
});

describe("Prüfen commits through the checkers", () => {
  it("an answer step calls the registry's checker by check.type with the step's parameters", () => {
    const spy = vi.spyOn(checkers as Record<string, (typeof checkers)[string]>, "MULTI");
    const state = check(select(select(start(m1wShaped, { seed: SEED }), "times"), "plus"));
    expect(spy).toHaveBeenCalledTimes(1);
    const [answer, params] = spy.mock.calls[0] ?? [];
    expect(answer).toEqual(["times", "plus"]);
    expect(params?.check).toEqual({ type: "MULTI", correct: ["plus", "times"] });
    expect(params?.expectedSlips).toEqual([{ answer: ["plus"], reaction: line("m1w slip only plus") }]);
    expect(state.path[0]?.result).toEqual({ kind: "right" });
  });

  it("shows the right reaction, the matching slip's reaction or the gentle reaction", () => {
    const opening = start(m1wShaped, { seed: SEED });
    const reactionFor = (...ids: string[]): readonly Line[] =>
      view(react(check(ids.reduce((s, id) => select(s, id), opening)))).bubble;
    expect(reactionFor("plus", "times")).toEqual([line("m1w right")]);
    expect(reactionFor("plus")).toEqual([line("m1w slip only plus")]);
    expect(reactionFor("minus")).toEqual([line("m1w gentle")]);
    const choice = start(twoStep, { seed: SEED });
    expect(view(react(check(select(choice, "b")))).bubble).toEqual([line("two right 1")]);
    expect(view(react(check(select(choice, "c")))).bubble).toEqual([line("two slip c")]);
    expect(view(react(check(select(choice, "a")))).bubble).toEqual([line("two gentle 1")]);
  });

  it("a why step uses checkWhy and shows the chosen option's own reaction", () => {
    const opening = start(whyFour, { seed: SEED });
    const reactionFor = (id: string): readonly Line[] => view(react(check(select(opening, id)))).bubble;
    expect(reactionFor("w2")).toEqual([line("four w2 reaction")]);
    expect(reactionFor("w4")).toEqual([line("four w4 reaction")]);
    // Options without their own reaction fall back to the step's right or gentle reaction.
    expect(reactionFor("w1")).toEqual([line("four right")]);
    expect(reactionFor("w3")).toEqual([line("four gentle")]);
    const m1w = run(
      start(m1wShaped, { seed: SEED }),
      { type: "select", id: "plus" },
      { type: "select", id: "times" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(view(react(check(select(m1w, "same-things")))).bubble).toEqual([line("m1w why correct reaction")]);
    expect(view(react(check(select(m1w, "never-changes")))).bubble).toEqual([line("m1w why misconception reaction")]);
  });

  it("there is no wrong state: a not-right answer reacts and returns to working", () => {
    const phases = new Set<Phase>();
    let state = start(m1wShaped, { seed: SEED });
    for (const action of [
      { type: "select", id: "minus" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    ] as Action[]) {
      state = reduce(state, action);
      phases.add(state.phase);
    }
    expect([...phases].sort()).toEqual(["committed", "reaction", "working"]);
    expect(state.path.map((a) => a.result.kind)).toEqual(["gentle"]);
  });

  it("a CheckerError takes the gentle path and is recorded in the state, not thrown", () => {
    const opening = start(numTask, { seed: SEED });
    expect(opening.errors).toEqual([]);
    const committed = check(opening);
    expect(committed.phase).toBe("committed");
    expect(committed.errors).toEqual([{ step: 0, kind: "unknown-checker", message: "no checker named NUM" }]);
    expect(committed.path.map((a) => a.result)).toEqual([{ kind: "gentle" }]);
    expect(view(react(committed)).bubble).toEqual([line("num gentle")]);
    // The error is for the parent corner, never in the view she sees.
    expect(JSON.stringify(view(react(committed)))).not.toContain("no checker named");
    const again = check(proceed(react(committed)));
    expect(again.errors).toHaveLength(2);
  });

  it("a checker that throws something other than a CheckerError is a bug and is not swallowed", () => {
    vi.spyOn(checkers as Record<string, (typeof checkers)[string]>, "MULTI").mockImplementation(() => {
      throw new TypeError("bug");
    });
    expect(() => check(select(start(m1wShaped, { seed: SEED }), "plus"))).toThrow(TypeError);
  });
});

describe("the path", () => {
  it("every committed attempt is appended and stays after later attempts", () => {
    const state = run(
      start(m1wShaped, { seed: SEED }),
      { type: "select", id: "minus" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "deselect", id: "minus" },
      { type: "select", id: "plus" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "select", id: "times" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "select", id: "never-changes" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "select", id: "same-things" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(state.phase).toBe("done");
    expect(view(state).path).toEqual([
      { stepKind: "do", answer: ["minus"], result: "gentle", reaction: line("m1w gentle") },
      { stepKind: "do", answer: ["plus"], result: "slip", reaction: line("m1w slip only plus") },
      { stepKind: "do", answer: ["plus", "times"], result: "right", reaction: line("m1w right") },
      { stepKind: "why", answer: "never-changes", result: "gentle", reaction: line("m1w why misconception reaction") },
      { stepKind: "why", answer: "same-things", result: "right", reaction: line("m1w why correct reaction") },
    ]);
  });
});

describe("hints", () => {
  it("are released only on request, in order strategy, picture, first step; a fourth request releases nothing", () => {
    let state = start(m1wShaped, { seed: SEED });
    expect(view(state).hints).toEqual([]);
    expect(view(state).canAskHint).toBe(true);
    state = hint(state);
    expect(view(state).hints).toEqual([line("m1w hint strategy")]);
    state = hint(state);
    expect(view(state).hints).toEqual([line("m1w hint strategy"), line("m1w hint picture")]);
    state = hint(state);
    expect(view(state).hints).toEqual(m1wShaped.hints);
    expect(view(state).canAskHint).toBe(false);
    expect(hint(state)).toBe(state);
  });

  it("a task with two hints releases two; a scene-only task releases none", () => {
    const two = hint(hint(start(twoStep, { seed: SEED })));
    expect(hint(two)).toBe(two);
    const scene = start(sceneOnly, { seed: SEED });
    expect(view(scene).canAskHint).toBe(false);
    expect(hint(scene)).toBe(scene);
  });

  it("the runner never releases a hint by itself", () => {
    for (const state of walk(m1wShaped, ["hint"])) expect(view(state).hints).toEqual([]);
  });

  it("are shared by all steps: released hints stay and continue in order on the next step", () => {
    const state = run(
      start(twoStep, { seed: SEED }),
      { type: "hint" },
      { type: "select", id: "b" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    );
    expect(state.step).toBe(1);
    expect(view(state).hints).toEqual([line("two hint strategy")]);
    expect(view(hint(state)).hints).toEqual(twoStep.hints);
  });
});

describe("steps, draw and why order", () => {
  it("steps run in order", () => {
    const kinds: string[] = [];
    let state = start(twoStep, { seed: SEED });
    for (const action of [
      { type: "select", id: "b" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
      { type: "select", id: "y" },
      { type: "check" },
      { type: "react" },
      { type: "continue" },
    ] as Action[]) {
      const v = view(state);
      if (v.stepKind !== undefined && kinds.at(-1) !== `${state.step}:${v.stepKind}`) kinds.push(`${state.step}:${v.stepKind}`);
      state = reduce(state, action);
    }
    expect(kinds).toEqual(["0:decide", "1:do"]);
    expect(state.phase).toBe("done");
  });

  it("a practice item's draw is shared by all steps: the same values in every state", () => {
    const values = { a: 8, b: 5 };
    const states = walk(m1wShaped, [], values);
    for (const state of states) expect(view(state).values).toEqual(values);
    expect(view(start(twoStep, { seed: SEED })).values).toBeUndefined();
  });

  it("shuffles why options with the seed: same seed, same order", () => {
    const orderFor = (seed: number): string[] => view(start(whyFour, { seed })).options.map((o) => o.id);
    expect(orderFor(7)).toEqual(orderFor(7));
    expect([...orderFor(7)].sort()).toEqual(["w1", "w2", "w3", "w4"]);
    const orders = new Set(Array.from({ length: 20 }, (_, seed) => orderFor(seed).join(",")));
    expect(orders.size).toBeGreaterThan(1);
    // The order holds through selecting, undoing and committing.
    const opening = start(whyFour, { seed: 7 });
    const ids = view(opening).options.map((o) => o.id);
    expect(view(undo(select(opening, "w2"))).options.map((o) => o.id)).toEqual(ids);
    expect(view(proceed(react(check(select(opening, "w2"))))).options.map((o) => o.id)).toEqual(ids);
  });

  it("a seed outside 0 to 2^32 - 1 is refused", () => {
    expect(() => start(whyFour, { seed: -1 })).toThrow(RangeError);
    expect(() => start(whyFour, { seed: 1.5 })).toThrow(RangeError);
    expect(() => start(whyFour, { seed: 2 ** 32 })).toThrow(RangeError);
  });

  it("the public view has no correct mark, no check and no reaction before commit", () => {
    for (const task of [m1wShaped, whyFour, twoStep]) {
      for (const state of walk(task)) {
        const keys = keysOf(view(state));
        for (const hidden of ["correct", "check", "expectedSlips", "misconception", "rightReaction", "gentleReaction"]) {
          expect(keys, `${task.id} ${state.phase}`).not.toContain(hidden);
        }
        if (state.phase === "why") {
          for (const option of view(state).options) expect(Object.keys(option).sort()).toEqual(["id", "text"]);
        }
      }
    }
  });
});

describe("skip", () => {
  it("on a warmup task, skip ends the task, emits no line and leaves no record", () => {
    const before = run(start(m1wShaped, { seed: SEED }), { type: "hint" }, { type: "select", id: "plus" });
    expect(view(before).canSkip).toBe(true);
    const after = skip(before);
    expect(after.phase).toBe("done");
    expect(view(after).bubble).toEqual([]);
    expect(linesIn({ ...view(after), hints: [], path: [] })).toEqual([]);
    expect(keysOf(after).filter((key) => /skip/i.test(key))).toEqual([]);
    // Nothing is added: only the phase and her unfinished work change.
    expect(after).toEqual({ ...before, phase: "done", base: [], actions: [] });
  });

  it("a skip from the opening leaves the same state as the opening, ended", () => {
    const opening = start(sceneOnly, { seed: SEED });
    expect(skip(opening)).toEqual({ ...opening, phase: "done" });
  });

  it("is not offered and changes nothing on a task above warmup, or once done", () => {
    const climb = start(twoStep, { seed: SEED });
    expect(view(climb).canSkip).toBe(false);
    expect(skip(climb)).toBe(climb);
    const done = skip(start(m1wShaped, { seed: SEED }));
    expect(skip(done)).toBe(done);
  });
});

// Every state reachable from the start with the given actions, breadth first, up to a cap.
// Several tests walk the same task; each walk runs once.
const walks = new Map<string, RunnerState[]>();
function walk(task: Task, without: readonly Action["type"][] = [], values?: Record<string, number>): RunnerState[] {
  const cacheKey = JSON.stringify([task.id, without, values]);
  const cached = walks.get(cacheKey);
  if (cached !== undefined) return cached;
  const states = walkUncached(task, without, values);
  walks.set(cacheKey, states);
  return states;
}

function walkUncached(task: Task, without: readonly Action["type"][], values?: Record<string, number>): RunnerState[] {
  const ids = [
    ...new Set(
      task.steps.flatMap((step) => ("options" in step && step.options !== undefined ? step.options.map((o) => o.id) : [])),
    ),
  ];
  const all: Action[] = [
    ...ids.flatMap((id): Action[] => [
      { type: "select", id },
      { type: "deselect", id },
    ]),
    { type: "widget", action: { swap: "first" } },
    { type: "undo" },
    { type: "check" },
    { type: "react" },
    { type: "continue" },
    { type: "hint" },
    { type: "skip" },
  ];
  const actions = all.filter((action) => !without.includes(action.type));
  const first = start(task, values === undefined ? { seed: SEED } : { seed: SEED, values });
  const seen = new Map<string, RunnerState>();
  const queue = [first];
  // Keyed on what she can see, so histories that look the same are walked once.
  const key = (state: RunnerState): string => JSON.stringify([view(state), state.errors, state.actions.length > 0]);
  seen.set(key(first), first);
  while (queue.length > 0 && seen.size < 3000) {
    const state = queue.shift() as RunnerState;
    for (const action of actions) {
      const next = reduce(state, action);
      const k = key(next);
      if (!seen.has(k) && next.path.length <= 4) {
        seen.set(k, next);
        queue.push(next);
      }
    }
  }
  return [...seen.values()];
}

describe("walking every state of the fixture tasks", () => {
  it.each(Object.entries(fixtures))("%s reaches done, and every Line it emits is one of the task's own", (_name, task) => {
    const own = new Set(linesIn(task).map((l) => JSON.stringify(l)));
    const states = walk(task);
    expect(states.some((s) => s.phase === "done")).toBe(true);
    for (const state of states) {
      for (const emitted of linesIn(view(state))) {
        expect(own.has(JSON.stringify(emitted)), `${state.phase}: ${JSON.stringify(emitted)}`).toBe(true);
      }
    }
  });

  it("the M1-W-shaped task passes through every state", () => {
    const phases = new Set(walk(m1wShaped).map((s) => s.phase));
    expect([...phases].sort()).toEqual(["bubble", "committed", "done", "reaction", "why", "working"]);
  });
});

describe("the view is a copy", () => {
  // Writes into every object and array of a value: pushes into arrays, changes and adds keys.
  function scribble(value: unknown): void {
    if (Array.isArray(value)) {
      value.forEach(scribble);
      value.push("scribbled");
      return;
    }
    if (value === null || typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    for (const [key, child] of Object.entries(record)) {
      if (typeof child === "string") record[key] = `${child} scribbled`;
      else if (typeof child === "number") record[key] = child + 1000;
      else scribble(child);
    }
    record["scribbled"] = true;
  }

  it("writing through the view changes neither the task nor the state", () => {
    const opening = start(m1wShaped, { seed: SEED, values: { a: 8, b: 5 } });
    const working = run(opening, { type: "hint" }, { type: "widget", action: { swap: "minus", at: { x: 1 } } }, { type: "select", id: "plus" });
    const reacted = run(working, { type: "check" }, { type: "react" });
    const why = run(reacted, { type: "continue" }, { type: "select", id: "times" }, { type: "check" }, { type: "react" }, { type: "continue" });
    const later = run(start(twoStep, { seed: SEED }), { type: "select", id: "b" }, { type: "check" }, { type: "react" }, { type: "continue" });
    const states = [opening, working, reacted, why, later, start(sceneOnly, { seed: SEED })];
    const tasks = [m1wShaped, twoStep, sceneOnly].map((task) => [task, structuredClone(task)] as const);
    for (const state of states) {
      const before = structuredClone(state);
      const v = view(state);
      expect(v.bubble.length + (v.card === undefined ? 0 : 1) + v.options.length, state.phase).toBeGreaterThan(0);
      scribble(v);
      expect(state, state.phase).toEqual(before);
      expect(view(state), state.phase).toEqual(view(before));
    }
    for (const [task, copy] of tasks) expect(task).toEqual(copy);
  });

  it("the views tested above hold every kind of object the task or state could share", () => {
    const state = run(
      start(m1wShaped, { seed: SEED, values: { a: 8 } }),
      { type: "hint" },
      { type: "widget", action: { swap: "minus" } },
      { type: "select", id: "plus" },
      { type: "check" },
      { type: "react" },
    );
    const v = view(state);
    expect(v.bubble.length).toBeGreaterThan(0);
    expect(v.card).toBeDefined();
    expect(v.props).toBeDefined();
    expect(v.options.length).toBeGreaterThan(0);
    expect(v.widgetActions.length).toBeGreaterThan(0);
    expect(v.path.length).toBeGreaterThan(0);
    expect(v.hints.length).toBeGreaterThan(0);
    expect(v.values).toBeDefined();
  });
});

describe("the public view exposes no count", () => {
  const VIEW_KEYS = [
    "bubble",
    "canAskHint",
    "canCheck",
    "canSkip",
    "canUndo",
    "card",
    "hints",
    "options",
    "path",
    "phase",
    "props",
    "selected",
    "stepKind",
    "values",
    "widget",
    "widgetActions",
  ];

  it("has exactly the known keys, none of them about attempts, hints or time", () => {
    const counting = /count|attempt|tries|try|number|total|index|step$|time|elapsed|duration|score|point|star|streak|used|left|remaining/i;
    for (const task of Object.values(fixtures)) {
      for (const state of walk(task)) {
        const v: RunnerView = view(state);
        expect(Object.keys(v).sort()).toEqual(VIEW_KEYS);
        // Layout props, draw values and the widget's own actions belong to the content, not to her.
        const keys = keysOf(v, ["props", "values", "widgetActions"]);
        expect(keys.filter((key) => counting.test(key)), `${task.id} ${state.phase}`).toEqual([]);
      }
    }
  });

  it("holds no number anywhere outside props, values and widget actions", () => {
    const numbers = (value: unknown): number[] => {
      if (typeof value === "number") return [value];
      if (value === null || typeof value !== "object") return [];
      return Object.entries(value).flatMap(([key, child]) =>
        ["props", "values", "widgetActions"].includes(key) ? [] : numbers(child),
      );
    };
    for (const task of Object.values(fixtures)) {
      for (const state of walk(task, [], { a: 8 })) expect(numbers(view(state)), `${task.id} ${state.phase}`).toEqual([]);
    }
  });
});

describe("src/engine/runner/ stays plain", () => {
  const dir = resolve(root, "src/engine/runner");
  const files = readdirSync(dir).filter((name) => name.endsWith(".ts"));
  const engine = resolve(root, "src/engine");
  const story = resolve(root, "src/schemas/story.ts");

  it("imports only from src/schemas/story.ts and src/engine/: no React, no package", () => {
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const source = readFileSync(join(dir, name), "utf8");
      const specifiers = [...source.matchAll(/\b(?:from|import)\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");
      for (const specifier of specifiers) {
        expect(specifier.startsWith("."), `${name} imports ${specifier}`).toBe(true);
        const target = resolve(dirname(join(dir, name)), specifier);
        const allowed = target === story || target.startsWith(engine + sep);
        expect(allowed, `${name} imports ${relative(root, target)}`).toBe(true);
      }
    }
  });

  it("names no browser global, no clock and no dynamic import", () => {
    const banned = /\b(window|document|navigator|localStorage|sessionStorage|fetch|setTimeout|setInterval|Date|performance|Math\.random)\b|\bimport\s*\(/;
    for (const name of files) expect(readFileSync(join(dir, name), "utf8"), name).not.toMatch(banned);
  });
});
