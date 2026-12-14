// The bed's arithmetic, no React. Patches are numbered 0..8 in reading order; 4 is the centre and the patch
// opposite i through the centre is 8 - i, so every line through the centre is a pair (i, 8 - i).
import { shuffle } from "../../kit/index.ts";

export type Bed = readonly (number | null)[];
export const EMPTY: Bed = [null, null, null, null, null, null, null, null, null];
export const CENTRE = 4;

/** Rows, columns, diagonal from top left, diagonal from top right (the order of lineAria). */
export const LINES: readonly (readonly number[])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
/** Middle row, middle column, both diagonals. */
export const CENTRE_LINES: readonly number[] = [1, 4, 6, 7];
/** One end of each centre line, in the order the hand fills them: middle row, middle column, diagonals. */
export const PAIR_ENDS: readonly number[] = [3, 1, 0, 2];
export const CORNERS: readonly number[] = [0, 2, 6, 8];

export const range = (from: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i);
export const STORY_SET: readonly number[] = range(1, 9);

export function withCentre(c: number | null): Bed {
  return EMPTY.map((v, i) => (i === CENTRE ? c : v));
}

export function lineSum(bed: Bed, li: number, lines: readonly (readonly number[])[] = LINES): number | null {
  const vals = lines[li].map((i) => bed[i]).filter((v): v is number => v !== null);
  return vals.length === 0 ? null : vals.reduce((a, b) => a + b, 0);
}

export function lineGlows(bed: Bed, li: number, target: number | null, lines: readonly (readonly number[])[] = LINES): boolean {
  return target !== null && lines[li].every((i) => bed[i] !== null) && lineSum(bed, li, lines) === target;
}

export function litCount(bed: Bed, target: number, which: readonly number[] = LINES.map((_, i) => i)): number {
  return which.filter((li) => lineGlows(bed, li, target)).length;
}

export const isFull = (bed: Bed): boolean => bed.every((v) => v !== null);

/** The disjoint pairs that complete a line through centre c to `line`, smaller bag first, sorted. */
export function pairsFor(c: number, set: readonly number[], line: number): [number, number][] {
  const t = line - c;
  return set.filter((a) => a !== c && a < t - a && t - a !== c && set.includes(t - a)).map((a) => [a, t - a]);
}

/**
 * Partner hop, swaps and returns for a bed whose centre lines are always empty or full. A bag dropped on an
 * empty outer patch brings its partner (t minus it) to the opposite patch; a placed bag dropped on another
 * placed bag swaps the two pairs; dropped on the row it goes back with its partner. A row bag dropped on a
 * filled patch sends that pair back first. Null: the move cannot be made (no free partner).
 */
export function pairMove(bed: Bed, a: number, to: number | "row", t: number, set: readonly number[]): Bed | null {
  const b = [...bed];
  const from = b.indexOf(a);
  if (from === CENTRE) return null;
  if (to === "row") {
    if (from < 0) return null;
    b[from] = null;
    b[8 - from] = null;
    return b;
  }
  if (to === CENTRE) return null;
  const there = b[to];
  if (there !== null && from >= 0) {
    if (to === from) return null;
    if (to === 8 - from) {
      b[from] = there;
      b[to] = a;
      return b;
    }
    const aPartner = b[8 - from];
    const tPartner = b[8 - to];
    b[to] = a;
    b[8 - to] = aPartner;
    b[from] = there;
    b[8 - from] = tPartner;
    return b;
  }
  if (there !== null) {
    b[to] = null;
    b[8 - to] = null;
  }
  if (from >= 0) {
    b[from] = null;
    b[8 - from] = null;
  }
  const p = t - a;
  if (p === a || !set.includes(p) || b.includes(p)) return null;
  b[to] = a;
  b[8 - to] = p;
  return b;
}

