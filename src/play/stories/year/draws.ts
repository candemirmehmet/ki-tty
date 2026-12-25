// Pure parts of the year practice, loaded by the node tests: no React, no text.ts, type-only kit imports.
import { answerOptions } from "../../kit/practice.ts";
import type { Draw, PracticeSpec } from "../../kit/practice.ts";

export type K = "kind" | "a" | "d";

/** The month a + d on the ring, 1..12 (13 is Januar of the next year). */
const ringMonth = (m: number): number => (((m - 1) % 12) + 12) % 12 + 1;

/**
 * normal kind 0: month a 2..12 on the fists, asker d 1..4 (Papa, Mama, Opa, Oma).
 * normal kind 1: today a, d = m months forward, no wrap; the trip month a + d is May to September (the beach).
 * steep kind 2: a 9..11, m = d 5..11, the trip month a + d - 12 lands in May to September of the next year. a 12 is
 *   left out: there the trip month's number equals the answer, and "the month number" would win.
 * steep kind 3: d = 2 or 3 whole months from a (wrap allowed), 2026; total 59..92 days.
 * steep kind 4: year y = 2024 + a + 12 (d - 1), d 1..3, a not a multiple of 4: y 2025..2060, next leap year 2028..2064.
 */
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 1], a: [1, 12], d: [1, 6] },
  steep: { kind: [2, 4], a: [1, 12], d: [1, 11] },
  where: (n, band) =>
    band === "normal"
      ? n.kind === 0
        ? n.a >= 2 && n.d <= 4
        : n.a + n.d >= 5 && n.a + n.d <= 9
      : n.kind === 2
        ? n.a >= 9 && n.a <= 11 && n.d >= 5 && n.a + n.d - 12 >= 5 && n.a + n.d - 12 <= 9
        : n.kind === 3
          ? n.d >= 2 && n.d <= 3
          : n.d <= 3 && n.a % 4 !== 0,
};

/** The umbrella's month in a ring round (kinds 1 and 2): a + d on the ring. */
export function tripMonth(d: Draw<K>): number {
  return ringMonth(d.a + d.d);
}

/** The leap year after y (y itself is never one in the leap round: a is not a multiple of 4). */
export function leapYear(y: number): number {
  return y + (4 - (y % 4));
}

/** The leap round's year under the flag. */
export function flagYear(d: Draw<K>): number {
  return 2024 + d.a + 12 * (d.d - 1);
}

const unique = (xs: readonly number[], right: number): number[] => [...new Set(xs)].filter((x) => x !== right);

/**
 * The ring round's slips for m months to the trip month b, in the order RingRound's lines name them: one step too
 * many (pMissBoth), one too few (pMissShort), the way backwards (pMissOther), the trip month's number (pMissNumber),
 * two off (pMissShort). Kept in 1..12; for a one-month trip the one-too-few slip 0 stays, so 1 is not always first.
 */
export function ringPool(m: number, b: number): number[] {
  return unique([m + 1, m - 1, 12 - m, b, m + 2, m - 2], m).filter((x) => (x >= 1 || (m === 1 && x === 0)) && x <= 12);
}

/** The holiday run's slips: every month 30 (pMissAll30), every month 31 (pMissAll31), one or two days off (pMissOne). */
export function runPool(total: number, count: number): number[] {
  return unique([30 * count, 31 * count, total - 1, total + 1, total - 2, total + 2], total);
}

/**
 * The leap round's slips for the flag year y: the leap year before (pMissBefore), the one after the answer
 * (pMissSkipped), and years off by a hop or by one (pMissHop).
 */
export function leapPool(y: number): number[] {
  const L = leapYear(y);
  return unique([L - 4, L + 4, ...(y + 4 > L && y + 4 < L + 4 ? [y + 4] : []), ...(y + 1 < L ? [y + 1] : []), L + 1, ...(L - 1 > y ? [L - 1] : [])], L);
}

export const KEY = { ring: "year:ring", run: "year:run", leap: "year:leap" } as const;

/**
 * Options in pool rank space (B8 rule `poolOptions`): every filler is a pool member, so every wrong option she
 * can pick is a slip with its own line, and the place rule under `key` holds.
 */
export function poolOptions(right: number, pool: readonly number[], o: { readonly count?: 2 | 3 | 4; readonly key: string; readonly rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((x, y) => x - y);
  const idx = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count ?? 3, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return idx.map((i) => ranked[i]);
}
