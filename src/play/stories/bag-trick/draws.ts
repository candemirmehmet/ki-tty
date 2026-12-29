// Pure draws and options for the bag trick: the practice bands, a round's board, and every number row with a
// right answer. No React and no text here, so the test loads in node.
import type { Who } from "../../kit/art.tsx";
import { at } from "../../kit/at.ts";
import { answerOptions } from "../../kit/practice.ts";
import type { Draw, PracticeSpec } from "../../kit/practice.ts";
import { unitsFor } from "./trick.ts";
import type { Cfg } from "./trick.ts";

// kind 0 normal; Steiler: 1 the tripling trick, 2 the reading trick, 3 the contrast (the bag stays).
// k is one share of the add-amount (the end of the trick), s the person's secret number.
export type K = "kind" | "k" | "s" | "who";
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 0], k: [2, 10], s: [4, 20], who: [0, 3] },
  // Raw draws: specOf folds k and s into each kind's own range, so the three kinds come up equally often
  // (a `where` filter made the reading trick two rounds in three).
  steep: { kind: [1, 3], k: [0, 11], s: [0, 119], who: [0, 3] },
};

/** Each Steiler kind's range: [k min, k count, s min, s count]. Triple k 2 to 3, s 4 to 15; read s 10 to 40; contrast s 3 to 12. */
export const STEEP: Readonly<Record<number, readonly [number, number, number, number]>> = { 1: [2, 2, 4, 12], 2: [2, 4, 10, 31], 3: [2, 4, 3, 10] };

export type Kind = "normal" | "triple" | "read" | "contrast";
export interface RoundSpec {
  readonly kind: Kind;
  readonly who: Who;
  readonly s: number;
  /** One share; ignored while she still chooses the add card (example A). */
  readonly k: number;
  /** Example A: she chooses the add card first. */
  readonly choose?: boolean;
}

const WHO: readonly Who[] = ["papa", "mama", "dede", "babaanne"];
const KINDS: readonly Kind[] = ["normal", "triple", "read", "contrast"];

export function specOf(d: Draw<K>): RoundSpec {
  const r = STEEP[d.kind];
  const kind = at(KINDS, d.kind, "kind");
  const who = at(WHO, d.who, "who");
  if (!r) return { kind, who, s: d.s, k: d.k };
  return { kind, who, k: r[0] + (d.k % r[1]), s: r[2] + (d.s % r[3]) };
}

/** The add card of a drawn round: one share per row. */
export const addOf = (spec: RoundSpec): number => (spec.kind === "triple" ? 3 : 2) * spec.k;

/** A round's board. Add 10 in two rows comes as two Fuenferpaeckli, as in the bag step (fewer drags). */
export function cfgOf(kind: Kind, s: number, add: number): Cfg {
  const copies = kind === "triple" ? 2 : 1;
  return { open: false, n: s, copies, add, units: unitsFor(add, copies + 1, true), last: kind === "read" ? "read" : kind === "contrast" ? "addOwn" : "away" };
}

/**
 * The tip row: the share, the whole add card (her likely slip), and 5 (Papa's end) only where the add card is 10
 * and 5 is not the share. Neighbours fill up to four.
 */
export function tipOptions(share: number, add: number, rand?: () => number): number[] {
  const slips = add === 10 && share !== 5 ? [add, 5] : [add];
  return answerOptions(share, slips, { count: 4, key: "bag-tip", min: 1, rand });
}

/** The line after a wrong tip (Review Focus 5): the add card and 5 have their own; any other number hears one that names none. */
export type TipLine = "tipRight" | "tipThird" | "tipAll" | "tipFive" | "tipOther";
export function tipLine(kind: Kind, tip: number, share: number, add: number): TipLine {
  if (tip === share) return "tipRight";
  if (kind === "triple") return "tipThird";
  return tip === add ? "tipAll" : tip === 5 ? "tipFive" : "tipOther";
}

/** The reading trick: the secret, what the person said, and said plus a share. */
export function readOptions(s: number, said: number, share: number, rand?: () => number): number[] {
  return answerOptions(s, [said, said + share], { count: 4, key: "bag-read", min: 1, rand });
}

/**
 * The line after a wrong pick in the reading trick: readOther speaks of the bag with the row, so only
 * what the person said hears it; said plus a share and the neighbours hear helpReadPickTail, which names no number.
 */
export const readLine = (n: number, said: number): "readOther" | "helpReadPickTail" => (n === said ? "readOther" : "helpReadPickTail");

/** Example B, Opa's purse (35, add 6 Franken): the end is 3. */
export function exBOptions(rand?: () => number): number[] {
  return answerOptions(3, [6, 12, 5], { count: 4, key: "bag-exB", min: 1, rand });
}

/** Example C, Oma thinks 100 (add 10): the end is 5. */
export function exCOptions(rand?: () => number): number[] {
  return answerOptions(5, [100, 105, 10, 50], { count: 4, key: "bag-exC", min: 1, rand });
}

/** The line after a wrong pick in example C: 100 and 105 have their own, the rest names no number of hers. */
export const exCLine = (n: number): "exC100" | "exC105" | "exCOther" => (n === 100 ? "exC100" : n === 105 ? "exC105" : "exCOther");
