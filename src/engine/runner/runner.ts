// The task runner: a pure, deterministic state machine for one task (plan 0001 section 3.6). A
// scenario is passed in as written; a practice item is instantiated first and passed in the same
// way. Every transition returns a new state, or the same state object when it does not apply.
// The runner writes no child-facing text: everything it emits is one of the task's own Lines.
import type { Line, Step, Task } from "../../schemas/story.ts";
import { CheckerError, checkerFor, checkWhy, whyOptionsView } from "../checkers/index.ts";
import type { Answer, CheckerErrorKind, CheckResult } from "../checkers/index.ts";
import type { PlaceholderValues } from "../line/index.ts";
import { isSeed, seededShuffle } from "./shuffle.ts";

/** There is deliberately no "wrong" phase (ADR-0007). */
export type Phase = "bubble" | "working" | "committed" | "reaction" | "why" | "done";

/** What she does before "Prüfen"; each one can be undone. A widget action is opaque to the runner. */
export type WorkAction =
  | { readonly type: "select"; readonly id: string }
  | { readonly type: "deselect"; readonly id: string }
  | { readonly type: "widget"; readonly action: unknown };

export type Action =
  | WorkAction
  | { readonly type: "undo" }
  | { readonly type: "check" }
  | { readonly type: "react" }
  | { readonly type: "continue" }
  | { readonly type: "hint" }
  | { readonly type: "skip" };

export interface Attempt {
  readonly step: number;
  readonly answer: Answer;
  readonly result: CheckResult;
  readonly reaction: Line;
}

/** A CheckerError caught on "Prüfen": a broken step, for the parent corner, never shown to her. */
export interface RunnerError {
  readonly step: number;
  readonly kind: CheckerErrorKind;
  readonly message: string;
}

export interface RunnerOptions {
  /** Orders the why options; the same seed gives the same order. */
  readonly seed: number;
  /** A practice item's drawn values, shared by every step; the UI fills placeholders with them. */
  readonly values?: PlaceholderValues | undefined;
}

export interface RunnerState {
  readonly task: Task;
  readonly seed: number;
  readonly values: PlaceholderValues | undefined;
  readonly step: number;
  readonly phase: Phase;
  /** Work kept from earlier commits of this step: not undoable. */
  readonly base: readonly WorkAction[];
  /** Work since the last commit: undo pops from here. */
  readonly actions: readonly WorkAction[];
  readonly hints: readonly Line[];
  readonly path: readonly Attempt[];
  readonly errors: readonly RunnerError[];
}

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

function currentStep(state: RunnerState): Step | undefined {
  return state.phase === "done" ? undefined : state.task.steps[state.step];
}

function entryPhase(step: Step | undefined): Phase {
  if (step === undefined) return "done";
  return step.kind === "why" ? "why" : "bubble";
}

function optionIds(step: Step): string[] {
  return step.kind === "scene" ? [] : (step.options ?? []).map((option) => option.id);
}

function singlePick(step: Step): boolean {
  return step.kind === "why" || (step.kind !== "scene" && step.check.type === "CHOICE");
}

function selectedOf(step: Step, actions: readonly WorkAction[]): string[] {
  const single = singlePick(step);
  let selected: string[] = [];
  for (const action of actions) {
    if (action.type === "select") selected = single ? [action.id] : [...selected, action.id];
    if (action.type === "deselect") selected = selected.filter((id) => id !== action.id);
  }
  return selected;
}

function selected(state: RunnerState): string[] {
  const step = currentStep(state);
  return step === undefined ? [] : selectedOf(step, [...state.base, ...state.actions]);
}

/** She can work (select, undo, check) in the opening of an answer step, while working, or in a why step. */
function canWork(state: RunnerState): boolean {
  const step = currentStep(state);
  if (step === undefined || step.kind === "scene") return false;
  return step.kind === "why" ? state.phase === "why" : state.phase === "bubble" || state.phase === "working";
}

function canCheck(state: RunnerState): boolean {
  const step = currentStep(state);
  if (step === undefined || !canWork(state)) return false;
  const picks = selected(state).length;
  if (singlePick(step)) return picks === 1;
  if (step.kind !== "why" && step.kind !== "scene" && step.check.type === "MULTI") return picks > 0;
  return true;
}

function addWork(state: RunnerState, action: WorkAction): RunnerState {
  const step = currentStep(state);
  return { ...state, phase: step?.kind === "why" ? "why" : "working", actions: [...state.actions, action] };
}

