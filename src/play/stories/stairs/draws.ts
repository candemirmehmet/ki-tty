// The practice draws and the number options, pure so they can be checked in Node: no React, no text.
import type { PracticeSpec } from "../../kit/practice.ts";
import { answerOptions, shuffle } from "../../kit/practice.ts";
import { fib, opa } from "./routes.ts";

// Normal: 3 to 6 steps, predict, carry, build the jump routes. Steep: 7 to 12 steps along the number row
// only (opa = 0), or Opa's rule on 4 to 6 steps (opa = 1).
export type K = "n" | "opa";
export const SPEC: PracticeSpec<K> = {
  normal: { n: [3, 6], opa: [0, 0] },
  steep: { n: [4, 12], opa: [0, 1] },
  where: (d, band) => band === "normal" || (d.opa === 1 ? d.n <= 6 : d.n >= 7),
};

/**
 * Three options for "the next number is a + b" (a before b): the sum and her two slips, b + 1 (one more than
 * the last) and 2b (the last one twice), filled with neighbours where a slip is the sum itself or does not
 * fit the drawn place. The sum's place is drawn under `key`, so "tap the middle one" never works.
 */
export function sumOptions(a: number, b: number, key: string, rand?: () => number): number[] {
  return answerOptions(a + b, [b + 1, 2 * b], { count: 3, key, min: 1, rand });
}

export type MissKind = "plusOne" | "double" | "addTwo";

/** Which line answers a wrong pick x in "the next number is a + b": every filler gets addTwo's "add the last two". */
export function missKind(x: number, b: number): MissKind {
  return x === b + 1 ? "plusOne" : x === 2 * b ? "double" : "addTwo";
}

/** The options for a normal practice round on n steps: the next count after FIB[n - 2] and FIB[n - 1]. */
export const normalOptions = (n: number, rand?: () => number): number[] => sumOptions(fib(n - 2), fib(n - 1), "stairs:row", rand);

/**
 * Opa's count, our count, and one more near them, smallest first as NumberChoices shows them. Every pick
 * here is a guess before building, so no option is wrong and the place needs no key.
 */
export function opaOptions(n: number, rand?: () => number): number[] {
  const two: number[] = [opa(n), fib(n)];
  const third = shuffle(
    [opa(n - 1) + 1, opa(n) + 1, fib(n) + 1, opa(n) - 1].filter((x, i, all) => x > 0 && !two.includes(x) && all.indexOf(x) === i),
    rand,
  )[0];
  return (third === undefined ? two : [...two, third]).sort((p, q) => p - q);
}
