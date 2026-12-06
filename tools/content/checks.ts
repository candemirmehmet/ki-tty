// The one list of content checks (schema.md section 6). Each runs over one module's tasks and lines;
// an error stops the build, a warning is printed for the reviewer. Checks 1 to 13 arrive with tasks
// 0012 and 0013; tests register their own stubs through compileContent's `checks` option.
import type { Line, Module, PracticeEntry, Task } from "../../src/schemas/story.ts";

export type CheckKind = "error" | "warning";

/** A line of the source, with its stable id: the entry id plus the field path. */
export interface SourceLine {
  readonly id: string;
  readonly entryId: string;
  readonly field: string;
  readonly line: Line;
}

export interface CheckInput {
  readonly file: string;
  readonly module: Module;
  /** Scenario entries as the engine sees them, without `kind`. */
  readonly tasks: readonly Task[];
  readonly practice: readonly PracticeEntry[];
  readonly lines: readonly SourceLine[];
}

export interface Finding {
  readonly entryId: string;
  readonly field: string;
  readonly message: string;
}

export interface ContentCheck {
  readonly code: string;
  readonly kind: CheckKind;
  readonly run: (input: CheckInput) => readonly Finding[];
}

export const checks: readonly ContentCheck[] = [];
