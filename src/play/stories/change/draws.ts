// Practice draws and options of "change", pure: no React and no text.ts, so the test loads it in Node.
// Each language draws its own amounts (owner question B02 point 1, option A): German Franken with Rappen, Turkish
// whole lira. The draw ranges are indices; `roundOf` turns them into amounts, and `validRound` is the one rule.
import { at } from "../../kit/at.ts";
import { addPiece, pieceKey } from "../../kit/money-math.ts";
import type { PerLang, Stacks } from "../../kit/money-math.ts";
import { answerOptions, claimRound, drawNumbers, kittyRight } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec, Ranges } from "../../kit/practice.ts";
import type { Lang } from "../../kit/types.ts";
import { changePieces, digitByDigit, digitCount, mistakeFor, restStays, stops } from "./jumps.ts";

export interface Round {
  readonly price: number;
  readonly note: number;
  readonly band: Band;
  readonly lang: Lang;
  /** KI-tty's slip in this round, or null for a round she counts alone. */
  readonly claim: "rest" | "digits" | null;
}

type K = "price" | "note";

const NOTES: PerLang<Readonly<Record<Band, readonly number[]>>> = {
  de: { normal: [2000], steep: [5000, 10000] },
  tr: { normal: [20000], steep: [5000, 10000, 20000] },
};

// price index to amount, per language and band; note is an index into NOTES.
const PRICE: PerLang<Readonly<Record<Band, (i: number) => number>>> = {
  de: { normal: (i) => i * 50, steep: (i) => i * 5 },
  tr: { normal: (i) => (10 * i + 5) * 100, steep: (i) => i * 100 },
};

const RANGES: PerLang<Readonly<Record<Band, Ranges<K>>>> = {
  de: { normal: { price: [6, 37], note: [0, 0] }, steep: { price: [201, 1979], note: [0, 1] } },
  tr: { normal: { price: [3, 18], note: [0, 0] }, steep: { price: [11, 189], note: [0, 2] } },
};

export function roundOf(d: Draw<K>, band: Band, lang: Lang): Round {
  return { price: PRICE[lang][band](d.price), note: NOTES[lang][band][d.note] ?? at(NOTES[lang][band], 0, "NOTES"), band, lang, claim: null };
}

/** The options' step: 50 Rappen in normal German (prices on the half Franken), 5 Rappen steep, 1 lira. */
function unitOf(r: Round): number {
  if (r.lang === "tr") return 100;
  return r.band === "normal" ? 50 : 5;
}

/** The smallest and biggest amount with the answer's digit count, in units. */
function digitBounds(answer: number, r: Round, unit: number): { readonly lo: number; readonly hi: number } {
  const d = digitCount(answer, r.lang);
  const scale = r.lang === "tr" ? 100 : 1;
  return { lo: Math.ceil((10 ** (d - 1) * scale) / unit), hi: Math.floor(((10 ** d - 1) * scale) / unit) };
}

/** The answer's place can move: at least two of its three places fit neighbours of the same width (fillers never
 *  take both the number below and above). Fr. 9.95 against 10 digits up has nowhere to go above, so it is left out. */
function placeMoves(r: Round): boolean {
  const unit = unitOf(r);
  const u = (r.note - r.price) / unit;
  const { lo, hi } = digitBounds(r.note - r.price, r, unit);
  const below = u - lo;
  const above = hi - u;
  return [above >= 2, below >= 1 && above >= 2, below >= 2].filter(Boolean).length >= 2;
}

/** The ranges of script section 3: two jumps at least, the change never the price, the answer's place free to move. */
export function validRound(r: Round): boolean {
  const { price, note, band, lang } = r;
  if (!Number.isInteger(price) || !Number.isInteger(note) || !NOTES[lang][band].includes(note)) return false;
  if (note - price === price || stops(price, note, band, lang).length < 2) return false;
  let ok: boolean;
  if (lang === "de" && band === "normal") ok = price >= 300 && price <= 1850 && price % 50 === 0 && (price % 100 !== 0 || price <= 900);
  else if (lang === "tr" && band === "normal") ok = price % 1000 === 500 && price >= 3500 && price <= 18500;
  else if (lang === "de") ok = price % 5 === 0 && price % 50 !== 0 && price >= 1005 && price <= note - 105;
  else ok = price % 100 === 0 && (price / 100) % 5 !== 0 && price >= 1100 && price <= note - 1100;
  return ok && placeMoves(r);
}

const spec = (lang: Lang, band: Band): PracticeSpec<K> => ({
  normal: RANGES[lang][band],
  steep: RANGES[lang][band],
  where: (d) => validRound(roundOf(d, band, lang)),
});

/** One spec per language and band; within one, `normal` and `steep` are the same ranges. */
export const PRACTICE: PerLang<Readonly<Record<Band, PracticeSpec<K>>>> = {
  de: { normal: spec("de", "normal"), steep: spec("de", "steep") },
  tr: { normal: spec("tr", "normal"), steep: spec("tr", "steep") },
};

/**
 * Which slip KI-tty may write in this round, or null (script section 3). Normal: "the rest stays", German only on a
 * price with 50 Rappen. Steep: "the rest stays", Turkish "digit by digit" with a 50 lira note. A slip that equals the
 * price or the answer, or reaches the note, gives no claim (Fr. 10.50, 105 lira).
 */
