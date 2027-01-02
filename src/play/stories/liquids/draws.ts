// Pure parts of the liquids story: the containers and their volumes, the pours, the practice draws and their
// options. No React and no text values: the node tests and voice:cues load it. Every amount is counted in small
// glasses (1 glass = 1 dl = 100 ml), so a language switch changes only the labels, never a level or a round.
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import type { Lang } from "../../kit/types.ts";

/** The big jug and the measuring jug: 0 to 10 small glasses, a line for each (10 dl = 1 l). */
export const JUG = { from: 0, to: 10, step: 1 } as const;
/** The bottle holds half a litre: 5 small glasses. */
export const BOTTLE = 5;

// ---- Containers ----------------------------------------------------------------------------------------------

export type CupId = "tallGlass" | "bowl" | "wideBowl" | "vase" | "cup" | "pitcher" | "thinBottle" | "jar";

/**
 * Each container as an upright cylinder in model units: inner width `w` and height `h`. Its volume in small glasses
 * is w * w * h / VOL_K, so the picture holds what the story says (the check must teach the right thing). A board
 * draws every container of a pair with one scale.
 */
export const VOL_K = 64_000;
export const CUPS: Readonly<Record<CupId, { readonly w: number; readonly h: number; readonly dl: number }>> = {
  tallGlass: { w: 40, h: 80, dl: 2 },
  bowl: { w: 80, h: 30, dl: 3 },
  wideBowl: { w: 80, h: 40, dl: 4 },
  vase: { w: 64, h: 94, dl: 6 },
  cup: { w: 64, h: 31, dl: 2 },
  pitcher: { w: 64, h: 125, dl: 8 },
  thinBottle: { w: 40, h: 200, dl: 5 },
  jar: { w: 100, h: 32, dl: 5 },
};

/** The volume the picture holds, in small glasses. */
export function cupVolume(id: CupId): number {
  const c = CUPS[id];
  return (c.w * c.w * c.h) / VOL_K;
}

export type Truth = "more" | "less" | "same";
export type PairId = "vaseCup" | "pitcherBowl" | "glassBowl" | "bottleJar";

/** KI-tty's claim "the taller one holds more", on pairs of two containers: `tall` is always the taller picture. */
export const PAIRS: Readonly<Record<PairId, { readonly tall: CupId; readonly low: CupId; readonly truth: Truth }>> = {
  vaseCup: { tall: "vase", low: "cup", truth: "more" },
  pitcherBowl: { tall: "pitcher", low: "bowl", truth: "more" },
  glassBowl: { tall: "tallGlass", low: "wideBowl", truth: "less" },
  bottleJar: { tall: "thinBottle", low: "jar", truth: "same" },
};
const PAIR_IDS = Object.keys(PAIRS) as PairId[];

/** A pair for a claim: one where the claim holds when KI-tty is right, else one where it fails; never `last` when another fits. */
export function pairFor(right: boolean, last: PairId | null, rand: () => number = Math.random): PairId {
  const fit = PAIR_IDS.filter((id) => (PAIRS[id].truth === "more") === right);
  const fresh = fit.filter((id) => id !== last);
  const from = fresh.length > 0 ? fresh : fit;
  return from[Math.floor(rand() * from.length)] ?? "vaseCup";
}

// ---- Pours ---------------------------------------------------------------------------------------------------

/** What is in a jug: the pours in order, each in small glasses (1 a glass, 5 the bottle). */
export type Pours = readonly number[];

export function levelOf(p: Pours): number {
  return p.reduce((s, v) => s + v, 0);
}

/** One more pour, or null when it would run over the top line. Over the arrow is fine: she sees it and takes back. */
export function pour(p: Pours, v: number, cap: number = JUG.to): Pours | null {
  return levelOf(p) + v > cap ? null : [...p, v];
}

/** A tap on the jug: the last pour comes back. */
export function takeBack(p: Pours): { readonly pours: Pours; readonly back: number | null } {
  if (p.length === 0) return { pours: p, back: null };
  return { pours: p.slice(0, -1), back: p[p.length - 1] ?? null };
}

// ---- Practice ------------------------------------------------------------------------------------------------

/**
 * Normal kinds: 0 fill to the arrow (n), 1 read the jug (n), 2 KI-tty's tall claim. Steep: 0 one litre and some dl
 * in dl (n = 11 to 19), 1 glasses to ml (a), 2 which is more (a, b). Never n = 5 in normal (one bottle would make
 * the fill a label read); steep never a round ten and never a = b.
 */
export type PKey = "kind" | "n" | "a" | "b";
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { kind: [0, 2], n: [2, 9], a: [1, 1], b: [1, 1] },
  steep: { kind: [0, 2], n: [11, 19], a: [2, 9], b: [2, 9] },
  where: (d, band) => (band === "normal" ? d.n !== 5 : d.n % 10 !== 0 && d.a !== d.b),
};

