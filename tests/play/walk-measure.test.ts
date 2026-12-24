import { describe, expect, it } from "vitest";
import { hasOrderVariation, overflows, ringMarksOneOption, undersized } from "../play-e2e/measure.ts";
const a = { x: 0, y: 0, w: 100, h: 60 }, b = { x: 120, y: 0, w: 100, h: 60 };
describe("walk measure", () => {
  it("a ring round the group marks no single option", () => expect(ringMarksOneOption({ x: -12, y: -12, w: 244, h: 84 }, [a, b])).toBe(false));
  it("a ring round one option marks it", () => expect(ringMarksOneOption({ x: -12, y: -12, w: 124, h: 84 }, [a, b])).toBe(true));
  it("a ring elsewhere marks nothing", () => expect(ringMarksOneOption({ x: 500, y: 500, w: 50, h: 50 }, [a, b])).toBe(false));
  it("order variation", () => {
    expect(hasOrderVariation([["x", "y"], ["x", "y"]])).toBe(false);
    expect(hasOrderVariation([["x", "y"], ["y", "x"]])).toBe(true);
    expect(hasOrderVariation([["x", "y"]])).toBe(false);
  });
  it("48 px with half a pixel of rounding", () => {
    expect(undersized([{ name: "ok", box: { x: 0, y: 0, w: 47.6, h: 60 } }])).toEqual([]);
    expect(undersized([{ name: "half a pixel", box: { x: 0, y: 0, w: 47.5, h: 60 } }])).toEqual([]);
    expect(undersized([{ name: "small", box: { x: 0, y: 0, w: 47, h: 60 } }])).toEqual(["small"]);
  });
  it("overflow with 1 px slack", () => {
    expect(overflows({ scrollW: 801, scrollH: 600, clientW: 800, clientH: 600 })).toBe(false);
    expect(overflows({ scrollW: 803, scrollH: 600, clientW: 800, clientH: 600 })).toBe(true);
  });
});
