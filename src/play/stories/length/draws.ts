// Pure parts of the length story: the things on the ruler, the practice draws and their options.
// No React and no text values: the node tests and voice:cues load it. Lengths on the ruler are in mm.
import { at } from "../../kit/at.ts";
import { answerOptions, poolOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";
import type { Lang } from "../../kit/types.ts";
import { unitRank, unitsOf } from "../../kit/units.ts";
import type { UnitId } from "../../kit/units.ts";

/** The story's ruler: 0 to 20 cm in mm, a cm tick every 10 mm (mm drawn between). */
export const RULER = { from: 0, to: 200, step: 10 } as const;
/** The short ruler of the mm rounds and the paw example: 0 to 10 cm, so a mm is about 6 px. */
export const SHORT_RULER = { from: 0, to: 100, step: 10 } as const;

export type ObjId = "pencil" | "crayon" | "eraser" | "key" | "spoon" | "comb" | "straw" | "brush" | "paw";

/** Practice things and the lengths in cm each may have, so no spoon is 3 cm long. */
export const MEASURE_OBJS: readonly { readonly id: ObjId; readonly lo: number; readonly hi: number }[] = [
  { id: "pencil", lo: 8, hi: 18 },
  { id: "crayon", lo: 4, hi: 12 },
  { id: "eraser", lo: 2, hi: 6 },
  { id: "key", lo: 3, hi: 8 },
  { id: "spoon", lo: 10, hi: 18 },
  { id: "comb", lo: 8, hi: 16 },
  { id: "straw", lo: 10, hi: 18 },
  { id: "brush", lo: 12, hi: 18 },
];

export type FitId = "ant" | "coin" | "pencil" | "banana" | "spoon" | "book" | "door" | "bed" | "car" | "tent" | "wayOma" | "train" | "bike";

/** The unit that fits each picture. Only clear cases: a child never meets a thing two units fit equally. */
export const FIT_UNIT: Readonly<Record<FitId, UnitId>> = {
  ant: "mm",
  coin: "mm",
  pencil: "cm",
  banana: "cm",
  spoon: "cm",
  book: "cm",
  door: "m",
  bed: "m",
  car: "m",
  tent: "m",
  wayOma: "km",
  train: "km",
  bike: "km",
};
const FIT_IDS = Object.keys(FIT_UNIT) as FitId[];

/** The pictures of a language's normal band: Turkish has no mm there (MEB class 3, D3). */
export function fitPool(lang: Lang): readonly FitId[] {
  const ranks = unitsOf(lang, "normal", "length");
  return FIT_IDS.filter((id) => ranks.includes(unitRank(FIT_UNIT[id])));
}

/**
 * Kinds, one per round. Normal: 1 measure from 0, 2 m and cm to cm, 3 which unit fits; a claim round replaces
 * them a third of the time (claimRound, drawn by the story). Steep: 1 an offset start, 2 cm and mm to mm,
 * 3 cm to m and cm, 4 km to m (German only: Turkish takes kind 1 to 3 instead, D3).
 * `a` and `b` feed every kind through its own mapping, so each kind has the same number of draws and no kind
 * crowds out the others.
 */
export type PKey = "kind" | "a" | "b";
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { kind: [1, 3], a: [0, 15], b: [0, 8] },
  steep: { kind: [1, 4], a: [0, 11], b: [0, 8] },
};

/** Centimetre rests of the cm to m-and-cm kind: single digits first, where 205 cm is read as 2 m 50 cm. */
const REST: readonly number[] = [5, 7, 3, 8, 2, 9, 4, 6, 1, 15, 20, 35, 40, 48, 50, 63, 75, 99, 12, 25, 30, 45, 56, 60, 70, 80, 90, 10, 18, 27, 33, 42, 55, 66, 85, 95];

export type RoundKind = "measure" | "toCm" | "fit" | "claim" | "offset" | "mm" | "toM" | "km";

