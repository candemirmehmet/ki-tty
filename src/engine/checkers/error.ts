// Every problem with a checker call is a CheckerError: a broken step or a bug in the caller, never
// her answer being wrong. No React, no browser API and no Node API here.

export type CheckerErrorKind = "unknown-checker" | "check-type" | "answer-shape" | "unknown-option";

export class CheckerError extends Error {
  readonly kind: CheckerErrorKind;

  constructor(kind: CheckerErrorKind, message: string) {
    super(message);
    this.name = "CheckerError";
    this.kind = kind;
  }
}
