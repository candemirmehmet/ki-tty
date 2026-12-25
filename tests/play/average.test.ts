import { describe, expect, it } from "vitest";
import { SPEC, layout, sum } from "../../src/play/stories/average/draws.ts";
import { sample } from "./sample.ts";

/** How many chestnuts lie above `v`: what moves when the piles are levelled at `v`. */
const moves = (piles: readonly number[], v: number) => sum(piles.map((p) => Math.max(0, p - v)));

describe("average practice", () => {
  it("normal as before: level 2 to 7, 2 to 8 moves, never level from the start", () => {
    for (const d of sample(SPEC, "normal", 600)) {
      const g = layout(d, "normal")!;
      expect(g).not.toBeNull();
      expect(g.unit).toBe(1);
      expect(g.level).toBeGreaterThanOrEqual(2);
      expect(g.level).toBeLessThanOrEqual(7);
      expect(sum(g.piles)).toBe(g.level * g.piles.length);
      expect(g.piles.every((p) => p === g.level)).toBe(false);
      const m = moves(g.piles, g.level);
      expect(m).toBeGreaterThanOrEqual(2);
      expect(m).toBeLessThanOrEqual(8);
    }
  });

  it("steep tens: a whole ten, every pile within 9 of it, one pile 5 or more off, 4 to 9 chestnuts move", () => {
    let seen = 0;
    for (const d of sample(SPEC, "steep", 600)) {
      const g = layout(d, "steep")!;
      expect(g).not.toBeNull();
      if (g.kind !== "tens") continue;
      seen += 1;
      expect(g.unit).toBe(10);
      const v = 10 * g.level;
      expect(sum(g.piles)).toBe(4 * v);
      for (const p of g.piles) expect(Math.abs(p - v)).toBeLessThanOrEqual(9);
      expect(Math.max(...g.piles.map((p) => Math.abs(p - v)))).toBeGreaterThanOrEqual(5);
      const m = moves(g.piles, v);
      expect(m).toBeGreaterThanOrEqual(4);
      expect(m).toBeLessThanOrEqual(9);
      expect(g.rows).toBeLessThanOrEqual(8);
      expect(Math.max(...g.piles)).toBeLessThan(10 * g.rows);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("steep: tens and outlier rounds both come up, each at least 150 of 600", () => {
    const kinds = sample(SPEC, "steep", 600).map((d) => layout(d, "steep")!.kind);
    expect(kinds.filter((k) => k === "tens").length).toBeGreaterThanOrEqual(150);
    expect(kinds.filter((k) => k === "outlier").length).toBeGreaterThanOrEqual(150);
  });
});
