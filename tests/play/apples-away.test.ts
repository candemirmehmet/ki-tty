import { describe, expect, it } from "vitest";
import { PRACTICE } from "../../src/play/stories/apples-away/draws.ts";
import { sample } from "./sample.ts";

describe("apples-away practice draws", () => {
  it("normal: only small rounds, a - b from 2 to 6", () => {
    for (const n of sample(PRACTICE, "normal", 500)) {
      expect(n.kind).toBe(0);
      expect(n.a - n.b).toBeGreaterThanOrEqual(2);
      expect(n.a - n.b).toBeLessThanOrEqual(6);
    }
  });
  it("steep: small rounds keep a - b from 2 to 9, big rounds always need a bag opened", () => {
    const d = sample(PRACTICE, "steep", 800);
    expect(d.some((n) => n.kind === 1)).toBe(true);
    for (const n of d) {
      if (n.kind === 0) {
        expect(n.a - n.b).toBeGreaterThanOrEqual(2);
        expect(n.a - n.b).toBeLessThanOrEqual(9);
      } else {
        expect(n.bt).toBeLessThan(n.at);
        expect(n.bo).toBeGreaterThan(n.ao);
      }
    }
  });
});
