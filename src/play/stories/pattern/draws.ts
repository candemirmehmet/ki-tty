// Practice draws and the options of every number she picks, pure so they can be checked in Node: no React, no text.
import type { PracticeSpec } from "../../kit/practice.ts";
import { answerOptions } from "../../kit/practice.ts";

// s = figure 1, d = what each figure adds. Steep skips ahead to figure 10, where s = d would make
// "10 times the jump" come out right by accident.
export const PRACTICE: PracticeSpec<"s" | "d"> = {
  normal: { s: [1, 5], d: [2, 4] },
  steep: { s: [2, 9], d: [3, 7] },
  where: (n, band) => band === "normal" || n.s !== n.d,
};

/**
 * Which line a practice option gets: `ok` the right one; normal `double` (T.pGentleDouble) and `plusOne`
 * (T.pGentlePlusOne, "Jedes Mal kommen d dazu", names the jump, not her number); steep `noStart` (T.pTenNoStart)
 * and `off` (T.pTenOff, the count of jumps).
 */
export type Kind = "ok" | "double" | "plusOne" | "noStart" | "off";

/** Task 8 pool rank space: fillers are pool members only, and the place rule holds under the key. */
function poolOptions(right: number, pool: readonly number[], o: { count: 2 | 3; key: string; rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const at = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return at.map((i) => ranked[i]);
}

/**
 * Figure 4 in a normal round, three options. Today's slips sit one on each side of s + 3d (the double of
 * figure 3 above, one more than figure 3 below); the pool adds figure 3 again (below) and one too many (above),
 * so the right one's place moves. Order for every s 1..5 and d 2..4: s+2d < s+2d+1 < s+3d < s+3d+1 < 2s+4d.
 */
export function fourOptions(s: number, d: number, rand?: () => number): number[] {
  const pool = [2 * (s + 2 * d), s + 2 * d + 1, s + 2 * d, s + 3 * d + 1];
  return poolOptions(s + 3 * d, pool, { count: 3, key: "pattern:fig4", rand });
}

/**
 * Figure 10 in a steep round, three options: 10d and 9d (the start forgotten), s + 10d and s + 11d (a jump
 * too many). 9d is always below and s + 11d always above, so every place can occur.
 */
export function tenOptions(s: number, d: number, rand?: () => number): number[] {
  const pool = [10 * d, s + 10 * d, 9 * d, s + 11 * d];
  return poolOptions(s + 9 * d, pool, { count: 3, key: "pattern:fig10", rand });
}

/** The line each option gets (Review Focus 5): every wrong option either is a named slip or hears a line that names no number of hers. */
export function kindOf(n: number, s: number, d: number, steep: boolean): Kind {
  if (steep) {
    if (n === s + 9 * d) return "ok";
    if (n === 10 * d || n === 9 * d) return "noStart";
    return "off";
  }
  if (n === s + 3 * d) return "ok";
  if (n === 2 * (s + 2 * d)) return "double";
  return "plusOne";
}

/**
 * A one-off question with two named slips (Task 8): two options, the right one left or right, where the slips
 * lie on both sides; the fixed sorted [right, ...slips] where they lie on one side (section 11).
 */
export function slipOptions(right: number, slips: readonly number[], key: string, rand?: () => number): number[] {
  const both = slips.some((v) => v < right) && slips.some((v) => v > right);
  if (both) return poolOptions(right, slips, { count: 2, key, rand });
  return [...new Set([right, ...slips])].sort((a, b) => a - b);
}

/** The main guess for the next square (1, 4, 9, then 16): T.check14 and T.check18 name the slips. */
export const GUESS = { right: 16, slips: [14, 18] } as const;
/** The jump after 3, 5, 7: T.jump7 names 3, 5, 7 and the rule, not her number. */
export const JUMP = { right: 9, slips: [7, 11] } as const;
