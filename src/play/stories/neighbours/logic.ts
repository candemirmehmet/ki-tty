// The neighbours story without pictures: digits, the column steps and the practice rules.
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import { drawNumbers } from "../../kit/practice.ts";

export type Op = "+" | "−";
export const HOUSES = 4;

/** The four digits of n, ones first. */
export function digits(n: number): number[] {
  return Array.from({ length: HOUSES }, (_, i) => Math.floor(n / 10 ** i) % 10);
}

/** How many digits n has (0 has one). */
export function width(n: number): number {
  return Math.max(1, String(Math.abs(n)).length);
}

export const get = (xs: readonly number[], i: number): number => xs[i] ?? 0;

export type Phase =
  | { readonly k: "bring" }
  | { readonly k: "bundle" }
  | { readonly k: "carry" }
  | { readonly k: "borrow"; readonly from: number }
  | { readonly k: "open"; readonly at: number }
  | { readonly k: "pay" }
  | { readonly k: "digit" }
  | { readonly k: "done" };

export interface Sum {
  readonly a: number;
  readonly b: number;
  readonly op: Op;
  readonly bd: readonly number[];
  readonly result: number;
  /** Columns she works through. */
  readonly ncols: number;
  /** Digits the result has: no leading zero is written. */
  readonly resLen: number;
}

/** `minLen` 2 in the money street: the Franken digit is always written (Fr. 0.20). */
export function makeSum(a: number, b: number, op: Op, minLen = 1): Sum {
  const result = op === "+" ? a + b : a - b;
  const resLen = Math.max(minLen, width(result));
  return { a, b, op, bd: digits(b), result, resLen, ncols: op === "+" ? resLen : width(a) };
}

export interface State {
  readonly cur: number;
  readonly h: readonly number[];
  readonly phase: Phase;
  readonly brought: readonly boolean[];
  readonly paid: readonly boolean[];
  readonly res: readonly (number | null)[];
  readonly carry: readonly number[];
  readonly marks: readonly (readonly number[])[];
  /** Columns passed without a digit because a 0 in front is not written. */
  readonly skipped: readonly number[];
}

export function startState(sum: Sum): State {
  const empty = Array.from({ length: HOUSES }, () => false);
  return settle(sum, {
    cur: 0,
    h: digits(sum.a),
    phase: { k: "digit" },
    brought: empty,
    paid: empty,
    res: Array.from({ length: HOUSES }, () => null),
    carry: Array.from({ length: HOUSES }, () => 0),
    marks: Array.from({ length: HOUSES }, () => []),
    skipped: [],
  });
}

/** The next thing to do in the current column, moving left past columns with nothing left to do. */
export function settle(sum: Sum, s: State): State {
  let cur = s.cur;
  const skipped: number[] = [];
  for (;;) {
    const base = { ...s, cur, skipped };
    if (cur >= sum.ncols) return { ...base, phase: { k: "done" } };
    const give = get(sum.bd, cur);
    const have = get(s.h, cur);
    if (sum.op === "+") {
      if (!s.brought[cur] && give > 0) return { ...base, phase: { k: "bring" } };
      if (have >= 10) return { ...base, phase: { k: "bundle" } };
      return { ...base, phase: { k: "digit" } };
    }
    // Only before paying: afterwards the house rightly holds less than it gave.
    if (!s.paid[cur] && have < give) {
      let from = cur + 1;
      while (from < HOUSES - 1 && get(s.h, from) === 0) from++;
      return { ...base, phase: { k: "borrow", from } };
    }
    if (!s.paid[cur] && give > 0) return { ...base, phase: { k: "pay" } };
    if (cur < sum.resLen) return { ...base, phase: { k: "digit" } };
    skipped.push(cur);
    cur++;
  }
}

export const setAt = <T>(xs: readonly T[], i: number, v: T): T[] => xs.map((x, j) => (j === i ? v : x));

/** Do the current phase: what her action (or the digit she writes) changes. */
export function advance(sum: Sum, s: State): State {
  const cur = s.cur;
  const ph = s.phase;
  const give = get(sum.bd, cur);
  switch (ph.k) {
    case "bring":
      return settle(sum, { ...s, h: setAt(s.h, cur, get(s.h, cur) + give), brought: setAt(s.brought, cur, true) });
    case "bundle":
      return { ...s, h: setAt(s.h, cur, get(s.h, cur) - 10), phase: { k: "carry" } };
    case "carry":
      return settle(sum, { ...s, h: setAt(s.h, cur + 1, get(s.h, cur + 1) + 1), carry: setAt(s.carry, cur + 1, 1) });
    case "borrow": {
      const left = get(s.h, ph.from) - 1;
      const marks = setAt(s.marks, ph.from, [...(s.marks[ph.from] ?? []), left]);
      return { ...s, h: setAt(s.h, ph.from, left), marks, phase: { k: "open", at: ph.from - 1 } };
    }
    case "open": {
      const now = get(s.h, ph.at) + 10;
      const marks = setAt(s.marks, ph.at, [...(s.marks[ph.at] ?? []), now]);
      return settle(sum, { ...s, h: setAt(s.h, ph.at, now), marks });
    }
    case "pay":
      return settle(sum, { ...s, h: setAt(s.h, cur, get(s.h, cur) - give), paid: setAt(s.paid, cur, true) });
    case "digit":
      return settle(sum, { ...s, res: setAt(s.res, cur, get(s.h, cur)), cur: cur + 1 });
    default:
      return s;
  }
}

