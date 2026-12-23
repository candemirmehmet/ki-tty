import { describe, expect, it } from "vitest";
import { handGap, handsApart } from "../../src/play/kit/clock-math.ts";
describe("hands", () => {
  it("handGap wraps at 360", () => { expect(handGap(350, 10)).toBe(20); expect(handGap(0, 180)).toBe(180); });
  it("12:00 and 1:05 are close, 3:00 is apart", () => {
    expect(handsApart(0)).toBe(false);
    expect(handsApart(65)).toBe(false);
    expect(handsApart(180)).toBe(true);
  });
  it("works past 12 hours and below zero", () => { expect(handsApart(900)).toBe(true); expect(handsApart(-540)).toBe(true); });
});
