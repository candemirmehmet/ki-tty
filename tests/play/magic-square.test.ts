import { describe, expect, it } from "vitest";
import { CENTRE, EMPTY, STORY_SET, fillGuide, roundOptions, triGuide, withCentre } from "../../src/play/stories/magic-square/logic.ts";

describe("magic-square", () => {
  it("fills: the lowest bag in the row onto the first free edge patch", () => {
    expect(fillGuide(withCentre(5), STORY_SET)).toEqual({ bag: 1, patch: 0 });
  });
  it("a full bed gets no hand at all", () => {
    expect(fillGuide([2, 7, 6, 9, 5, 1, 4, 3, 8], STORY_SET)).toBeNull();
    expect(fillGuide([1, 2, 3, 4, 5, 6, 7, 8, 9], STORY_SET)).toBeNull();
  });
  it("never points at the centre", () => {
    expect(fillGuide(EMPTY, STORY_SET)?.patch).not.toBe(CENTRE);
  });
  it("round options: three distinct positive numbers with the right one", () => {
    for (let i = 0; i < 200; i++) {
      const o = roundOptions("line", 18, [15, 8, 15], [21, 54]);
      expect(o).toHaveLength(3);
      expect(new Set(o).size).toBe(3);
      expect(o).toContain(18);
      expect(Math.min(...o)).toBeGreaterThan(0);
    }
  });
  it("triangle: no hand on a corner bag before a refused corner total", () => {
    const none = [null, null, null, null, null, null];
    expect(triGuide(none, 9, 0, 0)).toBeNull();
    expect(triGuide([1, null, null, null, null, null], 12, 0, 3)).toBeNull();
  });
  it("triangle: after a refused corner total, a bag of the right corners onto the first empty corner", () => {
    expect(triGuide([null, null, null, null, null, null], 9, 1, 0)).toEqual({ bag: 1, spot: 0 });
    expect(triGuide([4, null, null, null, null, null], 12, 1, 0)).toEqual({ bag: 5, spot: 1 });
  });
  it("triangle: no hand on a side before a refused side, even after a refused corner total", () => {
    expect(triGuide([1, 2, 3, null, null, null], 9, 2, 0)).toBeNull();
  });
  it("triangle: after a refused side, the bag that completes the first open side", () => {
    expect(triGuide([1, 2, 3, null, null, null], 9, 0, 1)).toEqual({ bag: 6, spot: 3 });
    expect(triGuide([4, 5, 6, 3, null, null], 12, 0, 1)).toEqual({ bag: 2, spot: 4 });
  });
});
