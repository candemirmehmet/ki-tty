import { describe, expect, it } from "vitest";
import { advance, makeSum, startState } from "../../src/play/stories/neighbours/logic.ts";
import type { Phase } from "../../src/play/stories/neighbours/logic.ts";
import { WORKED, workedEntry } from "../../src/play/stories/neighbours/worked.ts";

/** Every phase the sum goes through, worked to the end as she would. */
function phases(a: number, b: number, op: "+" | "−"): { kinds: Phase["k"][]; result: number } {
  const sum = makeSum(a, b, op);
  let s = startState(sum);
  const kinds: Phase["k"][] = [];
  for (let i = 0; i < 200 && s.phase.k !== "done"; i++) {
    kinds.push(s.phase.k);
    s = advance(sum, s);
  }
  const result = Number(s.res.slice(0, sum.resLen).reverse().join(""));
  return { kinds, result };
}

describe("neighbours: dot 3 holds both worked sums", () => {
  it("index 0 is 123 + 89 and has a bundle for KI-tty's demo", () => {
    const w = WORKED[0];
    expect([w.a, w.b, w.op]).toEqual([123, 89, "+"]);
    const p = phases(w.a, w.b, w.op);
    expect(p.kinds).toContain("bundle");
    expect(p.result).toBe(212);
  });
  it("index 1 is 1234 − 534 and has a borrow for KI-tty's demo", () => {
    const w = WORKED[1];
    expect([w.a, w.b, w.op]).toEqual([1234, 534, "−"]);
    const p = phases(w.a, w.b, w.op);
    expect(p.kinds).toContain("borrow");
    expect(p.result).toBe(700);
  });
  it("back from the claim opens the subtraction, every other entry the addition", () => {
    expect(workedEntry("decide")).toBe(1);
    for (const prev of ["intro", "street", "worked", "why", "right", "idea", "extras", "practice"]) {
      expect(workedEntry(prev)).toBe(0);
    }
  });
});