/** The slow way: place, swap with whatever is there (it goes where the dragged bag came from), or return. */
export function freeMove(bed: Bed, a: number, to: number | "row"): Bed {
  const b = [...bed];
  const from = b.indexOf(a);
  if (to === "row") {
    if (from >= 0) b[from] = null;
    return b;
  }
  if (from === to) return b;
  if (from >= 0) b[from] = b[to];
  b[to] = a;
  return b;
}

export const inRow = (set: readonly number[], bed: Bed): number[] => set.filter((n) => !bed.includes(n));

/** 2 7 6 / 9 5 1 / 4 3 8 and its 3 turns and 4 mirrors. */
export const LO_SHU: readonly number[] = [2, 7, 6, 9, 5, 1, 4, 3, 8];
const turn = (s: readonly number[]) => s.map((_, i) => s[(2 - (i % 3)) * 3 + Math.floor(i / 3)]);
const mirror = (s: readonly number[]) => s.map((_, i) => s[Math.floor(i / 3) * 3 + 2 - (i % 3)]);
export const SOLUTIONS: readonly (readonly number[])[] = (() => {
  const out: number[][] = [];
  let s: readonly number[] = LO_SHU;
  for (let r = 0; r < 4; r++) {
    out.push([...s], mirror(s));
    s = turn(s);
  }
  return out;
})();

/** For a full bed that is not yet solved: a bag that sits where the nearest solution has another, and where it belongs. */
export function nearestFix(bed: Bed, k: number): { bag: number; patch: number } | null {
  let best: readonly number[] | null = null;
  let score = -1;
  for (const sol of SOLUTIONS) {
    const n = sol.filter((v, i) => bed[i] === v + k).length;
    if (n > score) {
      score = n;
      best = sol;
    }
  }
  if (!best) return null;
  for (let i = 0; i < 9; i++) {
    if (i === CENTRE) continue;
    if (bed[i] !== best[i] + k) return { bag: best[i] + k, patch: i };
  }
  return null;
}

/** The hand's next pair: the smaller bag of the first fitting pair not on the bed, and a free centre line's end. */
export function nextPair(bed: Bed, c: number, set: readonly number[], line: number): { bag: number; patch: number } | null {
  const pair = pairsFor(c, set, line).find(([a, b]) => !bed.includes(a) && !bed.includes(b));
  const patch = PAIR_ENDS.find((i) => bed[i] === null && bed[8 - i] === null);
  return pair && patch !== undefined ? { bag: pair[0], patch } : null;
}

/** Dürer's square, 1514. Corners 0, 3, 12, 15 are hers to lay. */
export const DUERER: readonly number[] = [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1];
export const DUERER_CORNERS: readonly number[] = [0, 3, 12, 15];
export const LINES4: readonly (readonly number[])[] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

/** A per-visit cycle of where the right answer sits: 0 smallest, 1 middle, 2 largest. */
export interface SlotCycle {
  order: number[];
  i: number;
}
export const newCycle = (): SlotCycle => ({ order: shuffle([0, 1, 2]), i: 0 });

/**
 * Three options with the right one in the next slot of the cycle; a slot that cannot be built passes to the
 * next. 15 is preferred among the smaller ones (the old habit).
 */
export function slotOptions(right: number, small: readonly number[], large: readonly number[], cycle: SlotCycle): number[] {
  const s = [...new Set(small.filter((x) => x > 0 && x < right))];
  const l = shuffle([...new Set(large.filter((x) => x > right))]);
  const pref = s.includes(15) ? [15, ...shuffle(s.filter((x) => x !== 15))] : shuffle(s);
  for (let n = 0; n < 3; n++) {
    const slot = cycle.order[cycle.i % 3];
    cycle.i += 1;
    if (slot === 0 && l.length >= 2) return [right, l[0], l[1]];
    if (slot === 1 && pref.length >= 1 && l.length >= 1) return [right, pref[0], l[0]];
    if (slot === 2 && pref.length >= 2) return [right, pref[0], pref[1]];
  }
  return [right, ...pref, ...l].slice(0, 3);
}
