import { CheckerError } from "./error.ts";
import type { Answer, CheckParams, CheckResult } from "./types.ts";

/** CHOICE: her one id against the one correct id. */
export function checkChoice(answer: Answer, params: CheckParams): CheckResult {
  const { check } = params;
  if (check.type !== "CHOICE") throw new CheckerError("check-type", `CHOICE checker given a ${check.type} check`);
  if (typeof answer !== "string") throw new CheckerError("answer-shape", "a CHOICE answer is one id");
  if (answer === check.correct) return { kind: "right" };
  const slip = (params.expectedSlips ?? []).findIndex((s) => s.answer === answer);
  return slip === -1 ? { kind: "gentle" } : { kind: "slip", slip };
}
