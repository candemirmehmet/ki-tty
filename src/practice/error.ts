// Every problem with a draw, a named generator or a verified set is a PracticeError: what went wrong
// and the names a person needs to find it (entry id, band, constraint, set, entry index).
// No React, no browser API and no Node API here, so the compiler and the app share this code.

export type PracticeErrorKind =
  | "seed"
  | "range"
  | "missing-band"
  | "unknown-generator"
  | "generator-output"
  | "name"
  | "unknown-set"
  | "expression"
  | "derived-not-whole"
  | "rejection-cap"
  | "set-file"
  | "unknown-verifier"
  | "set-entry"
  | "incomplete-entry"
  | "unsupported-checker"
  | "card-value"
  | "item-shape";

export type Rejections = readonly { readonly constraint: string; readonly count: number }[];

export interface PracticeErrorDetails {
  /** The practice entry (generator) id. */
  readonly entryId?: string;
  readonly band?: string;
  /** For "rejection-cap": the constraint that rejected most draws. */
  readonly constraint?: string;
  /** For "rejection-cap": every constraint's rejection count, worst first. */
  readonly rejections?: Rejections;
  readonly setName?: string;
  /** For "set-entry": the first wrong entry, counted from 0. */
  readonly entryIndex?: number;
}

export class PracticeError extends Error {
  readonly kind: PracticeErrorKind;
  readonly entryId: string | undefined;
  readonly band: string | undefined;
  readonly constraint: string | undefined;
  readonly rejections: Rejections | undefined;
  readonly setName: string | undefined;
  readonly entryIndex: number | undefined;

  constructor(kind: PracticeErrorKind, message: string, details: PracticeErrorDetails = {}, options?: ErrorOptions) {
    super(message, options);
    this.name = "PracticeError";
    this.kind = kind;
    this.entryId = details.entryId;
    this.band = details.band;
    this.constraint = details.constraint;
    this.rejections = details.rejections;
    this.setName = details.setName;
    this.entryIndex = details.entryIndex;
  }
}
