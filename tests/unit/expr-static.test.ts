// Task 0008 (owner, gate 3 of task 0003; schema.md section 4.1): the operator cap, and names and
// types checked on both sides of `and` and `or` without drawing.
import { describe, expect, it } from "vitest";
import { evaluate, ExprError, MAX_OPERATORS, parse, typeOf } from "../../src/engine/expr/index.ts";
import type { NameTypes } from "../../src/engine/expr/index.ts";

const symbols = ["plus", "minus", "times", "divide"];
const names: NameTypes = { a: "number", b: "number", op: "symbol" };

function tree(source: string) {
  const parsed = parse(source);
  if (!parsed.ok) throw parsed.error;
  return parsed.tree;
}

function staticError(source: string, types: NameTypes = names, unknownNames: "error" | "any" = "error"): ExprError {
  try {
    typeOf(tree(source), types, symbols, { unknownNames });
  } catch (error) {
    if (error instanceof ExprError) return error;
    throw error;
  }
  throw new Error(`expected a static error for ${JSON.stringify(source)}`);
}

describe("operator cap", () => {
  const chain = (operators: number) => Array.from({ length: operators + 1 }, () => "1").join(" + ");

  it("allows exactly MAX_OPERATORS operators, and evaluate walks them", () => {
    expect(MAX_OPERATORS).toBe(256);
    expect(evaluate(tree(chain(256)), {}, [])).toBe(257);
    // `not` and the comparison count too: 50 + 205 + 1 = 256.
    expect(parse(`${"not ".repeat(50)}${chain(205)} == 1`).ok).toBe(true);
    expect(parse(`${"not ".repeat(50)}${chain(206)} == 1`).ok).toBe(false);
  });

  it("refuses the 257th operator as a syntax error at its position", () => {
    const source = chain(257);
    const parsed = parse(source);
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error.kind).toBe("syntax");
    expect(parsed.error.position).toBe(source.lastIndexOf("+"));
    expect(parsed.error.message).toMatch(/More than 256 operators/);
  });

  it("refuses a huge expression with an ExprError, never a stack overflow", () => {
    for (const source of [chain(100_000), Array(50_000).fill("a == a").join(" or ")]) {
      const parsed = parse(source);
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) expect(parsed.error).toBeInstanceOf(ExprError);
    }
  });

  it("counts and, or, not and comparisons alike", () => {
    const mixed = Array.from({ length: 129 }, () => "a < 1").join(" or "); // 129 + 128 = 257
    expect(parse(mixed).ok).toBe(false);
    expect(parse(Array.from({ length: 128 }, () => "a < 1").join(" or ")).ok).toBe(true); // 255
  });
});

describe("static names and types", () => {
  it("gives the type of a well-formed expression", () => {
    expect(typeOf(tree("a + b * 2"), names, symbols)).toBe("number");
    expect(typeOf(tree("op != divide or whole(a / b)"), names, symbols)).toBe("boolean");
    expect(typeOf(tree("carry(a, b) and not (op == plus)"), names, symbols)).toBe("boolean");
  });

  it("finds an unknown name on the side `or` never reaches", () => {
    // evaluate stops at the left side when b is 0, so a draw with b == 0 never sees c.
    expect(evaluate(tree("b == 0 or whole(c / b)"), { a: 1, b: 0, op: "plus" }, symbols)).toBe(true);
    const error = staticError("b == 0 or whole(c / b)");
    expect(error.kind).toBe("unknown-name");
    expect(error.position).toBe(16);
  });

  it("finds a type mistake on the side `and` never reaches", () => {
    expect(evaluate(tree("a > 100 and op > 1"), { a: 1, b: 2, op: "plus" }, symbols)).toBe(false);
    expect(staticError("a > 100 and op > 1").kind).toBe("type");
    expect(staticError("op == minus or a == plus").kind).toBe("type");
    expect(staticError("a == 1 or a + 1").kind).toBe("type");
    expect(staticError("op == plus or plus + 1 > 2").kind).toBe("type");
  });

  it("refuses a bare symbol as the result and a symbol in a function", () => {
    expect(staticError("op").message).toMatch(/symbol/);
    expect(staticError("whole(op)").kind).toBe("type");
  });

  it("lets names of a named generator through as any, but still checks the rest", () => {
    expect(typeOf(tree("pair > 2 or whole(a / b)"), names, symbols, { unknownNames: "any" })).toBe("boolean");
    expect(staticError("pair > 2 or op + 1 > 2", names, "any").kind).toBe("type");
  });
});
