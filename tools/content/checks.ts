// The one list of content checks (schema.md section 6). Each runs over one module's tasks and lines,
// and again over every test-drawn practice item (tools/content/test-draws.ts); an error stops the
// build, a warning is printed for the reviewer. Checks 8 to 13 arrive with task 0013; tests
// register their own stubs through compileContent's `checks` option.
import type { Level, Line, Module, PracticeEntry, Task } from "../../src/schemas/story.ts";
import { textChecks } from "./text-checks/index.ts";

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
  /**
   * Set on a test draw: `tasks` is then that one item and `lines` its lines, filled from the draw in
   * both languages; `practice` is the entry it came from.
   */
  readonly item?: { readonly band: Level; readonly seed: number };
}

export interface Finding {
  readonly entryId: string;
  readonly field: string;
  readonly message: string;
  /** This finding's kind, where a check gives both (LONG_BUBBLE, the "aferin" exception of TONE). */
  readonly kind?: CheckKind;
}

export interface ContentCheck {
  readonly code: string;
  readonly kind: CheckKind;
  readonly run: (input: CheckInput) => readonly Finding[];
}

export const checks: readonly ContentCheck[] = [...textChecks];
