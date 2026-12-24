import { describe, expect, it } from "vitest";
import { claimRound } from "../../src/play/kit/practice.ts";

describe("claimRound", () => {
  it("is a claim round when the draw is low, and none when it is high", () => {
    expect(claimRound(() => 0)).toBe(true);
    expect(claimRound(() => 0.999)).toBe(false);
  });
});
