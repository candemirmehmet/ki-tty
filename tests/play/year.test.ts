import { describe, expect, it } from "vitest";
import { daysIn } from "../../src/play/kit/calendar-math.ts";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import { KEY, SPEC, flagYear, leapPool, leapYear, poolOptions, ringPool, runPool, tripMonth } from "../../src/play/stories/year/draws.ts";
import type { K } from "../../src/play/stories/year/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const mon = (m: number): number => (((m - 1) % 12) + 12) % 12 + 1;

/** Every draw the band can make, from the spec's ranges and its `where`. */
function allDraws(band: Band): Draw<K>[] {
  const r = SPEC[band];
  const out: Draw<K>[] = [];
  for (let kind = r.kind[0]; kind <= r.kind[1]; kind++)
    for (let a = r.a[0]; a <= r.a[1]; a++)
      for (let d = r.d[0]; d <= r.d[1]; d++) {
        const n = { kind, a, d };
        if (SPEC.where?.(n, band) ?? true) out.push(n);
      }
  return out;
}

/** Each practice question as RingRound, RunRound and LeapRound build it: the answer, its slips and its key. */
function question(n: Draw<K>): { right: number; pool: number[]; key: string } | null {
  if (n.kind === 1 || n.kind === 2) return { right: n.d, pool: ringPool(n.d, tripMonth(n)), key: KEY.ring };
  if (n.kind === 3) {
    const months = Array.from({ length: n.d }, (_, i) => mon(n.a + i));
    const total = months.reduce((s, m) => s + daysIn(m, 2026), 0);
    return { right: total, pool: runPool(total, months.length), key: KEY.run };
  }
  if (n.kind === 4) return { right: leapYear(flagYear(n)), pool: leapPool(flagYear(n)), key: KEY.leap };
  return null;
}

const questions = [...allDraws("normal"), ...allDraws("steep")].flatMap((n) => {
  const q = question(n);
  return q ? [{ n, ...q }] : [];
});

describe("year practice", () => {
  it("normal draws: the trip month is May to September", () => {
    for (const n of sample(SPEC, "normal", 2000)) {
      expect([0, 1]).toContain(n.kind);
      if (n.kind === 0) expect(n.a >= 2 && n.d <= 4).toBe(true);
      else {
        expect(n.a + n.d).toBeLessThanOrEqual(12);
        expect(tripMonth(n)).toBeGreaterThanOrEqual(5);
        expect(tripMonth(n)).toBeLessThanOrEqual(9);
      }
    }
  });

  it("steep draws stay in range", () => {
    for (const n of sample(SPEC, "steep", 2000)) {
      expect([2, 3, 4]).toContain(n.kind);
      if (n.kind === 2) {
        expect(n.a >= 9 && n.a <= 11 && n.d >= 5).toBe(true);
        expect(tripMonth(n)).toBeGreaterThanOrEqual(5);
        expect(tripMonth(n)).toBeLessThanOrEqual(9);
      } else if (n.kind === 3) expect(n.d >= 2 && n.d <= 3).toBe(true);
      else expect(n.d <= 3 && n.a % 4 !== 0).toBe(true);
    }
  });

  it("every steep leap draw has a leap year within 4", () => {
    const leaps = allDraws("steep").filter((n) => n.kind === 4);
    expect(leaps.length).toBeGreaterThan(0);
    for (const n of leaps) {
      const y = flagYear(n);
      const L = leapYear(y);
      expect(L).toBeGreaterThan(y);
      expect(L % 4).toBe(0);
      expect(L - y).toBeLessThanOrEqual(4);
    }
  });

  it("options: 3 distinct, sorted, the answer among them, the others from the pool", () => {
    const rand = mulberry32(7);
    for (const q of questions) {
      for (let i = 0; i < 4; i++) {
        const o = poolOptions(q.right, q.pool, { key: q.key, rand });
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        expect(o).toEqual([...o].sort((x, y) => x - y));
        expect(o).toContain(q.right);
        for (const x of o) if (x !== q.right) expect(q.pool).toContain(x);
        if (q.key === KEY.ring) for (const x of o) expect(x >= (q.right === 1 ? 0 : 1) && x <= 12).toBe(true);
      }
    }
  });

  it("the answer's place moves for every draw", () => {
    const rand = mulberry32(9);
    for (const q of questions) {
      const places = new Set<number>();
      for (let i = 0; i < 12; i++) places.add(poolOptions(q.right, q.pool, { key: `test:${q.key}`, rand }).indexOf(q.right));
      expect(places.size, `${q.key} ${JSON.stringify(q.n)}`).toBeGreaterThanOrEqual(2);
    }
  });
});
