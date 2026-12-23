/** Pure checks on WHY cards. No React, DOM or import.meta: the text check script imports this file too. */

export interface WhyCard {
  readonly id: string;
  readonly text: { readonly de: string; readonly tr: string };
}

/** The right card gives itself away when it is more than this many times as long as the shortest card. */
export const WHY_LENGTH_RATIO = 1.25;

const LANGS = ["de", "tr"] as const;
const DIGIT = /\d/;

/** Length in code points, so "ş" or "ü" counts as one. */
const len = (s: string): number => [...s].length;

/**
 * How the right card stands out from the others, or null. Checked per language (German, then Turkish):
 * "length" when the right card is more than WHY_LENGTH_RATIO times as long as the shortest card,
 * "digit" when the right card has a digit and no other card does. "length" wins over "digit".
 * An unknown `right` gives null.
 */
export function whyGiveaway(cards: readonly WhyCard[], right: string): "length" | "digit" | null {
  const r = cards.find((c) => c.id === right);
  if (!r) return null;
  const others = cards.filter((c) => c !== r);
  for (const lang of LANGS) {
    const shortest = Math.min(...cards.map((c) => len(c.text[lang])));
    if (len(r.text[lang]) > WHY_LENGTH_RATIO * shortest) return "length";
  }
  for (const lang of LANGS) {
    if (DIGIT.test(r.text[lang]) && !others.some((c) => DIGIT.test(c.text[lang]))) return "digit";
  }
  return null;
}
