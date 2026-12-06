// Every problem with a line's braces or placeholders is a LineError: what went wrong, in which line
// and where. No React, no browser API and no Node API here, so the compiler and the app share this code.

export type LineErrorKind =
  | "unclosed-brace"
  | "nested-brace"
  | "unmatched-brace"
  | "same-language-part"
  | "empty-part"
  | "bad-placeholder"
  | "unknown-form"
  | "wrong-language"
  | "unknown-name"
  | "not-a-number"
  | "empty-list"
  | "out-of-range";

export class LineError extends Error {
  readonly kind: LineErrorKind;
  /** The line as written. */
  readonly line: string;
  /** Offset of the offending brace into `line`, counted from 0. */
  readonly position: number;
  /** The placeholder as written, such as `{a:acc}`, when the error is about one. */
  readonly placeholder: string | undefined;

  constructor(kind: LineErrorKind, line: string, position: number, detail: string, placeholder?: string) {
    super(`${detail} at position ${position} in "${line}"`);
    this.name = "LineError";
    this.kind = kind;
    this.line = line;
    this.position = position;
    this.placeholder = placeholder;
  }
}
