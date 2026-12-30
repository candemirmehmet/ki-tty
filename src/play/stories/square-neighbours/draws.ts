// Pure parts of the square-neighbours practice, loaded by the node tests: no React, no text.ts values,
// type-only kit imports plus the kit's pure practice and at modules.
import { at, pickFrom } from "../../kit/at.ts";
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";

/** The square's sides of normal practice: centres that are not tens come first (11 × 13, 14 × 16). */
export const NORMAL_SIDES = [12, 15, 20, 30, 40, 50] as const;

// The side t of the square; d 1..3: how far the card numbers are from t, a = t - d, b = t + d.
// o 0..1: card order, "{a} × {b}" (o = 0) or "{b} × {a}" (o = 1).
// Normal: k 0..5 is an index into NORMAL_SIDES, d 1 (12 draws): 11 × 13 = 143 (grid, pitch 26), 14 × 16 = 224
// (grid, pitch 21), 19 × 21 = 399 (grid, pitch 16); head 29 × 31 = 899, 39 × 41 = 1599, 49 × 51 = 2499. Leftover 1.
// Warm-up, not drawn: the first round of each practice visit is t = 10, d = 1 (9 × 11 = 99, grid, pitch 32), o drawn.
// Steep: k 1..5 gives t = 10·k, d 2..3 (20 draws): grid 8 × 12 = 96 (pitch 32), 7 × 13 = 91 (pitch 30),
// 18 × 22 = 396, 17 × 23 = 391 (pitch 16); head 28 × 32 = 896, 27 × 33 = 891, 38 × 42 = 1596, 37 × 43 = 1591,
// 48 × 52 = 2496, 47 × 53 = 2491. Leftover 4 or 9.
// Grid round when t <= 20 (cake board, she moves the strips); head round when t >= 30 (no grid, plate only).
// The first steep round of a visit is a grid round (a drawn k of 3..5 becomes 1 or 2), set by PracticeStep.
export type K = "k" | "d" | "o";
export const SPEC: PracticeSpec<K> = {
  normal: { k: [0, NORMAL_SIDES.length - 1], d: [1, 1], o: [0, 1] },
  steep: { k: [1, 5], d: [2, 3], o: [0, 1] },
};

/** The square's side of a draw: normal reads NORMAL_SIDES at k, steep is 10·k. */
export function sideOf(draw: Draw<K>, band: Band): number {
  return band === "normal" ? at(NORMAL_SIDES, draw.k, "NORMAL_SIDES") : 10 * draw.k;
}

/**
 * The answer's place, 0 (smallest) to 2 (largest), under the kit's place rule for `key` (B15): never the same
 * place three times running, never alternating past four. The kit draws a place only inside `answerOptions`, so
 * this asks it for three options around a stand-in answer and reads where the answer landed.
 */
export function answerSlot(key: string, rand?: () => number): number {
  const at = answerOptions(10, [0, 1, 19, 20], { key, min: 0, max: 20, rand });
  return Math.max(0, at.indexOf(10));
}

/**
 * Three squares with the right side t at the smallest (slot 0), middle (1) or largest (2) place. In grid rounds
 * (step 1) the option furthest from t is another ten, so "pick the ten" does not answer it. For t below 20 at the
 * largest place there is no ten below: t - 2, t - 1, t stay (8, 9, 10 or 10, 11, 12 or 13, 14, 15).
 */
export function squareOptions(t: number, step: number, slot: number): number[] {
  if (step === 1) {
    if (slot === 0) return [t, t + 1, t + 10];
    if (slot === 1) return [t - 1, t, t + 10];
    if (t >= 20) return [t - 10, t - 1, t];
  }
  const base = t - slot * step;
  return [base, base + step, base + 2 * step];
}

/**
 * Three products, the right one (sq - left) at the smallest (slot 0), middle (1) or largest (2) place. Above it:
 * the square itself (KI-tty's claim), sq - 1 when the leftover is more than 1, sq + left. Below it: sq - 2·left
 * and sq - left - 10 (which also ends in 9 when left is 1). All distinct and positive: sq >= 100, left <= 9.
 * With left 1, a wrong square's product ((t ± 10)² - 1) is on offer too, so "the one ending in 99" does not
 * answer it. For t below 20 at the largest place there is none below: sq - 2, sq - 11, sq - 1 stay.
 */
export function productOptions(sq: number, left: number, slot: number): number[] {
  const right = sq - left;
  const below: readonly [number, number] = [sq - 2 * left, sq - left - 10];
  if (left === 1) {
    const t = Math.round(Math.sqrt(sq));
    const up = (t + 10) ** 2 - 1;
    const down = t >= 20 ? (t - 10) ** 2 - 1 : null;
    if (slot === 0) return [right, sq, up];
    if (slot === 1) return down === null ? [pickFrom(below), right, up] : [down, right, sq];
    return down === null ? [below[0], below[1], right] : [down, pickFrom(below), right];
  }
  const above: readonly [number, number, number] = [sq, sq - 1, sq + left];
  if (slot === 0) return [right, above[0], above[1]];
  if (slot === 1) return [pickFrom(below), right, pickFrom([sq, sq - 1])];
  return [below[0], below[1], right];
}

/**
 * A wrong product that is another square's neighbour product, (t ± 10)² - 1 (KI-tty's pOtherSquare line).
 * Not "ends in 99": with t = 12 or 15 that option is 483 or 624.
 */
export function isOtherSquare(x: number, { sq, left }: { sq: number; left: number }): boolean {
  if (left !== 1 || x === sq - 1) return false;
  const r = Math.round(Math.sqrt(x + 1));
  return r * r === x + 1;
}
