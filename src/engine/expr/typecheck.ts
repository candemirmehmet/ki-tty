// Static check of names and types, without drawing (schema.md section 4.1, task 0008).
//
// evaluate() stops early at `and` and `or`, so a mistake on a side no draw reaches would never fail
// there. typeOf() walks every branch instead and gives the expression's type, or throws the
// ExprError evaluate() would throw for the same mistake: an unknown name, or a type that does not
// fit (a symbol in arithmetic, a number beside `and`). Whether a value is whole is only known per
// draw, so `carry` and `%` count as taking numbers here.

import { ExprError } from "./error.ts";
import type { Symbols } from "./evaluate.ts";
import type { Expr, Node } from "./parse.ts";

export type ExprType = "number" | "boolean" | "symbol";

/**
 * The type of each name an expression may use. "any" is a name whose type is only known per draw (the
 * output of a named generator); it fits every place.
 */
export type NameTypes = Readonly<Record<string, ExprType | "any">>;

const KIND_WORD = { number: "a number", boolean: "a yes/no value", symbol: "a symbol" } as const;

/**
 * Gives the type of `tree`. A name is looked up in `names` first, then in `symbols`; with
 * `unknownNames: "any"` (an entry with a named generator) any other name counts as "any".
 */
export function typeOf(
  tree: Expr,
  names: NameTypes,
  symbols: Symbols,
  options: { unknownNames?: "error" | "any" } = {},
): ExprType | "any" {
  const { source } = tree;
  const symbolSet: ReadonlySet<string> = symbols instanceof Set ? symbols : new Set(symbols as readonly string[]);

  const fail = (kind: ExprError["kind"], position: number, detail: string): never => {
    throw new ExprError(kind, source, position, detail);
  };

  const expect = (node: Node, wanted: ExprType, what: string): void => {
    const type = walk(node);
    if (type !== "any" && type !== wanted) fail("type", node.start, `${what} needs ${KIND_WORD[wanted]}, not ${KIND_WORD[type]}`);
  };

  function walk(node: Node): ExprType | "any" {
    switch (node.type) {
      case "number":
        return "number";
      case "name":
        if (Object.hasOwn(names, node.name)) return names[node.name] as ExprType | "any";
        if (symbolSet.has(node.name)) return "symbol";
        if (options.unknownNames === "any") return "any";
        return fail("unknown-name", node.start, `Unknown name "${node.name}"`);
      case "not":
        expect(node.operand, "boolean", "not");
        return "boolean";
      case "call":
        for (const arg of node.args) expect(arg, "number", node.fn);
        return node.fn === "whole" || node.fn === "carry" ? "boolean" : "number";
      case "binary":
        return binary(node);
    }
  }

  function binary(node: Extract<Node, { type: "binary" }>): ExprType {
    const { op, left, right, at } = node;
    switch (op) {
      case "and":
      case "or":
        expect(left, "boolean", op);
        expect(right, "boolean", op);
        return "boolean";
      case "+":
      case "-":
      case "*":
      case "/":
      case "%":
        expect(left, "number", op);
        expect(right, "number", op);
        return "number";
      case "==":
      case "!=": {
        const a = walk(left);
        const b = walk(right);
        if (a !== "any" && b !== "any" && a !== b) fail("type", at, `${op} compares ${KIND_WORD[a]} with ${KIND_WORD[b]}`);
        return "boolean";
      }
      default: {
        const a = walk(left);
        const b = walk(right);
        if ((a !== "any" && a !== "number") || (b !== "any" && b !== "number")) {
          const word = (t: ExprType | "any") => (t === "any" ? "a value" : KIND_WORD[t]);
          fail("type", at, `${op} needs two numbers, not ${word(a)} and ${word(b)}`);
        }
        return "boolean";
      }
    }
  }

  const result = walk(tree.root);
  if (result === "symbol") fail("type", tree.root.start, "The result is a symbol, not a number or a yes/no value");
  return result;
}
