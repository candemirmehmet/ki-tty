// Evaluator for trees made by parse(). It walks the tree; it never turns text into code.
//
// Values are exact fractions, yes/no values or symbols. A name is a parameter if `params` has it,
// otherwise a bare-word symbol if `symbols` has it, otherwise an "unknown-name" error. Symbols can
// only be compared with == and !=. "and" and "or" stop as soon as the answer is known, so
// "b == 0 or whole(a / b)" never divides by zero. % works on whole numbers and keeps the sign of the
// left side. Every number stays within the safe integer range ("too-large" otherwise), so the
// result is never NaN or Infinity.

import { ExprError } from "./error.ts";
import type { Expr, Node } from "./parse.ts";
import {
  add,
  compare,
  divide,
  fitsSafely,
  isWhole,
  multiply,
  rational,
  subtract,
  toNumber,
} from "./rational.ts";
import type { Rational } from "./rational.ts";

/**
 * Values of one draw: whole numbers, symbols such as "plus" for a choice parameter, and yes/no values
 * (derived values, which an item's answer, claim and why options may use).
 */
export type Params = Readonly<Record<string, number | string | boolean>>;
export type Symbols = readonly string[] | ReadonlySet<string>;

type Value =
  | { kind: "number"; value: Rational }
  | { kind: "boolean"; value: boolean }
  | { kind: "symbol"; value: string };

const KIND_WORD = { number: "a number", boolean: "a yes/no value", symbol: "a symbol" } as const;

export function evaluate(tree: Expr, params: Params, symbols: Symbols): number | boolean {
  const { source } = tree;

  const fail = (kind: ExprError["kind"], position: number, detail: string): never => {
    throw new ExprError(kind, source, position, detail);
  };

  const hasSymbol = (name: string): boolean =>
    Array.isArray(symbols) ? (symbols as readonly string[]).includes(name) : (symbols as ReadonlySet<string>).has(name);

  const checked = (value: Rational, position: number): Value =>
    fitsSafely(value)
      ? { kind: "number", value }
      : fail("too-large", position, "Number too large to keep exact");

  const numberOf = (node: Node, what: string): Rational => {
    const v = walk(node);
    if (v.kind !== "number") return fail("type", node.start, `${what} needs a number, not ${KIND_WORD[v.kind]}`);
    return v.value;
  };

  const wholeOf = (node: Node, what: string): bigint => {
    const v = numberOf(node, what);
    if (!isWhole(v)) return fail("type", node.start, `${what} needs a whole number`);
    return v.n;
  };

  const booleanOf = (node: Node, what: string): boolean => {
    const v = walk(node);
    if (v.kind !== "boolean") return fail("type", node.start, `${what} needs a yes/no value, not ${KIND_WORD[v.kind]}`);
    return v.value;
  };

  const lookup = (name: string, position: number): Value => {
    if (Object.hasOwn(params, name)) {
      const value = params[name];
      if (typeof value === "string") return { kind: "symbol", value };
      if (typeof value === "boolean") return { kind: "boolean", value };
      if (typeof value !== "number" || !Number.isSafeInteger(value)) {
        return fail("type", position, `Parameter "${name}" is not a whole number`);
      }
      return { kind: "number", value: rational(BigInt(value)) };
    }
    if (hasSymbol(name)) return { kind: "symbol", value: name };
    return fail("unknown-name", position, `Unknown name "${name}"`);
  };

  function walk(node: Node): Value {
    switch (node.type) {
      case "number":
        return { kind: "number", value: rational(BigInt(node.value)) };
      case "name":
        return lookup(node.name, node.start);
      case "not":
        return { kind: "boolean", value: !booleanOf(node.operand, "not") };
      case "call":
        return call(node);
      case "binary":
        return binary(node);
    }
  }

  function call(node: Extract<Node, { type: "call" }>): Value {
    const [first, second] = node.args as [Node, Node];
    switch (node.fn) {
      case "whole":
        return { kind: "boolean", value: isWhole(numberOf(first, "whole")) };
      case "abs": {
        const v = numberOf(first, "abs");
        return { kind: "number", value: v.n < 0n ? rational(-v.n, v.d) : v };
      }
      case "min":
      case "max": {
        const a = numberOf(first, node.fn);
        const b = numberOf(second, node.fn);
        const aFirst = node.fn === "min" ? compare(a, b) <= 0 : compare(a, b) >= 0;
        return { kind: "number", value: aFirst ? a : b };
      }
      case "carry": {
        let a = wholeOf(first, "carry");
        let b = wholeOf(second, "carry");
        if (a < 0n) return fail("type", first.start, "carry needs a whole number from 0 up");
        if (b < 0n) return fail("type", second.start, "carry needs a whole number from 0 up");
        // Written addition carries in some column exactly when, before any carry, some column's digits
        // add up to 10 or more.
        while (a > 0n || b > 0n) {
          if ((a % 10n) + (b % 10n) >= 10n) return { kind: "boolean", value: true };
          a /= 10n;
          b /= 10n;
        }
        return { kind: "boolean", value: false };
      }
    }
  }

  function binary(node: Extract<Node, { type: "binary" }>): Value {
    const { op, left, right, at } = node;
    switch (op) {
      case "and":
        return { kind: "boolean", value: booleanOf(left, "and") && booleanOf(right, "and") };
      case "or":
        return { kind: "boolean", value: booleanOf(left, "or") || booleanOf(right, "or") };
      case "+":
        return checked(add(numberOf(left, "+"), numberOf(right, "+")), at);
      case "-":
        return checked(subtract(numberOf(left, "-"), numberOf(right, "-")), at);
      case "*":
        return checked(multiply(numberOf(left, "*"), numberOf(right, "*")), at);
      case "/": {
        const a = numberOf(left, "/");
        const b = numberOf(right, "/");
        if (b.n === 0n) return fail("division-by-zero", at, "Division by zero");
        return checked(divide(a, b), at);
      }
      case "%": {
        const a = wholeOf(left, "%");
        const b = wholeOf(right, "%");
        if (b === 0n) return fail("division-by-zero", at, "Remainder of a division by zero");
        return checked(rational(a % b), at);
      }
      case "==":
      case "!=": {
        const a = walk(left);
        const b = walk(right);
        if (a.kind !== b.kind) {
          return fail("type", at, `${op} compares ${KIND_WORD[a.kind]} with ${KIND_WORD[b.kind]}`);
        }
        const same = a.kind === "number" ? compare(a.value, b.value as Rational) === 0 : a.value === b.value;
        return { kind: "boolean", value: op === "==" ? same : !same };
      }
      case "<":
      case "<=":
      case ">":
      case ">=": {
        const a = walk(left);
        const b = walk(right);
        if (a.kind !== "number" || b.kind !== "number") {
          return fail("type", at, `${op} needs two numbers, not ${KIND_WORD[a.kind]} and ${KIND_WORD[b.kind]}`);
        }
        const c = compare(a.value, b.value);
        const value = op === "<" ? c < 0 : op === "<=" ? c <= 0 : op === ">" ? c > 0 : c >= 0;
        return { kind: "boolean", value };
      }
    }
  }

  const result = walk(tree.root);
  if (result.kind === "symbol") {
    return fail("type", tree.root.start, "The result is a symbol, not a number or a yes/no value");
  }
  return result.kind === "number" ? toNumber(result.value) : result.value;
}
