import { describe, expect, it } from "vitest";
import { PRACTICE, THINGS, WOOD, floats, setOf } from "../../src/play/stories/float-sink/things.ts";
import { sample } from "./sample.ts";

describe("float-sink", () => {
  it("all wood floats at the same level", () => {
    expect(new Set(WOOD.map((id) => THINGS[id].level)).size).toBe(1);
  });
  it("normal sets hold a floater and a sinker", () => {
    for (const n of sample(PRACTICE, "normal", 500)) {
      const s = setOf(n, "normal");
      expect(s.some(floats)).toBe(true);
      expect(s.some((t) => !floats(t))).toBe(true);
    }
  });
  it("steep sets still draw after the wood change: three levels, one rule breaker", () => {
    for (const n of sample(PRACTICE, "steep", 500)) expect(new Set(setOf(n, "steep").map((t) => t.level)).size).toBe(3);
  });
});
