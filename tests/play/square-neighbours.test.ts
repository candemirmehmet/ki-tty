import { describe, expect, it } from "vitest";
import { NORMAL_SIDES, SPEC, answerSlot, isOtherSquare, productOptions, sideOf, squareOptions } from "../../src/play/stories/square-neighbours/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

describe("square-neighbours", () => {
  it("the answer's place: every place comes up, never three times running (B15)", () => {
    const rand = mulberry32(20261229);
    const seen: number[] = [];
    for (let i = 0; i < 300; i++) seen.push(answerSlot("test-sqn-slot", rand));
    expect(new Set(seen)).toEqual(new Set([0, 1, 2]));
    for (let i = 2; i < seen.length; i++) expect(seen[i] === seen[i - 1] && seen[i] === seen[i - 2]).toBe(false);
  });

  it("normal has wider centres: 11 x 13 and 14 x 16 come up", () => {
    const sides = new Set(sample(SPEC, "normal", 600).map((d) => sideOf(d, "normal")));
    expect([...sides].sort((a, b) => a - b)).toEqual([...NORMAL_SIDES]);
    expect(sides.has(12)).toBe(true);
    expect(sides.has(15)).toBe(true);
  });

  it("normal neighbours are one step away (d = 1)", () => {
    for (const d of sample(SPEC, "normal", 600)) expect(d.d).toBe(1);
  });

  it("steep unchanged: sides 10..50 in tens, d 2..3", () => {
    const sides = new Set<number>();
    const ds = new Set<number>();
    for (const d of sample(SPEC, "steep", 600)) {
      sides.add(sideOf(d, "steep"));
      ds.add(d.d);
    }
    expect([...sides].sort((a, b) => a - b)).toEqual([10, 20, 30, 40, 50]);
    expect([...ds].sort()).toEqual([2, 3]);
  });

  it("square options hold the side t, 3 distinct, for the new sides too", () => {
    for (const t of [10, 12, 15, 20, 30, 40, 50]) {
      const step = t <= 20 ? 1 : 10;
      for (let slot = 0; slot <= 2; slot++) {
        const o = squareOptions(t, step, slot);
        expect(o).toContain(t);
        expect(new Set(o).size).toBe(3);
        for (const v of o) expect(v).toBeGreaterThan(0);
      }
    }
  });

  it("product options hold sq - left, 3 distinct", () => {
    for (const t of [12, 15, 20, 50])
      for (const left of [1, 4, 9])
        for (let slot = 0; slot <= 2; slot++)
          for (let i = 0; i < 12; i++) {
            const o = productOptions(t * t, left, slot);
            expect(o).toContain(t * t - left);
            expect(new Set(o).size).toBe(3);
            for (const v of o) expect(v).toBeGreaterThan(0);
          }
  });

  it("another square's product (t ± 10)² - 1 is named as one, for the new sides too", () => {
    for (const t of [10, 12, 15, 20, 30, 40, 50]) {
      const sq = t * t;
      for (let slot = 0; slot <= 2; slot++)
        for (let i = 0; i < 12; i++)
          for (const x of productOptions(sq, 1, slot)) {
            const other = x === (t + 10) ** 2 - 1 || x === (t - 10) ** 2 - 1;
            expect(isOtherSquare(x, { sq, left: 1 })).toBe(other);
          }
      for (const left of [4, 9]) for (const x of productOptions(sq, left, 1)) expect(isOtherSquare(x, { sq, left })).toBe(false);
    }
  });
});
