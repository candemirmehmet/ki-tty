import { describe, expect, it } from "vitest";
import { MAX_LINE, MAX_STEPS, barMisplaced, dotDimmed, nextHidden } from "../../src/play/kit/limits.ts";
describe("limits", () => {
  it("pins the spec values", () => { expect(MAX_STEPS).toBe(9); expect(MAX_LINE).toBe(230); });
  it("PracticeBar belongs in practice", () => {
    expect(barMisplaced("practiceBar", "show")).toBe(true);
    expect(barMisplaced("practiceBar", "practice")).toBe(false);
    expect(barMisplaced("practiceBar", null)).toBe(false);
  });
  it("PractiseButton belongs outside practice", () => {
    expect(barMisplaced("practiseButton", "practice")).toBe(true);
    expect(barMisplaced("practiseButton", "examples")).toBe(false);
    expect(barMisplaced("practiseButton", null)).toBe(false);
  });
});
describe("step bar (D6)", () => {
  it("dims only dots past the furthest reached", () => {
    expect(dotDimmed("dim", 4, 3)).toBe(true);
    expect(dotDimmed("dim", 3, 3)).toBe(false);
    expect(dotDimmed("keep", 8, 0)).toBe(false);
  });
  it("hides Weiter only on decide steps, only in (c)", () => {
    expect(nextHidden("hideOnDecide", "decide")).toBe(true);
    expect(nextHidden("hideOnDecide", "show")).toBe(false);
    expect(nextHidden("dim", "decide")).toBe(false);
    expect(nextHidden("hideOnDecide", null)).toBe(false);
  });
});
