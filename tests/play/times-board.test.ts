import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { multiplesOf, openThroughLineOf } from "../../src/play/kit/hundred-math.ts";
import { claimC, nextNormal, nextSteep, pairOptions } from "../../src/play/stories/times-board/draws.ts";
import type { Round } from "../../src/play/stories/times-board/draws.ts";
import { PAIRS, inPool, outPool, slipsOut } from "../../src/play/stories/times-board/rows.ts";
import { mulberry32 } from "./rng.ts";

const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe("times-board pools", () => {
  it("normal in pool is 4r to 10r, normal out pool is 3r + 1 to 10r without the row's numbers", () => {
    for (const r of range(2, 9)) {
      expect(inPool(r, "normal")).toEqual(range(4, 10).map((k) => k * r));
      const out = outPool(r, "normal");
      expect(out).toHaveLength(7 * (r - 1));
      expect(Math.min(...out)).toBe(3 * r + 1);
      expect(Math.max(...out)).toBeLessThanOrEqual(10 * r);
      expect(out.every((n) => n % r !== 0)).toBe(true);
    }
    expect(outPool(2, "normal")).toHaveLength(7);
    expect(outPool(9, "normal")).toHaveLength(56);
  });

  it("steep A pools hold n up to 99", () => {
    const rows = [3, 4, 6, 7, 8];
    expect(rows.map((r) => inPool(r, "steep").length)).toEqual([30, 21, 13, 11, 9]);
    expect(rows.map((r) => outPool(r, "steep").length)).toEqual([60, 66, 68, 67, 66]);
    for (const r of rows) {
      expect(Math.max(...inPool(r, "steep"))).toBeLessThanOrEqual(99);
      expect(Math.max(...outPool(r, "steep"))).toBeLessThanOrEqual(99);
    }
  });

  it("slips: numbers of the 2 row the 4 row skips, of the 3 row the 6 row skips", () => {
    expect(slipsOut(4)).toEqual(expect.arrayContaining([14, 18, 22]));
    expect(slipsOut(6)).toEqual(expect.arrayContaining([21, 27, 33]));
    for (const r of range(2, 9)) expect(slipsOut(r).every((n) => n % r !== 0 && n > 3 * r && n <= 99)).toBe(true);
  });
});

describe("times-board PAIRS (script table 2.2)", () => {
  const table: readonly (readonly [number, number, number, number, [number, number, number], number, [number, number], [number, number]])[] = [
    [2, 3, 6, 20, [6, 12, 18], 24, [20, 21], [26, 27]],
    [2, 5, 10, 30, [10, 20, 30], 40, [32, 35], [42, 45]],
    [2, 7, 14, 50, [14, 28, 42], 56, [44, 49], [58, 63]],
    [2, 9, 18, 60, [18, 36, 54], 72, [56, 63], [74, 81]],
    [3, 4, 12, 40, [12, 24, 36], 48, [39, 40], [51, 52]],
    [3, 5, 15, 50, [15, 30, 45], 60, [48, 50], [63, 65]],
    [3, 7, 21, 70, [21, 42, 63], 84, [66, 70], [87, 91]],
    [4, 5, 20, 60, [20, 40, 60], 80, [64, 65], [84, 85]],
    [4, 6, 12, 40, [12, 24, 36], 48, [40, 42], [52, 54]],
    [6, 9, 18, 60, [18, 36, 54], 72, [60, 63], [78, 81]],
  ];

  it("equals the table for all ten pairs", () => {
    expect(PAIRS.map((p) => [p.a, p.b, p.L, p.open, [...p.both], p.right, [...p.below], [...p.above]])).toEqual(table);
  });

  it("the open lines hold exactly the three cells in both rows", () => {
    for (const p of PAIRS) {
      const open = openThroughLineOf(3 * p.L);
      const inBoth = multiplesOf(p.a).filter((n) => n % p.b === 0 && open(n));
      expect(inBoth).toEqual([...p.both]);
      expect(open(p.right)).toBe(false);
    }
  });
});

describe("times-board draws", () => {
  it("normal rounds: never a coloured hop, never the last n, row and verdict at most twice running", () => {
    const rand = mulberry32(13);
    const rounds: Round[] = [];
    for (let i = 0; i < 500; i++) rounds.push(nextNormal(rounds[i - 1] ?? null, rand));
    rounds.forEach((d, i) => {
      expect(d.kind).toBe("in");
      expect(d.r).toBeGreaterThanOrEqual(2);
      expect(d.r).toBeLessThanOrEqual(9);
      expect([d.r, 2 * d.r, 3 * d.r]).not.toContain(d.n);
      expect(d.n).toBeLessThanOrEqual(10 * d.r);
      expect(d.verdict).toBe(d.n % d.r === 0 ? "in" : "out");
      if (i > 0) expect(d.n).not.toBe(at(rounds, i - 1).n);
      if (i > 1) {
        const [a, b] = [at(rounds, i - 2), at(rounds, i - 1)];
        expect(a.r === b.r && b.r === d.r, `row ${d.r} three times at ${i}`).toBe(false);
        expect(a.verdict === b.verdict && b.verdict === d.verdict, `verdict three times at ${i}`).toBe(false);
      }
    });
    expect(new Set(rounds.map((d) => d.verdict)).size).toBe(2);
  });

  it("steep rounds are A or B, at most twice running; B never repeats its pair; A stays below 100", () => {
    const rand = mulberry32(29);
    const rounds: Round[] = [];
    for (let i = 0; i < 300; i++) rounds.push(nextSteep(rounds[i - 1] ?? null, rand));
    rounds.forEach((d, i) => {
      expect(["A", "B"]).toContain(d.kind);
      if (d.kind === "A") {
        expect([3, 4, 6, 7, 8]).toContain(d.r);
        expect(d.n).toBeLessThanOrEqual(99);
        expect(d.n).toBeGreaterThan(3 * d.r);
        expect(d.verdict).toBe(d.n % d.r === 0 ? "in" : "out");
      } else {
        expect(d.pair).toBeDefined();
        expect(d.n).toBe(at(PAIRS, d.pair ?? 0).right);
        const lastB = rounds.slice(0, i).reverse().find((x) => x.kind === "B");
        if (lastB) expect(d.pair).not.toBe(lastB.pair);
      }
      if (i > 1) expect(at(rounds, i - 2).kind === at(rounds, i - 1).kind && at(rounds, i - 1).kind === d.kind).toBe(false);
    });
    expect(new Set(rounds.map((d) => d.kind)).size).toBe(2);
  });

  it("the claim round is the wrong form (6) or the right form (8)", () => {
    expect(claimC(() => 0.99)).toEqual({ kind: "C", r: 4, n: 6, verdict: "out" });
    expect(claimC(() => 0)).toEqual({ kind: "C", r: 4, n: 8, verdict: "in" });
  });

  it("pair options: the right answer, slips of the table, at most 99, and the right one's place moves", () => {
    const rand = mulberry32(7);
    PAIRS.forEach((p, i) => {
      const places = new Set<number>();
      for (let call = 0; call < 12; call++) {
        const opts = pairOptions(i, rand);
        expect(opts).toContain(p.right);
        expect(opts).toHaveLength(3);
        for (const o of opts) {
          expect(o).toBeLessThanOrEqual(99);
          if (o !== p.right) expect([...p.below, ...p.above]).toContain(o);
        }
        places.add(opts.indexOf(p.right));
      }
      expect(places.size, `pair ${p.a}, ${p.b}`).toBeGreaterThanOrEqual(2);
    });
  });
});
