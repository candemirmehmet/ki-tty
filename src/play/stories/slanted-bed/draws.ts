// The practice draws, pure so they can be checked in Node: no React, no text, type-only kit imports.
import type { Draw, PracticeSpec } from "../../kit/practice.ts";
import { parFits } from "./geom.ts";

/** The main grid: 13 columns at 48 px. */
export const COLS = 13;

export type K = "b" | "h" | "o";

export const PRACTICE: PracticeSpec<K> = {
  // Parallelogram: base 3..8, height 2..5, offset 1..b-1, b + o <= 13 (one straight cut is enough, the slid piece stays on the board).
  normal: { b: [3, 8], h: [2, 5], o: [1, 7] },
  // Apex triangle: base 2b = 4..10 (even), height 2..6, top over column o = 1..2b-1; 2b + h != b x h, so adding the sides never gives the count.
  // o x h even: the corner beds are o x h / 2 and (2b - o) x h / 2, and helpPSteepCount tells her to add them, so both must be whole.
  steep: { b: [2, 5], h: [2, 6], o: [1, 9] },
  where: (n, band) =>
    band === "normal" ? n.o <= n.b - 1 && n.b + n.o <= COLS && parFits(n.b, n.o, COLS) : n.o <= 2 * n.b - 1 && 2 * n.b + n.h !== n.b * n.h && (n.o * n.h) % 2 === 0,
};

// Right triangle: a along 2..8, d deep 2..6; a x d even, a + d != a x d / 2 (drops 4 x 4, 3 x 6, 6 x 3).
export const TRI = { a: [2, 8], d: [2, 6] } as const;
export const triOk = (n: Draw<"a" | "d">) => (n.a * n.d) % 2 === 0 && n.a + n.d !== (n.a * n.d) / 2;
// Right trapezoid: top t 2..6, bottom t + w up to 10, height 2..5; w x h even, so half the triangle is whole.
export const TRAP = { t: [2, 6], w: [2, 8], h: [2, 5] } as const;
export const trapOk = (n: Draw<"t" | "w" | "h">) => n.t + n.w <= 10 && (n.w * n.h) % 2 === 0;
