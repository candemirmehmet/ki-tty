import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { PRACTICE, layout, tenPairs } from "../../src/play/stories/make-ten/draws.ts";
import { sample } from "./sample.ts";

describe("make-ten", () => {
  it("normal: three heaps of marbles, x 2 to 8, y 2 to 9, exactly one pair makes 10", () => {
    for (const d of sample(PRACTICE, "normal", 600)) {
      expect(d.x).toBeGreaterThanOrEqual(2);
      expect(d.x).toBeLessThanOrEqual(8);
      expect(d.y).toBeGreaterThanOrEqual(2);
      expect(d.y).toBeLessThanOrEqual(9);
      const { piles, unit } = layout(d, "normal");
      expect(unit).toBe(1);
      expect(piles.map((p) => p.who)).toEqual(["dede", "babaanne", "mama"]);
      const v = piles.map((p) => p.n);
      expect([...v].sort((a, b) => a - b)).toEqual([d.x, d.y, 10 - d.x].sort((a, b) => a - b));
      const pairs = tenPairs(v);
      expect(pairs).toHaveLength(1);
      const [i, j] = at(pairs, 0);
      expect(at(v, i) + at(v, j)).toBe(10);
    }
  });

  it("normal: the ten pair is not always the last heap; each heap is left out in at least 100 of 600 rounds", () => {
    const out = [0, 0, 0];
    for (const d of sample(PRACTICE, "normal", 600)) {
      const [i, j] = at(tenPairs(layout(d, "normal").piles.map((p) => p.n)), 0);
      out[3 - i - j] = at(out, 3 - i - j) + 1;
    }
    for (const c of out) expect(c).toBeGreaterThanOrEqual(100);
  });

  it("steep: four heaps in two pairs, 10 and 20 marbles, or 100 and 100 with bags of ten", () => {
    const seen = new Set<string>();
    for (const d of sample(PRACTICE, "steep", 600)) {
      const { piles, unit } = layout(d, "steep");
      expect(piles.map((p) => p.who)).toEqual(["dede", "babaanne", "mama", "papa"]);
      const v = piles.map((p) => p.n);
      for (const n of v) expect(n).toBeGreaterThan(0);
      const pairs = tenPairs(v);
      expect(pairs).toHaveLength(2);
      // The two pairs cover all four heaps.
      expect(new Set(pairs.flat()).size).toBe(4);
      const sums = pairs.map(([i, j]) => (at(v, i) + at(v, j)) * unit).sort((a, b) => a - b);
      if (unit === 10) expect(sums).toEqual([100, 100]);
      else expect(sums).toEqual([10, 20]);
      seen.add(String(unit));
    }
    expect(seen).toEqual(new Set(["1", "10"]));
  });

  it("steep: all three ways to pair the four heaps come up, each in at least 100 of 600 rounds", () => {
    const ways = new Map<string, number>();
    for (const d of sample(PRACTICE, "steep", 600)) {
      const pairs = tenPairs(layout(d, "steep").piles.map((p) => p.n));
      // The pair that holds heap 1 names the way: 1 with 2, 1 with 3 or 1 with 4.
      const first = pairs.find(([i]) => i === 0);
      const key = String(first?.[1]);
      ways.set(key, (ways.get(key) ?? 0) + 1);
    }
    expect([...ways.keys()].sort()).toEqual(["1", "2", "3"]);
    for (const c of ways.values()) expect(c).toBeGreaterThanOrEqual(100);
  });
});
