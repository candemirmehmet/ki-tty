// Pure parts of the balance story, loaded by the node tests: no React, no text.ts values, type-only kit imports
// apart from answerOptions.
import { answerOptions, claimRound } from "../../kit/practice.ts";
import type { Draw, PracticeSpec } from "../../kit/practice.ts";
import type { FruitKind } from "./text.ts";

/** A balance puzzle: lb boxes and li fruit on the left, rb boxes and ri fruit on the right, h in a box. */
export interface Cfg {
  readonly lb: number;
  readonly li: number;
  readonly rb: number;
  readonly ri: number;
  readonly h: number;
  readonly fruit: FruitKind;
}

/** The main scene: a box and 3 apples against 7 apples; KI-tty says 7. */
export const MAIN: Cfg = { lb: 1, li: 3, rb: 0, ri: 7, h: 4, fruit: "apple" };

/**
 * h is the hidden number, a what lies beside the boxes, f the fruit. k is the shape:
 * 0 one box (normal), 1 two boxes plus something, 2 a box on both sides, 3 three boxes plus something (all "Steiler").
 */
export type PKey = "h" | "a" | "k" | "f";
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { h: [1, 12], a: [1, 9], k: [0, 0], f: [0, 1] },
  steep: { h: [2, 8], a: [1, 7], k: [1, 3], f: [0, 1] },
  where: (n) => (n.k === 0 ? n.h + n.a <= 20 : n.k === 1 ? 2 * n.h + n.a <= 20 : n.k === 3 ? 3 * n.h + n.a <= 20 : n.h + n.a <= 15),
};

export function cfgOf(n: Draw<PKey>): Cfg {
  const fruit = n.f === 1 ? "pear" : "apple";
  if (n.k === 1) return { lb: 2, li: n.a, rb: 0, ri: 2 * n.h + n.a, h: n.h, fruit };
  if (n.k === 3) return { lb: 3, li: n.a, rb: 0, ri: 3 * n.h + n.a, h: n.h, fruit };
  if (n.k === 2) return { lb: 2, li: n.a, rb: 1, ri: n.h + n.a, h: n.h, fruit };
  return { lb: 1, li: n.a, rb: 0, ri: n.h + n.a, h: n.h, fruit };
}

/**
 * Her real slips for "what is in the box?": both boxes together (ri - li, equal to h with one box, then dropped),
 * what lay in the right pan at the start (ri), and that plus what lay beside the box (ri + li).
 */
export function boxMistakes(c: Cfg): number[] {
  return [c.ri - c.li, c.ri, c.ri + c.li];
}

/** The numbers she picks from once the box stands alone: the hidden number and her slips, from 1. */
export function boxOptions(c: Cfg, rand?: () => number): number[] {
  return answerOptions(c.h, boxMistakes(c), { count: 3, key: "balance-box", min: 1, rand });
}

/** The main scene's numbers: 4, KI-tty's 7, 7 and 3 together, and a neighbour of 4. */
export function mainOptions(rand?: () => number): number[] {
  return answerOptions(MAIN.h, [MAIN.ri, MAIN.ri + MAIN.li], { count: 4, key: "balance-main", min: 2, rand });
}

/** The key of the line KI-tty says when the box stands alone, and again after a wrong number: it names no number. */
export function askLine(shared: boolean): "shared" | "alone" {
  return shared ? "shared" : "alone";
}

/** The key of the line after a wrong number in the main scene: 7 and 10 are named slips, any other number hears a line without one. */
export function mainWrongLine(n: number): "gentle7" | "gentle10" | "helpDecide" {
  if (n === MAIN.ri) return "gentle7";
  if (n === MAIN.ri + MAIN.li) return "gentle10";
  return "helpDecide";
}

/** KI-tty's slip in her riddle: apples taken from the left pan only, or a miscount after a right solve. */
export type RiddleSlip = "left" | "count";

export function riddleSlip(rand: () => number = Math.random): RiddleSlip {
  return rand() < 0.5 ? "left" : "count";
}

/** The number KI-tty says for her riddle (h in the box, a beside it): h when right, else her slip's number, never h. */
export function riddleSay(h: number, a: number, right: boolean, slip: RiddleSlip, rand: () => number = Math.random): number {
  if (right) return h;
  if (slip === "left") return h + a;
  return h >= 2 && rand() < 0.5 ? h - 1 : h + 1;
}

/** Whether a practice round is a riddle: never the first after she comes into practice, so she solves one scale first. */
export function isRiddleRound(roundIndex: number, rand: () => number = Math.random): boolean {
  return roundIndex > 0 && claimRound(rand);
}

/** Each practice round's kind (true: riddle) and the round she came into practice with. */
export interface RoundKinds {
  readonly riddle: ReadonlyMap<number, boolean>;
  readonly entry: number;
}
export const NO_ROUNDS: RoundKinds = { riddle: new Map(), entry: 0 };

/** Pure, so it can run as a state updater: draw `riddle` in the handler, never in here or in render. */
export function withRound(k: RoundKinds, round: number, riddle: boolean, fresh: boolean): RoundKinds {
  return { riddle: new Map(k.riddle).set(round, riddle), entry: fresh ? round : k.entry };
}

/** Whether `round` is a riddle with no riddle before it. */
export function firstRiddle(k: RoundKinds, round: number): boolean {
  return k.riddle.get(round) === true && ![...k.riddle].some(([n, r]) => r && n < round);
}
