// Check 8 (schema.md section 6): above warmup every wrong why reason names the misconception it
// stands for and has a reaction to it. Runs on scenarios and on every test-drawn practice item, whose
// level is its band and whose reasons are right or wrong by the draw.
import type { ContentCheck, Finding } from "../checks.ts";

export const weakWhy: ContentCheck = {
  code: "WEAK_WHY",
  kind: "error",
  run: ({ tasks }) =>
    tasks.flatMap((task) => {
      if (task.level === "warmup") return [];
      return task.steps.flatMap((step, s) => {
        if (step.kind !== "why") return [];
        return step.options.flatMap((option, o): Finding[] => {
          if (option.correct) return [];
          const missing = [option.misconception === undefined ? "misconception" : "", option.reaction === undefined ? "reaction" : ""].filter(Boolean);
          if (missing.length === 0) return [];
          return [{
            entryId: task.id,
            field: `steps.${s}.options.${o}`,
            message: `above warmup the wrong why reason ${option.id} needs a misconception and a reaction; it has no ${missing.join(" and no ")}`,
          }];
        });
      });
    }),
};
