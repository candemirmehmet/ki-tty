import type { Check, ExpectedSlip } from "../../schemas/story.ts";

// What the runner picks a reaction from. There is deliberately no "wrong" member (ADR-0007).
export type CheckResult =
  | { readonly kind: "right" }
  /** `slip` indexes the step's `expectedSlips`. */
  | { readonly kind: "slip"; readonly slip: number }
  | { readonly kind: "gentle" };

/** Her committed answer: an id for CHOICE, a list of ids for MULTI. */
export type Answer = string | number | readonly string[];

/** The step's parameters a checker reads; an answer step from story.ts fits as it is. */
export interface CheckParams {
  readonly check: Check;
  readonly expectedSlips?: readonly ExpectedSlip[] | undefined;
}

export type Checker = (answer: Answer, params: CheckParams) => CheckResult;