function advance(state: RunnerState): RunnerState {
  const next = state.step + 1;
  const step = state.task.steps[next];
  if (step === undefined) return { ...state, phase: "done", base: [], actions: [] };
  return { ...state, step: next, phase: entryPhase(step), base: [], actions: [] };
}

function reactionFor(step: AnswerStep, result: CheckResult): Line {
  if (result.kind === "right") return step.rightReaction;
  if (result.kind === "slip") return step.expectedSlips?.[result.slip]?.reaction ?? step.gentleReaction;
  return step.gentleReaction;
}

// ---------------------------------------------------------------------------------------------
// Transitions

export function start(task: Task, options: RunnerOptions): RunnerState {
  if (!isSeed(options.seed)) throw new RangeError(`A seed is a whole number from 0 to 2^32 - 1, not ${options.seed}`);
  return {
    task,
    seed: options.seed,
    values: options.values,
    step: 0,
    phase: entryPhase(task.steps[0]),
    base: [],
    actions: [],
    hints: [],
    path: [],
    errors: [],
  };
}

export function select(state: RunnerState, id: string): RunnerState {
  const step = currentStep(state);
  if (step === undefined || !canWork(state) || !optionIds(step).includes(id) || selected(state).includes(id)) {
    return state;
  }
  return addWork(state, { type: "select", id });
}

export function deselect(state: RunnerState, id: string): RunnerState {
  if (!canWork(state) || !selected(state).includes(id)) return state;
  return addWork(state, { type: "deselect", id });
}

export function widget(state: RunnerState, action: unknown): RunnerState {
  return canWork(state) ? addWork(state, { type: "widget", action }) : state;
}

export function undo(state: RunnerState): RunnerState {
  if (!canWork(state) || state.actions.length === 0) return state;
  return { ...state, actions: state.actions.slice(0, -1) };
}

/** "Prüfen": checks her answer, appends the attempt to the path. A CheckerError takes the gentle path. */
export function check(state: RunnerState): RunnerState {
  const step = currentStep(state);
  if (step === undefined || step.kind === "scene" || !canCheck(state)) return state;
  const picked = selected(state);
  const answer: Answer = singlePick(step) ? (picked[0] ?? "") : picked;
  let result: CheckResult;
  let reaction: Line;
  let errors = state.errors;
  try {
    if (step.kind === "why") {
      ({ result, reaction } = checkWhy(picked[0] ?? "", step));
    } else {
      result = checkerFor(step.check.type)(answer, step);
      reaction = reactionFor(step, result);
    }
  } catch (error) {
    if (!(error instanceof CheckerError)) throw error;
    result = { kind: "gentle" };
    reaction = step.gentleReaction;
    errors = [...errors, { step: state.step, kind: error.kind, message: error.message }];
  }
  return {
    ...state,
    phase: "committed",
    base: [...state.base, ...state.actions],
    actions: [],
    path: [...state.path, { step: state.step, answer, result, reaction }],
    errors,
  };
}

export function react(state: RunnerState): RunnerState {
  return state.phase === "committed" ? { ...state, phase: "reaction" } : state;
}

/** "Weiter": past an opening or a scene, or on from a reaction (next step when right, else try again). */
export function proceed(state: RunnerState): RunnerState {
  const step = currentStep(state);
  if (step === undefined) return state;
  if (state.phase === "bubble") return step.kind === "scene" ? advance(state) : { ...state, phase: "working" };
  if (state.phase !== "reaction") return state;
  if (state.path.at(-1)?.result.kind === "right") return advance(state);
  return { ...state, phase: step.kind === "why" ? "why" : "working" };
}

/** Releases the next hint in the task's order; never by itself, never more than the task has. */
export function hint(state: RunnerState): RunnerState {
  const all = state.task.hints ?? [];
  if (state.phase === "done" || state.hints.length >= all.length) return state;
  return { ...state, hints: all.slice(0, state.hints.length + 1) };
}

/** "Ich bin schon warm": ends a warmup task. Only her unfinished work goes; nothing marks the skip. */
export function skip(state: RunnerState): RunnerState {
  if (state.task.level !== "warmup" || state.phase === "done") return state;
  return { ...state, phase: "done", base: [], actions: [] };
}

export function reduce(state: RunnerState, action: Action): RunnerState {
  switch (action.type) {
    case "select":
      return select(state, action.id);
    case "deselect":
      return deselect(state, action.id);
    case "widget":
      return widget(state, action.action);
    case "undo":
      return undo(state);
    case "check":
      return check(state);
    case "react":
      return react(state);
    case "continue":
      return proceed(state);
    case "hint":
      return hint(state);
    case "skip":
      return skip(state);
  }
}

