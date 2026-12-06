// Every problem with an expression is an ExprError: what went wrong, in which expression and where.
// No React, no browser API and no Node API here, so the compiler and the app share this code.

export type ExprErrorKind =
  | "syntax"
  | "unknown-function"
  | "argument-count"
  | "unknown-name"
  | "division-by-zero"
  | "type"
  | "too-large";

export class ExprError extends Error {
  readonly kind: ExprErrorKind;
  /** The expression as written. */
  readonly expression: string;
  /** Offset into `expression`, counted from 0. */
  readonly position: number;

  constructor(kind: ExprErrorKind, expression: string, position: number, detail: string) {
    super(`${detail} at position ${position} in "${expression}"`);
    this.name = "ExprError";
    this.kind = kind;
    this.expression = expression;
    this.position = position;
  }
}
