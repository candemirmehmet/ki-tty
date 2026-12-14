// The right number of every kind of bed and the tempting wrong ones, each with its own line. No React here,
// so the options can be checked in Node.
import type { Bi } from "../../kit/index.ts";
import { wPar, wTri } from "./geom.ts";
import type { Tempting } from "./geom.ts";
import { T } from "./text.ts";

export interface Pool {
  readonly right: number;
  readonly pool: readonly Tempting<Bi>[];
}

/** Parallelogram, base b, height h, offset o. */
export function parPool(b: number, h: number, o: number): Pool {
  const w = wPar(b, h, o);
  return {
    right: b * h,
    pool: [
      { n: w, why: T.wWhole(w) },
      { n: (b - 1) * h, why: T.wColLess },
      { n: (b + o) * h, why: T.wBox((b + o) * h) },
      { n: (b + 1) * h, why: T.wColMore },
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
      { n: right - h, why: T.wColLess },
      { n: base * h, why: T.wBox(base * h) },
      { n: right + h, why: T.wColMore },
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
      { n: (t + w) * h, why: T.wBox((t + w) * h) },
      { n: right + h, why: T.wColMore },
    ],
  };
}
