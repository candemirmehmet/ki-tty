// Pure parts of the make-ten practice, loaded by the node tests: no React, no text.ts values, type-only kit imports.
import { at } from "../../kit/at.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import type { Named } from "./text.ts";

/**
 * Practice numbers. Normal: three heaps, exactly one pair makes 10; `pos` puts that pair on any two of the three
 * heaps. Steep: four heaps in two pairs, 10 and 20, or (t = 1) bags of ten that make 100 each; `pos` picks one of
 * the three ways to pair four heaps. The people stay in their written order and each keeps the number drawn for
 * that place, so the board, the heaps and the lines agree.
 */
export type K = "x" | "y" | "pos" | "t";

const WRITTEN: readonly Named["who"][] = ["dede", "babaanne", "mama"];
const FOUR: readonly Named["who"][] = ["dede", "babaanne", "mama", "papa"];

export const PRACTICE: PracticeSpec<K> = {
  normal: { x: [2, 8], y: [2, 9], pos: [0, 2], t: [0, 0] },
  steep: { x: [2, 8], y: [3, 17], pos: [0, 2], t: [0, 1] },
  where: (n, band) => {
    if (band === "steep" && n.t === 1 && n.y > 8) return false;
    const { piles } = layout(n, band);
    return tenPairs(piles.map((p) => p.n)).length === (band === "steep" ? 2 : 1);
  },
};

/** Heaps in units: marbles, or bags of ten when unit is 10. */
export function layout(n: Draw<K>, band: Band): { piles: Named[]; unit: 1 | 10 } {
  if (band === "normal") {
    const a = 10 - n.x;
    // pos 0: heaps 1 and 3 make 10; pos 1: heaps 2 and 3; pos 2: heaps 1 and 2.
    const v = n.pos === 0 ? [n.x, n.y, a] : n.pos === 1 ? [n.y, n.x, a] : [n.x, a, n.y];
    return { piles: WRITTEN.map((who, i) => ({ who, n: at(v, i) })), unit: 1 };
  }
  const a = 10 - n.x;
  const b = n.t === 1 ? 10 - n.y : 20 - n.y;
  // pos 0: 1 with 3, 2 with 4; pos 1: 1 with 2, 3 with 4; pos 2: 1 with 4, 2 with 3.
  const v = n.pos === 0 ? [n.x, n.y, a, b] : n.pos === 1 ? [n.x, a, n.y, b] : [n.x, n.y, b, a];
  return { piles: FOUR.map((who, i) => ({ who, n: at(v, i) })), unit: n.t === 1 ? 10 : 1 };
}

/** Every pair of heaps (by index, smaller first) whose sum is whole tens. */
export function tenPairs(v: readonly number[]): (readonly [number, number])[] {
  const out: (readonly [number, number])[] = [];
  v.forEach((a, i) =>
    v.forEach((b, j) => {
      if (j > i && (a + b) % 10 === 0) out.push([i, j]);
    }),
  );
  return out;
}

/** The first two heaps of `list` (indices into `v`) added; 0 while fewer than two are in. */
export function pairSum(v: readonly number[], list: readonly number[]): number {
  const [a, b] = list;
  return a === undefined || b === undefined ? 0 : at(v, a, "heap") + at(v, b, "heap");
}
