// Pure parts of the clock-duration practice, loaded by the node tests: no React, no text.ts, no colours,
// type-only kit imports apart from answerOptions.
//
// Normal: start 8:05 to 17:55 (never on the full hour), 25 to 150 minutes, crossing at least one full
//   hour, ending 8:30 to 19:55 off the full hour; 0 to 2 whole hours between.
// Steep: start 6:05 to 15:55, 125 to 295 minutes (2 Std. 5 Min. to 4 Std. 55 Min.), ending by 20:55
//   off the full hour; 1 to 4 whole hours. ask 0 = how long, ask 1 = when does it end.
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";

export type K = "h" | "m5" | "d5" | "ask";
export const SPEC: PracticeSpec<K> = {
  normal: { h: [8, 17], m5: [1, 11], d5: [5, 30], ask: [0, 0] },
  steep: { h: [6, 15], m5: [1, 11], d5: [25, 59], ask: [0, 1] },
  where: (n, band) => {
    const s = 60 * n.h + 5 * n.m5;
    const d = 5 * n.d5;
    const e = s + d;
    const first = 60 - 5 * n.m5;
    return e % 60 !== 0 && (band === "normal" ? d > first && e <= 19 * 60 + 55 : e <= 20 * 60 + 55);
  },
};

export type Setting = "train" | "bike" | "swim" | "hike";
export const SETTINGS: Readonly<Record<Band, readonly Setting[]>> = { normal: ["train", "bike", "swim", "hike"], steep: ["train", "bike", "hike"] };

/** What the round component needs, decided when the round is started (Story.tsx). */
export interface RoundMeta {
  readonly setting: Setting;
  readonly forceAsk0: boolean;
}

/** Her slip behind a wrong option: each one has its own miss line in practice.tsx. */
export type Kind = "first" | "rest" | "subtract" | "subtractShort" | "hour" | "hour0" | "startMin" | "restSide" | "recount" | "endRest" | "endHour" | "endFirst";

/** One piece of the duration: to the full hour, a whole hour (`i` counts them), the rest. */
export interface Piece {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly kind: "first" | "hour" | "rest";
  readonly i: number;
}

export interface RoundData {
  readonly ask: 0 | 1;
  readonly s: number;
  readonly d: number;
  readonly e: number;
  readonly first: number;
  readonly rest: number;
  readonly hours: number;
  readonly firstHour: number;
  readonly lastHour: number;
  readonly pieces: readonly Piece[];
  readonly right: number;
  /** Smallest first, the right answer among them. */
  readonly options: readonly number[];
  /** The slip behind every wrong option. */
  readonly kinds: Readonly<Record<number, Kind>>;
}

/**
 * Options from `pool` only (the shared rank space rule): the right answer and the pool are ranked, the kit
 * draws the place in rank space, so a filler is always a pool member and the place rule under `key` holds.
 */
export function poolOptions(right: number, pool: readonly number[], key: string, rand: () => number = Math.random, count: 2 | 3 | 4 = 3): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const picked = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count, key, min: 0, max: ranked.length - 1, rand },
  );
  return picked.map((i) => ranked[i]);
}

interface Cand {
  readonly v: number;
  readonly kind: Kind;
}

export function buildRound(n: Draw<K>, meta: RoundMeta, rand: () => number = Math.random): RoundData {
  const ask: 0 | 1 = meta.forceAsk0 || n.ask === 0 ? 0 : 1;
  const s = 60 * n.h + 5 * n.m5;
  const d = 5 * n.d5;
  const e = s + d;
  const sm = 5 * n.m5;
  const first = 60 - sm;
  const rest = e % 60;
  const firstHour = s + first;
  const lastHour = e - rest;
  const hours = (lastHour - firstHour) / 60;
  const pieces: Piece[] = [{ id: "first", from: s, to: firstHour, kind: "first", i: 0 }];
  for (let i = 0; i < hours; i++) pieces.push({ id: `h${i}`, from: firstHour + 60 * i, to: firstHour + 60 * (i + 1), kind: "hour", i });
  pieces.push({ id: "rest", from: lastHour, to: e, kind: "rest", i: 0 });

  // Her real slips, the likeliest first on each side; answerOptions takes them in this order.
  let right: number;
  let cands: Cand[];
  if (ask === 0) {
    right = d;
    const e1 = 60 * (Math.floor(e / 60) - Math.floor(s / 60));
    const hk: Kind = hours > 0 ? "hour" : "hour0";
    cands = [
      { v: d - first, kind: "first" },
      { v: d - rest, kind: "rest" },
      { v: e1, kind: e1 < d ? "subtractShort" : "subtract" },
      { v: d - 60, kind: hk },
      { v: d - first + sm, kind: "startMin" },
      { v: d + 60, kind: hk },
      { v: d + 60 - 2 * rest, kind: "restSide" },
      { v: d + 30, kind: "recount" },
    ];
  } else {
    right = e;
    cands = [
      { v: e - rest, kind: "endRest" },
      { v: e - 60, kind: "endHour" },
      { v: e + first, kind: "endFirst" },
      { v: e + 60, kind: "endHour" },
    ];
  }
  const kindOf = new Map<number, Kind>();
  for (const c of cands) if (c.v > 0 && c.v !== right && !kindOf.has(c.v)) kindOf.set(c.v, c.kind);
  const options = poolOptions(right, [...kindOf.keys()], ask === 0 ? "clock-duration:long" : "clock-duration:end", rand);
  const kinds: Record<number, Kind> = {};
  for (const o of options) {
    const kind = kindOf.get(o);
    if (o !== right && kind) kinds[o] = kind;
  }
  return { ask, s, d, e, first, rest, hours, firstHour, lastHour, pieces, right, options, kinds };
}

/** The train sum of the split step: 95 minutes, against her two slips (only the first piece, or 16 minus 14). */
export const SUM_RIGHT = 95;
export const SUM_MISTAKES: readonly number[] = [120, 75];

/** Two options, 95 and one slip; the slips lie on both sides of 95, so its place moves. */
export function sumOptions(rand: () => number = Math.random): number[] {
  return poolOptions(SUM_RIGHT, SUM_MISTAKES, "clock-duration:sum", rand, 2);
}
