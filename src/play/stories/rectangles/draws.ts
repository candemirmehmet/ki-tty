// Practice draws and the options of the 36 question. No React and no text.ts: the play test loads this in node.
import { pickFrom } from "../../kit/at.ts";
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";

// Normal: n from four type lists, every n in 10..40; the type never repeats from one round to the next.
//   t 0 single-row {11, 13, 17, 19, 23, 29, 31, 37}
//   t 1 odd with rectangles {15, 21, 25, 27, 33, 35, 39}
//   t 2 squares {16, 25, 36}
//   t 3 many rectangles {12, 18, 20, 24, 28, 30, 32, 40}
//   stop tick S = floor(sqrt(n)): 10..15 -> 3, 16..24 -> 4, 25..35 -> 5, 36..40 -> 6, so S ranges 3..6.
// Steep: kinds A (t 4 sieve, i = part 0 or 1), B (t 5 hunt, i = HUNT set), C (t 6 most, i = MOST triple),
// drawn by steepPick: never the same kind twice running, never the same set of a kind twice running.
export type K = "t" | "i";
export const LISTS: readonly (readonly number[])[] = [
  [11, 13, 17, 19, 23, 29, 31, 37],
  [15, 21, 25, 27, 33, 35, 39],
  [16, 25, 36],
  [12, 18, 20, 24, 28, 30, 32, 40],
];

/** Each set has an Einreiher (23 or 29) and an odd Rechteck; every card 20..30 is in one of them. */
export const HUNT: readonly (readonly number[])[] = [
  [20, 21, 22, 23, 24],
  [25, 26, 27, 28, 29],
  [20, 23, 25, 27, 30],
  [21, 22, 24, 26, 29],
  [22, 23, 26, 27, 28],
  [24, 25, 28, 29, 30],
];

/** The winner sits smallest, middle or largest; the ready sack wins in 2 of 6. */
export const MOST: readonly { readonly sacks: readonly [number, number, number]; readonly ready: number }[] = [
  { sacks: [48, 49, 50], ready: 50 },
  { sacks: [16, 18, 21], ready: 18 },
  { sacks: [36, 42, 48], ready: 42 },
  { sacks: [36, 40, 45], ready: 36 },
  { sacks: [35, 36, 37], ready: 37 },
  { sacks: [32, 33, 40], ready: 33 },
];

export type SteepKind = 4 | 5 | 6;
export interface SteepLast {
  /** The kind of the last steep round; null before the first. */
  readonly t: SteepKind | null;
  /** The set each kind showed last; -1 before its first. */
  readonly i: Readonly<Record<SteepKind, number>>;
}
export const STEEP_FIRST: SteepLast = { t: null, i: { 4: -1, 5: -1, 6: -1 } };
const SETS: Readonly<Record<SteepKind, number>> = { 4: 2, 5: HUNT.length, 6: MOST.length };

/** The next steep round: one of the two other kinds, then any set of that kind but the one it showed last. */
export function steepPick(last: SteepLast, rand: () => number = Math.random): { readonly t: SteepKind; readonly i: number } {
  const kinds = ([4, 5, 6] as const).filter((t) => t !== last.t);
  const t = pickFrom(kinds, rand, "steep kind");
  // Every kind has at least two sets, so one is left after dropping the last.
  const sets = Array.from({ length: SETS[t] }, (_, i) => i).filter((i) => i !== last.i[t]);
  return { t, i: pickFrom(sets, rand, "steep set") };
}

// Set ONLY in click handlers (prepare), never in an effect: StrictMode would run it twice.
const want: { avoid: number; steep: SteepKind; idx: number } = { avoid: -1, steep: 4, idx: 0 };
let steepLast: SteepLast = STEEP_FIRST;

export const SPEC: PracticeSpec<K> = {
  normal: { t: [0, 3], i: [0, 7] },
  steep: { t: [4, 6], i: [0, 5] },
  where: (d, band) => (band === "normal" ? d.i < (LISTS[d.t]?.length ?? 0) && d.t !== want.avoid : d.t === want.steep && d.i === want.idx),
};

/** Call right before practice.next: picks what the next draw must be. */
export function prepare(band: Band, current: Draw<K> | null, rand?: () => number): void {
  want.avoid = current ? current.t : -1;
  if (band !== "steep") return;
  const p = steepPick(steepLast, rand);
  steepLast = { t: p.t, i: { ...steepLast.i, [p.t]: p.i } };
  want.steep = p.t;
  want.idx = p.i;
}

/** The 36 question: 9 row lengths. Each slip has its own line (lonely10: every card counted twice; lonely5: the cards). */
export const LONELY_RIGHT = 9;
export const LONELY_SLIPS: readonly [number, number] = [10, 5];

/** Two options, 9 and one slip; the slips lie on both sides, so 9 is sometimes first, sometimes last. */
export function lonelyOptions(rand?: () => number): number[] {
  return answerOptions(LONELY_RIGHT, LONELY_SLIPS, { count: 2, key: "rectangles-lonely", ...(rand ? { rand } : {}) });
}
