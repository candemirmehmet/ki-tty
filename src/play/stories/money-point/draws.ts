// Scene money, practice draws and answer options for money-point. Pure (no React, no text.ts), so the test loads it in Node.
import { pieceFromKey } from "../../kit/money-math.ts";
import type { MoneyPiece, PerLang } from "../../kit/money-math.ts";
import { answerOptions, claimRound, drawNumbers, kittyRight, randInt, shuffle } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec, Ranges } from "../../kit/practice.ts";
import type { Lang } from "../../kit/types.ts";
import { EMPTY_BOWLS } from "./counter.ts";
import type { Bowls } from "./counter.ts";

const P = (key: string): MoneyPiece => {
  const p = pieceFromKey(key);
  if (!p) throw new RangeError(`money-point: no piece ${key}`);
  return p;
};
const list = (...keys: string[]): readonly MoneyPiece[] => keys.map(P);

// ---------- Scene money ----------

/** KI-tty's purse in step 2 (Ruling R5: TR water 17,50 TL). */
export const PURSE: PerLang<readonly { readonly piece: MoneyPiece; readonly n: number }[]> = {
  de: [
    { piece: P("c200"), n: 1 },
    { piece: P("c100"), n: 1 },
    { piece: P("c50"), n: 1 },
    { piece: P("c20"), n: 2 },
    { piece: P("c10"), n: 1 },
    { piece: P("c5"), n: 1 },
  ],
  tr: [
    { piece: P("n1000"), n: 1 },
    { piece: P("c500"), n: 1 },
    { piece: P("c100"), n: 2 },
    { piece: P("c50"), n: 1 },
    { piece: P("c25"), n: 2 },
    { piece: P("c10"), n: 1 },
  ],
};
/** The tag of steps 1 and 2. */
export const TAG: PerLang<number> = { de: 150, tr: 1750 };
/** Step 3: ten Zehnräppler (TR 10 kuruş) from the Kässeli. */
export const TEN_COIN = P("c10");

export type PlateId = "a" | "b" | "c";
export interface Plate {
  readonly id: PlateId;
  readonly pieces: readonly MoneyPiece[];
}
/** Step 4: the same Franken on every plate, only the Rappen differ. */
export const PLATES: PerLang<readonly Plate[]> = {
  de: [
    { id: "a", pieces: list("c200", "c50") },
    { id: "b", pieces: list("c200", "c5") },
    { id: "c", pieces: list("c200", "c20") },
  ],
  tr: [
    { id: "a", pieces: list("n2000", "c100", "c100", "c50") },
    { id: "b", pieces: list("n2000", "c100", "c100", "c5") },
    { id: "c", pieces: list("n2000", "c100", "c100", "c25") },
  ],
};
export const plateAmount = (p: { readonly pieces: readonly MoneyPiece[] }): number => p.pieces.reduce((s, x) => s + x.value, 0);

/** Step 5: KI-tty's sign "a.5" and the two bakery tags beside it. */
export const SIGN_A: PerLang<number> = { de: 3, tr: 13 };

/** Example 1: Gipfeli and Weggli (TR poğaça and ayran, Ruling R5). */
export const EX1: PerLang<readonly { readonly id: "one" | "two"; readonly pieces: readonly MoneyPiece[] }[]> = {
  de: [
    { id: "one", pieces: list("c100", "c50") },
    { id: "two", pieces: list("c50", "c20", "c10") },
  ],
  tr: [
    { id: "one", pieces: list("n2000", "c500", "c100", "c100", "c50") },
    { id: "two", pieces: list("n2000", "n1000", "c100", "c100", "c50", "c25") },
  ],
};
/** Example 2: what the Kässeli holds, in both languages. */
export const PIGGY_EX = 705;

export type KasseKind = "pay" | "claim" | "pair" | "fewest";
/** The Kasse per round kind: a 5 Rappen (5 kuruş) piece only where a sign can end in 05 (facts B01-1). */
export const KASSE: Readonly<Record<KasseKind, PerLang<readonly MoneyPiece[]>>> = {
  pay: { de: list("c10", "c20", "c50", "c100", "c200", "c500"), tr: list("c25", "c50", "c100", "c500", "n1000", "n2000") },
  claim: { de: list("c5", "c10", "c20", "c50", "c100", "c200", "c500"), tr: list("c5", "c25", "c50", "c100", "c500", "n1000", "n2000") },
  pair: { de: list("c5", "c10", "c20", "c50", "c100", "c200", "c500"), tr: list("c5", "c25", "c50", "c100", "c500", "n1000", "n2000") },
  fewest: { de: list("c5", "c10", "c20", "c50", "c100", "c200", "c500"), tr: list("c25", "c50", "c100", "c500", "n1000", "n2000") },
};

