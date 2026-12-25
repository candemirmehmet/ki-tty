/** Pure checks on WHY cards. No React, DOM or import.meta: the text check script imports this file too. */

export interface WhyCard {
  readonly id: string;
  readonly text: { readonly de: string; readonly tr: string };
}

/**
 * The right card gives itself away when it is more than this many times as long as the shortest card, or when every
 * other card is more than this many times as long as the right card.
 */
export const WHY_LENGTH_RATIO = 1.25;

const LANGS = ["de", "tr"] as const;
const DIGIT = /\d/;

/** Length in code points, so "ş" or "ü" counts as one. */
const len = (s: string): number => [...s].length;

/** The first word, lower case in its language, without the marks around it ("Weil," and "weil" are one word). */
const firstWord = (s: string, lang: (typeof LANGS)[number]): string =>
  (s.trim().split(/\s+/)[0] ?? "").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toLocaleLowerCase(lang);

/**
 * How the right card stands out from the others, or null. Checked per language (German, then Turkish):
 * "length" when the right card is more than WHY_LENGTH_RATIO times as long as the shortest card,
 * "short" when every other card is more than WHY_LENGTH_RATIO times as long as the right card,
 * "digit" when the right card has a digit and no other card does,
 * "first-word" when all the other cards (at least two) start with one word and the right card starts with another
 * ("Denn" among "Weil" and "Weil"; teacher C-S2, O-A6).
 * "length" and "short" win over "digit", "digit" over "first-word". An unknown `right`, or a right card with no
 * other card, gives null.
 */
export function whyGiveaway(cards: readonly WhyCard[], right: string): "length" | "short" | "digit" | "first-word" | null {
  const r = cards.find((c) => c.id === right);
  if (!r) return null;
  const others = cards.filter((c) => c !== r);
  if (others.length === 0) return null;
  for (const lang of LANGS) {
    const shortest = Math.min(...cards.map((c) => len(c.text[lang])));
    if (len(r.text[lang]) > WHY_LENGTH_RATIO * shortest) return "length";
    if (others.every((c) => len(c.text[lang]) > WHY_LENGTH_RATIO * len(r.text[lang]))) return "short";
  }
  for (const lang of LANGS) {
    if (DIGIT.test(r.text[lang]) && !others.some((c) => DIGIT.test(c.text[lang]))) return "digit";
  }
  if (others.length >= 2) {
    for (const lang of LANGS) {
      const words = new Set(others.map((c) => firstWord(c.text[lang], lang)));
      if (words.size === 1 && !words.has(firstWord(r.text[lang], lang))) return "first-word";
    }
  }
  return null;
}
