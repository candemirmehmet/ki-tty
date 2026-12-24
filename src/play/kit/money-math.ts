// Money as whole minor units: Rappen in German, kuruş in Turkish. The language decides the currency, so
// there is no currency argument to get wrong. Pure: a story's text.ts imports this file directly
// ("../../kit/money-math.ts"), and Node loads it for `voice:cues`, so it imports nothing with React or CSS.
import { count } from "./numbers.ts";
import type { Bi, Lang } from "./types.ts";

/** Rappen (de) or kuruş (tr), a whole number >= 0. */
export type Minor = number;
export type PerLang<T> = Readonly<Record<Lang, T>>;

export interface MoneyForm {
  /** "Fr. " before (de) and " TL" after (tr). Default true. False for KI-tty's hand-written sign and tick labels. */
  readonly unit?: boolean;
  /** Digits after the point or comma: 2 (default, every shop tag) or 1 (KI-tty's sign "3.5", only when the amount ends in 0). */
  readonly decimals?: 1 | 2;
  /** Turkish only: a whole lira amount shows no ",00" ("136 TL"). German always shows two digits ("Fr. 37.00"). Default false. */
  readonly trWhole?: boolean;
}

function check(minor: Minor): void {
  if (!Number.isInteger(minor) || minor < 0) throw new RangeError(`money: ${minor} is not a whole number of minor units >= 0`);
}

/** One amount on screen in one language: "Fr. 13.60", "13,60 TL", "136 TL", "3.5". Never a thousands separator. */
export function money(lang: Lang, minor: Minor, form: MoneyForm = {}): string {
  check(minor);
  const { unit = true, decimals = 2, trWhole = false } = form;
  if (decimals === 1 && minor % 10 !== 0) throw new RangeError(`money: ${minor} needs two digits, not one`);
  const { major, minor: rest } = splitAmount(minor);
  const frac = lang === "tr" && trWhole && rest === 0 ? "" : (lang === "de" ? "." : ",") + String(rest).padStart(2, "0").slice(0, decimals);
  const num = `${major}${frac}`;
  if (!unit) return num;
  return lang === "de" ? `Fr. ${num}` : `${num} TL`;
}

/** The same, as a Bi. One amount for both languages, or one per language: price({ de: 1360, tr: 13600 }, { trWhole: true }). */
export function price(minor: Minor | PerLang<Minor>, form?: MoneyForm): Bi {
  const m = typeof minor === "number" ? { de: minor, tr: minor } : minor;
  return { de: money("de", m.de, form), tr: money("tr", m.tr, form) };
}

/** For labels and screen readers, never spoken by KI-tty: "13 Franken 60", "40 Rappen", "14 Franken"; "13 lira 60 kuruş", "40 kuruş", "136 lira". 0 is "0 Franken" / "0 lira". */
export function moneyWords(lang: Lang, minor: Minor): string {
  check(minor);
  const { major, minor: rest } = splitAmount(minor);
  const big = lang === "de" ? "Franken" : "lira";
  const small = lang === "de" ? "Rappen" : "kuruş";
  if (rest === 0) return `${major} ${big}`;
  if (major === 0) return `${rest} ${small}`;
  // German says "13 Franken 60" without the Rappen; Turkish names both.
  return lang === "de" ? `${major} ${big} ${rest}` : `${major} ${big} ${rest} ${small}`;
}

/** The two parts of an amount, for digit boxes and the two bowls: 360 gives { major: 3, minor: 60 }. */
export function splitAmount(minor: Minor): { readonly major: number; readonly minor: number } {
  check(minor);
  return { major: Math.floor(minor / 100), minor: minor % 100 };
}

export interface MoneyPiece {
  readonly kind: "coin" | "note";
  /** In minor units: the 1 Franken coin is 100, the 10 lira note 1000. */
  readonly value: Minor;
}

const set = (coins: readonly number[], notes: readonly number[]): readonly MoneyPiece[] =>
  Object.freeze([
    ...coins.map((value) => Object.freeze({ kind: "coin" as const, value })),
    ...notes.map((value) => Object.freeze({ kind: "note" as const, value })),
  ]);

/** Every piece a story may show, as of the fact checks of 2026-12-24, smallest first.
 *  No 1 or 2 Rappen, no 2 lira coin, no 500 lira note. 5 TL is both a coin and a note. */
export const PIECES: PerLang<readonly MoneyPiece[]> = Object.freeze({
  de: set([5, 10, 20, 50, 100, 200, 500], [1000, 2000, 5000, 10000, 20000, 100000]),
  tr: set([5, 10, 25, 50, 100, 500], [500, 1000, 2000, 5000, 10000, 20000]),
});

/** "c50", "n1000": a stable id for Piece and Spot ids and for Stacks. */
export function pieceKey(p: MoneyPiece): string {
  return `${p.kind === "coin" ? "c" : "n"}${p.value}`;
}

