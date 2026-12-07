// Check 13 (schema.md section 6, ADR-0022): KI-tty's spoken practice lines carry no number
// placeholders; numbers sit on the card. Every line of a practice entry except its card text (the card,
// MULTI face texts) counts as spoken, shown and `say` forms alike. Checked on the source: an item's
// lines are already filled.
import { LineError, tokenizeLine } from "../../../src/engine/line/index.ts";
import type { Lang } from "../../../src/schemas/story.ts";
import type { ContentCheck, Finding } from "../checks.ts";

const TEXTS: readonly (readonly ["de" | "tr" | "sayDe" | "sayTr", Lang])[] = [["de", "de"], ["tr", "tr"], ["sayDe", "de"], ["sayTr", "tr"]];

// Card text may hold numbers: the entry's card and the face texts of its MULTI cards (task 0022),
// whose `sayDe` and `sayTr` read the card aloud.
const FACE_TEXT = /^cards\.faces\.[^.]+\.text$/;
function isCardText(field: string): boolean {
  return field === "card" || FACE_TEXT.test(field);
}

export const spokenNumber: ContentCheck = {
  code: "SPOKEN_NUMBER",
  kind: "error",
  run: ({ practice, lines, item }) => {
    if (item !== undefined) return [];
    const ids = new Set(practice.map((entry) => entry.id));
    return lines.flatMap((source) => {
      if (!ids.has(source.entryId) || isCardText(source.field)) return [];
      return TEXTS.flatMap(([key, lang]): Finding[] => {
        const text = source.line[key];
        if (text === undefined) return [];
        let placeholder;
        try {
          placeholder = tokenizeLine(text, lang).find((token) => token.kind === "placeholder");
        } catch (error) {
          if (error instanceof LineError) return []; // reported by the compiler's line syntax check
          throw error;
        }
        if (placeholder?.kind !== "placeholder") return [];
        return [{
          entryId: source.entryId,
          field: `${source.field}.${key}`,
          message: `${placeholder.source} is a number placeholder in a spoken line; KI-tty's practice lines carry no numbers, they sit on the card (ADR-0022)`,
        }];
      });
    });
  },
};
