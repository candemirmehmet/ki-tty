// Check 10 (schema.md section 6, SPEC section 6): an away-from-screen option has a seated or silent
// twin. Its other half, "a twin with a different checker", holds by construction: a channel option
// has no checker of its own, so every option of a task is answered by the task's steps.
import type { ContentCheck, Finding } from "../checks.ts";

const TWINS: readonly string[] = ["seated", "silent"];

export const twin: ContentCheck = {
  code: "TWIN",
  kind: "error",
  run: ({ module, item }) => {
    if (item !== undefined) return []; // an item's channels are its entry's, checked on the source
    return module.entries.flatMap((entry) =>
      (entry.channels ?? []).flatMap((option, i): Finding[] => {
        if (!option.awayFromScreen || (option.twin !== undefined && TWINS.includes(option.twin))) return [];
        const given = option.twin === undefined ? "" : `; ${option.twin} is not one`;
        return [{
          entryId: entry.id,
          field: `channels.${i}.twin`,
          message: `the away option ${option.channel} needs a seated or silent twin with the same question and answer${given}`,
        }];
      }),
    );
  },
};
