import { describe, expect, it } from "vitest";
import { GAP_MISTAKES, GAP_RIGHT, SPEC, gapOptions, planOf, readHours, readPool } from "../../src/play/stories/clock-day/draws.ts";
import type { K, Plan } from "../../src/play/stories/clock-day/draws.ts";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const KEYS: readonly K[] = ["h", "pm", "part", "m", "kind"];
const BANDS: readonly Band[] = ["normal", "steep"];

/** Every draw the band's ranges and `where` allow. */
function allDraws(band: Band): Draw<K>[] {
  let out: Record<string, number>[] = [{}];
  for (const key of KEYS) {
    const [lo, hi] = SPEC[band][key];
    const next: Record<string, number>[] = [];
    for (const d of out) for (let v = lo; v <= hi; v++) next.push({ ...d, [key]: v });
    out = next;
  }
  return (out as Draw<K>[]).filter((d) => SPEC.where?.(d, band) ?? true);
}

/** The read plans (the twists have their own two fixed options). */
function readPlans(band: Band): Plan[] {
  return allDraws(band)
    .map((d) => planOf(d, band))
    .filter((p) => p.kind === "read");
}

describe("clock-day practice", () => {
  it("read hours: 3 distinct, the hour among them, the others from the pool", () => {
    for (const band of BANDS) {
      for (const p of readPlans(band)) {
        const pool = readPool(p);
        const allowed = new Set([...pool.below, ...pool.above]);
        const rand = mulberry32(p.target + 1);
        for (let i = 0; i < 12; i++) {
          const o = readHours(p, rand);
          expect(o).toHaveLength(3);
          expect(new Set(o).size).toBe(3);
          expect(o).toContain(p.h24);
          for (const x of o) if (x !== p.h24) expect(allowed.has(x)).toBe(true);
          expect([...o].sort((a, b) => a - b)).toEqual(o);
        }
      }
    }
  });

  it("the right hour's place moves for every plan", () => {
    for (const band of BANDS) {
      for (const p of readPlans(band)) {
        const rand = mulberry32(p.target * 2 + (band === "steep" ? 1 : 0));
        const places = new Set<number>();
        for (let i = 0; i < 12; i++) places.add(readHours(p, rand).indexOf(p.h24));
        expect(places.size, `${band} ${p.h24}:${p.mm}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("the slip that lets an edge hour move is 0 at 1 o'clock and 24 at 23 o'clock", () => {
    expect(readPool(planOf({ h: 1, pm: 0, part: 0, m: 0, kind: 0 }, "normal")).below).toEqual([0]);
    expect(readPool(planOf({ h: 11, pm: 1, part: 0, m: 0, kind: 0 }, "normal")).above).toEqual([24]);
    // Every other plan keeps its slips inside 1..23.
    const p = readPool(planOf({ h: 5, pm: 1, part: 0, m: 0, kind: 0 }, "normal"));
    expect(p).toEqual({ below: [5, 15, 16], above: [18, 19] });
  });

  it("gap: two options, 12 among them, both places occur", () => {
    const rand = mulberry32(12);
    const places = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const o = gapOptions(rand);
      expect(o).toHaveLength(2);
      expect(o).toContain(GAP_RIGHT);
      for (const x of o) if (x !== GAP_RIGHT) expect(GAP_MISTAKES).toContain(x);
      places.add(o.indexOf(GAP_RIGHT));
    }
    expect(places).toEqual(new Set([0, 1]));
  });

  it("draws stay in range", () => {
    for (const d of sample(SPEC, "normal", 400)) {
      const p = planOf(d, "normal");
      expect(p.mm).toBe(0);
      expect(p.h24 === 0 || p.h24 === 12).toBe(false);
      expect(p.h24 >= 1 && p.h24 <= 23).toBe(true);
      expect(p.kind === "read" || p.kind === "set").toBe(true);
    }
    for (const d of sample(SPEC, "steep", 400)) {
      const p = planOf(d, "steep");
      expect(p.mm % 5).toBe(0);
      expect(p.mm >= 5 && p.mm <= 55).toBe(true);
      expect(p.target >= 0 && p.target < 1440).toBe(true);
      if (p.kind === "noon") expect(p.h24).toBe(12);
      if (p.kind === "mid") expect(p.h24).toBe(0);
      if (p.kind === "noon" || p.kind === "mid") expect(d.kind).toBe(0);
    }
    for (const band of BANDS) for (const p of readPlans(band)) for (const x of readHours(p)) expect(x >= 0 && x <= 24).toBe(true);
  });
});
