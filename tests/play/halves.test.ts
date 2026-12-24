import { describe, expect, it } from "vitest";
import { HIDE_SPOTS, PRACTICE, drawHide, gapTracks, nextKnob, pitchFor, shedButton, sizeOf, steepKind } from "../../src/play/stories/halves/draws.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

describe("halves", () => {
  it("normal: 16 or 32 sheds, KI-tty inside the row", () => {
    const draws = sample(PRACTICE, "normal", 400);
    const sizes = new Set<number>();
    for (const d of draws) {
      const n = sizeOf("normal", d.size);
      sizes.add(n);
      expect([16, 32]).toContain(n);
      expect(d.at).toBeGreaterThanOrEqual(1);
      expect(d.at).toBeLessThanOrEqual(n);
    }
    expect([...sizes].sort((a, b) => a - b)).toEqual([16, 32]);
  });

  it("steep: numbers 1 to 100, never 50, a swap about one round in three", () => {
    const draws = sample(PRACTICE, "steep", 900);
    let swaps = 0;
    for (const d of draws) {
      expect(sizeOf("steep", d.size)).toBe(100);
      expect(d.at).toBeGreaterThanOrEqual(1);
      expect(d.at).toBeLessThanOrEqual(100);
      expect(d.at).not.toBe(50);
      if (steepKind(d.size) === "swap") swaps++;
    }
    expect(steepKind(0)).toBe("guess");
    expect(steepKind(1)).toBe("guess");
    expect(steepKind(2)).toBe("swap");
    expect(swaps / draws.length).toBeGreaterThan(0.25);
    expect(swaps / draws.length).toBeLessThan(0.42);
  });

  it("the hiding shed: never 1 to 4, never 8 or 9, every allowed shed comes up", () => {
    const rand = mulberry32(15);
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const h = drawHide(rand);
      expect(h).toBeGreaterThanOrEqual(5);
      expect(h).toBeLessThanOrEqual(16);
      expect([8, 9]).not.toContain(h);
      seen.add(h);
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([...HIDE_SPOTS]);
  });

  it("the knob after a wrong guess", () => {
    expect(nextKnob({ lo: 51, hi: 100 }, 40, "stay")).toBe(51);
    expect(nextKnob({ lo: 51, hi: 100 }, 40, "middle")).toBe(75);
    expect(nextKnob({ lo: 1, hi: 39 }, 40, "stay")).toBe(39);
  });

  it("16 and 32 sheds fit 640 px; gaps and the shed to open stay 48 px", () => {
    expect(pitchFor(16) * 16).toBeLessThanOrEqual(640);
    expect(pitchFor(32) * 32).toBeLessThanOrEqual(640);
    expect(gapTracks(pitchFor(16)) * pitchFor(16)).toBeGreaterThanOrEqual(48);
    expect(gapTracks(pitchFor(32)) * pitchFor(32)).toBeGreaterThanOrEqual(48);
    expect(gapTracks(pitchFor(16))).toBe(2);
    expect(gapTracks(pitchFor(32))).toBe(3);
    expect(shedButton(20).width).toBe(48);
    expect(shedButton(20).width + 2 * shedButton(20).margin).toBe(20);
    expect(shedButton(pitchFor(16)).width).toBe(48);
  });
});
