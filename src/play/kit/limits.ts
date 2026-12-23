// Limits that `npm run text:check` holds every story to. No DOM and no Node here: the check script and the tests
// read this file too.

/** The longest one-line `de:` or `tr:` value, in characters (FT7). */
export const MAX_LINE = 230;
/** The most steps a story may have (design 5.3 F). */
export const MAX_STEPS = 9;

/** What a step is for (`StepDef.kind`). The kit uses it only for structure warnings and the D6 step bar. */
export type StepKind = "intro" | "show" | "decide" | "why" | "examples" | "practice";

/**
 * True when a practice part sits in the wrong kind of step: `PracticeBar` belongs in practice, `PractiseButton`
 * (the way in) outside it. A step without a kind (`null`) is never misplaced, so stories without kinds stay quiet.
 */
export function barMisplaced(part: "practiceBar" | "practiseButton", kind: StepKind | null): boolean {
  if (kind === null) return false;
  return part === "practiceBar" ? kind !== "practice" : kind === "practice";
}

/** How the step bar treats steps (D6, playtest pending; the live choice is `STEP_BAR` in `tuning.ts`).
 * "keep" (a): every dot looks the same. "dim" (b): dots past the furthest reached step are dimmed.
 * "hideOnDecide" (c): the next arrow is hidden on a decide step. */
export type StepBarMode = "keep" | "dim" | "hideOnDecide";

/** True when dot `i` is dimmed: in "dim" mode, past the furthest reached step. Dimmed dots still jump. */
export function dotDimmed(mode: StepBarMode, i: number, reached: number): boolean {
  return mode === "dim" && i > reached;
}

/** True when the next arrow is hidden: in "hideOnDecide" mode, on a decide step. */
export function nextHidden(mode: StepBarMode, kind: StepKind | null): boolean {
  return mode === "hideOnDecide" && kind === "decide";
}