// ---------- KI-tty's signs ----------

export type Form = "a.5" | "a.50" | "a.05";
export const FORMS: readonly Form[] = ["a.5", "a.50", "a.05"];
export type CardValue = 5 | 50;
export const CARDS: readonly CardValue[] = [5, 50];
export const formValue = (f: Form): CardValue => (f === "a.05" ? 5 : 50);
/** Whether KI-tty's card ("a Franken und 5 Rappen") says what her sign says. */
export function claimTrue(form: Form, card: CardValue): boolean {
  return formValue(form) === card;
}
export const signAmount = (a: number, f: Form): number => a * 100 + formValue(f);
export const signDecimals = (f: Form): 1 | 2 => (f === "a.5" ? 1 : 2);

/** The three pair forms of the steep pair round: only (a.5, a.50) say the same. */
export const PAIRS: readonly { readonly forms: readonly [Form, Form]; readonly same: boolean }[] = [
  { forms: ["a.50", "a.05"], same: false },
  { forms: ["a.5", "a.50"], same: true },
  { forms: ["a.05", "a.5"], same: false },
];

// ---------- Practice specs ----------

const both = <K extends string>(r: Ranges<K>, where?: (n: Draw<K>) => boolean): PracticeSpec<K> => ({ normal: r, steep: r, where: where && ((n) => where(n)) });

/** Normal pay: whole amounts in the shown units, never a whole Franken or lira. */
export const PAY: PerLang<PracticeSpec<"amount">> = {
  de: both({ amount: [110, 990] }, (n) => n.amount % 10 === 0 && n.amount % 100 !== 0),
  tr: both({ amount: [1025, 4975] }, (n) => n.amount % 25 === 0 && n.amount % 100 !== 0),
};
/** Normal claim: Franken `a`, sign form `f` (index into FORMS), card `c` (index into CARDS). */
export const CLAIM: PerLang<PracticeSpec<"a" | "f" | "c">> = {
  de: both({ a: [1, 9], f: [0, 2], c: [0, 1] }),
  tr: both({ a: [10, 30], f: [0, 2], c: [0, 1] }),
};

/** Basket prices are drawn in steps of the unit (5 Rappen, 25 kuruş): in Rappen the random draw would hit too rarely. */
export const BASKET_UNIT: PerLang<number> = { de: 5, tr: 25 };
const carry = (u: number, max: number) => (n: Draw<"x" | "y">) => {
  const x = n.x * u;
  const y = n.y * u;
  return x % 100 !== 0 && y % 100 !== 0 && (x % 100) + (y % 100) >= 100 && x + y <= max;
};
export const BASKET: PerLang<PracticeSpec<"x" | "y">> = {
  de: both({ x: [11, 99], y: [11, 99] }, carry(5, 995)),
  tr: both({ x: [21, 99], y: [21, 99] }, carry(25, 4975)),
};
export const basketPrices = (n: Draw<"x" | "y">, lang: Lang): { readonly x: number; readonly y: number } => ({
  x: n.x * BASKET_UNIT[lang],
  y: n.y * BASKET_UNIT[lang],
});

/** Steep pair: Franken `a`, pair form `p` (index into PAIRS), `s` 1 swaps left and right. */
export const PAIR: PerLang<PracticeSpec<"a" | "p" | "s">> = {
  de: both({ a: [2, 9], p: [0, 2], s: [0, 1] }),
  tr: both({ a: [5, 40], p: [0, 2], s: [0, 1] }),
};

/** Steep piggy: `a` Franken and `e` 0 for 5, 1 for 50 Rappen. DE starts at 2 Franken: at 1 the right tag cannot move. */
export const PIGGY: PerLang<PracticeSpec<"a" | "e">> = {
  de: both({ a: [2, 9], e: [0, 1] }),
  tr: both({ a: [5, 40], e: [0, 1] }),
};
export const piggyAmount = (n: Draw<"a" | "e">): number => n.a * 100 + (n.e === 1 ? 50 : 5);