/** One practice round: what was drawn and where the thing lies (a language switch keeps all of it). */
export interface LnRound {
  readonly kind: RoundKind;
  /** The thing on the ruler (measure, claim, offset, mm). */
  readonly obj: ObjId;
  /** Its length in mm, and where its left end lies at the start, in mm. */
  readonly len: number;
  readonly start: number;
  /** toCm: metres and cm; toM: the cm value; km: km and whether 500 m come on top. */
  readonly m: number;
  readonly cm: number;
  readonly half: boolean;
  /** fit: the picture. */
  readonly fit: FitId;
  /** claim: KI-tty is right, and the length she says in cm. */
  readonly truth: boolean;
  readonly said: number;
  /** fit: the normal band the round was drawn in has mm (German); Turkish has none (D3). Picks the help line. */
  readonly mmBand: boolean;
}

const BLANK = { obj: "pencil", len: 0, start: 0, m: 0, cm: 0, half: false, fit: "pencil", truth: true, said: 0, mmBand: false } as const;

function measureObj(a: number, b: number): { obj: ObjId; len: number } {
  const o = at(MEASURE_OBJS, b % MEASURE_OBJS.length, "measure object");
  return { obj: o.id, len: 10 * (o.lo + (a % (o.hi - o.lo + 1))) };
}

/** A thing that may have a drawn length (in mm), picked by `b` among those: the steep kinds draw the length first. */
export function objFor(len: number, b: number): ObjId {
  const fit = MEASURE_OBJS.filter((o) => 10 * o.lo <= len && len <= 10 * o.hi);
  return at(fit, b % Math.max(fit.length, 1), "thing of that length").id;
}

/**
 * The round for a draw. `claim` says whether this normal round carries KI-tty's claim (claimRound), `truth`
 * whether her claim is right (kittyRight). A wrong claim is her real slip: the thing starts at 1 or 2 and she
 * reads its end.
 */
export function makeRound(n: Draw<PKey>, band: Band, lang: Lang, claim = false, truth = true): LnRound {
  const { a, b } = n;
  if (band === "normal") {
    if (claim) {
      const { obj, len } = measureObj(a, b);
      const start = 10 * (1 + ((a + b) % 2));
      return { ...BLANK, kind: "claim", obj, len, start, truth, said: truth ? len / 10 : (start + len) / 10 };
    }
    if (n.kind === 1) {
      const { obj, len } = measureObj(a, b);
      const room = (RULER.to - len) / 10;
      return { ...BLANK, kind: "measure", obj, len, start: 10 * (1 + ((a + b) % room)) };
    }
    if (n.kind === 2) return { ...BLANK, kind: "toCm", m: 1 + (a % 3), cm: 10 * (1 + b) };
    const pool = fitPool(lang);
    return { ...BLANK, kind: "fit", fit: at(pool, (a + 16 * b) % pool.length, "fit picture"), mmBand: pool.some((f) => FIT_UNIT[f] === "mm") };
  }
  // Turkish steep has no km conversion (D3): that draw becomes one of the other three kinds.
  const kind = n.kind === 4 && lang === "tr" ? 1 + (a % 3) : n.kind;
  if (kind === 1) {
    const len = 10 * (3 + b + Math.floor(a / 6));
    return { ...BLANK, kind: "offset", obj: objFor(len, b), start: 10 * (1 + (a % 6)), len };
  }
  if (kind === 2) {
    const len = 10 * (2 + (a % 8)) + 1 + b;
    return { ...BLANK, kind: "mm", obj: objFor(len, b), len, start: 0 };
  }
  if (kind === 3) return { ...BLANK, kind: "toM", cm: 100 * (1 + (a % 3)) + at(REST, Math.floor(a / 3) * 9 + b, "rest") };
  return { ...BLANK, kind: "km", m: 1 + (a % 5), half: b >= 5 };
}

/** The right answer of a round with number choices, in the unit the choices show. */
export function answerOf(r: LnRound): number {
  switch (r.kind) {
    case "toCm":
      return 100 * r.m + r.cm;
    case "offset":
      return r.len / 10;
    case "mm":
      return r.len;
    case "toM":
      return r.cm;
    case "km":
      return 1000 * r.m + (r.half ? 500 : 0);
    default:
      return r.len / 10;
  }
}

