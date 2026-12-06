import { CheckerError } from "./error.ts";
import type { Answer, CheckParams, CheckResult } from "./types.ts";

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  const left = new Set(a);
  const right = new Set(b);
  return left.size === right.size && [...left].every((id) => right.has(id));
}

/** MULTI: her selected ids against the expected set; order and repeats do not count. */
export function checkMulti(answer: Answer, params: CheckParams): CheckResult {
  const { check } = params;
  if (check.type !== "MULTI") throw new CheckerError("check-type", `MULTI checker given a ${check.type} check`);
  if (!Array.isArray(answer)) throw new CheckerError("answer-shape", "a MULTI answer is a list of ids");
  const chosen: readonly string[] = answer;
  if (sameSet(chosen, check.correct)) return { kind: "right" };
  // A slip whose answer is not a list cannot be a MULTI slip; it never matches.
  const slip = (params.expectedSlips ?? []).findIndex((s) => Array.isArray(s.answer) && sameSet(chosen, s.answer));
  return slip === -1 ? { kind: "gentle" } : { kind: "slip", slip };
}
