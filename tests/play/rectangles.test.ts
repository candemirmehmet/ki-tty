import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HUNT, LONELY_RIGHT, LONELY_SLIPS, MOST, SPEC, STEEP_FIRST, lonelyOptions, prepare, steepPick } from "../../src/play/stories/rectangles/draws.ts";
import type { SteepKind, SteepLast } from "../../src/play/stories/rectangles/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const SIZE: Record<SteepKind, number> = { 4: 2, 5: HUNT.length, 6: MOST.length };

/** n steep picks in a row, each aware of the last one (as prepare keeps it). */
function picks(n: number, seed: number): { t: SteepKind; i: number }[] {
  const rand = mulberry32(seed);
  let last: SteepLast = STEEP_FIRST;
  const out: { t: SteepKind; i: number }[] = [];
  for (let j = 0; j < n; j++) {
    const p = steepPick(last, rand);
    out.push(p);
    last = { t: p.t, i: { ...last.i, [p.t]: p.i } };
  }
  return out;
}

describe("rectangles steep rounds", () => {
  it("never the same kind twice running, never the same set of a kind twice running", () => {
    for (const seed of [1, 2, 3, 4]) {
      const seq = picks(300, seed);
      const lastOf: Partial<Record<SteepKind, number>> = {};
      seq.forEach((p, j) => {
        expect(p.i).toBeGreaterThanOrEqual(0);
        expect(p.i).toBeLessThan(SIZE[p.t]);
        if (j > 0) expect(p.t).not.toBe(seq[j - 1].t);
        if (lastOf[p.t] !== undefined) expect(p.i).not.toBe(lastOf[p.t]);
        lastOf[p.t] = p.i;
      });
    }
    // The same through prepare and the practice spec: the draw is the one prepare asked for.
    const rand = mulberry32(7);
    const lastOf: Partial<Record<number, number>> = {};
    let prev: { t: number; i: number } | null = null;
    for (let j = 0; j < 120; j++) {
      prepare("steep", prev, rand);
      const [d] = sample(SPEC, "steep", 1);
      expect([4, 5, 6]).toContain(d.t);
      if (prev) expect(d.t).not.toBe(prev.t);
      if (lastOf[d.t] !== undefined) expect(d.i).not.toBe(lastOf[d.t]);
      lastOf[d.t] = d.i;
      prev = d;
    }
  });

  it("every sieve part, hunt set and most triple comes up, and the kinds follow no fixed cycle", () => {
    for (const seed of [11, 12, 13]) {
      const seq = picks(300, seed);
      for (const t of [4, 5, 6] as const) {
        const seen = new Set(seq.filter((p) => p.t === t).map((p) => p.i));
        expect(seen.size).toBe(SIZE[t]);
      }
      // After each kind, both other kinds come next at some point.
      for (const a of [4, 5, 6] as const) {
        const after = new Set(seq.slice(1).filter((_, j) => seq[j].t === a).map((p) => p.t));
        expect(after.size).toBe(2);
      }
      // Not a cycle of three: some round differs from the one three before it.
      expect(seq.some((p, j) => j >= 3 && p.t !== seq[j - 3].t)).toBe(true);
    }
  });

  it("offers 9 and one slip with its own line; 9 is sometimes first, sometimes last", () => {
    const text = readFileSync(new URL("../../src/play/stories/rectangles/text.ts", import.meta.url), "utf8");
    for (const slip of LONELY_SLIPS) expect(text).toMatch(new RegExp(`\\blonely${slip}:`));
    const rand = mulberry32(5);
    const places = new Set<number>();
    for (let j = 0; j < 24; j++) {
      const o = lonelyOptions(rand);
      expect(o).toHaveLength(2);
      expect(o).toContain(LONELY_RIGHT);
      expect(LONELY_SLIPS).toContain(o.find((x) => x !== LONELY_RIGHT));
      expect([...o].sort((a, b) => a - b)).toEqual(o);
      places.add(o.indexOf(LONELY_RIGHT));
    }
    expect([...places].sort()).toEqual([0, 1]);
  });
});
