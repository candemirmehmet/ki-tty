// Parser for the expression language of practice generators (docs/content/schema.md section 4).
//
// The language, and nothing else:
//   whole numbers          0, 12, 100
//   names                  parameters (a, b, op) or bare-word symbols (plus, times)
//   arithmetic             + - * /  and % on whole numbers
//   comparisons            == != < <= > >=   (one per level; "a < b < c" is refused)
//   logic                  and, or, not
//   grouping               ( )
//   functions              whole(x), carry(a, b), abs(x), min(x, y), max(x, y)
//
// Precedence, lowest first: or, and, not, comparisons, + and -, * / and %, then calls and
// parentheses. Operators of one level group from the left. There is no unary minus.
//
// parse() never runs anything: it turns text into a tree, or into an ExprError with a position.
// An expression holds at most MAX_OPERATORS operators, so the tree stays shallow enough for
// evaluate() to walk without running out of stack (schema.md section 4.1).

import { ExprError } from "./error.ts";

export const FUNCTION_ARITY = { whole: 1, carry: 2, abs: 1, min: 2, max: 2 } as const;
export type FunctionName = keyof typeof FUNCTION_ARITY;

export type ArithmeticOp = "+" | "-" | "*" | "/" | "%";
export type ComparisonOp = "==" | "!=" | "<" | "<=" | ">" | ">=";
export type BinaryOp = ArithmeticOp | ComparisonOp | "and" | "or";

/** `start` is where the subexpression begins; a binary node's `at` is where its operator stands. */
export type Node =
  | { type: "number"; value: number; start: number }
  | { type: "name"; name: string; start: number }
  | { type: "binary"; op: BinaryOp; left: Node; right: Node; start: number; at: number }
  | { type: "not"; operand: Node; start: number }
  | { type: "call"; fn: FunctionName; args: Node[]; start: number };

export interface Expr {
  readonly source: string;
  readonly root: Node;
}

export type ParseResult = { ok: true; tree: Expr } | { ok: false; error: ExprError };

type Token =
  | { kind: "number"; value: number; start: number }
  | { kind: "name"; text: string; start: number }
  | { kind: "keyword"; text: "and" | "or" | "not"; start: number }
  | { kind: "punct"; text: string; start: number }
  | { kind: "end"; start: number };

const MAX_DEPTH = 64;
/** Binary operators and `not` allowed in one expression (schema.md section 4.1). */
export const MAX_OPERATORS = 256;
const COMPARISONS: readonly string[] = ["==", "!=", "<", "<=", ">", ">="];
const TWO_CHAR = ["==", "!=", "<=", ">="];
const ONE_CHAR = "+-*/%<>(),";

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const c = source[i] ?? "";
    if (c === " " || c === "\t" || c === "\n" || c === "\r") {
      i++;
    } else if (c >= "0" && c <= "9") {
      const start = i;
      while (i < source.length && (source[i] ?? "") >= "0" && (source[i] ?? "") <= "9") i++;
      const value = Number(source.slice(start, i));
      if (!Number.isSafeInteger(value)) {
        throw new ExprError("syntax", source, start, "Number too large");
      }
      tokens.push({ kind: "number", value, start });
    } else if (/[A-Za-z_]/.test(c)) {
      const start = i;
      while (i < source.length && /[A-Za-z0-9_]/.test(source[i] ?? "")) i++;
      const text = source.slice(start, i);
      if (text === "and" || text === "or" || text === "not") tokens.push({ kind: "keyword", text, start });
      else tokens.push({ kind: "name", text, start });
    } else if (TWO_CHAR.includes(source.slice(i, i + 2))) {
      tokens.push({ kind: "punct", text: source.slice(i, i + 2), start: i });
      i += 2;
    } else if (ONE_CHAR.includes(c)) {
      tokens.push({ kind: "punct", text: c, start: i });
      i++;
    } else {
      throw new ExprError("syntax", source, i, `Unexpected character "${c}"`);
    }
  }
  tokens.push({ kind: "end", start: source.length });
  return tokens;
}

function describe(token: Token): string {
  switch (token.kind) {
    case "end":
      return "end of expression";
    case "number":
      return `number ${token.value}`;
    default:
      return `"${token.text}"`;
  }
}

class Parser {
  private readonly source: string;
  private readonly tokens: Token[];
  private index = 0;
  private depth = 0;
  private operators = 0;

  constructor(source: string, tokens: Token[]) {
    this.source = source;
    this.tokens = tokens;
  }

  parseAll(): Node {
    const node = this.parseOr();
    const next = this.peek();
    if (next.kind !== "end") this.fail(next, `Unexpected ${describe(next)}`);
    return node;
  }

  private peek(): Token {
    return this.tokens[this.index] ?? { kind: "end", start: this.source.length };
  }

  private advance(): Token {
    const token = this.peek();
    if (token.kind !== "end") this.index++;
    return token;
  }

