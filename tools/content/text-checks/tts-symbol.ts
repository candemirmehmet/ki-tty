// Check 6, TTS_SYMBOL: the voice reads what is spoken (sayDe or sayTr, else the shown text), and
// reads these symbols badly. A keyboard hyphen between two numbers or placeholders is a minus. A
// colon between numbers is division, unless it follows the number directly and a space comes next
// ("Schritt 2: 3 Karten"), which is punctuation.
import type { ContentCheck } from "../checks.ts";
import { finding, perText, SAY, segments } from "./text.ts";

const SYMBOLS: readonly (readonly [RegExp, string])[] = [
  [/\+/, "+"],
  [/−/, "−"],
  [/×/, "×"],
  [/[\d#]\s*-\s*[\d#]/, "-"],
  [/[\d#](?:\s+:\s*|:)[\d#]/, ":"],
  [/=/, "="],
  [/½/, "½"],
  [/%/, "%"],
  [/(?<![\p{L}\p{N}])CHF(?![\p{L}\p{N}])/u, "CHF"],
  [/(?<![\p{L}\p{N}])Fr\./u, "Fr."],
];

export const ttsSymbolCheck: ContentCheck = {
  code: "TTS_SYMBOL",
  kind: "error",
  run: perText((t) => {
    const say = SAY[t.lang];
    // The shown text is spoken only when the line has no spoken form.
    if (t.key !== say && t.source.line[say] !== undefined) return undefined;
    const spoken = segments(t.text, t.lang).map((s) => s.text).join("");
    const found = SYMBOLS.filter(([pattern]) => pattern.test(spoken)).map(([, symbol]) => `"${symbol}"`);
    if (found.length === 0) return undefined;
    return t.key === say
      ? finding(t, `the spoken form ${t.field} holds ${found.join(", ")}; write the word`)
      : finding(t, `${t.field} holds ${found.join(", ")}, which the voice reads badly; add ${say} with the words`);
  }),
};
