import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { evaluate, ExprError, parse } from "../../src/engine/expr/index.ts";
import type { ExprErrorKind, Params } from "../../src/engine/expr/index.ts";

const symbols = ["plus", "minus", "times", "divide"];

function run(source: string, params: Params = {}): number | boolean {
  const parsed = parse(source);
  if (!parsed.ok) throw parsed.error;
  return evaluate(parsed.tree, params, symbols);
}

function parseError(source: string): ExprError {
  const parsed = parse(source);
  if (parsed.ok) throw new Error(`expected a parse error for ${JSON.stringify(source)}`);
  return parsed.error;
}

function evalError(source: string, params: Params = {}): ExprError {
  const parsed = parse(source);
  if (!parsed.ok) throw parsed.error;
  try {
    evaluate(parsed.tree, params, symbols);
  } catch (error) {
    if (error instanceof ExprError) return error;
    throw error;
  }
  throw new Error(`expected an evaluation error for ${JSON.stringify(source)}`);
}

describe("operator precedence", () => {
  // Each row tells two readings apart: the expected value holds only under the documented precedence
  // (lowest first: or, and, not, comparisons, + -, * / %, then calls and parentheses).
  const table: [string, number | boolean][] = [
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["8 - 2 * 3 + 1", 3],
    ["10 - 4 - 3", 3],
    ["12 / 3 * 2", 8],
    ["24 / 4 / 2", 3],
    ["17 % 5 * 2", 4],
    ["2 * 7 % 4", 2],
    ["2 + 7 % 4", 5],
    ["1 + 2 == 3", true],
    ["2 + 3 > 4", true],
    ["1 + 1 < 1 + 2", true],
    ["2 * 3 >= 7 - 1", true],
    ["not 1 == 2", true],
    ["not 1 == 1 and 2 == 2", false],
    ["not 1 == 2 or 1 == 2", true],
    ["not not 1 == 1", true],
    ["1 == 1 or 1 == 2 and 1 == 3", true],
    ["(1 == 1 or 1 == 2) and 1 == 3", false],
    ["1 == 2 and 1 == 3 or 1 == 1", true],
    ["min(2, 3) + max(2, 3) * 2", 8],
    ["abs(3 - 5) * 2", 4],
    ["((2))", 2],
  ];

  it.each(table)("%s evaluates to %s", (source, expected) => {
    expect(run(source)).toBe(expected);
  });

  it("does not chain comparisons", () => {
    for (const source of ["1 < 2 < 3", "1 == 1 == 1", "1 < 2 != 3"]) {
      const error = parseError(source);
      expect(error.kind).toBe("syntax");
      expect(error.position).toBeGreaterThan(0);
    }
  });
});

describe("numbers and names", () => {
  it("reads whole numbers", () => {
    expect(run("0")).toBe(0);
    expect(run("42")).toBe(42);
    expect(run("9007199254740991")).toBe(9007199254740991);
  });

  it("reads parameters", () => {
    expect(run("a + b", { a: 7, b: 5 })).toBe(12);
    expect(run("a", { a: 3 })).toBe(3);
  });

  it("compares a symbol parameter with a bare-word symbol", () => {
    expect(run("op == plus", { op: "plus" })).toBe(true);
    expect(run("op == plus", { op: "times" })).toBe(false);
    expect(run("op != divide", { op: "times" })).toBe(true);
    expect(run("op != divide", { op: "divide" })).toBe(false);
    expect(run("plus == plus")).toBe(true);
  });

  it("reads a yes/no value, such as a derived one, as a truth value (task 0009)", () => {
    expect(run("keeps and a > 1", { keeps: true, a: 2 })).toBe(true);
    expect(run("not keeps", { keeps: false })).toBe(true);
    expect(evalError("keeps + 1", { keeps: true }).kind).toBe("type");
  });

  it("lets a parameter shadow a symbol of the same name", () => {
    expect(run("plus + 1", { plus: 2 })).toBe(3);
  });

  it("evaluates the example constraints of schema.md section 4", () => {
    const params = { op: "divide", a: 12, b: 4 };
    expect(run("a != b", params)).toBe(true);
    expect(run("op != divide or whole(a / b)", params)).toBe(true);
    expect(run("op != divide or whole(a / b)", { ...params, b: 5 })).toBe(false);
    expect(run("op != times or a * b <= 100", { op: "times", a: 11, b: 10 })).toBe(false);
    expect(run("op == plus or op == times", params)).toBe(false);
  });
});

