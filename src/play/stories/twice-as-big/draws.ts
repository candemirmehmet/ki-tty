// The practice draw and every option list, free of React and text.ts so tests/play/twice-as-big.test.ts loads it
// in node. `rand` exists only to make a test repeatable.
import { pickFrom } from "../../kit/at.ts";
import { shuffle } from "../../kit/practice.ts";
import type { PracticeSpec } from "../../kit/practice.ts";

// Mama's small tray: r rows (1 to 3) x c columns (2 to 4), 2 to 12 pieces. `pair` picks [a along, d down]:
// normal from NORMAL_PAIRS (copies 4, 9, 2, 2; big tray up to 9 x 12, 4 to 108 pieces), steep from STEEP_PAIRS
// (copies 16, 6, 6; big tray up to 12 x 16, 12 to 192 pieces). rev 2 (steep only, about 1 round in 3) gives
// the big tray by its sides alone. Every draw is valid, so no `where`.
export type K = "r" | "c" | "pair" | "rev";
export const NORMAL_PAIRS = [
  [2, 2],
  [3, 3],
  [2, 1],
  [1, 2],
] as const;
export const STEEP_PAIRS = [
  [4, 4],
  [2, 3],
  [3, 2],
] as const;
export const SPEC: PracticeSpec<K> = {
  normal: { r: [1, 3], c: [2, 4], pair: [0, 3], rev: [0, 0] },
  steep: { r: [1, 3], c: [2, 4], pair: [0, 2], rev: [0, 2] },
};

/** Pieces are asked only up to this many; above it KI-tty says the total. */
export const ASK_PIECES = 72;

/** Where the right answer sits among three options: 0 smallest, 1 middle, 2 largest. */
export type Slot = 0 | 1 | 2;

/** The slot each kind of choice used last, kept across visits and rounds so the right one never stays put. */
export const lastSlot: { claim: Slot | -1; three: Slot | -1; copies: Slot | -1; pieces: Slot | -1 } = { claim: -1, three: -1, copies: -1, pieces: -1 };

function drawSlot(feasible: readonly Slot[], last: Slot | -1, rand: () => number): Slot {
  const others = feasible.filter((s) => s !== last);
  return pickFrom(others.length > 0 ? others : feasible, rand, "slot");
}

/** Claim: 4 and two numbers from {2, 3, 4, 6, 8}, the slot drawn per visit. */
export function claimOptions(rand: () => number = Math.random): number[] {
  const slot = drawSlot([0, 1, 2], lastSlot.claim, rand);
  lastSlot.claim = slot;
  if (slot === 0) return [4, 6, 8];
  if (slot === 2) return [2, 3, 4];
  return pickFrom([[2, 4, 6], [2, 4, 8], [3, 4, 6]], rand);
}

/** Three times: 9 with numbers from {3, 6, 12, 18}; 18 (three times Mama's 6 pieces) makes 9 the smallest. */
export function threeOptions(rand: () => number = Math.random): number[] {
  const slot = drawSlot([0, 1, 2], lastSlot.three, rand);
  lastSlot.three = slot;
  if (slot === 0) return [9, 12, 18];
  if (slot === 2) return [3, 6, 9];
  return pickFrom([[6, 9, 12], [3, 9, 12]], rand);
}

/**
 * The right number and two others from `pool`, placed so the right one is the smallest, the middle or the
 * largest, avoiding the last slot of this kind. Tempting numbers are preferred for the two others.
 */
export function slotOptions(
  right: number,
  pool: readonly number[],
  tempting: readonly number[],
  kind: "copies" | "pieces",
  rand: () => number = Math.random,
): number[] {
  const vals = [...new Set(pool)].filter((x) => x > 0 && x !== right);
  const below = vals.filter((x) => x < right);
  const above = vals.filter((x) => x > right);
  const feasible: Slot[] = [];
  if (above.length >= 2) feasible.push(0);
  if (below.length >= 1 && above.length >= 1) feasible.push(1);
  if (below.length >= 2) feasible.push(2);
  if (feasible.length === 0) return [right, ...vals.slice(0, 2)];
  const slot = drawSlot(feasible, lastSlot[kind], rand);
  lastSlot[kind] = slot;
  const prefer = (xs: readonly number[], n: number) =>
    [...shuffle(xs.filter((x) => tempting.includes(x)), rand), ...shuffle(xs.filter((x) => !tempting.includes(x)), rand)].slice(0, n);
  const others = slot === 0 ? prefer(above, 2) : slot === 2 ? prefer(below, 2) : [...prefer(below, 1), ...prefer(above, 1)];
  return [right, ...others];
}

/** How many small cakes: along x down, with along plus down and one side as the tempting wrong ones. */
export function copyOptions(a: number, d: number, rand: () => number = Math.random): number[] {
  const n = a * d;
  return slotOptions(n, [a + d, a, d, n - 1, n + 1, 2 * n, n + a], [a + d, a, d], "copies", rand);
}

/** How many pieces: copies x Mama's pieces, with along plus down, one side and twice Mama's cake as the tempting ones. */
export function pieceOptions(rc: number, a: number, d: number, rand: () => number = Math.random): number[] {
  const p = rc * a * d;
  const tempting = [rc * (a + d), rc * a, rc * d, 2 * rc];
  return slotOptions(p, [...tempting, p - rc, p + rc, 2 * p], tempting, "pieces", rand);
}
