// The practice draws, without React and without text.ts, so the tests load them in node.
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";

export const sum = (v: readonly number[]) => v.reduce((a, x) => a + x, 0);

// t: 0 tens round, 1 outlier round (steep). n: piles. s: setting. a to e: piles or their seeds. L: level seed.
// pos: where the big pile goes (outlier). u: layers above the level (tens).
// Ribbon boards need no free top row (piles never grow past the tallest), so rows = the tallest pile; tens
// boards stop at 8 layers. Both keep the practice bar above the fold on 1024 x 768.
export type K = "t" | "n" | "s" | "a" | "b" | "c" | "d" | "e" | "L" | "pos" | "u";
export const SPEC: PracticeSpec<K> = {
  normal: { t: [0, 0], n: [3, 5], s: [0, 2], a: [1, 8], b: [1, 8], c: [1, 8], d: [1, 8], e: [1, 8], L: [0, 0], pos: [0, 0], u: [0, 0] },
  // t 1 and 2 are outlier rounds: outliers pass the filter less often, and two of three t values bring them to
  // about half (tens about 45 %). a, b, c reach 18 for the tens spread (pile = 10 L + a - 9).
  steep: { t: [0, 2], n: [4, 4], s: [0, 1], a: [0, 18], b: [0, 18], c: [0, 18], d: [0, 0], e: [0, 0], L: [2, 6], pos: [0, 3], u: [1, 3] },
  where: (n, band) => layout(n, band) !== null,
};

export type Kind = "nuts" | "jars" | "read" | "tens" | "outlier";
export interface Layout {
  readonly piles: readonly number[];
  /** The level as a row (ones) or a number of tens (tens). */
  readonly level: number;
  readonly unit: 1 | 10;
  readonly rows: number;
  readonly item: "nut" | "guetzli" | "box";
  /** "read" piles belong to the days of the week, every other kind to the family. */
  readonly kind: Kind;
}

const moves = (piles: readonly number[], level: number) => sum(piles.map((p) => Math.max(0, p - level)));

export function layout(d: Draw<K>, band: Band): Layout | null {
  if (band === "normal") {
    const piles = [d.a, d.b, d.c, d.d, d.e].slice(0, d.n);
    if (d.s < 2 && d.n === 5) return null;
    const total = sum(piles);
    if (total % d.n !== 0) return null;
    const level = total / d.n;
    if (level < 2 || level > 7) return null;
    const m = moves(piles, level);
    if (m < 2 || m > 8 || piles.every((p) => p === level)) return null;
    const read = d.s === 2;
    return { piles, level, unit: 1, rows: Math.max(...piles), item: read ? "box" : d.s === 1 ? "guetzli" : "nut", kind: read ? "read" : d.s === 1 ? "jars" : "nuts" };
  }
  if (d.t === 0) {
    // Within 9 of the ten, so no whole rod lies above the level or is missing below it: bigLow, bigHigh and
    // pDoneTens stay true. One pile 5 or more off keeps the level from being read off the picture.
    const dev = [d.a - 9, d.b - 9, d.c - 9, 27 - d.a - d.b - d.c];
    if (dev.some((x) => Math.abs(x) > 9) || !dev.some((x) => Math.abs(x) >= 5)) return null;
    const m = sum(dev.filter((x) => x > 0));
    if (m < 4 || m > 9) return null;
    const layers = d.L + d.u;
    if (layers > 8) return null;
    return { piles: dev.map((x) => 10 * d.L + x), level: d.L, unit: 10, rows: layers, item: "nut", kind: "tens" };
  }
  if (d.L > 4) return null;
  const m = d.L + 1;
  const small = [d.a, d.b, d.c].map((x) => 1 + (x % (m - 1)));
  const big = 4 * m - sum(small);
  if (big > 8 || big - m < 3 || big - m > 6) return null;
  const piles = [...small];
  piles.splice(d.pos, 0, big);
  return { piles, level: m, unit: 1, rows: big, item: d.s === 1 ? "guetzli" : "nut", kind: "outlier" };
}
