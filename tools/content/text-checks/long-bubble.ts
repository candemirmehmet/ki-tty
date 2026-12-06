// Check 7, LONG_BUBBLE: KI-tty's bubble (SPEC section 5, rule 2; style-guide.md C3). Counted on the
// shown text. A practice bubble is measured on its test-drawn items, whose level is the band.
import type { Level } from "../../../src/schemas/story.ts";
import type { ContentCheck } from "../checks.ts";
import { finding, lastKey, perText, segments } from "./text.ts";

const LIMITS = { de: { warn: 10, error: 22 }, tr: { warn: 8, error: 18 } } as const;
const WARN_LEVELS: readonly Level[] = ["warmup", "climb"];

export const longBubbleCheck: ContentCheck = {
  code: "LONG_BUBBLE",
  kind: "warning",
  run: perText((t, input) => {
    if (t.key !== t.lang || lastKey(t.source.field) !== "bubble") return undefined;
    // A practice entry is no task of the module; its items are.
    const level = input.tasks.find((task) => task.id === t.source.entryId)?.level;
    if (level === undefined) return undefined;
    const shown = segments(t.text, t.lang).map((s) => s.text).join("");
    const count = shown.split(/\s+/).filter((w) => /[\p{L}\p{N}#]/u.test(w)).length;
    const limit = LIMITS[t.lang];
    if (count > limit.error) return finding(t, `${t.field} has ${count} words; above ${limit.error} at any level, split it into two bubbles`, "error");
    if (WARN_LEVELS.includes(level) && count > limit.warn) {
      return finding(t, `${t.field} has ${count} words; at ${level} a bubble keeps to ${limit.warn}`);
    }
    return undefined;
  }),
};
