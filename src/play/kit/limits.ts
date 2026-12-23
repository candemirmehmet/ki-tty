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