describe("arithmetic operators", () => {
  it("+ adds", () => {
    expect(run("3 + 4")).toBe(7);
  });

  it("- subtracts, and may go below zero", () => {
    expect(run("9 - 4")).toBe(5);
    expect(run("4 - 9")).toBe(-5);
  });

  it("* multiplies", () => {
    expect(run("6 * 7")).toBe(42);
  });

  it("/ divides exactly", () => {
    expect(run("12 / 4")).toBe(3);
    expect(run("7 / 2")).toBe(3.5);
    expect(run("7 / 2 * 2")).toBe(7);
    expect(run("1 / 3 + 1 / 3 + 1 / 3 == 1")).toBe(true);
    expect(run("1 / 3 * 3 == 1")).toBe(true);
  });

  it("% gives the remainder of whole numbers", () => {
    expect(run("17 % 5")).toBe(2);
    expect(run("15 % 5")).toBe(0);
    expect(run("3 % 7")).toBe(3);
  });
});

describe("comparison operators", () => {
  const rows: [string, boolean][] = [
    ["3 == 3", true],
    ["3 == 4", false],
    ["3 != 4", true],
    ["3 != 3", false],
    ["3 < 4", true],
    ["4 < 4", false],
    ["4 <= 4", true],
    ["5 <= 4", false],
    ["5 > 4", true],
    ["4 > 4", false],
    ["4 >= 4", true],
    ["3 >= 4", false],
    ["7 / 2 < 4", true],
    ["7 / 2 > 3", true],
    ["(1 == 1) == (2 == 2)", true],
    ["(1 == 1) != (1 == 2)", true],
  ];

  it.each(rows)("%s is %s", (source, expected) => {
    expect(run(source)).toBe(expected);
  });
});

describe("logical operators", () => {
  const rows: [string, boolean][] = [
    ["1 == 1 and 2 == 2", true],
    ["1 == 1 and 2 == 3", false],
    ["1 == 2 and 2 == 2", false],
    ["1 == 1 or 2 == 3", true],
    ["1 == 2 or 2 == 2", true],
    ["1 == 2 or 2 == 3", false],
    ["not 1 == 2", true],
    ["not 1 == 1", false],
  ];

  it.each(rows)("%s is %s", (source, expected) => {
    expect(run(source)).toBe(expected);
  });

  it("and and or stop as soon as the answer is known", () => {
    expect(run("b == 0 or a / b > 1", { a: 5, b: 0 })).toBe(true);
    expect(run("b != 0 and a / b > 1", { a: 5, b: 0 })).toBe(false);
  });
});

describe("functions", () => {
  it("whole is true for whole numbers only", () => {
    expect(run("whole(12 / 4)")).toBe(true);
    expect(run("whole(12 / 5)")).toBe(false);
    expect(run("whole(0)")).toBe(true);
    expect(run("whole(3 - 9)")).toBe(true);
  });

  it("carry is true when written addition carries in some column", () => {
    expect(run("carry(15, 7)")).toBe(true);
    expect(run("carry(95, 5)")).toBe(true);
    expect(run("carry(12, 5)")).toBe(false);
    expect(run("carry(40, 50)")).toBe(false);
    expect(run("carry(0, 0)")).toBe(false);
    expect(run("carry(450, 50)")).toBe(true);
    expect(run("carry(a, b)", { a: 38, b: 41 })).toBe(false);
  });

  it("abs gives the distance from zero", () => {
    expect(run("abs(3 - 8)")).toBe(5);
    expect(run("abs(8 - 3)")).toBe(5);
    expect(run("abs(0)")).toBe(0);
  });

  it("min and max pick the smaller and the larger of two", () => {
    expect(run("min(4, 9)")).toBe(4);
    expect(run("min(9, 4)")).toBe(4);
    expect(run("max(4, 9)")).toBe(9);
    expect(run("max(9, 4)")).toBe(9);
    expect(run("max(7 / 2, 3)")).toBe(3.5);
  });
});

describe("parse and evaluate are separate", () => {
  it("parses once and evaluates with many parameter sets", () => {
    const parsed = parse("a * b <= 100");
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.tree.source).toBe("a * b <= 100");
    expect(evaluate(parsed.tree, { a: 10, b: 10 }, symbols)).toBe(true);
    expect(evaluate(parsed.tree, { a: 11, b: 10 }, symbols)).toBe(false);
  });

  it("parses without parameters, so unknown names are found only when evaluating", () => {
    expect(parse("zz + 1").ok).toBe(true);
  });

  it("returns a syntax error with its position instead of throwing", () => {
    const rows: [string, number][] = [
      ["", 0],
      ["   ", 3],
      ["1 +", 3],
      ["(1 + 2", 6],
      ["1 + 2)", 5],
      ["a = b", 2],
      ["a && b", 2],
      ["1 2", 2],
      ["-1", 0],
      ["1.5", 1],
      ["'x' == x", 0],
      ["not", 3],
      ["min(1,)", 6],
      ["min(1 2)", 6],
      ["a b", 2],
      ["!a", 0],
      ["a.b", 1],
      ["99999999999999999999", 0],
    ];
    for (const [source, position] of rows) {
      const error = parseError(source);
      expect(error.kind, source).toBe("syntax");
      expect(error.position, source).toBe(position);
      expect(error.expression).toBe(source);
    }
  });

  it("refuses expressions nested too deeply, with a typed error", () => {
    const source = "(".repeat(500) + "1" + ")".repeat(500);
    expect(parseError(source).kind).toBe("syntax");
  });
});

