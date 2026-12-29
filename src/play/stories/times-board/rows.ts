// The numbers of P01's practice: in and out pools per row, her likely slips, and the steep B pairs. Pure, so tests load it in node.
import { at } from "../../kit/at.ts";
import type { Band } from "../../kit/practice.ts";

/** Normal stays inside the Einmaleins (10 x r, teacher M3); steep goes up to 99 on purpose. */
const top = (r: number, band: Band): number => (band === "normal" ? 10 * r : 99);

/** 4r, 5r, ... up to the band's top. r, 2r and 3r are the three coloured hops, so they never count. */
export function inPool(r: number, band: Band): number[] {
  const out: number[] = [];
  for (let k = 4; k * r <= top(r, band); k++) out.push(k * r);
  return out;
}

/** 3r + 1 to the band's top, without the row's own numbers. */
export function outPool(r: number, band: Band): number[] {
  const out: number[] = [];
  for (let n = 3 * r + 1; n <= top(r, band); n++) if (n % r !== 0) out.push(n);
  return out;
}

/** Out numbers she would take for the row's: a neighbour of a row number; for 4 and 8 a 2 row number; for 6 a 3 row number. */
export function slipsOut(r: number): number[] {
  return outPool(r, "steep").filter((n) => {
    if ((n + 1) % r === 0 || (n - 1) % r === 0) return true;
    if (r === 4 || r === 8) return n % 2 === 0;
    if (r === 6) return n % 3 === 0;
    return false;
  });
}

export interface Pair {
  /** The smaller row, the one she looks for. */
  readonly a: number;
  /** The bigger row, painted on the board. */
  readonly b: number;
  /** The least common multiple. */
  readonly L: number;
  /** The last number of the line that holds 3L: the board is open up to here. */
  readonly open: number;
  readonly both: readonly [number, number, number];
  readonly right: number;
  /** 3L + a, 3L + b: one row's next number after the third. */
  readonly below: readonly [number, number];
  /** 4L + a, 4L + b: one row's next number after the answer. */
  readonly above: readonly [number, number];
}

const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));

function pair(a: number, b: number): Pair {
  const L = (a * b) / gcd(a, b);
  return {
    a,
    b,
    L,
    open: Math.ceil((3 * L) / 10) * 10,
    both: [L, 2 * L, 3 * L],
    right: 4 * L,
    below: [3 * L + a, 3 * L + b],
    above: [4 * L + a, 4 * L + b],
  };
}

/** (3,7) and (6,9) stand for (3,8) and (6,8): with 4L = 96 nothing fits above the answer (teacher M4). */
/** Steep B pair i, checked (a round's `pair` is always an index into PAIRS). */
export const pairAt = (i: number): Pair => at(PAIRS, i, "PAIRS");

export const PAIRS: readonly Pair[] = [
  pair(2, 3),
  pair(2, 5),
  pair(2, 7),
  pair(2, 9),
  pair(3, 4),
  pair(3, 5),
  pair(3, 7),
  pair(4, 5),
  pair(4, 6),
  pair(6, 9),
];
