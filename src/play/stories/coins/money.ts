// The money of the coins story: the coin and note sets per language, the pretend lands, the recipe
// "biggest first" (greedy) and the true fewest count (a small table), checked against each other.
import { at } from "../../kit/at.ts";
import type { Lang } from "../../kit/index.ts";

/** Franken (German) or lira (Turkish) at home; Miau and Piep in the pretend lands. */
export type Unit = "fr" | "miau" | "piep";
/** How a piece is drawn: home money (coin or note by value and language), a cat coin, a mouse coin, a stamp. */
export type Kind = "home" | "cat" | "mouse" | "stamp";

/** Home money: German Fr 1, 2, 5 coins and 10, 20, 50 notes; Turkish a 1 TL coin and notes of 5 to 100. */
export const SETS: Readonly<Record<Lang, readonly number[]>> = { de: [1, 2, 5, 10, 20, 50], tr: [1, 5, 10, 20, 50, 100] };

export interface Land {
  readonly values: readonly number[];
  readonly kind: Kind;
  readonly unit: Unit;
  /** The middle piece: the method hint after two tries that are not lighter. */
  readonly mid: number;
}

/** Katzenland: coins of 1, 3 and 4 Miau. Biggest first loses at 6, 10, 14. */
export const KATZEN: Land = { values: [1, 3, 4], kind: "cat", unit: "miau", mid: 3 };
/** Mäuseland (Steiler): coins of 1, 4 and 5 Piep. Biggest first loses at 8, 12, 13. */
export const MAUSE: Land = { values: [1, 4, 5], kind: "mouse", unit: "piep", mid: 4 };
/** Example 2, the cat post: stamps of 1, 5 and 6 Miau. Biggest first loses at 10. */
export const POST: Land = { values: [1, 5, 6], kind: "stamp", unit: "miau", mid: 5 };
export const LANDS: readonly Land[] = [KATZEN, MAUSE];

/** A purse holds at most 10 pieces, 2 rows of 5; every right answer fits. */
export const PURSE_CAP = 10;

/** The recipe: take the biggest piece that still fits, again and again. Biggest first. */
export function greedy(n: number, set: readonly number[]): number[] {
  const desc = [...set].sort((a, b) => b - a);
  const out: number[] = [];
  let rest = n;
  for (const v of desc) {
    while (rest >= v) {
      out.push(v);
      rest -= v;
    }
  }
  return out;
}

/** The smallest number of pieces that make n exactly (Infinity if none). */
export function fewest(n: number, set: readonly number[]): number {
  const best: number[] = [0];
  for (let a = 1; a <= n; a++) {
    let b = Infinity;
    for (const v of set) if (v <= a && at(best, a - v) + 1 < b) b = at(best, a - v) + 1;
    best.push(b);
  }
  return at(best, n, "fewest");
}

export const total = (list: readonly number[]): number => list.reduce((s, v) => s + v, 0);

/** The small change in the dish (step pay): ones and twos in Franken, ones in lira. */
export const DISH: Readonly<Record<Lang, readonly number[]>> = { de: [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2], tr: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] };

/**
 * A language switch keeps her pieces (B2): a piece the other money has stays, one it lacks (the Franken 2) becomes
 * that money's pieces of the same value, biggest first. The value never changes.
 */
export function inSet(list: readonly number[], set: readonly number[]): number[][] {
  return list.map((v) => (set.includes(v) ? [v] : greedy(v, set)));
}

/** The dish in the other language after she took `held` from it: that language's dish less `held` in ones. */
export function dishAfter(lang: Lang, held: number): number[] {
  let rest = held;
  return DISH[lang].filter((v) => {
    if (v !== 1 || rest <= 0) return true;
    rest -= 1;
    return false;
  });
}
export const desc = (list: readonly number[]): number[] => [...list].sort((a, b) => b - a);
/** Running totals: [4, 1, 1] gives [4, 5, 6]. */
export const prefix = (list: readonly number[]): number[] => list.map((_, i) => total(list.slice(0, i + 1)));