/** Her likely slips, first slip first. */
export function slipsOf(r: LnRound): number[] {
  const right = answerOf(r);
  switch (r.kind) {
    case "toCm":
      // 1 m 40 cm written as 1040, read as 14, or as 104.
      return [1000 * r.m + r.cm, 10 * r.m + r.cm / 10, 100 * r.m + r.cm / 10];
    case "offset":
      // Read the end, counted the marks, one short.
      return [(r.start + r.len) / 10, right + 1, right - 1];
    case "mm": {
      const c = Math.floor(r.len / 10);
      const mm = r.len % 10;
      return [c + mm, 100 * c + mm, 10 * mm + c];
    }
    case "toM": {
      const h = Math.floor(r.cm / 100);
      const rest = r.cm % 100;
      // 205 read as 2 m 50 cm (or 237 as 23 m 7 cm), as 20 m 5 cm, and the cm half lost (2 m, 2 m 3 cm).
      return [rest < 10 ? 100 * h + 10 * rest : 100 * Math.floor(r.cm / 10) + (r.cm % 10), 1000 * h + rest, 100 * h + Math.floor(rest / 10)];
    }
    case "km":
      return r.half ? [1000 * r.m + 50, 100 * r.m + 50, 10000 * r.m + 500] : [100 * r.m, 10000 * r.m, 1000 * r.m - 500];
    default:
      return [];
  }
}

/** The options of a round with number choices; one key per kind, so each keeps its own place rule. */
export function optionsOf(r: LnRound, rand?: () => number): number[] {
  return answerOptions(answerOf(r), slipsOf(r), { key: `length.${r.kind}`, count: 3, min: 1, rand });
}

/** The unit ranks on offer for a fit picture: the right one and its neighbours first, all from the language's normal band. */
export function fitOptions(lang: Lang, fit: FitId, rand?: () => number): number[] {
  const right = unitRank(FIT_UNIT[fit]);
  const ranks = unitsOf(lang, "normal", "length").filter((r) => r !== right);
  const near = [...ranks].sort((x, y) => Math.abs(x - right) - Math.abs(y - right) || x - y);
  return poolOptions(right, near, { count: 3, key: "length.fit", rand });
}

/** The story's fixed questions: the bed in the metre step and the two number examples. */
export const bedOptions = (rand?: () => number) => answerOptions(120, [1020, 12, 102], { key: "length.meter", rand });
export const ex2Options = (rand?: () => number) => answerOptions(30, [210, 40, 20], { key: "length.ex2", rand });
export const ex3Options = (rand?: () => number) => answerOptions(2000, [200, 20000, 1200], { key: "length.ex3", rand });
/** Turkish ex3 (D3): which unit fits the way to Babaanne. */
export const ex3UnitOptions = (rand?: () => number) => poolOptions(unitRank("km"), [unitRank("m"), unitRank("cm")], { key: "length.ex3u", rand });
/** Step 5 in Turkish (D3, no mm on the main path): the eraser lies from 3 to 7, she counts 4 cm. Slips: the end, the start, one over. */
export const COUNT_FROM = 30;
export const COUNT_LEN = 40;
export const countOptions = (rand?: () => number) => answerOptions(COUNT_LEN / 10, [(COUNT_FROM + COUNT_LEN) / 10, COUNT_FROM / 10, COUNT_LEN / 10 + 1], { key: "length.count", rand });
/** The paw estimate: a prediction, never judged, so no right answer and no place rule. */
export const PAW_GUESSES: readonly number[] = [2, 5, 10, 20];
export const PAW_MM = 50;

export type FitsCard = { readonly id: "ant" | "pencil" | "door" | "way"; readonly unit: UnitId };
/** The four cards of the fits step and their boxes, smallest unit first. */
export const FITS_CARDS: readonly FitsCard[] = [
  { id: "ant", unit: "mm" },
  { id: "pencil", unit: "cm" },
  { id: "door", unit: "m" },
  { id: "way", unit: "km" },
];

/** The fits step's cards in a language: those of its normal band, so Turkish sorts three (no ant, no mm box, D3). */
export function fitsCards(lang: Lang): readonly FitsCard[] {
  const ranks = unitsOf(lang, "normal", "length");
  return FITS_CARDS.filter((c) => ranks.includes(unitRank(c.unit)));
}

/**
 * What a move of the thing on the ruler does. To the 0: placed. One tick nearer the 0: kept (the keyboard walks
 * there tick by tick). Anything else is refused with the "start at 0" line: a drop off the 0.
 */
export function slideVerdict(at: number, next: number, step: number): "zero" | "nearer" | "refuse" {
  if (next === 0) return "zero";
  if (next < at && at - next === step) return "nearer";
  return "refuse";
}
