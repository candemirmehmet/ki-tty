import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { HUNT_POOL, HUNT_RIGHT, SPEC, huntLoses, huntOptions } from "../../src/play/stories/coins/draws.ts";
import { DISH, LANDS, SETS, dishAfter, fewest, greedy, inSet, total } from "../../src/play/stories/coins/money.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

describe("coins practice draws", () => {
  it("normal: 3 to 99, at least two coins in both lands", () => {
    const d = sample(SPEC, "normal", 500);
    d.forEach((n, i) => {
      expect(n.a).toBeGreaterThanOrEqual(3);
      expect(n.a).toBeLessThanOrEqual(99);
      expect(greedy(n.a, SETS.de).length).toBeGreaterThanOrEqual(2);
      expect(greedy(n.a, SETS.tr).length).toBeGreaterThanOrEqual(2);
      if (i > 0) expect(n).not.toEqual(d[i - 1]);
    });
  });

  it("steep: win 1 means greedy is fewest, win 0 means it is not; both occur", () => {
    const d = sample(SPEC, "steep", 500);
    const wins = new Set<number>();
    for (const n of d) {
      const values = at(LANDS, n.set).values;
      const greedyIsFewest = greedy(n.a, values).length === fewest(n.a, values);
      expect(greedyIsFewest).toBe(n.win === 1);
      wins.add(n.win);
    }
    expect([...wins].sort()).toEqual([0, 1]);
  });
});

describe("coins hunt (5.4: the loser is not always last)", () => {
  it("the amounts where greedy loses are 6, 10, 14", () => {
    const losers = Array.from({ length: 14 }, (_, i) => i + 1).filter(huntLoses);
    expect(losers).toEqual([6, 10, 14]);
    expect(huntLoses(HUNT_RIGHT)).toBe(true);
    for (const a of HUNT_POOL) expect(huntLoses(a)).toBe(false);
  });

  it("hunt: 4 options, 10 among them, sorted, every place of 10 occurs", () => {
    const rand = mulberry32(5);
    const places = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const o = huntOptions(rand);
      expect(o).toHaveLength(4);
      expect(new Set(o).size).toBe(4);
      expect(o).toContain(HUNT_RIGHT);
      expect(o).toEqual([...o].sort((x, y) => x - y));
      for (const v of o) if (v !== HUNT_RIGHT) expect(HUNT_POOL).toContain(v);
      places.add(o.indexOf(HUNT_RIGHT));
    }
    expect([...places].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe("coins language switch (B2: her pieces stay, in the other money)", () => {
  it("every piece keeps its value; pieces the other money has stay as they are", () => {
    for (const [from, to] of [["de", "tr"], ["tr", "de"]] as const) {
      for (const v of SETS[from].filter((x) => x < 100)) {
        const parts = at(inSet([v], SETS[to]), 0);
        expect(total(parts)).toBe(v);
        for (const x of parts) expect(SETS[to]).toContain(x);
        if (SETS[to].includes(v)) expect(parts).toEqual([v]);
      }
    }
    expect(inSet([5, 2, 1], SETS.tr)).toEqual([[5], [1, 1], [1]]);
  });

  it("the dish after a switch still holds enough to pay 8 and only that money's pieces", () => {
    for (const lang of ["de", "tr"] as const) {
      for (let held = 0; held <= 8; held++) {
        const d = dishAfter(lang, held);
        expect(total(d)).toBeGreaterThanOrEqual(8 - held);
        expect(total(d)).toBe(total(DISH[lang]) - held);
        for (const x of d) expect(SETS[lang]).toContain(x);
      }
    }
  });
});
