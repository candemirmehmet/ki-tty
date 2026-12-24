import { describe, expect, it } from "vitest";
import { SPEC, datePool, dateOptions } from "../../src/play/stories/calendar-jumps/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const TS = Array.from({ length: 31 }, (_, i) => i + 1);
const LS = [30, 31] as const;
// The date without the month end is always L + t: d0 + j = (L - b) + (t + b).
const noWrapOf = (t: number, L: number) => L + t;

describe("calendar-jumps practice", () => {
  it("draws stay in range", () => {
    for (const n of sample(SPEC, "normal", 2000)) {
      expect(n.s >= 0 && n.s <= 6).toBe(true);
      expect(n.j >= 8 && n.j <= 27).toBe(true);
    }
    for (const n of sample(SPEC, "steep", 2000)) {
      expect(n.j >= 7 && n.j <= 24).toBe(true);
      expect(n.m >= 0 && n.m <= 10).toBe(true);
      expect(n.b >= 0 && n.b <= 9).toBe(true);
      expect(n.j).toBeGreaterThan(n.b);
      expect(n.j - n.b).toBeLessThanOrEqual(14);
    }
  });

  it("date options: 3 distinct, sorted, at least 1, t among them, the others from the pool", () => {
    const rand = mulberry32(29);
    for (const L of LS)
      for (const t of TS) {
        const pool = datePool(t, noWrapOf(t, L), L);
        for (let i = 0; i < 12; i++) {
          const o = dateOptions(t, noWrapOf(t, L), L, rand);
          expect(o).toHaveLength(3);
          expect(new Set(o).size).toBe(3);
          expect([...o].sort((a, b) => a - b)).toEqual(o);
          expect(o.every((x) => x >= 1)).toBe(true);
          expect(o).toContain(t);
          for (const x of o) if (x !== t) expect(pool).toContain(x);
        }
      }
  });

  it("the pool names the slips the lines address first: noWrap, then the month-length slip", () => {
    expect(datePool(5, 36, 31).slice(0, 2)).toEqual([36, 6]);
    expect(datePool(5, 35, 30).slice(0, 2)).toEqual([35, 4]);
  });

  it("the date's place moves for every t and L", () => {
    for (const L of LS)
      for (const t of TS) {
        const rand = mulberry32(t * 100 + L);
        const places = new Set<number>();
        for (let i = 0; i < 12; i++) places.add(dateOptions(t, noWrapOf(t, L), L, rand).indexOf(t));
        // t = 1 has no date below it, so the 1st is always the smallest option (reported for section 11).
        if (t === 1) expect([...places]).toEqual([0]);
        else expect(places.size).toBeGreaterThanOrEqual(2);
      }
  });
});
