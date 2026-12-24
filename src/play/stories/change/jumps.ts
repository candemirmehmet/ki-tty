// The pure planner of "change": where Opa's jumps stop, which view of the number line each jump gets, KI-tty's two
// slips and the pieces of each jump. Amounts are minor units (Rappen, kuruş); Turkish stays on whole lira, so every
// Turkish amount here is a multiple of 100. No React and no text.ts: the test loads this file in Node.
import { PIECES, fewestPieces, money, moneyWords } from "../../kit/money-math.ts";
import type { MoneyPiece } from "../../kit/money-math.ts";
import type { NlView } from "../../kit/number-line-math.ts";
import type { Band } from "../../kit/practice.ts";
import type { Bi, Lang } from "../../kit/types.ts";
import type { Round } from "./draws.ts";
import type { T } from "./text.ts";

/** One whole Franken or lira, and one round number (a ten). */
const WHOLE = 100;
const TEN = 1000;
/** The note of every normal round (Fr. 20, 200 TL): normal has one view from the price to it. */
export const NORMAL_NOTE: Readonly<Record<Lang, number>> = { de: 2000, tr: 20000 };

const up = (v: number, unit: number) => Math.ceil(v / unit) * unit;
const down = (v: number, unit: number) => Math.floor(v / unit) * unit;

/** Opa's stops after `price`: the next whole Franken (German, while the price has Rappen), the next ten, the note.
 *  Each stop lies past the one before and never past the note. */
export function stops(price: number, note: number, _band: Band, _lang: Lang): number[] {
  const out: number[] = [];
  for (const target of [up(price, WHOLE), up(price, TEN), note]) {
    const v = Math.min(target, note);
    if (v > price && v > (out[out.length - 1] ?? -1)) out.push(v);
  }
  return out;
}

/** True while an amount has Rappen (German) or kuruş: only German practice and the comic's 13.60 do. */
export const hasRest = (v: number): boolean => v % WHOLE !== 0;

/** The tick step where she stands: 5 Rappen on an amount with Rappen, 1 on a whole amount, 10 on a ten. */
function stepAt(at: number): number {
  if (hasRest(at)) return 5;
  return at % TEN === 0 ? TEN : WHOLE;
}

/**
 * The view for the jump from `at` to `next`. Normal: one Franken (lira tens) view from the whole amount at or below
 * `at` to the normal note, the same for the whole round when called with the price. Steep: one view per jump, from
 * where she stands to the next stop, in that stand's step (UX 3: at most 20 ticks).
 */
export function viewFor(at: number, next: number, band: Band, lang: Lang): NlView {
  if (band === "normal") {
    const step = lang === "de" ? WHOLE : TEN;
    return { from: down(at, step), to: NORMAL_NOTE[lang], step };
  }
  const step = stepAt(at);
  return { from: at, to: next, step };
}

/** "The rest stays" (eu-4): the whole part is subtracted and the rest kept. German keeps the Rappen, Turkish the ones of
 *  the lira. Too big by twice the rest: 20 minus 13.60 gives 7.60. */
export function restStays(note: number, price: number, lang: Lang): number {
  const rest = lang === "de" ? price % WHOLE : price % TEN;
  return note - (price - rest) + rest;
}

/** "Digit by digit" (tr-2): in each column the smaller digit from the bigger. 50 minus 37 gives 27. */
export function digitByDigit(note: number, price: number): number {
  const len = Math.max(String(note).length, String(price).length);
  const x = String(note).padStart(len, "0");
  const y = String(price).padStart(len, "0");
  let out = "";
  for (let i = 0; i < len; i++) out += String(Math.abs(Number(x[i]) - Number(y[i])));
  return Number(out);
}

/** The digits she sees: German amounts in Rappen ("6.40" has three), Turkish in whole lira ("64" has two). */
export function digitCount(v: number, lang: Lang): number {
  return String(lang === "tr" ? Math.floor(v / WHOLE) : v).length;
}

