// Practice rounds and their numbers to pick, without React or text, so tests load them in node.
import { at } from "../../kit/at.ts";
import { shuffle } from "../../kit/practice.ts";
import type { Band, PracticeSpec } from "../../kit/practice.ts";

/** The things on a tray; the same names as `Kind` in text.ts (draws.ts never imports text.ts). */
export type Kind = "bread" | "guetzli" | "pot";

/** One practice tray: r rows of L things. */
export interface HdRound {
  readonly kind: Kind;
  readonly r: number;
  readonly L: number;
}

/** One key: an index into the round list of the band. */
export type K = "i";
export const SPEC: PracticeSpec<K> = { normal: { i: [0, 13] }, steep: { i: [0, 15] } };

const bread = (r: number, L: number): HdRound => ({ r, L, kind: "bread" });

// No round has both numbers 10 or less, so none is a times-table fact that skips the idea.
// Normal: every round starts with an even number of rows, at least 4, so the row handle always halves:
// rows {4, 6, 8} x length {15, 25, 50}, 4 x 35, 4 x 45 and 6 x 35 (the length handle shows the odd middle),
// and 12 to 18 rows of 5 Guetzli.
const NORMAL: readonly HdRound[] = [
  bread(4, 35), bread(4, 45), bread(6, 35), bread(4, 15), bread(4, 25), bread(4, 50), bread(6, 15),
  bread(6, 25), bread(8, 15), bread(8, 25),
  ...[12, 14, 16, 18].map((r): HdRound => ({ r, L: 5, kind: "guetzli" })),
];
// Steep: A {12, 16} x {15, 25}; B 12 to 18 rows of 50 (halve the rows, the 50 becomes 100);
// C {3, 5} x {12, 14, 16, 18} seed trays, where only the length halves.
const STEEP: readonly HdRound[] = [
  bread(12, 15), bread(12, 25), bread(16, 15), bread(16, 25),
  ...[12, 14, 16, 18].map((r) => bread(r, 50)),
  ...[3, 5].flatMap((r) => [12, 14, 16, 18].map((L): HdRound => ({ r, L, kind: "pot" }))),
];

/** The round a draw names. An index outside the list is a bug in SPEC: it throws. */
export function roundOf(i: number, band: Band): HdRound {
  const t = (band === "steep" ? STEEP : NORMAL)[i];
  if (!t) throw new RangeError(`halve-double: no ${band} round ${i}`);
  return t;
}

// Handles show only while 3 or more rows are left: at 2 rows the last doubling is hers (2 x 30 after a slide of
// 4 x 15, 2 x 70 after 4 x 35). A length handle there would only turn 2 x 50 back into 4 x 25.
// Length also only while the doubled rows stay drawable.
export const rowsShown = (t: Pick<HdRound, "r">): boolean => t.r >= 3;
export const lenShown = (t: Pick<HdRound, "r" | "L">): boolean => rowsShown(t) && t.L >= 2 && 2 * t.r <= 24;

/** Where the right number sits among the three: 0 smallest, 1 middle, 2 largest. */
export type Slot = 0 | 1 | 2;

// The place rule (story-owned, HD-1): each slot once in every three rounds, never the same twice in a row, also
// across cycles. Kept per round so StrictMode's second initializer gets the same.
// One cycle per story mount (the story holds it): round numbers start again at 1 when the story reopens.
export interface SlotCycle {
  list: Slot[];
  last: Slot | -1;
  readonly memo: Map<number, Slot>;
}
export const newSlotCycle = (): SlotCycle => ({ list: [], last: -1, memo: new Map() });
export function slotFor(cycle: SlotCycle, round: number, rand: () => number = Math.random): Slot {
  const hit = cycle.memo.get(round);
  if (hit !== undefined) return hit;
  const pos = (((round - 1) % 3) + 3) % 3;
  if (pos === 0 || cycle.list.length === 0) {
    const l = shuffle<Slot>([0, 1, 2], rand);
    cycle.list = l[0] === cycle.last ? [at(l, 1), at(l, 0), at(l, 2)] : l;
  }
  const s = at(cycle.list, pos, "slot cycle");
  cycle.last = s;
  cycle.memo.set(round, s);
  return s;
}

/** Three numbers: the product and two tempting ones, "halve both" (ab / 4) among them whenever it is whole. */
export function productOptions(ab: number, slot: Slot, rand: () => number = Math.random): number[] {
  const uniq = (xs: (number | null)[]) => [...new Set(xs.filter((x): x is number => x !== null && Number.isInteger(x) && x > 0 && x !== ab))];
  const below = uniq([ab % 4 === 0 ? ab / 4 : null, ab / 2, ab - 10]).slice(0, 2);
  const above = uniq([2 * ab <= 1000 ? 2 * ab : null, ab + 10, ab + 100 <= 1000 ? ab + 100 : null]).slice(0, 2);
  // One of each side; a side with no number gives none, so an option is never undefined.
  const two = slot === 0 ? above : slot === 2 ? below : [...shuffle(below, rand).slice(0, 1), ...shuffle(above, rand).slice(0, 1)];
  return [ab, ...two].sort((a, b) => a - b);
}

/** Which of KI-tty's lines answers a wrong number: a named slip, or "near" (a line that names no number). */
export type Miss = "quarter" | "half" | "double" | "near";
export const missKind = (x: number, ab: number): Miss =>
  x * 4 === ab ? "quarter" : x * 2 === ab ? "half" : x === 2 * ab ? "double" : "near";
