// Check 12 (schema.md section 6): a step where KI-tty is deliberately wrong (`kittyWrong`) needs her
// claim marked `claim: true` before she answers: in the task's bubble, an earlier step, or the step's
// own bubble. Reactions come after her answer and do not count. Practice items mark their claim
// scene themselves (src/practice/instantiate.ts).
import type { Line } from "../../../src/schemas/story.ts";
import type { ContentCheck, Finding } from "../checks.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Every Line in a value, outside a widget's layout-only `props`. */
function linesIn(value: unknown): Line[] {
  if (Array.isArray(value)) return value.flatMap(linesIn);
  if (!isRecord(value)) return [];
  if (typeof value.de === "string" && typeof value.tr === "string") return [value as Line];
  return Object.entries(value).flatMap(([key, v]) => (key === "props" ? [] : linesIn(v)));
}

export const claim: ContentCheck = {
  code: "CLAIM",
  kind: "error",
  run: ({ tasks }) =>
    tasks.flatMap((task) =>
      task.steps.flatMap((step, s): Finding[] => {
        if (step.kind === "scene" || step.kind === "why" || step.kittyWrong !== true) return [];
        const before = linesIn([task.bubble, task.steps.slice(0, s), step.bubble]);
        if (before.some((line) => line.claim === true)) return [];
        return [{
          entryId: task.id,
          field: `steps.${s}.kittyWrong`,
          message: `KI-tty is deliberately wrong in step ${s}, so her claim needs a line marked claim: true before she answers (the task's bubble, an earlier step or this step's bubble)`,
        }];
      }),
    ),
};