export const FEWEST: PerLang<PracticeSpec<"amount">> = {
  de: both({ amount: [105, 995] }, (n) => n.amount % 5 === 0 && n.amount % 100 !== 0),
  tr: both({ amount: [525, 4975] }, (n) => n.amount % 25 === 0 && n.amount % 100 !== 0),
};

// ---------- Options ----------

/** Story rules "Pool rank space": the fillers are pool members only, and answerOptions places the right one by `key`. */
export function poolOptions(right: number, pool: readonly number[], key: string, rand: () => number = Math.random, count: 2 | 3 = 3): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const at = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count, key, min: 0, max: ranked.length - 1, rand },
  );
  return at.map((i) => ranked[i]);
}

/** Step 3: 1 Franken and two of 10, 50 Rappen, 5 and 10 Franken (no 2 lira piece exists). */
export function tenOptions(rand: () => number = Math.random): number[] {
  return poolOptions(100, shuffle([10, 50, 500, 1000], rand), "b01.ten", rand);
}
/** The piece shown on a step 3 option: 10 Franken (10 lira) is a note. */
export const tenPiece = (n: number): MoneyPiece => P(n === 1000 ? "n1000" : `c${n}`);

export const EX1_TOTAL: PerLang<number> = { de: 230, tr: 6025 };
/** Example 1: the forgotten carry is always on offer, the third tag is a neighbour (10 Rappen, 25 kuruş). */
export function ex1Options(lang: Lang, rand: () => number = Math.random): number[] {
  const r = EX1_TOTAL[lang];
  const u = lang === "de" ? 10 : 25;
  return poolOptions(r, [r - 100, r - u, r + u], "b01.ex1", rand);
}
/** Example 2: 7.05 against 7.50, the third a neighbour (O9: drawn, the 70.50 slip left out). */
export function ex2Options(rand: () => number = Math.random): number[] {
  return poolOptions(PIGGY_EX, [750, 700, 710], "b01.ex2", rand);
}
/** Steep basket: the forgotten carry in most rounds, one Franken too many in the others, plus a neighbour. */
export function basketOptions(x: number, y: number, lang: Lang, rand: () => number = Math.random): number[] {
  const r = x + y;
  const u = BASKET_UNIT[lang];
  const m = rand() < 0.7 ? r - 100 : r + 100;
  return poolOptions(r, [m, r - u, r + u], "b01.basket", rand);
}
/** Steep piggy (BA ruling 2026-12-25: Franken and Rappen vary independently). The three tags take two Franken (the
 *  right one and one more or one less, less only from 2 Franken) and both Rappen forms (05, 50): two tags share a
 *  Franken, two share a Rappen form. Which of the three places the right tag takes is drawn evenly, so the tags alone
 *  point to none of them: only the Kässeli's Rappen do. 2.05 comes with 2.50 and 3.05, 2.50 and 3.50, or 3.05 and 3.50. */
export function piggyOptions(amount: number, rand: () => number = Math.random): number[] {
  const a = Math.floor(amount / 100);
  const r = amount % 100;
  const other = r === 5 ? 50 : 5;
  const b = a >= 2 && rand() < 0.5 ? a - 1 : a + 1;
  const place = Math.floor(rand() * 3);
  const fillers =
    place === 0
      ? [a * 100 + other, b * 100 + r] // right shares its Franken with one tag and its Rappen with the other
      : place === 1
        ? [a * 100 + other, b * 100 + other] // right shares only its Franken
        : [b * 100 + r, b * 100 + other]; // right shares only its Rappen
  return poolOptions(amount, fillers, "b01.piggy", rand);
}

// ---------- Rounds ----------

export type Draws =
  | { readonly kind: "pay"; readonly amount: PerLang<number> }
  | { readonly kind: "claim"; readonly a: PerLang<number>; readonly form: Form; readonly card: CardValue }
  | { readonly kind: "basket"; readonly x: PerLang<number>; readonly y: PerLang<number> }
  | { readonly kind: "pair"; readonly a: PerLang<number>; readonly left: Form; readonly right: Form; readonly same: boolean }
  | { readonly kind: "piggy"; readonly amount: PerLang<number> }
  | { readonly kind: "fewest"; readonly amount: PerLang<number> };
export type RoundKind = Draws["kind"];
export const STEEP_KINDS: readonly RoundKind[] = ["basket", "pair", "piggy", "fewest"];