// ---------------------------------------------------------------------------------------------
// The public view: what the UI may see. Built field by field, so nothing hidden leaks by a spread:
// no correct mark, no check, no counts.

export interface OptionView {
  readonly id: string;
  readonly text: Line;
}

export interface AttemptView {
  readonly stepKind: Step["kind"] | undefined;
  readonly answer: Answer;
  readonly result: CheckResult["kind"];
  readonly reaction: Line;
}

export interface RunnerView {
  readonly phase: Phase;
  readonly stepKind: Step["kind"] | undefined;
  /**
   * What KI-tty's bubble shows: an opening or a scene's lines, the reaction, or a why step's prompt,
   * which stays while she chooses (a retry shows the prompt alone). Empty while she works on an
   * answer step and after a commit.
   */
  readonly bubble: readonly Line[];
  readonly card: Line | undefined;
  readonly options: readonly OptionView[];
  readonly selected: readonly string[];
  readonly widget: string | undefined;
  readonly props: Readonly<Record<string, unknown>> | undefined;
  readonly widgetActions: readonly unknown[];
  readonly canUndo: boolean;
  readonly canCheck: boolean;
  readonly canAskHint: boolean;
  readonly canSkip: boolean;
  readonly hints: readonly Line[];
  readonly path: readonly AttemptView[];
  readonly values: PlaceholderValues | undefined;
}

// The task's bubble and card open the first step; later answer steps may bring their own.
function openingLines(task: Task, index: number, step: Step): Line[] {
  const first = index === 0 ? [task.bubble] : [];
  if (step.kind === "scene") return [...first, ...step.lines];
  if (step.kind === "why") return [...first, step.prompt];
  if (index === 0) return first;
  return step.bubble === undefined ? [] : [step.bubble];
}

function bubbleOf(state: RunnerState, step: Step | undefined): Line[] {
  if (step === undefined) return [];
  if (state.phase === "why" && step.kind === "why" && state.path.some((attempt) => attempt.step === state.step)) {
    return [step.prompt];
  }
  if (state.phase === "bubble" || state.phase === "why") return openingLines(state.task, state.step, step);
  if (state.phase === "reaction") {
    const last = state.path.at(-1);
    return last === undefined ? [] : [last.reaction];
  }
  return [];
}

function cardOf(state: RunnerState, step: Step | undefined): Line | undefined {
  if (step === undefined) return undefined;
  // A later why step shows no card: the task card is the instruction of the step before (task 0029).
  if (state.step > 0 && step.kind === "why") return undefined;
  if (state.step > 0 && step.kind !== "scene" && step.kind !== "why" && step.card !== undefined) return step.card;
  return state.task.card;
}

// Mixed with the step index, so two why steps of one task do not share one pattern.
function stepSeed(seed: number, index: number): number {
  return (seed ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0;
}

function optionsOf(state: RunnerState, step: Step | undefined): OptionView[] {
  if (step === undefined || step.kind === "scene") return [];
  if (step.kind === "why") return seededShuffle(whyOptionsView(step.options), stepSeed(state.seed, state.step));
  return (step.options ?? []).map(({ id, text }) => ({ id, text }));
}

// A deep copy of plain data, so writing through the view never reaches the task or the state.
function copy<T>(value: T): T {
  if (Array.isArray(value)) return value.map(copy) as T;
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, copy(child)])) as T;
}

export function view(state: RunnerState): RunnerView {
  const step = currentStep(state);
  const work = [...state.base, ...state.actions];
  return {
    phase: state.phase,
    stepKind: step?.kind,
    bubble: copy(bubbleOf(state, step)),
    card: copy(cardOf(state, step)),
    options: copy(optionsOf(state, step)),
    selected: selected(state),
    widget: step?.widget,
    props: copy(step?.props),
    widgetActions: work.flatMap((action) => (action.type === "widget" ? [copy(action.action)] : [])),
    canUndo: canWork(state) && state.actions.length > 0,
    canCheck: canCheck(state),
    canAskHint: hint(state) !== state,
    canSkip: skip(state) !== state,
    hints: copy(state.hints),
    path: state.path.map((attempt) => ({
      stepKind: state.task.steps[attempt.step]?.kind,
      answer: copy(attempt.answer),
      result: attempt.result.kind,
      reaction: copy(attempt.reaction),
    })),
    values: copy(state.values),
  };
}
