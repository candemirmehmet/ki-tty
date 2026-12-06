import { checkChoice } from "./choice.ts";
import { CheckerError } from "./error.ts";
import { checkMulti } from "./multi.ts";
import type { Checker } from "./types.ts";

// The one list of answer checkers, keyed by a step's `check.type`. A new checker is one file here
// and one line in this list.
export const checkers: Readonly<Record<string, Checker>> = {
  CHOICE: checkChoice,
  MULTI: checkMulti,
};

export function checkerFor(name: string): Checker {
  // Own keys only, so "toString" or "__proto__" never resolve to a prototype member.
  const checker = Object.hasOwn(checkers, name) ? checkers[name] : undefined;
  if (checker === undefined) throw new CheckerError("unknown-checker", `no checker named ${name}`);
  return checker;
}
