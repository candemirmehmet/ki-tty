import { describe, expect, it } from "vitest";
import { evaluate, parse } from "../../src/engine/expr/index.ts";

describe("exact division", () => {
  it("whole(a / b) is true exactly when b divides a, for a in 0 to 200 and b in 1 to 200", () => {
    const parsed = parse("whole(a / b)");
    if (!parsed.ok) throw parsed.error;
    let checked = 0;
    for (let a = 0; a <= 200; a++) {
      for (let b = 1; b <= 200; b++) {
        const divides = a - Math.floor(a / b) * b === 0;
        const result = evaluate(parsed.tree, { a, b }, []);
        if (result !== divides) expect.fail(`whole(${a} / ${b}) gave ${String(result)}, expected ${String(divides)}`);
        checked++;
      }
    }
    expect(checked).toBe(201 * 200);
  });

  it("(a / b) * b == a for every pair, so no rounding creeps in", () => {
    const parsed = parse("(a / b) * b == a");
    if (!parsed.ok) throw parsed.error;
    for (let a = 0; a <= 200; a++) {
      for (let b = 1; b <= 200; b++) {
        if (evaluate(parsed.tree, { a, b }, []) !== true) expect.fail(`(${a} / ${b}) * ${b} != ${a}`);
      }
    }
  });
});
