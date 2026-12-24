import { describe, expect, it } from "vitest";
import { PRACTICE, bagsOf } from "../../src/play/stories/odd-even/draws.ts";
import { sample } from "./sample.ts";

// A steep draw with k = 2 is a bags round: bagsOf(b) bags of a socks each. k = 0 or 1 is a sum of a and b.
const bagRounds = () => sample(PRACTICE, "steep", 3000).filter((n) => n.k === 2);

describe("odd-even practice draws (5.3 C: draw even bag counts too)", () => {
  it("normal: sums up to 20, no bags", () => {
    const d = sample(PRACTICE, "normal", 500);
    d.forEach((n, i) => {
      expect(n.a).toBeGreaterThanOrEqual(1);
      expect(n.b).toBeGreaterThanOrEqual(1);
      expect(n.a + n.b).toBeLessThanOrEqual(20);
      expect(n.k).toBe(0);
      if (i > 0) expect(n).not.toEqual(d[i - 1]);
    });
  });

  it("steep sums: three-digit numbers", () => {
    const sums = sample(PRACTICE, "steep", 1000).filter((n) => n.k < 2);
    expect(sums.length).toBeGreaterThan(0);
    for (const n of sums) {
      expect(n.a).toBeGreaterThanOrEqual(100);
      expect(n.a).toBeLessThanOrEqual(999);
      expect(n.b).toBeGreaterThanOrEqual(100);
      expect(n.b).toBeLessThanOrEqual(999);
    }
  });

  it("steep bags: an odd count in every bag, 2 to 9 bags, each count of bags occurs", () => {
    const bags = bagRounds();
    expect(bags.length).toBeGreaterThan(0);
    const counts = new Set<number>();
    for (const n of bags) {
      expect(n.a % 2).toBe(1);
      expect(n.a).toBeGreaterThanOrEqual(100);
      const g = bagsOf(n.b);
      expect(g).toBeGreaterThanOrEqual(2);
      expect(g).toBeLessThanOrEqual(9);
      counts.add(g);
    }
    expect([...counts].sort((x, y) => x - y)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("steep bags: even totals occur too", () => {
    const totals = bagRounds().map((n) => n.a * bagsOf(n.b));
    expect(totals.some((t) => t % 2 === 0)).toBe(true);
    expect(totals.some((t) => t % 2 === 1)).toBe(true);
  });
});
