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

/**
 * How the right card stands out from the others, or null. Checked per language (German, then Turkish):
 * "length" when the right card is more than WHY_LENGTH_RATIO times as long as the shortest card,
 * "short" when every other card is more than WHY_LENGTH_RATIO times as long as the right card,
 * "digit" when the right card has a digit and no other card does. "length" and "short" win over "digit".
 * An unknown `right`, or a right card with no other card, gives null.
 */
export function whyGiveaway(cards: readonly WhyCard[], right: string): "length" | "short" | "digit" | null {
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
  return null;
}
