// Check 9 (schema.md section 6, SPEC section 6): before a summit task, the earlier entries of its big
// idea in the module use at least three channels, one away from the screen, and one has
// production: true. A practice entry with a summit band counts as a summit task too.
import type { ContentCheck, Finding } from "../checks.ts";

const NEEDED_CHANNELS = 3;

export const summitGate: ContentCheck = {
  code: "SUMMIT_GATE",
  kind: "error",
  run: ({ module, item }) => {
    if (item !== undefined) return []; // a module rule, checked once on the source
    return module.entries.flatMap((entry, i): Finding[] => {
      const summit = entry.kind === "scenario" ? entry.level === "summit" : entry.bands.summit !== undefined;
      if (!summit) return [];
      const earlier = module.entries.slice(0, i).filter((e) => e.bigIdea === entry.bigIdea);
      const options = earlier.flatMap((e) => e.channels ?? []);
      const channels = [...new Set(options.map((c) => c.channel))];
      const missing: string[] = [];
      if (channels.length < NEEDED_CHANNELS) {
        missing.push(`use ${channels.length} channels (${channels.join(", ") || "none"}), not ${NEEDED_CHANNELS}`);
      }
      if (!options.some((c) => c.awayFromScreen)) missing.push("have none away from the screen");
      if (!earlier.some((e) => e.production === true)) missing.push("have none with production: true");
      if (missing.length === 0) return [];
      return [{
        entryId: entry.id,
        field: entry.kind === "scenario" ? "level" : "bands.summit",
        message: `the tasks before this summit task of big idea ${entry.bigIdea} ${missing.join("; ")}`,
      }];
    });
  },
};
