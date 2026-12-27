// Pure parts of the kitchen-scale story: Oma's weights, the fewest weights, the practice draws and options.
// No React and no text values: the node tests and voice:cues load it.
import { answerOptions } from "../../kit/practice.ts";
import type { PracticeSpec } from "../../kit/practice.ts";

/** Oma's box of weights in grams, biggest first: one kilo, and every multiple of 10 up to 1990 g. */
export const SET: readonly number[] = [1000, 500, 200, 200, 100, 50, 20, 20, 10];

export type WeightId = "w1000" | "w500" | "w200a" | "w200b" | "w100" | "w50" | "w20a" | "w20b" | "w10";
/** One id per weight of SET, in its order; the two 200 g and the two 20 g weights each get their own. */
export const WEIGHT_IDS: readonly WeightId[] = ["w1000", "w500", "w200a", "w200b", "w100", "w50", "w20a", "w20b", "w10"];
export const GRAMS_OF: Readonly<Record<WeightId, number>> = {
  w1000: 1000,
  w500: 500,
  w200a: 200,
  w200b: 200,
  w100: 100,
  w50: 50,
  w20a: 20,
  w20b: 20,
  w10: 10,
};

export const panGrams = (pan: readonly WeightId[]): number => pan.reduce((s, id) => s + GRAMS_OF[id], 0);

/** Pieces per digit 0 to 9 with one 5, two 2 and one 1 in each decade. */
const PER_DIGIT = [0, 1, 1, 2, 2, 1, 2, 2, 3, 3];

/** The fewest weights of SET that make `t` grams (10 to 1990, a multiple of 10). */
export function fewest(t: number): number {
  const tens = Math.floor(t / 10) % 10;
  const hundreds = Math.floor(t / 100) % 10;
  const thousands = Math.floor(t / 1000);
  return PER_DIGIT[tens] + PER_DIGIT[hundreds] + thousands;
}

/** Biggest first, each weight of `from` once: the weights for `t`, which are also the fewest (test). */
export function greedyIds(t: number, from: readonly WeightId[] = WEIGHT_IDS): WeightId[] {
  const out: WeightId[] = [];
  let left = t;
  for (const id of from) {
    if (GRAMS_OF[id] <= left) {
      out.push(id);
      left -= GRAMS_OF[id];
    }
  }
  if (left !== 0) throw new RangeError(`greedy: ${t} g cannot be laid`);
  return out;
}

export function greedy(t: number): number[] {
  return greedyIds(t).map((id) => GRAMS_OF[id]);
}

/** Screen text only: "750 g", "1300 g" (no thousands separator). */
export function grams(n: number): string {
  return `${n} g`;
}

/** Screen text only, from 1000 g: "1 kg 300 g", "1 kg"; below 1000 the same as grams. */
export function twoUnits(n: number): string {
  if (n < 1000) return grams(n);
  const kg = Math.floor(n / 1000);
  const g = n % 1000;
  return g === 0 ? `${kg} kg` : `${kg} kg ${g} g`;
}

/** What a weight shows: "1 kg", "500 g"; options of the kilo step also "2 kg" and "5 kg". */
export function face(n: number): string {
  return n >= 1000 && n % 1000 === 0 ? `${n / 1000} kg` : grams(n);
}

/**
 * normal: kind 0 and 1 weigh a Säckli of g * 50 grams, kind 2 is KI-tty's claim about the bigger thing.
 * steep: kind 0 fewest weights for t * 10 grams, kind 1 a kilo plus x * 50 grams to add up.
 * A weigh round never draws a weight that one weight lays (100, 200, 500, 1000 g): she would read a label.
 */
export type PKey = "kind" | "g" | "t" | "x";
const ONE_WEIGHT = new Set([100, 200, 500, 1000]);
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { kind: [0, 2], g: [2, 20], t: [11, 11], x: [1, 1] },
  steep: { kind: [0, 1], g: [3, 3], t: [11, 199], x: [1, 19] },
  where: (n, band) => (band === "normal" ? n.kind === 2 || !ONE_WEIGHT.has(n.g * 50) : (n.t * 10) % 100 !== 0 && fewest(n.t * 10) >= 3),
};

/** Her slips at the level scale: forgot the smallest weight in the pan, counted the biggest twice. In 10 g units. */
export function weighOptions(g: number, pan: readonly number[], rand?: () => number): number[] {
  const min = Math.min(...pan);
  const max = Math.max(...pan);
  return answerOptions(g / 10, [(g - min) / 10, (g + max) / 10], { key: "b04.weigh", count: 3, min: 5, rand }).map((n) => n * 10);
}

