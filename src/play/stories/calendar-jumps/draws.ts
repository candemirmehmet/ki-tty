// Pure parts of the calendar-jumps practice, loaded by the node tests: no React, no text.ts, type-only kit imports.
//
// Normal: s (start weekday, 0 Montag .. 6 Sonntag) 0..6, j 8..27, so w = floor(j / 7) is 1..3 and r = j mod 7
// is 0..6 (0 only for 14 and 21); bead bar and wheel only, no dates.
// Steep: j 7..24 (so w is at least 1), m indexes the months with 30 or 31 days (Februar left out), b 0..9 days
// left after today, so today d0 = L - b is 21..31; j > b and the date in the next month t = j - b is 1..14.
import { answerOptions } from "../../kit/practice.ts";
import type { PracticeSpec } from "../../kit/practice.ts";

export type K = "s" | "j" | "m" | "b";
export const SPEC: PracticeSpec<K> = {
  normal: { s: [0, 6], j: [8, 27], m: [0, 0], b: [0, 0] },
  steep: { s: [0, 0], j: [7, 24], m: [0, 10], b: [0, 9] },
  where: (d, band) => band === "normal" || (d.j > d.b && d.j - d.b <= 14),
};

export const DATE_KEY = "calendar-jumps:date";

/**
 * The wrong dates for the date t in the next month, the slips the lines address first: `noWrap` (d0 + j, no month
 * end, pDateNoWrap), then the month-length slip (a 31-day month taken as 30 lands on t + 1, a 30-day month taken as
 * 31 on t - 1), then the counting slips t - 2, t - 1 and t + 1 (pDateCount). Only dates of at least 1.
 */
export function datePool(t: number, noWrap: number, L: number): number[] {
  const monthSlip = L === 31 ? t + 1 : t - 1;
  const out: number[] = [];
  for (const x of [noWrap, monthSlip, t - 2, t - 1, t + 1]) if (x >= 1 && x !== t && !out.includes(x)) out.push(x);
  return out;
}

/** Options in pool rank space (B8 rule `poolOptions`): every filler is a pool member, and the place rule under `key` holds. */
export function poolOptions(right: number, pool: readonly number[], o: { readonly count?: 2 | 3 | 4; readonly key: string; readonly rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((x, y) => x - y);
  const idx = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count ?? 3, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return idx.map((i) => ranked[i]);
}

/** Three dates, smallest first, the right one's place drawn. t = 1 has no date below it, so there it is always first. */
export function dateOptions(t: number, noWrap: number, L: number, rand?: () => number): number[] {
  return poolOptions(t, datePool(t, noWrap, L), { count: 3, key: DATE_KEY, rand });
}
