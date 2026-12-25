// The rows and practice draws, pure so they can be checked in Node: no React, no text, type-only imports.
import type { PracticeSpec } from "../../kit/practice.ts";
import { shuffle } from "../../kit/practice.ts";
import type { Kind } from "./text.ts";

export interface Item {
  readonly id: string;
  readonly v: number;
}
export const toItems = (vals: readonly number[], prefix: string): Item[] => vals.map((v, i) => ({ id: `${prefix}${i}`, v }));
export const isSorted = (row: readonly Item[]): boolean => row.every((it, i) => i === 0 || (row[i - 1]?.v ?? 0) < it.v);

/** In `kindKey` order (text.ts): the practice draw's `kind` is an index into this. */
export const KINDS: readonly Kind[] = ["pot", "card", "book"];

export const PRACTICE: PracticeSpec<"n" | "kind"> = {
  normal: { n: [5, 6], kind: [0, KINDS.length - 1] },
  steep: { n: [8, 8], kind: [0, KINDS.length - 1] },
};

/** Cards carry numbers 1 to 60; pots and books are sizes 1 to 8 (`ThingSvg` draws no more). */
export const rangeOf = (kind: Kind): readonly [number, number] => (kind === "card" ? [1, 60] : [1, 8]);

/**
 * Distinct values in a mixed order, never already sorted and never the row `last` (the key of the round
 * before). Returns the row and its key, which the caller passes as `last` next time.
 */
export function makeRow(
  n: number,
  kind: Kind,
  prefix: string,
  last: string,
  rand: () => number = Math.random,
): { row: Item[]; key: string } {
  const [lo, hi] = rangeOf(kind);
  for (let tries = 0; tries < 200; tries++) {
    let vals: number[];
    if (kind === "card") {
      const pool = new Set<number>();
      while (pool.size < n) pool.add(lo + Math.floor(rand() * (hi - lo + 1)));
      vals = shuffle([...pool], rand);
    } else vals = shuffle([1, 2, 3, 4, 5, 6, 7, 8], rand).slice(0, n);
    const row = toItems(vals, prefix);
    const key = `${kind}:${vals.join(",")}`;
    if (!isSorted(row) && key !== last) return { row, key };
  }
  const vals = [2, 1, 3, 5, 4, 6, 8, 7].slice(0, n);
  return { row: toItems(vals, prefix), key: `${kind}:${vals.join(",")}` };
}
