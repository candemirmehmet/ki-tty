// The counter's two bowls and the seller's swap. Pure: the test loads it in Node.
import { PIECES, addPiece, fewestPieces, pieceFromKey, stacksOf, stacksTotal } from "../../kit/money-math.ts";
import type { MoneyPiece, PerLang, Stacks } from "../../kit/money-math.ts";
import type { Lang } from "../../kit/types.ts";

export interface Bowls {
  readonly franken: Stacks;
  readonly rappen: Stacks;
}
export type BowlId = keyof Bowls;

export const EMPTY_BOWLS: Bowls = Object.freeze({ franken: {}, rappen: {} });

/** Rappen or kuruş coins: what the right bowl holds and what the seller gives back. */
export const SMALL: PerLang<readonly MoneyPiece[]> = {
  de: PIECES.de.filter((p) => p.value < 100),
  tr: PIECES.tr.filter((p) => p.value < 100),
};
/** Franken or lira pieces up to 20: what a tidy Franken bowl holds. */
export const BIG: PerLang<readonly MoneyPiece[]> = {
  de: PIECES.de.filter((p) => p.value >= 100 && p.value <= 2000),
  tr: PIECES.tr.filter((p) => p.value >= 100 && p.value <= 2000),
};

/** The bowl a piece belongs in: below 100 the Rappen bowl, else the Franken bowl. */
export function bowlOf(key: string): BowlId {
  return (pieceFromKey(key)?.value ?? 0) < 100 ? "rappen" : "franken";
}

export const bowlsTotal = (b: Bowls): number => stacksTotal(b.franken) + stacksTotal(b.rappen);
export const pieceCount = (b: Bowls): number => [b.franken, b.rappen].reduce((n, s) => n + Object.values(s).reduce((a, c) => a + c, 0), 0);

/** The two bowl numbers: whole Franken on the left, Rappen on the right (may pass 99 only where the swap is off). */
export function bowlNumbers(b: Bowls): { readonly major: number; readonly minor: number } {
  return { major: Math.floor(stacksTotal(b.franken) / 100), minor: stacksTotal(b.rappen) };
}

/** At 100 or more Rappen: all of them out, one Franken in, the rest back as the fewest coins (teacher B01-M2: 50 + 20 + 20 + 20 has no exact 100). */
export function swapOnce(b: Bowls, lang: Lang): Bowls | null {
  const total = stacksTotal(b.rappen);
  if (total < 100) return null;
  return { franken: addPiece(b.franken, "c100"), rappen: stacksOf(fewestPieces(total - 100, SMALL[lang])) };
}

export function swapAll(b: Bowls, lang: Lang): Bowls {
  let now = b;
  for (let next = swapOnce(now, lang); next; next = swapOnce(now, lang)) now = next;
  return now;
}

/** An amount laid as the fewest pieces of `lang`: the whole Franken in the left bowl, the Rappen in the right. */
export function bowlsFor(amount: number, lang: Lang): Bowls {
  const major = Math.floor(amount / 100) * 100;
  return { franken: stacksOf(fewestPieces(major, BIG[lang])), rappen: stacksOf(fewestPieces(amount - major, SMALL[lang])) };
}

/** The Franken bowl as the fewest pieces: seven 1 Franken coins become 5 and 2 Franken. */
export function tidyFranken(b: Bowls, lang: Lang): Bowls {
  return { ...b, franken: stacksOf(fewestPieces(stacksTotal(b.franken), BIG[lang])) };
}
