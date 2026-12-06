import type { Line, Step, WhyOption } from "../../schemas/story.ts";
import { checkChoice } from "./choice.ts";
import { CheckerError } from "./error.ts";
import type { CheckResult } from "./types.ts";

export type WhyStep = Extract<Step, { kind: "why" }>;

/** A why option as the UI may see it before she commits: no correct mark, no reaction. */
export interface WhyOptionView {
  readonly id: string;
  readonly text: Line;
}

export interface WhyVerdict {
  readonly result: CheckResult;
  readonly reaction: Line;
}

/** Built field by field, so a key added to WhyOption later is not passed to the UI by accident. */
export function whyOptionsView(options: readonly WhyOption[]): WhyOptionView[] {
  return options.map(({ id, text }) => ({ id, text }));
}

/**
 * The choose-why step: CHOICE over the why options. Returns the chosen option's reaction, or the
 * step's right or gentle reaction when that option has none.
 */
export function checkWhy(answer: string, step: WhyStep): WhyVerdict {
  const chosen = step.options.find((option) => option.id === answer);
  if (chosen === undefined) throw new CheckerError("unknown-option", `${answer} is not an option of this why step`);
  // The schema guarantees exactly one correct option.
  const correct = step.options.find((option) => option.correct)?.id ?? "";
  const result = checkChoice(answer, { check: { type: "CHOICE", correct } });
  const fallback = result.kind === "right" ? step.rightReaction : step.gentleReaction;
  return { result, reaction: chosen.reaction ?? fallback };
}
