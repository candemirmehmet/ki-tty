// The right number of every kind of bed and the tempting wrong ones, each with its own line. No React here,
// so the options can be checked in Node. The pools keep two values below and two above the right one wherever
// the numbers allow, so each slot can be filled: simulated over the practice draws, every slot comes out near 1/3.
import type { Bi } from "../../kit/index.ts";
import { cellParts, rightTri, wPar, wTri } from "./geom.ts";
import type { Tempting } from "./geom.ts";
import { T } from "./text.ts";

export interface Pool {
  readonly right: number;
  readonly pool: readonly Tempting<Bi>[];
}

/** Parallelogram, base b, height h, offset o. The options appear once the slid bed is a rectangle. */
export function parPool(b: number, h: number, o: number): Pool {
  const w = wPar(b, h, o);
  return {
    right: b * h,
    pool: [
      { n: w, why: T.wWholeBefore(w) },
      { n: (b - 1) * h, why: T.wColLess },
      { n: b * (h - 1), why: T.wRowFew },
      // With offset 1 this equals (b + 1) x h; the box line stays, the duplicate is dropped.
      { n: (b + o) * h, why: T.wBox((b + o) * h) },
      { n: (b + 1) * h, why: T.wColMore },
      { n: b * (h + 1), why: T.wRowMany },
    ],
  };
}

/** Right triangle, a along and d deep. */
export function triPool(a: number, d: number): Pool {
  const right = (a * d) / 2;
  const w = wTri(a, d);
  const pool: Tempting<Bi>[] = [
    { n: w, why: T.wWhole(w) },
    { n: a + d, why: T.wSides(a, d) },
    { n: a * d, why: T.wFull(a * d) },
  ];
  if (a * (d - 1) > right) pool.push({ n: a * (d - 1), why: T.wRowLess });
  // Half of the rectangle one row or one column short: smaller values for the small triangles.
  if ((a * (d - 1)) % 2 === 0) pool.push({ n: (a * (d - 1)) / 2, why: T.wHalfRowLess });
  if (((a - 1) * d) % 2 === 0) pool.push({ n: ((a - 1) * d) / 2, why: T.wHalfColLess });
  // Every square with soil in it, each Stückli counted whole: always more than the right number.
  pool.push({ n: cellParts(rightTri(a, d, "bl"), a, d).length, why: T.wEveryPiece });
  return { right, pool };
}

/** Triangle with its top over the base: base `base` (even), height h, top over column p. */
export function apexPool(base: number, h: number, p: number): Pool {
  const right = (base * h) / 2;
  const w = wTri(p, h) + wTri(base - p, h);
  return {
    right,
    pool: [
      { n: w, why: T.wWhole(w) },
      { n: base + h, why: T.wSides(base, h) },
      { n: right - h, why: T.wPartsLess(h) },
      { n: base * h, why: T.wBox(base * h) },
      { n: right + h, why: T.wPartsMore(h) },
    ],
  };
}

/** Right trapezoid: top t, bottom t + w, height h. */
export function trapPool(t: number, w: number, h: number): Pool {
  const right = t * h + (w * h) / 2;
  const whole = t * h + wTri(w, h);
  return {
    right,
    pool: [
      { n: t * h, why: T.wRectOnly },
      { n: whole, why: T.wWhole(whole) },
      { n: right - h, why: T.wPartsLess(h) },
      { n: (t + w) * h, why: T.wBox((t + w) * h) },
      { n: right + h, why: T.wPartsMore(h) },
      { n: t * h + cellParts(rightTri(w, h, "bl"), w, h).length, why: T.wEveryPiece },
    ],
  };
}