const BY_KEY: ReadonlyMap<string, MoneyPiece> = new Map([...PIECES.de, ...PIECES.tr].map((p) => [pieceKey(p), p]));

/** The piece of a key, or null for a key that names no piece of either language. */
export function pieceFromKey(key: string): MoneyPiece | null {
  return BY_KEY.get(key) ?? null;
}

function known(key: string): MoneyPiece {
  const p = pieceFromKey(key);
  if (!p) throw new RangeError(`money: "${key}" names no piece`);
  return p;
}

/** A MoneySource or MoneyTray piece id, "<owner>:<pieceKey>", split at its last colon: "purse:c10" gives
 *  { owner: "purse", key: "c10" }. Null for an id without an owner or whose key names no piece. */
export function splitPieceId(id: string): { readonly owner: string; readonly key: string } | null {
  const at = id.lastIndexOf(":");
  if (at <= 0) return null;
  const key = id.slice(at + 1);
  return pieceFromKey(key) ? { owner: id.slice(0, at), key } : null;
}

const NOUN = {
  coin: { de: ["Münze", "Münzen"], tr: "madeni para" },
  note: { de: ["Note", "Noten"], tr: "kâğıt para" },
} as const;

/** Label: "Münze, 50 Rappen", "Note, 10 Franken"; "Madeni para, 25 kuruş", "Kâğıt para, 10 lira". */
export function pieceName(lang: Lang, p: MoneyPiece): string {
  const noun = lang === "de" ? NOUN[p.kind].de[0] : NOUN[p.kind].tr.charAt(0).toLocaleUpperCase("tr-TR") + NOUN[p.kind].tr.slice(1);
  return `${noun}, ${moneyWords(lang, p.value)}`;
}

/** Label of a stack in a bowl: "3 Münzen, 20 Rappen" / "3 madeni para, 25 kuruş". */
export function stackName(lang: Lang, p: MoneyPiece, n: number): string {
  return `${count(n, NOUN[p.kind])[lang]}, ${moneyWords(lang, p.value)}`;
}

/** The small caption under a picture: "10 Rp." / "1 Fr." / "10 kuruş" / "1 TL". */
export function pieceCaption(lang: Lang, p: MoneyPiece): string {
  if (p.value % 100 === 0) return `${p.value / 100} ${lang === "de" ? "Fr." : "TL"}`;
  return `${p.value} ${lang === "de" ? "Rp." : "kuruş"}`;
}

/** Biggest first; at the same value the coin first (the 5 TL coin is in daily use). */
const biggestFirst = (a: MoneyPiece, b: MoneyPiece): number => b.value - a.value || (a.kind === b.kind ? 0 : a.kind === "coin" ? -1 : 1);

/** Biggest first. Both full sets are canonical (tested), so this is also the fewest pieces.
 *  At the same value a coin comes before a note. Throws when `from` cannot make the amount this way. */
export function fewestPieces(minor: Minor, from: readonly MoneyPiece[]): MoneyPiece[] {
  check(minor);
  const out: MoneyPiece[] = [];
  let rest = minor;
  for (const p of [...from].sort(biggestFirst)) {
    while (rest >= p.value) {
      out.push(p);
      rest -= p.value;
    }
  }
  if (rest !== 0) throw new RangeError(`money: biggest first leaves ${rest} of ${minor}`);
  return out;
}

/** What lies in a bowl or tray: pieceKey to count. */
export type Stacks = Readonly<Record<string, number>>;

export function stacksTotal(s: Stacks): Minor {
  return Object.entries(s).reduce((sum, [key, n]) => sum + known(key).value * n, 0);
}

export function addPiece(s: Stacks, key: string, n = 1): Stacks {
  known(key);
  return { ...s, [key]: (s[key] ?? 0) + n };
}

/** One fewer of `key` (or `n` fewer, down to none); unchanged when there is none. An emptied kind leaves the record. */
export function takePiece(s: Stacks, key: string, n = 1): Stacks {
  const have = s[key] ?? 0;
  if (have <= 0) return s;
  const { [key]: _gone, ...others } = s;
  return have > n ? { ...others, [key]: have - n } : others;
}

export function stacksOf(list: readonly MoneyPiece[]): Stacks {
  return list.reduce<Stacks>((s, p) => addPiece(s, pieceKey(p)), {});
}

/** The kinds in `before` that `after` no longer holds, with their counts: the stacks a tray shows leaving. */
export function leavingStacks(before: Stacks, after: Stacks): Stacks {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(before)) if (n > 0 && !((after[k] ?? 0) > 0)) out[k] = n;
  return out;
}

/** The kinds in a fixed order, biggest first: the order of stacks on screen, the same in every bowl. Empty kinds are left out. */
export function stackOrder(s: Stacks): readonly string[] {
  return Object.keys(s)
    .filter((key) => (s[key] ?? 0) > 0)
    .sort((a, b) => biggestFirst(known(a), known(b)));
}