describe("typed errors", () => {
  function expectError(error: ExprError, kind: ExprErrorKind, source: string, position: number) {
    expect(error).toBeInstanceOf(ExprError);
    expect(error.kind).toBe(kind);
    expect(error.expression).toBe(source);
    expect(error.position).toBe(position);
    expect(error.message).toContain(source);
    expect(error.message).toContain(`position ${position}`);
  }

  it("names an unknown name", () => {
    const error = evalError("a + zz", { a: 1 });
    expectError(error, "unknown-name", "a + zz", 4);
    expect(error.message).toContain("zz");
  });

  it("does not read names from the object prototype", () => {
    expectError(evalError("toString == plus"), "unknown-name", "toString == plus", 0);
    expectError(evalError("constructor + 1"), "unknown-name", "constructor + 1", 0);
  });

  it("names an unknown function when parsing", () => {
    const error = parseError("1 + sqrt(4)");
    expectError(error, "unknown-function", "1 + sqrt(4)", 4);
    expect(error.message).toContain("sqrt");
  });

  it("names a wrong argument count when parsing", () => {
    const rows: [string, number][] = [
      ["whole()", 0],
      ["whole(1, 2)", 0],
      ["carry(1)", 0],
      ["1 + abs(1, 2)", 4],
      ["min(1)", 0],
      ["max(1, 2, 3)", 0],
    ];
    for (const [source, position] of rows) expectError(parseError(source), "argument-count", source, position);
  });

  it("names a division by zero at the operator", () => {
    expectError(evalError("a / (b - b)", { a: 4, b: 2 }), "division-by-zero", "a / (b - b)", 2);
    expectError(evalError("5 % 0"), "division-by-zero", "5 % 0", 2);
    expectError(evalError("whole(a / b)", { a: 0, b: 0 }), "division-by-zero", "whole(a / b)", 8);
  });

  it("names a value of the wrong type", () => {
    const rows: [string, number][] = [
      ["1 and 1 == 1", 0],
      ["1 == 2 or 2", 10],
      ["not 3", 4],
      ["1 + (1 == 1)", 4],
      ["plus * 2", 0],
      ["op == 3", 3],
      ["op < times", 3],
      ["whole(1 == 1)", 6],
      ["carry(1 / 2, 3)", 6],
      ["carry(3 - 5, 1)", 6],
      ["5 % (1 / 2)", 4],
      ["op", 0],
    ];
    for (const [source, position] of rows) expectError(evalError(source, { op: "plus" }), "type", source, position);
  });

  it("refuses a parameter that is not a whole number", () => {
    for (const value of [1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expectError(evalError("a + 1", { a: value }), "type", "a + 1", 0);
    }
  });

  it("refuses a number too large to be exact instead of losing digits", () => {
    const source = "9007199254740991 * 9007199254740991";
    expectError(evalError(source), "too-large", source, 17);
  });

  it("never returns NaN or Infinity", () => {
    const sources = [
      "a / b", "a % b", "a - b", "a * b", "a / b - b / a", "min(a, b) / max(a, b)",
      "abs(a - b) % b", "whole(a / b)", "carry(a, b)",
    ];
    for (const source of sources) {
      for (let a = 0; a <= 12; a++) {
        for (let b = 0; b <= 12; b++) {
          try {
            const value = run(source, { a, b });
            if (typeof value === "number") expect(Number.isFinite(value), `${source} a=${a} b=${b}`).toBe(true);
          } catch (error) {
            expect(error).toBeInstanceOf(ExprError);
          }
        }
      }
    }
  });
});

describe("src/engine/expr/ stays plain", () => {
  const dir = resolve(import.meta.dirname, "../../src/engine/expr");
  const files = readdirSync(dir).filter((name) => name.endsWith(".ts"));

  it("imports nothing but its own files: no React, no browser or Node API", () => {
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const source = readFileSync(join(dir, name), "utf8");
      const specifiers = [...source.matchAll(/\bfrom\s+["']([^"']+)["']|\bimport\s+["']([^"']+)["']/g)].map(
        (m) => m[1] ?? m[2],
      );
      for (const specifier of specifiers) expect(specifier, `${name} imports ${specifier}`).toMatch(/^\.\/[\w.-]+\.ts$/);
    }
  });

  it("names no browser global", () => {
    const browser = /\b(window|document|navigator|localStorage|sessionStorage|fetch|XMLHttpRequest|globalThis)\b/;
    for (const name of files) {
      expect(readFileSync(join(dir, name), "utf8"), name).not.toMatch(browser);
    }
  });
});