export type RoundKind = "fill" | "read" | "tall" | "two" | "ml" | "more";
export type Unit = "l" | "dl" | "ml";
/** One side of a "which is more" round: an amount in its unit. */
export interface Side {
  readonly n: number;
  readonly unit: Unit;
}
const ML: Readonly<Record<Unit, number>> = { l: 1000, dl: 100, ml: 1 };
export const inMl = (s: Side): number => s.n * ML[s.unit];

/** One practice round: what was drawn (a language switch keeps all of it). */
export interface LqRound {
  readonly kind: RoundKind;
  /** fill: the arrow; read: the level; two: the whole amount in dl; ml: the glasses. */
  readonly n: number;
  /** tall: the pair and whether KI-tty's claim holds. */
  readonly pair: PairId;
  readonly truth: boolean;
  /** more: the two sides, left first. */
  readonly left: Side;
  readonly right: Side;
}

const BLANK = { n: 0, pair: "vaseCup", truth: true, left: { n: 0, unit: "dl" }, right: { n: 0, unit: "dl" } } as const;

/**
 * The round for a draw. `lang` picks the "which is more" variant (Turkish has no dl: 1 L against mL only); `same`
 * asks for the 1 l against 10 dl variant (sameTurn). `right` is KI-tty's claim truth (kittyRight), `last` the
 * previous claim pair. Against 1 l the other side is a (2 to 9 dl) or, for an even n, n (12 to 18 dl), so the
 * litre side wins only about half the time: the unit alone never gives the answer.
 */
export function makeRound(d: Draw<PKey>, band: Band, lang: Lang, o: { right?: boolean; last?: PairId | null; same?: boolean; rand?: () => number } = {}): LqRound {
  if (band === "normal") {
    if (d.kind === 0) return { ...BLANK, kind: "fill", n: d.n };
    if (d.kind === 1) return { ...BLANK, kind: "read", n: d.n };
    const right = o.right ?? true;
    const pair = pairFor(right, o.last ?? null, o.rand);
    return { ...BLANK, kind: "tall", pair, truth: PAIRS[pair].truth === "more" };
  }
  if (d.kind === 0) return { ...BLANK, kind: "two", n: d.n };
  if (d.kind === 1) return { ...BLANK, kind: "ml", n: d.a };
  let pair: [Side, Side];
  if (o.same) pair = [{ n: 1, unit: "l" }, { n: 10, unit: "dl" }];
  else if (lang === "tr" || (d.a + d.b) % 2 === 0) pair = [{ n: 1, unit: "l" }, { n: d.n % 2 === 0 ? d.n : d.a, unit: "dl" }];
  else pair = [{ n: d.a, unit: "dl" }, { n: 100 * d.b, unit: "ml" }];
  const [x, y] = d.b % 2 === 0 ? pair : [pair[1], pair[0]];
  return { ...BLANK, kind: "more", left: x, right: y };
}

/** The right answer of a number round: read in glasses, two in dl (glasses), ml in ml. */
export function answerOf(r: LqRound): number {
  return r.kind === "ml" ? 100 * r.n : r.n;
}

/** Her likely slips, first slip first. */
export function slipsOf(r: LqRound): number[] {
  switch (r.kind) {
    // Counting from the first line instead of the bottom: one short.
    case "read":
      return [r.n - 1];
    // 1 l 3 dl: the litre forgotten as 10 (4), or taken as 100 glasses (103), KI-tty's own slip of the guess step.
    case "two":
      return [r.n - 10 + 1, 100 + r.n - 10];
    // 3 glasses: 30 or 3000 ml.
    case "ml":
      return [10 * r.n, 1000 * r.n];
    default:
      return [];
  }
}

export function optionsOf(r: LqRound, rand?: () => number): number[] {
  return answerOptions(answerOf(r), slipsOf(r), { key: `liquids.${r.kind}`, count: 3, min: 1, rand });
}

/** The "which is more" answer: the side with more, or same. */
export function moreOf(r: LqRound): "left" | "right" | "same" {
  const a = inMl(r.left);
  const b = inMl(r.right);
  return a === b ? "same" : a > b ? "left" : "right";
}

/** Whether this "which is more" round shows 1 l against 10 dl: now and then (p), never after a `last` one. */
export function sameTurn(last: boolean, p = 0.3, rand: () => number = Math.random): boolean {
  return !last && rand() < p;
}

// ---- The story's fixed amounts -------------------------------------------------------------------------------

/** Step 2: the tall glass holds 2, the bowl 3 small glasses. */
export const TALL_PAIR = { tall: "tallGlass", low: "bowl" } as const satisfies Readonly<Record<"tall" | "low", CupId>>;
/** Example 1: Mama needs 3 dl of milk. */
export const EX1_TARGET = 3;
/** Example 2: her drink bottle, a prediction first, never judged. */
export const EX2_GUESSES: readonly number[] = [2, 5, 8, 10];
export function ex2Amount(rand: () => number = Math.random): number {
  return 3 + Math.floor(rand() * 6);
}
