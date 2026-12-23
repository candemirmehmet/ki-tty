// The garden's practice ranges and the options for its number questions.
import { answerOptions } from "../../kit/practice.ts";
import type { PracticeSpec } from "../../kit/practice.ts";

// No side is a whole ten, so there is always a tens piece to cut off. Steep reaches 29 x 29.
export const PRACTICE: PracticeSpec<"a" | "b"> = {
  normal: { a: [11, 15], b: [11, 16] },
  steep: { a: [16, 29], b: [12, 29] },
  where: (n) => n.a % 10 !== 0 && n.b % 10 !== 0,
};

/** The product and her slips: adding instead of multiplying, one row too many or too few, a ten off. */
export function productOptions(p: number, q: number): number[] {
  const v = p * q;
  const slips = [p + q, v + q, v - q, v + 10, v - 10, v + p].filter((x) => x > 0);
  return answerOptions(v, slips, { count: 3, key: "garden:product", min: 1 });
}

/** The sum and her slips: the smallest piece forgotten or added twice, a ten off. */
export function totalOptions(parts: readonly number[]): number[] {
  const s = parts.reduce((x, y) => x + y, 0);
  const min = Math.min(...parts);
  return answerOptions(s, [s - min, s + 10, s - 10, s + min], { count: 3, key: "garden:total", min: 1 });
}
