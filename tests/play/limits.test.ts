import { describe, expect, it } from "vitest";
import { MAX_LINE, MAX_STEPS, barMisplaced } from "../../src/play/kit/limits.ts";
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