/**
 * The same state seen in the other street, where only the written Franken digit differs (money writes it always:
 * 0.20, never .20). A waiting digit is placed again. A column passed without its digit is asked now; in the middle of
 * an exchange, or with the sum done, its digit is written for her (a passed column never changes again).
 */
export function restreet(sum: Sum, s: State): State {
  const gap = s.res.findIndex((r, c) => r === null && c < s.cur && c < sum.resLen);
  const k = s.phase.k;
  if (gap >= 0) {
    if (k === "bundle" || k === "carry" || k === "open" || k === "done") return { ...s, res: setAt(s.res, gap, get(s.h, gap)) };
    return settle(sum, { ...s, cur: gap });
  }
  return k === "digit" ? settle(sum, s) : s;
}

/** The sum worked to the end, as if she had done every step. */
export function solve(sum: Sum): State {
  let s = startState(sum);
  for (let i = 0; i < 200 && s.phase.k !== "done"; i++) s = advance(sum, s);
  return s;
}

/** Carries in a + b, and whether two follow each other (a chain). */
export function carryInfo(a: number, b: number): { n: number; chain: boolean } {
  const da = digits(a);
  const db = digits(b);
  let c = 0;
  let n = 0;
  let chain = false;
  for (let i = 0; i < HOUSES; i++) {
    const s = get(da, i) + get(db, i) + c;
    const next = s >= 10 ? 1 : 0;
    if (next && c) chain = true;
    n += next;
    c = next;
  }
  return { n, chain };
}

/** Borrows in a − b, and whether a house had to ask while it was empty (across a zero). */
export function borrowInfo(a: number, b: number): { n: number; acrossZero: boolean } {
  const da = digits(a);
  const db = digits(b);
  let c = 0;
  let n = 0;
  let acrossZero = false;
  for (let i = 0; i < HOUSES; i++) {
    if (c && get(da, i) === 0) acrossZero = true;
    const next = get(da, i) - c < get(db, i) ? 1 : 0;
    n += next;
    c = next;
  }
  return { n, acrossZero };
}

const hasZero = (n: number): boolean => digits(n).slice(0, width(n)).includes(0);

// Normal: three digits, one or two carries. Steep: four digits, two or more carries with a chain or a zero.
export const PLUS: PracticeSpec<"a" | "b"> = {
  normal: { a: [100, 899], b: [11, 899] },
  steep: { a: [1000, 8999], b: [1, 8999] },
  where: (n, band) => {
    const c = carryInfo(n.a, n.b);
    if (band === "normal") return n.a + n.b <= 999 && c.n >= 1 && c.n <= 2;
    return n.a + n.b <= 9999 && c.n >= 2 && (c.chain || hasZero(n.a) || hasZero(n.b));
  },
};

// Normal: three digits, one or two borrows, never across a zero. Steep: four digits, across a zero or three borrows.
export const MINUS: PracticeSpec<"a" | "b"> = {
  normal: { a: [200, 999], b: [11, 899] },
  steep: { a: [1000, 9999], b: [1, 8999] },
  where: (n, band) => {
    if (n.a <= n.b) return false;
    const r = borrowInfo(n.a, n.b);
    if (band === "normal") return r.n >= 1 && r.n <= 2 && !r.acrossZero;
    return r.acrossZero || r.n >= 3;
  },
};

// X01, the money street, in units of 10 Rappen (10 kuruş). Minus normal: Fr. 20.00 to 99.90, one or two exchanges,
// at least Fr. 1.00 left; steep: Fr. 100.00 to 999.90, two or more exchanges, one through an empty house.
export const MONEY_MINUS: PracticeSpec<"a" | "b"> = {
  normal: { a: [200, 999], b: [11, 989] },
  steep: { a: [1000, 9999], b: [100, 9998] },
  where: (n, band) => {
    const r = borrowInfo(n.a, n.b);
    if (band === "normal") return n.a - n.b >= 10 && r.n >= 1 && r.n <= 2;
    return n.a > n.b && r.acrossZero && r.n >= 2;
  },
};

/** Plus in the money street keeps the block street's rule. */
export const MONEY_PLUS: PracticeSpec<"a" | "b"> = { normal: PLUS.normal, steep: PLUS.steep, where: PLUS.where };

/**
 * One money round. Minus normal flips a coin first: an exchange through the empty Franken house comes in about half
 * the rounds, where the rule alone gives it in about one in sixteen.
 */
export function drawMoney(op: Op, band: Band, previous: Draw<"a" | "b"> | null, rand: () => number = Math.random): Draw<"a" | "b"> {
  const spec = op === "+" ? MONEY_PLUS : MONEY_MINUS;
  const where = spec.where ?? (() => true);
  if (op === "−" && band === "normal") {
    const across = rand() < 0.5;
    return drawNumbers(spec.normal, (n) => where(n, band) && borrowInfo(n.a, n.b).acrossZero === across, previous);
  }
  return drawNumbers(spec[band], (n) => where(n, band), previous);
}
