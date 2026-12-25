// Pure parts of the practice and the bus question, loaded by the node tests: no React, no text.ts.
import { answerOptions, shuffle } from "../../kit/practice.ts";
import type { Band, PracticeSpec } from "../../kit/practice.ts";
import { disp } from "./time.ts";

export type K = "h" | "m" | "v";
/** m: normal, the number the long hand points at (minutes 5m); steep, the minutes. v: which "vor" (20, 10, 5). */
export const SPEC: PracticeSpec<K> = {
  normal: { h: [1, 12], m: [1, 11], v: [0, 0] },
  steep: { h: [1, 12], m: [1, 59], v: [0, 2] },
  where: (n, band) => band === "normal" || n.m % 5 !== 0,
};

export type Kind = "read" | "set" | "vor";
export function kindOf(round: number, band: Band): Kind {
  return band === "normal" ? ((round - 1) % 2 === 0 ? "read" : "set") : (["read", "set", "vor"] as const)[(round - 1) % 3];
}

/** The minutes before the full hour of a "vor" round. */
export const vorMinutes = (v: number): number => [20, 10, 5][v] ?? 20;

export type Miss = { readonly kind: "number"; readonly n: number; readonly r: number } | { readonly kind: "hour" | "swap" | "five" } | { readonly kind: "marks"; readonly n: number; readonly r: number };

/** 1:00 to 12:59: the read times and the slips that stay inside the dial's twelve hours. */
export const LO = 60;
export const HI = 779;
const valid = (x: number) => x >= LO && x <= HI;

/**
 * Every tempting mistake for the time h:m, each with the help it gets. In steep rounds every slip keeps
 * minutes that are not a multiple of 5, like the time, so the last digit gives nothing away; that drops the
 * swap and the "number" slip at the 5 and the 10.
 */
export function readPool(h: number, m: number, steep: boolean): Map<number, Miss> {
  const R = 60 * h + m;
  const f = Math.floor(m / 5);
  const r = m % 5;
  const pool = new Map<number, Miss>();
  // Two values 12 hours apart show the same time, so a slip is kept only when it reads differently.
  const shown = new Set([disp(R)]);
  const add = (x: number, miss: Miss, inDial = true) => {
    if ((inDial && !valid(x)) || pool.has(x) || shown.has(disp(x))) return;
    pool.set(x, miss);
    shown.add(disp(x));
  };
  if (f >= 1 && !(steep && f % 5 === 0)) add(60 * h + f, { kind: "number", n: f, r });
  // The hour before while the short hand has just passed h, the next one once it is past halfway. Counted on
  // across the 12 (1:10 gives 12:10 before it, 12:40 gives 1:40 after it), so near 1:00 and 12:59 the slip
  // still sits on its own side of the time and the time can move.
  add(m < 30 ? R - 60 : R + 60, { kind: "hour" }, false);
  if (h < 12 && !steep) add(60 * (f === 0 ? 12 : f) + 5 * h, { kind: "swap" });
  if (steep && f >= 1) {
    add(60 * h + 5 * f - r, { kind: "marks", n: f, r }); // the marks counted back from the number
    add(60 * h + 5 * f + 5 + r, { kind: "marks", n: f, r }); // the marks counted on from the next number
  }
  add(R + 5, { kind: "five" });
  add(R - 5, { kind: "five" });
  // Three options need slips on both sides and two on one side, else the time's place cannot move:
  // the fives 10 minutes off fill in (the same help as 5 off).
  const count = () => {
    const keys = [...pool.keys()];
    return [keys.filter((x) => x < R).length, keys.filter((x) => x > R).length] as const;
  };
  let [below, above] = count();
  if (below === 0) add(R - 10, { kind: "five" });
  if (above === 0) add(R + 10, { kind: "five" });
  [below, above] = count();
  if (below < 2 && above < 2) {
    add(R + 10, { kind: "five" });
    add(R - 10, { kind: "five" });
  }
  return pool;
}

/**
 * Options in pool rank space: the kit draws the right one's place over the ranks of [right, ...pool], so a
 * filler can only be another pool member and every wrong option keeps its own line.
 */
export function poolOptions(right: number, pool: readonly number[], o: { count: 2 | 3; key: string; rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const mistakes = pool.filter((x) => x !== right).map((x) => ranked.indexOf(x));
  return answerOptions(ranked.indexOf(right), mistakes, { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand }).map((i) => ranked[i]);
}

/** Three times for a read round: the time and two slips from its pool, in a shuffled order of preference. */
export function readOptions(h: number, m: number, steep: boolean, rand: () => number = Math.random): { options: number[]; misses: Map<number, Miss> } {
  const R = 60 * h + m;
  const pool = readPool(h, m, steep);
  const options = poolOptions(R, shuffle([...pool.keys()], rand), { count: 3, key: "clock-minutes:read", rand });
  return { options, misses: new Map(options.filter((x) => x !== R).map((x) => [x, pool.get(x) as Miss])) };
}

/** Opa's bus at 3:38: two named slips, one on each side, so 38 sits first or last. */
export const BUS_RIGHT = 38;
export const BUS_MISTAKES: readonly number[] = [40, 8];
export function busOptions(rand: () => number = Math.random): number[] {
  return poolOptions(BUS_RIGHT, BUS_MISTAKES, { count: 2, key: "clock-minutes:bus", rand });
}
