// Check 3, TR_ASCII (ADR-0008): a Turkish word written without its letters is a different word.
// Whole words only, so a suffixed form ("cocuklar") is not caught.
import type { Lang } from "../../../src/schemas/story.ts";
import type { ContentCheck } from "../checks.ts";
import { finding, memo, perText, segments, textKey, wordsOf } from "./text.ts";

/** The one blocklist: the words of rule 3, then more that have no correct ASCII-only spelling. */
export const TR_ASCII_WORDS: readonly string[] = [
  "acik", "agac", "cocuk", "degil", "gorusuruz", "hikaye", "kagit", "kasif", "ogretmen", "oruntu", "oyle", "seker", "simdi",
  "uzum", "yanlis",
  "alti", "bes", "buyuk", "cok", "dogru", "dort", "guzel", "hayir", "kucuk", "sayi", "tesekkurler", "turkce", "uc",
];
const hitsOf = memo((key) => {
  // Lower-cased without the Turkish rule, so "SIMDI" reads as "simdi" and not "sımdı".
  const words = new Set(segments(key.slice(3), key.slice(0, 2) as Lang).filter((s) => s.lang === "tr").flatMap((s) => wordsOf(s.text, "de")));
  return TR_ASCII_WORDS.filter((w) => words.has(w));
});

export const trAsciiCheck: ContentCheck = {
  code: "TR_ASCII",
  kind: "error",
  run: perText((t) => {
    const hits = hitsOf(textKey(t));
    if (hits.length === 0) return undefined;
    return finding(t, `${t.field} writes ${hits.map((w) => `"${w}"`).join(", ")} without the Turkish letters (ç, ğ, ı, ö, ş, ü)`);
  }),
};
