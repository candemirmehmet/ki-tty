import { describe, expect, it } from "vitest";
import { BUS_MISTAKES, BUS_RIGHT, HI, LO, SPEC, busOptions, kindOf, readOptions, readPool, vorMinutes } from "../../src/play/stories/clock-minutes/draws.ts";
import { disp } from "../../src/play/stories/clock-minutes/time.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

/** The right one's place in the row as NumberChoices shows it (smallest first). */
const place = (o: readonly number[], r: number) => [...o].sort((a, b) => a - b).indexOf(r);

/** Every [h, m] a read round can show: normal 1:05 to 12:55 in fives, steep every minute that is not a multiple of 5. */
const reads = (steep: boolean): [number, number][] => {
  const out: [number, number][] = [];
  for (let h = 1; h <= 12; h++) for (let m = 1; m <= 59; m++) if (steep ? m % 5 !== 0 : m % 5 === 0) out.push([h, m]);
  return out;
};

describe("clock-minutes draws", () => {
  it("read options: 3 distinct, the time among them, every other one a named slip", () => {
    const rand = mulberry32(7);
    for (const steep of [false, true])
      for (const [h, m] of reads(steep)) {
        const R = 60 * h + m;
        const pool = readPool(h, m, steep);
        for (let i = 0; i < 4; i++) {
          const { options, misses } = readOptions(h, m, steep, rand);
          expect(options).toHaveLength(3);
          expect(new Set(options.map(disp)).size).toBe(3);
          expect(options).toContain(R);
          for (const x of options.filter((x) => x !== R)) {
            expect(pool.has(x)).toBe(true);
            expect(misses.get(x)).toEqual(pool.get(x));
          }
          // Steep: the last digit gives nothing away.
          if (steep) for (const x of options) expect(x % 5).not.toBe(0);
        }
      }
  });

  it("the right time's place moves for every read time", () => {
    for (const steep of [false, true])
      for (const [h, m] of reads(steep)) {
        const R = 60 * h + m;
        const rand = mulberry32(R);
        const places = new Set<number>();
        for (let i = 0; i < 12; i++) places.add(place(readOptions(h, m, steep, rand).options, R));
        expect(places.size, `${steep ? "steep" : "normal"} ${disp(R)}`).toBeGreaterThanOrEqual(2);
      }
  });

  it("every slip is one KI-tty has a line for; a five is 5 or 10 minutes off", () => {
    for (const steep of [false, true])
      for (const [h, m] of reads(steep)) {
        const R = 60 * h + m;
        for (const [x, miss] of readPool(h, m, steep)) {
          expect(["number", "hour", "swap", "five", "marks"]).toContain(miss.kind);
          if (miss.kind === "five") expect([5, 10]).toContain(Math.abs(x - R));
        }
      }
  });

  it("bus: two options, 38 among them, both places occur", () => {
    const rand = mulberry32(2);
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const o = busOptions(rand);
      expect(o).toHaveLength(2);
      expect(o).toContain(BUS_RIGHT);
      expect(BUS_MISTAKES).toContain(o.find((x) => x !== BUS_RIGHT));
      seen.add(o.join(","));
    }
    expect([...seen].sort()).toEqual(["38,40", "8,38"]);
  });

  it("normal and steep draws stay in range", () => {
    for (const d of sample(SPEC, "normal", 2000)) {
      expect(d.h).toBeGreaterThanOrEqual(1);
      expect(d.h).toBeLessThanOrEqual(12);
      expect(d.m).toBeGreaterThanOrEqual(1);
      expect(d.m).toBeLessThanOrEqual(11);
      expect(d.v).toBe(0);
      const R = 60 * d.h + 5 * d.m;
      expect(R).toBeGreaterThanOrEqual(LO);
      expect(R).toBeLessThanOrEqual(HI);
    }
    for (const d of sample(SPEC, "steep", 2000)) {
      expect(d.m % 5).not.toBe(0);
      expect(d.m).toBeGreaterThanOrEqual(1);
      expect(d.m).toBeLessThanOrEqual(59);
      expect([0, 1, 2]).toContain(d.v);
      const R = 60 * d.h + d.m;
      expect(R).toBeGreaterThanOrEqual(LO);
      expect(R).toBeLessThanOrEqual(HI);
    }
  });

  it("vorMinutes maps 0, 1, 2 to 20, 10, 5", () => {
    expect([0, 1, 2].map(vorMinutes)).toEqual([20, 10, 5]);
  });

  it("round kinds: normal read, set; steep read, set, vor", () => {
    expect([1, 2, 3].map((r) => kindOf(r, "normal"))).toEqual(["read", "set", "read"]);
    expect([1, 2, 3, 4].map((r) => kindOf(r, "steep"))).toEqual(["read", "set", "vor", "read"]);
  });
});
