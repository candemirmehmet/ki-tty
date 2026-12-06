// Task 0009: practice items play through the runner of task 0007 exactly like a scenario. Three items
// of each fixture generator reach the right reaction, a slip's reaction and the gentle reaction, and
// end in `done`. The runner gets the item through start(task, { seed, values }), as a scenario.
import { describe, expect, it } from "vitest";
import { reduce, start, view } from "../../src/engine/runner/index.ts";
import type { Action, RunnerState } from "../../src/engine/runner/index.ts";
import { renderLine } from "../../src/engine/line/index.ts";
import { instantiate } from "../../src/practice/index.ts";
import type { PracticeItem } from "../../src/practice/index.ts";
import type { Step } from "../../src/schemas/story.ts";
import { practiceFixture } from "../helpers/practice-fixtures.ts";

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

function run(state: RunnerState, ...actions: Action[]): RunnerState {
  return actions.reduce(reduce, state);
}

/** Commits one card and walks on to the next phase. */
function tryCard(state: RunnerState, id: string): RunnerState {
  return run(state, { type: "select", id }, { type: "check" }, { type: "react" });
}

function cards(item: PracticeItem): { right: string; slip: string; gentle: string } {
  const step = item.task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  if (step?.check.type !== "CHOICE") throw new Error("a CHOICE answer step");
  const right = step.check.correct;
  const slip = String(step.expectedSlips?.[0]?.answer);
  const gentle = (step.options ?? []).map((o) => o.id).find((id) => id !== right && id !== slip);
  if (gentle === undefined) throw new Error("a card that is neither right nor a slip");
  return { right, slip, gentle };
}

describe.each(["add-choice", "pairs-choice"] as const)("items of %s through the runner", (fixture) => {
  const entry = practiceFixture(fixture);

  it.each([3, 17, 2024])("seed %i plays to done through the right, a slip and the gentle reaction", (seed) => {
    const item = instantiate(entry, "warmup", seed);
    let state = start(item.task, { seed: item.seed, values: item.values });
    expect(view(state).values).toEqual(item.values);
    expect(view(state).card).toEqual(entry.card);

    if (item.task.steps[0]?.kind === "scene") {
      // The claim scene: KI-tty's opening bubble and her claim, then "Weiter".
      expect(view(state).bubble).toEqual([entry.bubble, { ...entry.claim?.line, claim: true }]);
      state = run(state, { type: "continue" });
    }
    state = run(state, { type: "continue" });
    expect(view(state).phase).toBe("working");

    const { right, slip, gentle } = cards(item);
    state = tryCard(state, slip);
    expect(view(state).bubble).toEqual([entry.slips[0]?.reaction]);
    state = run(state, { type: "continue" });
    state = run(state, { type: "deselect", id: slip });
    state = tryCard(state, gentle);
    expect(view(state).bubble).toEqual([entry.gentleReaction]);
    state = run(state, { type: "continue" }, { type: "deselect", id: gentle });
    state = tryCard(state, right);
    expect(view(state).bubble).toEqual([entry.rightReaction]);
    state = run(state, { type: "continue" });

    const why = item.task.steps.at(-1);
    if (why?.kind === "why") {
      const reason = why.options.find((o) => o.correct);
      if (reason === undefined) throw new Error("one right reason");
      state = tryCard(state, reason.id);
      state = run(state, { type: "continue" });
    }

    expect(view(state).phase).toBe("done");
    expect(state.path.map((attempt) => attempt.result.kind)).toEqual([
      "slip",
      "gentle",
      "right",
      ...(why?.kind === "why" ? ["right"] : []),
    ]);
  });

  it("shows the card with the item's own numbers in both languages", () => {
    const item = instantiate(entry, "climb", 8);
    const card = view(start(item.task, { seed: item.seed, values: item.values })).card;
    for (const lang of ["de", "tr"] as const) {
      const text = renderLine(card?.[lang] ?? "", lang, item.values).map((part) => part.text).join("");
      expect(text).not.toContain("{");
      expect(text).toMatch(/\d/);
    }
  });
});

// Task 0022: a MULTI item plays the same way: she selects every card that fits, then "Prüfen".
describe("items of swap-multi through the runner", () => {
  const entry = practiceFixture("swap-multi");

  function sets(item: PracticeItem): { right: string[]; slip: string[]; gentle: string[] } {
    const step = item.task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
    if (step?.check.type !== "MULTI") throw new Error("a MULTI answer step");
    const slip = step.expectedSlips?.[0]?.answer;
    if (!Array.isArray(slip)) throw new Error("a slip set");
    const right = step.check.correct;
    // One card that is not right: neither the right set nor the slip set.
    const gentle = [(step.options ?? []).map((o) => o.id).find((id) => !right.includes(id)) ?? ""];
    return { right, slip, gentle };
  }

  const commit = (state: RunnerState, ids: readonly string[]): RunnerState =>
    run(state, ...ids.map((id): Action => ({ type: "select", id })), { type: "check" }, { type: "react" });
  const clear = (state: RunnerState, ids: readonly string[]): RunnerState =>
    run(state, { type: "continue" }, ...ids.map((id): Action => ({ type: "deselect", id })));

  it.each([3, 17, 2024])("seed %i plays to done through the right, a slip and the gentle reaction", (seed) => {
    const item = instantiate(entry, "warmup", seed);
    let state = start(item.task, { seed: item.seed, values: item.values });
    expect(view(state).values).toEqual(item.values);
    state = run(state, { type: "continue" });
    expect(view(state).phase).toBe("working");

    const { right, slip, gentle } = sets(item);
    state = commit(state, slip);
    expect(view(state).bubble).toEqual([entry.slips[0]?.reaction]);
    state = clear(state, slip);
    state = commit(state, gentle);
    expect(view(state).bubble).toEqual([entry.gentleReaction]);
    state = clear(state, gentle);
    state = commit(state, right);
    expect(view(state).bubble).toEqual([entry.rightReaction]);
    state = run(state, { type: "continue" });

    expect(view(state).phase).toBe("done");
    expect(state.path.map((attempt) => attempt.result.kind)).toEqual(["slip", "gentle", "right"]);
  });

  it("keeps the cards' numbers out of the runner's values except where a line shows them", () => {
    const item = instantiate(entry, "climb", 8);
    const shown = view(start(item.task, { seed: item.seed, values: item.values }));
    expect(Object.keys(shown.values ?? {}).sort()).toEqual(["a", "b"]);
  });
});
