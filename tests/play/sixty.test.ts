import { describe, expect, it } from "vitest";
import { SPEC, hoursOptions, hoursSlips, secondsOptions, secondsSlips } from "../../src/play/stories/sixty/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

// Steep hours rounds draw a = quarters 5 to 12 (75 to 180 minutes); steep seconds rounds m = 2 to 5 minutes.
const HOURS_A = [5, 6, 7, 8, 9, 10, 11, 12];
const SECONDS_M = [2, 3, 4, 5];

describe("sixty", () => {
  it("draws stay in range", () => {
    for (const d of sample(SPEC, "normal", 2000)) {
      expect([0, 1]).toContain(d.kind);
      if (d.kind === 0) {
        expect(d.a).toBeGreaterThanOrEqual(2);
        expect(d.a).toBeLessThanOrEqual(6);
      } else {
        expect(d.a).toBeGreaterThanOrEqual(1);
        expect(d.a).toBeLessThanOrEqual(3);
      }
    }
    for (const d of sample(SPEC, "steep", 2000)) {
      expect([2, 3]).toContain(d.kind);
      if (d.kind === 2) {
        expect(d.a).toBeGreaterThanOrEqual(5);
        expect(d.a).toBeLessThanOrEqual(12);
      } else {
        expect(d.a).toBeGreaterThanOrEqual(2);
        expect(d.a).toBeLessThanOrEqual(5);
      }
    }
  });

  it("every a has two slips below and two above", () => {
    for (const a of HOURS_A) {
      const t = 15 * a;
      const slips = hoursSlips(a);
      expect(slips.filter((x) => x < t).length).toBeGreaterThanOrEqual(2);
      expect(slips.filter((x) => x > t).length).toBeGreaterThanOrEqual(2);
      expect(slips).not.toContain(t);
      expect(new Set(slips).size).toBe(slips.length);
      for (const x of slips) expect(x).toBeGreaterThan(0);
    }
    for (const m of SECONDS_M) {
      const s = 60 * m;
      const slips = secondsSlips(m);
      expect(slips.filter((x) => x < s).length).toBeGreaterThanOrEqual(2);
      expect(slips.filter((x) => x > s).length).toBeGreaterThanOrEqual(2);
      expect(slips).not.toContain(s);
      expect(new Set(slips).size).toBe(slips.length);
      for (const x of slips) expect(x).toBeGreaterThan(0);
    }
  });

  it("options: 3 distinct, positive, sorted, the answer among them, the others slips", () => {
    const rand = mulberry32(27);
    const check = (opts: readonly number[], right: number, slips: readonly number[]) => {
      expect(opts).toHaveLength(3);
      expect(new Set(opts).size).toBe(3);
      expect([...opts].sort((x, y) => x - y)).toEqual(opts);
      expect(opts).toContain(right);
      for (const x of opts) {
        expect(x).toBeGreaterThan(0);
        if (x !== right) expect(slips).toContain(x);
      }
    };
    for (let i = 0; i < 20; i++) {
      for (const a of HOURS_A) check(hoursOptions(a, rand), 15 * a, hoursSlips(a));
      for (const m of SECONDS_M) check(secondsOptions(m, rand), 60 * m, secondsSlips(m));
    }
  });

  it("the answer's place moves for every a and m", () => {
    const rand = mulberry32(60);
    for (const a of HOURS_A) {
      const places = new Set<number>();
      for (let i = 0; i < 12; i++) places.add(hoursOptions(a, rand).indexOf(15 * a));
      expect(places.size).toBeGreaterThanOrEqual(2);
    }
    for (const m of SECONDS_M) {
      const places = new Set<number>();
      for (let i = 0; i < 12; i++) places.add(secondsOptions(m, rand).indexOf(60 * m));
      expect(places.size).toBeGreaterThanOrEqual(2);
    }
  });
});
