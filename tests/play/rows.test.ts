import { describe, expect, it } from "vitest";
import { PRACTICE, practiceCards } from "../../src/play/stories/rows/draws.ts";
import { sample } from "./sample.ts";

describe("rows practice draws and cards", () => {
  it("normal: r 2..5, c 2..6, never a square", () => {
    const draws = sample(PRACTICE, "normal", 600);
    expect(new Set(draws.map((d) => d.r))).toEqual(new Set([2, 3, 4, 5]));
    expect(new Set(draws.map((d) => d.c))).toEqual(new Set([2, 3, 4, 5, 6]));
    for (const d of draws) expect(d.r).not.toBe(d.c);
  });

  it("steep: r 4..9, c 6..12, never a square", () => {
    const draws = sample(PRACTICE, "steep", 900);
    expect(new Set(draws.map((d) => d.r))).toEqual(new Set([4, 5, 6, 7, 8, 9]));
    expect(new Set(draws.map((d) => d.c))).toEqual(new Set([6, 7, 8, 9, 10, 11, 12]));
    for (const d of draws) expect(d.r).not.toBe(d.c);
  });

  it("practice cards (5.3 C): 3 x 8 next to a known 8 x 3", () => {
    expect(practiceCards(3, 8)).toEqual({ known: "8 × 3 = 24", asked: "3 × 8 = ?", done: "3 × 8 = 24" });
    // Numbers and signs only, for every draw either band can make.
    for (let r = 2; r <= 9; r++) {
      for (let c = 2; c <= 12; c++) {
        const cards = practiceCards(r, c);
        for (const s of Object.values(cards)) expect(s).toMatch(/^[\d ×=?]+$/);
        expect(cards.known).toBe(`${c} × ${r} = ${r * c}`);
      }
    }
  });
});