  private isPunct(text: string): boolean {
    const token = this.peek();
    return token.kind === "punct" && token.text === text;
  }

  private isKeyword(text: string): boolean {
    const token = this.peek();
    return token.kind === "keyword" && token.text === text;
  }

  private fail(token: Token, detail: string): never {
    throw new ExprError("syntax", this.source, token.start, detail);
  }

  private enter(token: Token): void {
    this.depth++;
    if (this.depth > MAX_DEPTH) this.fail(token, "Expression nested too deeply");
  }

  private leave(): void {
    this.depth--;
  }

  /** Consumes an operator token and counts it against MAX_OPERATORS. */
  private operator(): Token {
    const token = this.advance();
    this.operators++;
    if (this.operators > MAX_OPERATORS) this.fail(token, `More than ${MAX_OPERATORS} operators in one expression`);
    return token;
  }

  private parseOr(): Node {
    let left = this.parseAnd();
    while (this.isKeyword("or")) {
      const at = this.operator().start;
      const right = this.parseAnd();
      left = { type: "binary", op: "or", left, right, start: left.start, at };
    }
    return left;
  }

  private parseAnd(): Node {
    let left = this.parseNot();
    while (this.isKeyword("and")) {
      const at = this.operator().start;
      const right = this.parseNot();
      left = { type: "binary", op: "and", left, right, start: left.start, at };
    }
    return left;
  }

  private parseNot(): Node {
    if (this.isKeyword("not")) {
      const token = this.operator();
      this.enter(token);
      const operand = this.parseNot();
      this.leave();
      return { type: "not", operand, start: token.start };
    }
    return this.parseComparison();
  }

  private parseComparison(): Node {
    const left = this.parseAdditive();
    const token = this.peek();
    if (token.kind !== "punct" || !COMPARISONS.includes(token.text)) return left;
    this.operator();
    const right = this.parseAdditive();
    const next = this.peek();
    if (next.kind === "punct" && COMPARISONS.includes(next.text)) {
      this.fail(next, "Comparisons cannot be chained; join them with and");
    }
    return { type: "binary", op: token.text as ComparisonOp, left, right, start: left.start, at: token.start };
  }

  private parseAdditive(): Node {
    let left = this.parseMultiplicative();
    while (this.isPunct("+") || this.isPunct("-")) {
      const token = this.operator() as { text: "+" | "-"; start: number };
      const right = this.parseMultiplicative();
      left = { type: "binary", op: token.text, left, right, start: left.start, at: token.start };
    }
    return left;
  }

  private parseMultiplicative(): Node {
    let left = this.parsePrimary();
    while (this.isPunct("*") || this.isPunct("/") || this.isPunct("%")) {
      const token = this.operator() as { text: "*" | "/" | "%"; start: number };
      const right = this.parsePrimary();
      left = { type: "binary", op: token.text, left, right, start: left.start, at: token.start };
    }
    return left;
  }

  private parsePrimary(): Node {
    const token = this.advance();
    if (token.kind === "number") return { type: "number", value: token.value, start: token.start };
    if (token.kind === "punct" && token.text === "(") {
      this.enter(token);
      const inner = this.parseOr();
      this.leave();
      if (!this.isPunct(")")) this.fail(this.peek(), `Expected ")" but found ${describe(this.peek())}`);
      this.advance();
      return { ...inner, start: token.start };
    }
    if (token.kind === "name") {
      if (!this.isPunct("(")) return { type: "name", name: token.text, start: token.start };
      return this.parseCall(token);
    }
    return this.fail(token, `Expected a number, a name or "(" but found ${describe(token)}`);
  }

  private parseCall(name: { text: string; start: number }): Node {
    if (!Object.hasOwn(FUNCTION_ARITY, name.text)) {
      throw new ExprError("unknown-function", this.source, name.start, `Unknown function "${name.text}"`);
    }
    const fn = name.text as FunctionName;
    const open = this.advance();
    this.enter(open);
    const args: Node[] = [];
    if (!this.isPunct(")")) {
      args.push(this.parseOr());
      while (this.isPunct(",")) {
        this.advance();
        args.push(this.parseOr());
      }
    }
    if (!this.isPunct(")")) this.fail(this.peek(), `Expected "," or ")" but found ${describe(this.peek())}`);
    this.advance();
    this.leave();
    const arity = FUNCTION_ARITY[fn];
    if (args.length !== arity) {
      throw new ExprError(
        "argument-count",
        this.source,
        name.start,
        `${fn} takes ${arity} argument${arity === 1 ? "" : "s"}, not ${args.length}`,
      );
    }
    return { type: "call", fn, args, start: name.start };
  }
}

/** Parses an expression once. Unknown names are found later, by evaluate(), which knows the parameters. */
export function parse(source: string): ParseResult {
  try {
    const root = new Parser(source, tokenize(source)).parseAll();
    return { ok: true, tree: { source, root } };
  } catch (error) {
    if (error instanceof ExprError) return { ok: false, error };
    throw error;
  }
}
