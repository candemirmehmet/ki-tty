import { describe, expect, it } from "vitest";
import { PRACTICE, productOptions, totalOptions } from "../../src/play/stories/garden/draws.ts";
import { FINGER_STEP_PX, fingerGap } from "../../src/play/stories/garden/spool.ts";
import { sample } from "./sample.ts";

describe("garden", () => {
  it("no side is a whole ten, in both bands", () => {
    for (const band of ["normal", "steep"] as const) {
      for (const n of sample(PRACTICE, band, 500)) {
        expect(n.a % 10).not.toBe(0);
        expect(n.b % 10).not.toBe(0);
      }
    }
  });
  it("product options: 3 distinct positive, the product among them", () => {
    for (let i = 0; i < 200; i++) {
      const o = productOptions(13, 14);
      expect(o).toHaveLength(3);
      expect(new Set(o).size).toBe(3);
      expect(o).toContain(182);
      expect(Math.min(...o)).toBeGreaterThan(0);
    }
  });
  it("total options: 3 distinct, the sum among them", () => {
    const o = totalOptions([140, 30, 12]);
    expect(o).toHaveLength(3);
    expect(new Set(o).size).toBe(3);
    expect(o).toContain(182);
  });
  it("a finger moves the spool one row per 22 px at a small pitch", () => {
    expect(FINGER_STEP_PX).toBe(22);
    expect(fingerGap(10, 100, 121, 9, 29)).toBe(11);
    expect(fingerGap(10, 100, 110, 9, 29)).toBe(10);
    expect(fingerGap(10, 100, 56, 9, 29)).toBe(8);
    expect(fingerGap(2, 100, 0, 9, 29)).toBe(1);
    expect(fingerGap(27, 100, 300, 9, 29)).toBe(28);
  });
  it("at a pitch of 22 px or more, one row per pitch", () => {
    expect(fingerGap(10, 0, 30, 30, 20)).toBe(11);
  });
});
