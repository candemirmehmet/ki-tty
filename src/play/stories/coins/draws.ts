// The practice draws and the hunt's options, pure so they can be checked in Node: no React, no text.
import type { PracticeSpec } from "../../kit/practice.ts";
import { answerOptions, shuffle } from "../../kit/practice.ts";
import { KATZEN, LANDS, SETS, fewest, greedy } from "./money.ts";

// Normal: an amount from 3 to 99 at home, with at least two pieces in both languages' sets.
// Steep: Katzenland (set 0) or Mäuseland (set 1). About half the rounds are ones where biggest first
// wins (win 1), so she learns to check rather than to distrust every rule. Wins have two or three coins,
// so "two coins means yes" fails: two coins Katzenland 7, 8, Mäuseland 6, 9, 10; three coins Katzenland
// 9, 11, 12, Mäuseland 11, 14. A win needs (coins - 1) x biggest < amount, the reason winWhy and winWhy3
// give; that drops Mäuseland 7 (5, 1, 1 wins, but two coins reach 10). Losing amounts: Katzenland 6 (three
// coins), 10, 14; Mäuseland 8, 12, 13.
export type K = "a" | "set" | "win";
export const SPEC: PracticeSpec<K> = {
  normal: { a: [3, 99], set: [0, 0], win: [0, 0] },
  steep: { a: [6, 14], set: [0, 1], win: [0, 1] },
  where: (n, band) => {
    if (band === "normal") return greedy(n.a, SETS.de).length >= 2 && greedy(n.a, SETS.tr).length >= 2;
    const values = LANDS[n.set].values;
    const g = greedy(n.a, values).length;
    const lose = g > fewest(n.a, values);
    return n.win === 1 ? !lose && g <= 3 && (g - 1) * Math.max(...values) < n.a : lose;
  },
};

/** The hunt's one amount where biggest first loses in Katzenland: huntFound names 10 Miau and 4, 3 and 3. */
export const HUNT_RIGHT = 10;
/** Amounts where biggest first wins in Katzenland (6 and 14 lose, so they stay out): each has its line, huntWinLighter or huntWinSame. */
export const HUNT_POOL: readonly number[] = [7, 8, 9, 11, 12, 13];

/**
 * Options in rank space (Task 8, `poolOptions`): `right` and the pool sorted as `ranked`, `answerOptions` over
 * the ranks, mapped back. Every filler is a pool member, and the right one's place follows the rule under `key`.
 */
export function poolOptions(
  right: number,
  pool: readonly number[],
  o: { count: 2 | 3 | 4; key: string; rand?: () => number },
): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const at = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return at.map((i) => ranked[i]);
}

/**
 * The four amounts of the hunt, drawn once per visit: 10 and three winners, smallest first. The winners come
 * in a shuffled order, so which ones fill up changes too, not only the place of 10.
 */
export function huntOptions(rand: () => number = Math.random): number[] {
  return poolOptions(HUNT_RIGHT, shuffle(HUNT_POOL, rand), { count: 4, key: "coins:hunt", rand });
}

/** Biggest first gives more coins than the fewest at this Katzenland amount. */
export function huntLoses(a: number): boolean {
  return greedy(a, KATZEN.values).length > fewest(a, KATZEN.values);
}
