import { describe, expect, it } from "vitest";
import { PRACTICE } from "../../src/play/stories/apples/draws.ts";
import { sample } from "./sample.ts";

describe("apples practice draws", () => {
  it("normal: a and b from 2 to 6, never equal, never the same pair twice in a row", () => {
    const d = sample(PRACTICE, "normal", 500);
    d.forEach((n, i) => {
      expect(n.a).toBeGreaterThanOrEqual(2);
      expect(n.a).toBeLessThanOrEqual(6);
      expect(n.b).toBeGreaterThanOrEqual(2);
      expect(n.b).toBeLessThanOrEqual(6);
      expect(n.a).not.toBe(n.b);
      if (i > 0) expect(n).not.toEqual(d[i - 1]);
    });
  });
  it("steep: a and b from 7 to 15, never equal", () => {
    for (const n of sample(PRACTICE, "steep", 500)) {
      expect(n.a).toBeGreaterThanOrEqual(7);
      expect(n.a).toBeLessThanOrEqual(15);
      expect(n.b).toBeGreaterThanOrEqual(7);
      expect(n.b).toBeLessThanOrEqual(15);
      expect(n.a).not.toBe(n.b);
    }
  });
});
