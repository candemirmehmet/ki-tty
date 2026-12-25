import { describe, expect, it } from "vitest";
import { GUESS, JUMP, PRACTICE, fourOptions, kindOf, slipOptions, tenOptions } from "../../src/play/stories/pattern/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const CALLS = 12;

/** Every (s, d) a band can draw. */
function every(band: "normal" | "steep"): { s: number; d: number }[] {
  const r = PRACTICE[band];
  return range(r.s[0], r.s[1]).flatMap((s) =>
    range(r.d[0], r.d[1])
      .filter((d) => PRACTICE.where?.({ s, d }, band) ?? true)
      .map((d) => ({ s, d })),
  );
}

describe("pattern", () => {
  it("draws as before", () => {
    expect(PRACTICE.normal).toEqual({ s: [1, 5], d: [2, 4] });
    expect(PRACTICE.steep).toEqual({ s: [2, 9], d: [3, 7] });
    for (const n of sample(PRACTICE, "normal", 300)) {
      expect(n.s).toBeGreaterThanOrEqual(1);
      expect(n.s).toBeLessThanOrEqual(5);
      expect(n.d).toBeGreaterThanOrEqual(2);
      expect(n.d).toBeLessThanOrEqual(4);
    }
    for (const n of sample(PRACTICE, "steep", 300)) {
      expect(n.s).not.toBe(n.d);
      expect(n.s).toBeGreaterThanOrEqual(2);
      expect(n.s).toBeLessThanOrEqual(9);
      expect(n.d).toBeGreaterThanOrEqual(3);
      expect(n.d).toBeLessThanOrEqual(7);
    }
  });

  it("figure 4 options: 3, the answer among them, its place moves", () => {
    const rand = mulberry32(48);
    for (const { s, d } of every("normal")) {
      const right = s + 3 * d;
      const pool = new Set([right, 2 * (s + 2 * d), s + 2 * d + 1, s + 2 * d, s + 3 * d + 1]);
      const places = new Set<number>();
      for (let i = 0; i < CALLS; i++) {
        const o = fourOptions(s, d, rand);
        expect(o).toHaveLength(3);
        expect(o).toEqual([...o].sort((a, b) => a - b));
        for (const n of o) {
          expect(pool.has(n)).toBe(true);
          expect(kindOf(n, s, d, false) === "ok").toBe(n === right);
        }
        places.add(o.indexOf(right));
      }
      expect(places.size, `s ${s} d ${d}`).toBeGreaterThanOrEqual(2);
    }
    // Today's two slips keep their own lines.
    expect(kindOf(2 * (1 + 4), 1, 2, false)).toBe("double");
    expect(kindOf(1 + 4 + 1, 1, 2, false)).toBe("plusOne");
  });

  it("ten options come from the pool only", () => {
    const rand = mulberry32(10);
    for (const { s, d } of every("steep")) {
      const right = s + 9 * d;
      const pool = new Set([right, 10 * d, s + 10 * d, 9 * d, s + 11 * d]);
      const places = new Set<number>();
      for (let i = 0; i < CALLS; i++) {
        const o = tenOptions(s, d, rand);
        expect(o).toHaveLength(3);
        expect(o).toContain(right);
        for (const n of o) {
          expect(pool.has(n)).toBe(true);
          expect(kindOf(n, s, d, true) === "ok").toBe(n === right);
        }
        places.add(o.indexOf(right));
      }
      expect(places.size, `s ${s} d ${d}`).toBeGreaterThanOrEqual(2);
      expect(kindOf(10 * d, s, d, true)).toBe("noStart");
      expect(kindOf(9 * d, s, d, true)).toBe("noStart");
      expect(kindOf(s + 10 * d, s, d, true)).toBe("off");
      expect(kindOf(s + 11 * d, s, d, true)).toBe("off");
    }
  });

  it("guess and jump: two options from the named slips, both places occur", () => {
    const rand = mulberry32(16);
    for (const [q, key] of [
      [GUESS, "pattern:guess"],
      [JUMP, "pattern:jump"],
      [{ right: 10, slips: [9, 12] }, "pattern:stairs"],
    ] as const) {
      const places = new Set<number>();
      for (let i = 0; i < CALLS; i++) {
        const o = slipOptions(q.right, q.slips, key, rand);
        expect(o).toHaveLength(2);
        expect(o).toContain(q.right);
        expect(q.slips).toContain(o.find((n) => n !== q.right));
        places.add(o.indexOf(q.right));
      }
      expect(places, key).toEqual(new Set([0, 1]));
    }
    // The pond's slips both lie below 8: the fixed sorted three (section 11).
    expect(slipOptions(8, [6, 7], "pattern:pond", rand)).toEqual([6, 7, 8]);
  });
});
