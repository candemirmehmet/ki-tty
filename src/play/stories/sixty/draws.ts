// Pure parts of sixty, loaded by the node tests: no React, no text.ts; kit values only from ../../kit/practice.ts.
import { answerOptions } from "../../kit/practice.ts";
import type { PracticeSpec } from "../../kit/practice.ts";

export type K = "kind" | "a";
/**
 * Normal: share an hour among 2 to 6 players (kind 0, a = players) or turn a time word (kind 1, a = quarters 1 to 3).
 * Steep: turn 75 to 180 minutes and pick the total (kind 2, a = quarters 5 to 12), or pick the seconds of
 * 2 to 5 minutes (kind 3, a = minutes).
 */
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 1], a: [1, 6] },
  steep: { kind: [2, 3], a: [2, 12] },
  where: (d) => (d.kind === 0 ? d.a >= 2 : d.kind === 1 ? d.a <= 3 : d.kind === 2 ? d.a >= 5 : d.a <= 5),
};

const uniq = (xs: readonly number[], not: readonly number[]): number[] => xs.filter((x, i) => x > 0 && !not.includes(x) && xs.indexOf(x) === i);

/** Her slips for 15 * a minutes, the ones below first: each has a line in `missHours` (practice.tsx). */
export function hoursSlips(a: number): number[] {
  const t = 15 * a;
  const h = Math.floor(a / 4);
  const r = a % 4;
  const small = uniq([r > 0 ? 60 * h : t - 60, t - 15, t - 30], [t]);
  const large = uniq([100 * h + 25 * r, t + 15, t + 60], [t, ...small]);
  return [...small, ...large];
}

/** Her slips for the seconds of m minutes: a minute too few or too many, half a minute off, the clock of 100. */
export function secondsSlips(m: number): number[] {
  const s = 60 * m;
  const small = uniq([s - 60, s - 30], [s]);
  const large = uniq([100 * m, s + 60], [s, ...small]);
  return [...small, ...large];
}

/**
 * `answerOptions` in the rank space of `[right, ...pool]`, so every filler is a pool member and keeps its line;
 * the answer's place follows the kit's rule under `key`.
 */
export function poolOptions(right: number, pool: readonly number[], o: { count?: 2 | 3 | 4; key: string; rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((x, y) => x - y);
  const idx = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return idx.map((i) => ranked[i]);
}

export function hoursOptions(a: number, rand?: () => number): number[] {
  return poolOptions(15 * a, hoursSlips(a), { count: 3, key: "sixty:hours", rand });
}

export function secondsOptions(m: number, rand?: () => number): number[] {
  return poolOptions(60 * m, secondsSlips(m), { count: 3, key: "sixty:seconds", rand });
}