/** The first jump alone, her other likely slip: she stops counting after it. */
export function firstJump(r: Round): number {
  return (stops(r.price, r.note, r.band, r.lang)[0] ?? r.note) - r.price;
}

/**
 * The one wrong option of a round's total question, or null. Drawn between "the rest stays" and the first jump alone,
 * among those that have the answer's digit count and differ from the price and the answer (a filler takes the place
 * of a dropped one). At Fr. 10.50 both drop: the slip is the price and the first jump, 50 Rappen, is shorter.
 */
export function mistakeFor(r: Round, rand: () => number = Math.random): number | null {
  const answer = r.note - r.price;
  const fits = (m: number) => m !== answer && m !== r.price && m > 0 && m < r.note && digitCount(m, r.lang) === digitCount(answer, r.lang);
  const pool = [restStays(r.note, r.price, r.lang), firstJump(r)].filter(fits);
  if (pool.length === 0) return null;
  return pool[Math.floor(rand() * pool.length)] ?? null;
}

/** The change for one jump, fewest pieces of the language's money (both sets are canonical). */
export function changePieces(amount: number, lang: Lang): MoneyPiece[] {
  return fewestPieces(amount, PIECES[lang]);
}

/** Where she stands after a landing short of the note: on Rappen (German), on a whole amount, or one jump from the note. */
export type Stand = "rappen" | "whole" | "round";

/** The stand at `at`: "round" whenever the next of Opa's stops is the note, so a line never names a round number then. */
export function standAt(at: number, note: number, band: Band, lang: Lang): Stand {
  if (lang === "de" && hasRest(at)) return "rappen";
  return stops(at, note, band, lang)[0] === note ? "round" : "whole";
}

type PracticeKey = keyof typeof T.practice;

/** KI-tty's line after a landing. German-only keys only in German. */
export function lineFor(stand: Stand, lang: Lang): PracticeKey {
  if (stand === "rappen") return lang === "de" ? "nextR" : "next";
  return stand === "round" ? "nextNote" : "next";
}

/** The Hint after a landing, chosen like the line. */
export function hintFor(stand: Stand, lang: Lang): PracticeKey {
  if (stand === "rappen") return lang === "de" ? "hintR" : "hint";
  return stand === "round" ? "hintNote" : "hint";
}

/** The round's opening lines: the German "ganzer Franken" forms when the price has Rappen (teacher M3). */
export function openers(price: number, lang: Lang): { readonly scene: PracticeKey; readonly check: PracticeKey; readonly help: PracticeKey; readonly hint: PracticeKey; readonly big: PracticeKey } {
  const r = lang === "de" && hasRest(price);
  return r ? { scene: "sceneR", check: "checkR", help: "helpR", hint: "hintR", big: "bigR" } : { scene: "scene", check: "check", help: "help", hint: "hint", big: "big" };
}

/** A first tap straight on the note: one jump would carry the whole change and give the total away. The note counts
 *  only after at least one landing short of it (every round has at least two stops, `validRound`). */
export const skipsToNote = (landings: number, v: number, note: number): boolean => landings === 0 && v === note;

/** The text on a jump's arc and trail chip: "40 Rp.", "6 Fr.", "Fr. 3.50"; "4 TL", "60 TL". Screen text only; the
 *  same "Rp." form as the kit's coin caption beside it (architect O-A5). */
export function jumpText(lang: Lang, amount: number): string {
  if (lang === "tr") return `${amount / WHOLE} TL`;
  if (amount < WHOLE) return `${amount} Rp.`;
  return hasRest(amount) ? money("de", amount) : `${amount / WHOLE} Fr.`;
}

/** A jump's accessible name: "Sprung, 40 Rappen" / "Zıplama, 4 lira". */
export function jumpName(amount: number): Bi {
  return { de: `Sprung, ${moneyWords("de", amount)}`, tr: `Zıplama, ${moneyWords("tr", amount)}` };
}
