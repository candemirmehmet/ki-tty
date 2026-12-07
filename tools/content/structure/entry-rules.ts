// Structural rules without a check code, reported like the compiler's other entry errors (owner,
// gate 3 of tasks 0007 and 0009).
import type { PracticeEntry, ScenarioEntry } from "../../../src/schemas/story.ts";

type At = (field: string, message: string) => void;

/** The runner opens the first step with the task's bubble and card and ignores the step's own. */
export function checkFirstStep(entry: ScenarioEntry, at: At): void {
  const first = entry.steps[0];
  if (first === undefined || first.kind === "scene" || first.kind === "why") return;
  for (const key of ["bubble", "card"] as const) {
    if (first[key] !== undefined) {
      at(`steps.0.${key}`, `the first step opens with the task's bubble and card, so its own ${key} would never show; move it to the task or leave it out`);
    }
  }
}

/** Why option ids are unique, and when every option is fixed, exactly one is right. */
export function checkPracticeWhy(entry: PracticeEntry, at: At): void {
  const options = entry.why?.options ?? [];
  const seen = new Set<string>();
  options.forEach((option, i) => {
    if (seen.has(option.id)) at(`why.options.${i}.id`, `the why option id ${option.id} is used twice in this entry`);
    seen.add(option.id);
  });
  if (options.length > 0 && options.every((option) => typeof option.correct === "boolean")) {
    const right = options.filter((option) => option.correct === true).length;
    if (right !== 1) at("why.options", `every why option is fixed, so exactly one must be right; ${right} are`);
  }
}