/** verdict: KI-tty's claim waits for Ja or Nein; pick: the tag row; lay, lay2: money into the bowls; pour: plates onto the counter. */
export type Part = "verdict" | "pick" | "lay" | "lay2" | "pour" | "done";
const FIRST: Readonly<Record<RoundKind, Part>> = { pay: "lay", fewest: "lay", claim: "verdict", pair: "verdict", basket: "pick", piggy: "pick" };

export interface Round {
  readonly draws: Draws;
  /** The language the bowls and options are in. */
  readonly lang: Lang;
  readonly part: Part;
  readonly bowls: Bowls;
  /** Pair rounds: the frozen bowls of each tag. */
  readonly slips: readonly Bowls[];
  /** The tag row of basket and piggy rounds, in `lang`; null for the others. */
  readonly options: readonly number[] | null;
}

const drawIn = <K extends string>(spec: PracticeSpec<K>, band: Band): Draw<K> => drawNumbers(spec[band], spec.where && ((n) => spec.where!(n, band)));

function perLang<K extends string>(spec: PerLang<PracticeSpec<K>>, band: Band, keep: readonly K[]): PerLang<Draw<K>> {
  const de = drawNumbers(spec.de[band], spec.de.where && ((n) => spec.de.where!(n, band)));
  const tr = drawNumbers(spec.tr[band], (n) => keep.every((k) => n[k] === de[k]) && (spec.tr.where?.(n, band) ?? true));
  return { de, tr };
}

export function drawRound(band: Band, o: { readonly claim?: boolean; readonly truth?: boolean; readonly kind?: RoundKind } = {}): Draws {
  const kind: RoundKind = o.kind ?? (band === "normal" ? ((o.claim ?? claimRound()) ? "claim" : "pay") : STEEP_KINDS[randInt(0, STEEP_KINDS.length - 1)]);
  switch (kind) {
    case "pay":
    case "fewest": {
      const spec = kind === "pay" ? PAY : FEWEST;
      return { kind, amount: { de: drawIn(spec.de, band).amount, tr: drawIn(spec.tr, band).amount } };
    }
    case "claim": {
      const truth = o.truth ?? kittyRight();
      const de = drawNumbers(CLAIM.de.normal, (n) => claimTrue(FORMS[n.f], CARDS[n.c]) === truth);
      const tr = drawNumbers(CLAIM.tr.normal);
      return { kind, a: { de: de.a, tr: tr.a }, form: FORMS[de.f], card: CARDS[de.c] };
    }
    case "basket": {
      const de = basketPrices(drawIn(BASKET.de, "steep"), "de");
      const tr = basketPrices(drawIn(BASKET.tr, "steep"), "tr");
      return { kind, x: { de: de.x, tr: tr.x }, y: { de: de.y, tr: tr.y } };
    }
    case "pair": {
      const n = perLang(PAIR, "steep", ["p", "s"]);
      const pair = PAIRS[n.de.p];
      const [left, right] = n.de.s === 1 ? [pair.forms[1], pair.forms[0]] : pair.forms;
      return { kind, a: { de: n.de.a, tr: n.tr.a }, left, right, same: pair.same };
    }
    case "piggy": {
      const n = perLang(PIGGY, "steep", ["e"]);
      return { kind, amount: { de: piggyAmount(n.de), tr: piggyAmount(n.tr) } };
    }
  }
}

function optionsFor(d: Draws, lang: Lang): readonly number[] | null {
  if (d.kind === "basket") return basketOptions(d.x[lang], d.y[lang], lang);
  if (d.kind === "piggy") return piggyOptions(d.amount[lang]);
  return null;
}

/** A fresh round: drawn once when it starts (claim chance and truth included), kept in the round's state. */
export function newRound(band: Band, lang: Lang, o: { readonly claim?: boolean; readonly truth?: boolean; readonly kind?: RoundKind } = {}): Round {
  const draws = drawRound(band, o);
  return { draws, lang, part: FIRST[draws.kind], bowls: EMPTY_BOWLS, slips: [], options: optionsFor(draws, lang) };
}

/** Review Focus 1: the same kind and draws in the other language, bowls and slips empty, back at the round's first part. */
export function relang<R extends Round>(round: R, lang: Lang): R {
  return { ...round, lang, part: FIRST[round.draws.kind], bowls: EMPTY_BOWLS, slips: [], options: optionsFor(round.draws, lang) };
}
