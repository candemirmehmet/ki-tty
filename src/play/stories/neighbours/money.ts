// X01: the money street without pictures. Amounts are in units of 10 Rappen (10 kuruş), so the street's four
// digits are the neighbours digits: 305 is Fr. 30.50. Pure: the test and text.ts load it in Node.
import { PIECES } from "../../kit/money-math.ts";
import type { Lang } from "../../kit/types.ts";
import type { MoneyPiece, PerLang } from "../../kit/money-math.ts";
import { carryInfo, digits, width } from "./logic.ts";

const real = (lang: Lang, kind: MoneyPiece["kind"], value: number): MoneyPiece => {
  const p = PIECES[lang].find((x) => x.kind === kind && x.value === value);
  if (!p) throw new Error(`neighbours: no ${kind} of ${value} in ${lang}`);
  return p;
};
const street = (lang: Lang): readonly MoneyPiece[] => [real(lang, "coin", 10), real(lang, "coin", 100), real(lang, "note", 1000), real(lang, "note", 10000)];

/** Place 0 to 3: 10 Rp., 1 Fr., 10 Fr., 100 Fr. (10 kuruş, 1 TL, 10 TL, 100 TL). There is no 1000 TL note, so the
 *  street ends at the 100 note and the Rappen house is the fourth place. */
export const HOUSES: PerLang<readonly MoneyPiece[]> = { de: street("de"), tr: street("tr") };

export const MONEY_PER_ROW = [5, 5, 4, 4] as const;

/** `MoneyPic` size per place that draws each coin 18 px wide (its scale floor and real diameter) and each note 23 x 13. */
export const PIC_SIZE: PerLang<readonly number[]> = { de: [26, 24, 13, 13], tr: [26, 19, 13, 13] };
const BOX = [
  { w: 18, h: 18 },
  { w: 18, h: 18 },
  { w: 23, h: 13 },
  { w: 23, h: 13 },
] as const;
// The house body (art.tsx LOOK): 132 px wide and 136 high, 3 px border (none on top), 6 px padding.
const INNER_W = 132 - 2 * 3 - 2 * 6;
const INNER_H = 136 - 3 - 2 * 6;
const GAP = 3;
const FLEX_GAP = 4;
const FRAME = 8;

function block(n: number, cols: number, w: number, h: number): { w: number; h: number } {
  const c = Math.min(cols, n);
  const rows = Math.ceil(n / cols);
  return { w: c * w + (c - 1) * GAP, h: rows * h + (rows - 1) * GAP };
}

/** Whether n pieces of a place fit the house body: the first ten in their dashed frame, the rest beside or under it. */
export function fitsHouse(place: 0 | 1 | 2 | 3, n: number): boolean {
  if (n <= 0) return true;
  const cols = MONEY_PER_ROW[place];
  const { w, h } = BOX[place];
  if (n < 10) {
    const b = block(n, cols, w, h);
    return b.w <= INNER_W && b.h <= INNER_H;
  }
  const ten = block(10, cols, w, h);
  const framed = { w: ten.w + FRAME, h: ten.h + FRAME };
  const rest = n > 10 ? block(n - 10, cols, w, h) : { w: 0, h: 0 };
  if (framed.w > INNER_W || rest.w > INNER_W) return false;
  const side = rest.w > 0 && framed.w + FLEX_GAP + rest.w <= INNER_W;
  const height = side ? Math.max(framed.h, rest.h) : framed.h + (rest.h > 0 ? FLEX_GAP + rest.h : 0);
  return height <= INNER_H;
}

/** The two fixed claim rounds: the Zehnerhaus keeps its note (normal), the empty houses keep ten (steep). */
export const FIXED = {
  normal: { a: 305, b: 178, card: 227, right: 127 },
  steep: { a: 1001, b: 999, card: 112, right: 2 },
} as const;

/** What a − b does in the houses: for each exchange the house that gives a piece, and the empty houses it passes. */
function exchanges(a: number, b: number): { lender: number; passed: number[] }[] {
  const h = digits(a);
  const bd = digits(b);
  const out: { lender: number; passed: number[] }[] = [];
  for (let i = 0; i < h.length; i++) {
    if ((h[i] ?? 0) >= (bd[i] ?? 0)) continue;
    let j = i + 1;
    const passed: number[] = [];
    while (j < h.length - 1 && (h[j] ?? 0) === 0) passed.push(j++);
    out.push({ lender: j, passed });
    h[j] = (h[j] ?? 0) - 1;
    for (const p of passed) h[p] = 9;
    h[i] = (h[i] ?? 0) + 10;
  }
  return out;
}

/**
 * KI-tty's slip for a random card. Minus: an exchange through an empty house, and every empty house keeps all ten
 * (the steep slip); else the leftmost house that gives keeps its piece (the normal slip). Plus: the first exchanged
 * piece never reaches the neighbour. Null when the sum has no exchange.
 */
export function slipFor(a: number, b: number, op: "+" | "-"): number | null {
  if (op === "+") {
    if (carryInfo(a, b).n === 0) return null;
    const da = digits(a);
    const db = digits(b);
    let c = 0;
    for (let i = 0; i < da.length; i++) {
      if ((da[i] ?? 0) + (db[i] ?? 0) + c >= 10) {
        const slip = a + b - 10 ** (i + 1);
        return slip > 0 ? slip : null;
      }
      c = 0;
    }
    return null;
  }
  if (a <= b) return null;
  const ex = exchanges(a, b);
  if (ex.length === 0) return null;
  const passed = ex.flatMap((e) => e.passed);
  const right = a - b;
  if (passed.length > 0) return right + passed.reduce((s, p) => s + 10 ** p, 0);
  return right + 10 ** Math.max(...ex.map((e) => e.lender));
}

/** A card shows only with as many digits as the right result, so its length gives nothing away; a fixed card always. */
export function cardShown(card: number, right: number, fixed: boolean): boolean {
  return fixed || width(card) === width(right);
}