/** The kilo plus x: forgot the kilo (x), took the kilo for 100 g (100 + x). In 50 g units. */
export function convertOptions(x: number, rand?: () => number): number[] {
  return answerOptions((1000 + x) / 50, [x / 50, (100 + x) / 50], { key: "b04.convert", count: 3, min: 1, rand }).map((n) => n * 50);
}

/** The last places of 1 kg in the kilo choice, for the session. */
const kiloPlaces: number[] = [];

/**
 * The kilo choice: always 1 kg and 2 kg (two kg faces, so the unit gives nothing away), plus 5 kg or one small
 * weight. Shown smallest first, 1 kg stands first (with 5 kg) or in the middle; never the same place 3 times running.
 */
export function kiloOptions(rand: () => number = Math.random): number[] {
  let place = rand() < 0.5 ? 0 : 1;
  const n = kiloPlaces.length;
  if (n >= 2 && kiloPlaces[n - 1] === place && kiloPlaces[n - 2] === place) place = 1 - place;
  kiloPlaces.push(place);
  if (kiloPlaces.length > 4) kiloPlaces.shift();
  const small = [100, 200, 500][Math.floor(rand() * 3)];
  return place === 0 ? [1000, 2000, 5000] : [small, 1000, 2000];
}

export type Thing = "popcorn" | "honey" | "balloon" | "apple" | "wool" | "tomatoes" | "pumpkin" | "lemon" | "book" | "eraser" | "cushion";
/** Grams are scenery data (plausible, not measured); `big` is the picture size. */
export const THINGS: Readonly<Record<Thing, { readonly g: number; readonly big: boolean }>> = {
  popcorn: { g: 100, big: true },
  honey: { g: 500, big: false },
  balloon: { g: 5, big: true },
  apple: { g: 150, big: false },
  wool: { g: 100, big: true },
  tomatoes: { g: 400, big: false },
  pumpkin: { g: 2000, big: true },
  lemon: { g: 100, big: false },
  book: { g: 600, big: true },
  eraser: { g: 20, big: false },
  cushion: { g: 300, big: true },
};

/** [bigger, smaller]: each order holds for any everyday thing of that kind. */
const BIGGER_LIGHTER: readonly (readonly [Thing, Thing])[] = [
  ["popcorn", "honey"],
  ["balloon", "apple"],
  ["wool", "tomatoes"],
];
const BIGGER_HEAVIER: readonly (readonly [Thing, Thing])[] = [
  ["pumpkin", "apple"],
  ["book", "eraser"],
  ["cushion", "lemon"],
];

export interface BigPair {
  readonly left: Thing;
  readonly right: Thing;
  readonly heavier: "left" | "right";
}

/** `truth`: KI-tty's "the bigger one is heavier" holds. Which pair, and which shelf side, are drawn. */
export function bigPair(truth: boolean, rand: () => number = Math.random): BigPair {
  const group = truth ? BIGGER_HEAVIER : BIGGER_LIGHTER;
  const [a, b] = group[Math.floor(rand() * group.length)];
  const [left, right] = rand() < 0.5 ? [a, b] : [b, a];
  return { left, right, heavier: THINGS[left].g > THINGS[right].g ? "left" : "right" };
}

export type Sack = "nuts" | "sugar" | "potatoes" | "apples";
export const SACKS: readonly Sack[] = ["nuts", "sugar", "potatoes", "apples"];

export type RoundKind = "weigh" | "big" | "fewest" | "convert";

/** One practice round: what was drawn (kept through a language switch) and what lies on the board. */
export interface KsRound {
  readonly kind: RoundKind;
  /** weigh: the Säckli's grams. */
  readonly g: number;
  /** fewest: the recipe's grams. */
  readonly t: number;
  /** convert: the grams beside the kilo. */
  readonly x: number;
  /** big and a convert claim: KI-tty is right. */
  readonly truth: boolean;
  /** convert: KI-tty says a sum first. */
  readonly claim: boolean;
  /** convert claim, KI-tty wrong: which slip she says (0 forgot the kilo, 1 the kilo as 100). */
  readonly slip: number;
  readonly pair: BigPair | null;
  readonly sack: Sack;
  /** Her weights in the right pan. */
  readonly pan: readonly WeightId[];
  /** big: which pan each thing went into. */
  readonly placed: Readonly<Partial<Record<"left" | "right", "L" | "R">>>;
}

/** The same round after a language switch: kind and numbers kept, the board empty. */
export function relang<R extends KsRound>(round: R): R {
  return { ...round, pan: [], placed: {} };
}

/** KI-tty's convert claim: the right sum, or one of her two slips. */
export function claimSum(r: Pick<KsRound, "x" | "truth" | "slip">): number {
  if (r.truth) return 1000 + r.x;
  return r.slip === 0 ? r.x : 100 + r.x;
}
