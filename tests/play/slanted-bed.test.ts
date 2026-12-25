import { describe, expect, it } from "vitest";
import { COLS, PRACTICE, TRAP, TRI, trapOk, triOk } from "../../src/play/stories/slanted-bed/draws.ts";
import { drawNumbers } from "../../src/play/kit/practice.ts";
import { sample } from "./sample.ts";

const N = 400;

/** Every draw the steep ranges hold, kept or not by `where`. */
function allSteep(): { b: number; h: number; o: number }[] {
  const out: { b: number; h: number; o: number }[] = [];
  const r = PRACTICE.steep;
  for (let b = r.b[0]; b <= r.b[1]; b++) for (let h = r.h[0]; h <= r.h[1]; h++) for (let o = r.o[0]; o <= r.o[1]; o++) out.push({ b, h, o });
  return out;
}

describe("slanted-bed practice draws", () => {
  it("steep: o x h even, so both corner beds are whole", () => {
    for (const n of sample(PRACTICE, "steep", N)) {
      const base = 2 * n.b;
      expect(n.o).toBeGreaterThanOrEqual(1);
      expect(n.o).toBeLessThanOrEqual(base - 1);
      // The cut from the top point straight down leaves two corner beds: o x h / 2 and (base - o) x h / 2.
      expect(Number.isInteger((n.o * n.h) / 2)).toBe(true);
      expect(Number.isInteger(((base - n.o) * n.h) / 2)).toBe(true);
      // Adding the sides never gives the count.
      expect(base + n.h).not.toBe(n.b * n.h);
    }
    // The rule itself, over every draw the band can make.
    for (const n of allSteep()) if (PRACTICE.where?.(n, "steep")) expect((n.o * n.h) % 2).toBe(0);
    // The band still holds every base and every height.
    const kept = allSteep().filter((n) => PRACTICE.where?.(n, "steep"));
    expect(new Set(kept.map((n) => n.b)).size).toBe(PRACTICE.steep.b[1] - PRACTICE.steep.b[0] + 1);
    expect(new Set(kept.map((n) => n.h)).size).toBe(PRACTICE.steep.h[1] - PRACTICE.steep.h[0] + 1);
  });

  it("steep: base 4, height 3, top over column 1 (1.5 and 4.5) is never drawn", () => {
    const bad = { b: 2, h: 3, o: 1 };
    expect(PRACTICE.where?.(bad, "steep")).toBe(false);
    expect(sample(PRACTICE, "steep", N).some((n) => n.b === bad.b && n.h === bad.h && n.o === bad.o)).toBe(false);
    // Its mirror (top over column 3, 4.5 and 1.5) is gone too; the top over column 2 (3 and 3) stays.
    expect(PRACTICE.where?.({ b: 2, h: 3, o: 3 }, "steep")).toBe(false);
    expect(PRACTICE.where?.({ b: 2, h: 3, o: 2 }, "steep")).toBe(true);
  });

  it("normal: one straight cut, the slid piece stays on the board", () => {
    for (const n of sample(PRACTICE, "normal", N)) {
      expect(n.o).toBeGreaterThanOrEqual(1);
      expect(n.o).toBeLessThanOrEqual(n.b - 1);
      // The piece left of the cut slides b columns: it ends at b + o, inside the 13 columns.
      expect(n.b + n.o).toBeLessThanOrEqual(COLS);
    }
    expect(COLS).toBe(13);
  });

  it("trapezoid corner beds are whole", () => {
    for (let i = 0; i < N; i++) {
      const { t, w, h } = drawNumbers(TRAP, trapOk);
      expect(t + w).toBeLessThanOrEqual(10);
      expect(Number.isInteger((w * h) / 2)).toBe(true);
      expect(Number.isInteger(t * h + (w * h) / 2)).toBe(true);
    }
    for (let i = 0; i < N; i++) {
      const { a, d } = drawNumbers(TRI, triOk);
      expect(Number.isInteger((a * d) / 2)).toBe(true);
      expect(a + d).not.toBe((a * d) / 2);
    }
  });
});