export function claimKind(r: Round, band: Band, lang: Lang): "rest" | "digits" | null {
  const answer = r.note - r.price;
  const ok = (s: number) => s !== answer && s !== r.price && s > 0 && s < r.note;
  if (band === "steep" && lang === "tr" && r.note === 5000) return ok(digitByDigit(r.note, r.price)) ? "digits" : null;
  if (band === "normal" && lang === "de" && r.price % 100 !== 50) return null;
  return ok(restStays(r.note, r.price, lang)) ? "rest" : null;
}

/** The amount on KI-tty's slip for a claim kind. */
export function slipOf(r: Round, claim: "rest" | "digits"): number {
  return claim === "rest" ? restStays(r.note, r.price, r.lang) : digitByDigit(r.note, r.price);
}

/** A round in play: the drawn round, whether KI-tty's slip is right this time, the stops reached and the tray. */
export interface RoundState {
  readonly round: Round;
  readonly right: boolean;
  readonly reached: readonly number[];
  readonly tray: Stacks;
  /** The round in the other language this one was carried over from (`relang`), so the way back gives it again. */
  readonly kept?: Round;
}

/** Where she stands: the last landing, else the price. */
export const atOf = (s: RoundState): number => s.reached[s.reached.length - 1] ?? s.round.price;

/** A landing at `v`: the stop is reached and the jump's change lies in the tray. */
export function land(s: RoundState, v: number): RoundState {
  const jump = v - atOf(s);
  const tray = changePieces(jump, s.round.lang).reduce<Stacks>((t, p) => addPiece(t, pieceKey(p)), s.tray);
  return { ...s, reached: [...s.reached, v], tray };
}

const same = (a: Round, b: Round | null) => b !== null && a.price === b.price && a.note === b.note && a.lang === b.lang && a.band === b.band;

function draw(band: Band, lang: Lang, keep: (r: Round) => boolean, previous: Round | null): Round {
  const where = (d: Draw<K>) => {
    const r = roundOf(d, band, lang);
    return validRound(r) && keep(r);
  };
  const d = drawNumbers(RANGES[lang][band], (n) => where(n) && !same(roundOf(n, band, lang), previous));
  return roundOf(d, band, lang);
}

/**
 * A new round. `solo`: the first round after "Jetzt üben" or a band switch, which she counts alone (script section 3).
 * Otherwise `claimRound()` decides whether KI-tty writes a slip, and inside such a round `kittyRight()` whether it is right.
 */
export function drawRound(band: Band, lang: Lang, previous: Round | null, solo: boolean, rand: () => number = Math.random): RoundState {
  const base = draw(band, lang, () => true, previous);
  const claim = solo || !claimRound(rand) ? null : claimKind(base, band, lang);
  return { round: { ...base, claim }, right: claim !== null && kittyRight(undefined, rand), reached: [], tray: {} };
}

/**
 * The same round in the other language (Review Focus 1, B2): it keeps its band and whether it carries KI-tty's slip (and
 * whether that slip is right). The amounts follow the times-ten link where it lands in the other language's range
 * (Fr. 13.50 and 135 lira): then her stops come along times ten and the tray holds the same jumps in the other money,
 * so her round goes on. Else the round draws anew in that range and starts empty: her stops were in the old money and
 * have no place on the new line (every steep round, whose notes differ per language). The round it came from stays
 * beside it (`kept`), the way money-point keeps both languages' draws, so switching back gives the same round again
 * (Fr. 7.00 to tr and back stays Fr. 7.00), with her stops when it was the times-ten image.
 */
export function relang(s: RoundState, lang: Lang): RoundState {
  const { round } = s;
  if (round.lang === lang) return s;
  const wantClaim = round.claim !== null;
  const keep = (r: Round) => !wantClaim || claimKind(r, r.band, lang) !== null;
  const f = (v: number) => (lang === "tr" ? v * 10 : v / 10);
  const mapped: Round = { price: f(round.price), note: f(round.note), band: round.band, lang, claim: null };
  const back = s.kept && s.kept.lang === lang ? s.kept : null;
  const image = back ? back.price === mapped.price && back.note === mapped.note : validRound(mapped) && keep(mapped);
  if (image) {
    const next = back ?? { ...mapped, claim: wantClaim ? claimKind(mapped, mapped.band, lang) : null };
    return s.reached.reduce<RoundState>((acc, v) => land(acc, f(v)), { round: next, right: s.right, reached: [], tray: {}, kept: round });
  }
  if (back) return { round: back, right: s.right, reached: [], tray: {}, kept: round };
  const next = draw(round.band, lang, keep, null);
  const claim = wantClaim ? claimKind(next, next.band, lang) : null;
  return { round: { ...next, claim }, right: s.right, reached: [], tray: {}, kept: round };
}

/** The options of a round's total question: the answer, one likely slip (`mistakeFor`) and fillers of the same digit
 *  count, in the round's money steps, the answer's place drawn under key "b02.p". */
export function totalOptions(r: Round, rand: () => number = Math.random): number[] {
  const unit = unitOf(r);
  const answer = r.note - r.price;
  const { lo, hi } = digitBounds(answer, r, unit);
  const m = mistakeFor(r, rand);
  return answerOptions(answer / unit, m === null ? [] : [m / unit], { key: "b02.p", min: lo, max: hi, rand }).map((n) => n * unit);
}

/** Step 7's total: 6.40 and the slip 7.60 (TR 64 and 76 lira), fillers in 10 Rappen or 1 lira steps, so every option is
 *  money she could be given and all have the same digit count. */
export function comicOptions(lang: Lang, rand: () => number = Math.random): number[] {
  const unit = lang === "tr" ? 100 : 10;
  return answerOptions(64, [76], { key: "b02.comic", min: 10, max: 99, rand }).map((n) => n * unit);
}
