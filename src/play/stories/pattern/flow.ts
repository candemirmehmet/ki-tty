// The main scene's steps, phases and what she has to do in each phase.
import type { Bi, PracticeSpec, StepDef } from "../../kit/index.ts";
import type { ExampleId } from "./Examples.tsx";
import { T } from "./text.ts";

// The step bar's steps. A step can hold several screens of the story's own flow (Phase below).
export type Step = "intro" | "b2" | "b3" | "predict" | "why" | "kitty" | "idea" | "examples" | "practice";
export type Phase = "intro" | "b2" | "b3" | "predict" | "b4" | "checked" | "why" | "square" | "kitty" | "kittyAsk" | "fixed" | "done";

// In story order: the title, the parts of the scene (tray 2, tray 3), the decision (guess, then build tray 4),
// the why, KI-tty wrong on purpose (tray 5), the idea, the extra examples, practice.
// b2 has no line: onEnter starts KI-tty's own first move. Help per phase comes from useHelp in the story.
export const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "b2" },
  { id: "b3", line: T.built2, mood: "happy", help: T.helpBuild },
  { id: "predict", line: T.predictQ, mood: "thinking", help: T.helpPredict },
  { id: "why", line: T.whyQ, mood: "thinking", help: T.helpWhy },
  { id: "kitty", line: T.kittyWrong, mood: "proud", help: T.helpKitty },
  { id: "idea", mood: "proud", help: T.helpMenu },
  { id: "examples" },
  { id: "practice" },
];

export const BUILD: Partial<Record<Phase, number>> = { b2: 2, b3: 3, b4: 4 };
export const EXAMPLE_ORDER: readonly ExampleId[] = ["stairs", "pond"];

/** What to do now: the hint under the scene. */
export const HINT: Readonly<Record<Phase, Bi>> = {
  intro: T.hintStart,
  b2: T.doBuild,
  b3: T.doBuild,
  predict: T.hintPick,
  b4: T.doBuild,
  checked: T.hintNext,
  why: T.hintCard,
  square: T.hintNext,
  kitty: T.hintYesNo,
  kittyAsk: T.hintPick,
  fixed: T.hintNext,
  done: T.hintChoose,
};
/** What to do now, more patiently: KI-tty's help button. */
export const HELP: Readonly<Record<Phase, Bi>> = {
  intro: T.helpIntro,
  b2: T.helpBuild,
  b3: T.helpBuild,
  predict: T.helpPredict,
  b4: T.helpBuild,
  checked: T.helpNext,
  why: T.helpWhy,
  square: T.helpNext,
  kitty: T.helpKitty,
  kittyAsk: T.helpKittyAsk,
  fixed: T.helpNext,
  done: T.helpMenu,
};

// What the trays hold when a step starts, as if every step before it were done.
export const START: Readonly<Record<number, number>> = { 1: 1, 2: 1, 3: 4, 4: 9, 5: 16 };
export const FILLED: Readonly<Record<Step, Readonly<Record<number, number>>>> = {
  intro: START,
  b2: START,
  b3: { ...START, 2: 4 },
  predict: { ...START, 2: 4, 3: 9 },
  why: { ...START, 2: 4, 3: 9, 4: 16 },
  kitty: { ...START, 2: 4, 3: 9, 4: 16 },
  idea: { 1: 1, 2: 4, 3: 9, 4: 16, 5: 25 },
  examples: START,
  practice: START,
};

// s = figure 1, d = what each figure adds. Steep skips ahead to figure 10, where s = d would make
// "10 times the jump" come out right by accident.
export const PRACTICE: PracticeSpec<"s" | "d"> = {
  normal: { s: [1, 5], d: [2, 4] },
  steep: { s: [2, 9], d: [3, 7] },
  where: (n, band) => band === "normal" || n.s !== n.d,
};
