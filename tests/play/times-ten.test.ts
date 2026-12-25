import { describe, expect, it } from "vitest";
import type { Band } from "../../src/play/kit/practice.ts";
import { PRACTICE, firstOptions, firstSlips, resultOf, roundOf, startOf } from "../../src/play/stories/times-ten/draws.ts";
import type { TtRound } from "../../src/play/stories/times-ten/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const N = 900;
const rounds = (band: Band, n = N): TtRound[] => sample(PRACTICE, band, n).map((d) => roundOf(d, band));
const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const share = (rs: readonly TtRound[], op: number): number => rs.filter((r) => r.op === op).length / rs.length;

/** Every round a band can make: each op of the band, every raw n index and every m. */
function every(band: Band): TtRound[] {
  const sp = PRACTICE[band];
  const out: TtRound[] = [];
  for (const op of range(sp.op[0], sp.op[1]))
    for (const n of range(sp.n[0], sp.n[1]))
      for (const m of range(sp.m[0], sp.m[1])) {
        const d = { op, n, m };
        if (PRACTICE.where?.(d, band) ?? true) out.push(roundOf(d, band));
      }
  return out;
}

/** Every first-step round: op 3 with n 3 to 49, op 4 with n 3 to 9 and m 2 to 9. */
const FIRST: readonly TtRound[] = [
  ...range(3, 49).map((n): TtRound => ({ op: 3, n, m: 2 })),
  ...range(3, 9).flatMap((n) => range(2, 9).map((m): TtRound => ({ op: 4, n, m }))),
];
const answer = (r: TtRound): number => (r.op === 3 ? 2 * r.n : r.n * r.m);

describe("times-ten", () => {
  it("normal keeps x 10, x 100 and : 10 with n 2..99 (x 100: n 2..9, teacher M1)", () => {
    const rs = rounds("normal");
    for (const r of rs) {
      expect([0, 1, 2]).toContain(r.op);
      const [lo, hi] = r.op === 1 ? [2, 9] : [2, 99];
      expect(r.n).toBeGreaterThanOrEqual(lo);
      expect(r.n).toBeLessThanOrEqual(hi);
    }
    for (const op of [0, 1, 2]) expect(share(rs, op)).toBeGreaterThan(0.23);
    // Every n of each normal op is reachable.
    const all = every("normal");
    for (const op of [0, 2]) expect(new Set(all.filter((r) => r.op === op).map((r) => r.n))).toEqual(new Set(range(2, 99)));
    expect(new Set(all.filter((r) => r.op === 1).map((r) => r.n))).toEqual(new Set(range(2, 9)));
  });

  it("normal: in 600 draws no start and no result above 999", () => {
    for (const r of rounds("normal", 600)) {
      expect(startOf(r)).toBeLessThanOrEqual(999);
      expect(resultOf(r)).toBeLessThanOrEqual(999);
    }
  });

  it("steep mixes the factors: ops 2, 3 and 4 each 23 to 43 percent", () => {
    const rs = rounds("steep");
    for (const r of rs) expect([2, 3, 4]).toContain(r.op);
    for (const op of [2, 3, 4]) {
      expect(share(rs, op)).toBeGreaterThanOrEqual(0.23);
      expect(share(rs, op)).toBeLessThanOrEqual(0.43);
    }
  });

  it("steep ranges: op 2 n 101..999, op 3 n 3..49, op 4 n 3..9 and m 2..9", () => {
    const check = (r: TtRound) => {
      if (r.op === 2) expect(r.n >= 101 && r.n <= 999).toBe(true);
      else if (r.op === 3) expect(r.n >= 3 && r.n <= 49).toBe(true);
      else {
        expect(r.op).toBe(4);
        expect(r.n >= 3 && r.n <= 9).toBe(true);
        expect(r.m >= 2 && r.m <= 9).toBe(true);
      }
    };
    rounds("steep").forEach(check);
    const all = every("steep");
    all.forEach(check);
    expect(new Set(all.filter((r) => r.op === 2).map((r) => r.n))).toEqual(new Set(range(101, 999)));
    expect(new Set(all.filter((r) => r.op === 3).map((r) => r.n))).toEqual(new Set(range(3, 49)));
    expect(new Set(all.filter((r) => r.op === 4).map((r) => r.n * 10 + r.m)).size).toBe(7 * 8);
  });

  it("every start and result fits the four houses (at most 9999), both bands", () => {
    for (const band of ["normal", "steep"] as const)
      for (const r of every(band)) {
        for (const v of [startOf(r), resultOf(r)]) {
          expect(Number.isInteger(v)).toBe(true);
          expect(v).toBeGreaterThanOrEqual(1);
          expect(v).toBeLessThanOrEqual(9999);
        }
        // : 10 starts with a zero in the ones house and leaves it.
        if (r.op === 2) expect(startOf(r) % 10).toBe(0);
      }
  });

  it("first-step options: 3 distinct positive, the right one among them", () => {
    const rand = mulberry32(33);
    for (let pass = 0; pass < 12; pass++)
      for (const r of FIRST) {
        const o = firstOptions(r, rand);
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        for (const v of o) expect(v).toBeGreaterThan(0);
        expect(o).toContain(answer(r));
      }
    // Rounds without a first step have no options.
    for (const op of [0, 1, 2] as const) expect(firstOptions({ op, n: 12, m: 1 })).toEqual([]);
  });

  it("the right one's place moves for every first-step round", () => {
    const rand = mulberry32(10);
    for (const r of FIRST) {
      const places = new Set<number>();
      for (let i = 0; i < 12; i++) {
        const o = [...firstOptions(r, rand)].sort((a, b) => a - b);
        places.add(o.indexOf(answer(r)));
      }
      expect(places.size, `op ${r.op} n ${r.n} m ${r.m}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("every wrong first-step option has a fitting line", () => {
    // op 3 hears sGentle2 ("die Zahl zweimal", no number of its own); op 4 hears sGentle3 (counts in b-steps).
    const rand = mulberry32(5);
    for (let pass = 0; pass < 12; pass++)
      for (const r of FIRST) {
        const slips = firstSlips(r);
        for (const s of slips) {
          expect(s.value).not.toBe(answer(r));
          expect(s.line).toBe(r.op === 3 ? "sGentle2" : "sGentle3");
        }
        for (const v of firstOptions(r, rand)) {
          if (v === answer(r)) continue;
          expect(
            slips.some((s) => s.value === v),
            `op ${r.op} n ${r.n} m ${r.m}: ${v}`,
          ).toBe(true);
        }
      }
  });
});
