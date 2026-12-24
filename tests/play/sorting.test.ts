import { describe, expect, it } from "vitest";
import { KINDS, PRACTICE, isSorted, makeRow, rangeOf } from "../../src/play/stories/sorting/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

describe("sorting practice draws and rows", () => {
  it("practice: 5 or 6 things, steep 8, every kind", () => {
    const normal = sample(PRACTICE, "normal", 600);
    expect(new Set(normal.map((d) => d.n))).toEqual(new Set([5, 6]));
    expect(new Set(normal.map((d) => d.kind))).toEqual(new Set([0, 1, 2]));
    const steep = sample(PRACTICE, "steep", 600);
    expect(new Set(steep.map((d) => d.n))).toEqual(new Set([8]));
    expect(new Set(steep.map((d) => d.kind))).toEqual(new Set([0, 1, 2]));
    expect(KINDS).toHaveLength(3);
  });

  it("a row is mixed, distinct, in range and never the row before", () => {
    const rand = mulberry32(20261224);
    for (const kind of KINDS) {
      const [lo, hi] = rangeOf(kind);
      for (const n of [5, 6, 8]) {
        let last = "";
        for (let i = 0; i < 300; i++) {
          const { row, key } = makeRow(n, kind, "r", last, rand);
          const vals = row.map((it) => it.v);
          expect(vals).toHaveLength(n);
          expect(new Set(vals).size).toBe(n);
          expect(new Set(row.map((it) => it.id)).size).toBe(n);
          for (const v of vals) {
            expect(v).toBeGreaterThanOrEqual(lo);
            expect(v).toBeLessThanOrEqual(hi);
          }
          expect(isSorted(row)).toBe(false);
          expect(key).not.toBe(last);
          last = key;
        }
      }
    }
  });
});
