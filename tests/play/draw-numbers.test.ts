import { describe, expect, it } from "vitest";
import { drawNumbers } from "../../src/play/kit/practice.ts";

describe("drawNumbers fallback (K10)", () => {
  it("returns the only valid draw even when it was the previous one", () => {
    for (let i = 0; i < 200; i++) expect(drawNumbers({ a: [1, 20] }, (n) => n.a === 7, { a: 7 })).toEqual({ a: 7 });
  });
  it("drops only previous: the rule still holds", () => {
    for (let i = 0; i < 200; i++) expect(drawNumbers({ a: [1, 5], b: [1, 5] }, (n) => n.a === 3 && n.b === 2, { a: 3, b: 2 })).toEqual({ a: 3, b: 2 });
  });
  it("still avoids previous when another draw exists", () => {
    for (let i = 0; i < 200; i++) expect(drawNumbers({ a: [1, 2] }, undefined, { a: 1 })).toEqual({ a: 2 });
  });
  it("returns a one-value range even when it equals previous", () => {
    expect(drawNumbers({ a: [4, 4] }, undefined, { a: 4 })).toEqual({ a: 4 });
  });
  it("raises a rule that has no valid draw", () => {
    expect(() => drawNumbers({ a: [1, 5] }, () => false)).toThrow();
  });
});
