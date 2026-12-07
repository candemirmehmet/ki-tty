// The fixed shelves of the main scene, and one walk of bubble sort for the replay.
import { toItems } from "./parts.tsx";
import type { Item } from "./parts.tsx";

/** One walk along the shelf: every neighbour pair in order, swapped when the left one is bigger. */
export function onePass(row: readonly Item[], frames?: { row: Item[]; pair: number }[]): Item[] {
  const r = [...row];
  for (let i = 0; i + 1 < r.length; i++) {
    const a = r[i];
    const b = r[i + 1];
    frames?.push({ row: [...r], pair: i });
    if (a && b && a.v > b.v) {
      r[i] = b;
      r[i + 1] = a;
      frames?.push({ row: [...r], pair: i });
    }
  }
  return r;
}

export const START = toItems([3, 5, 1, 4, 2], "p");
export const AFTER1 = onePass(START); // 3 1 4 2 5: two pairs still turned round
export const SORTED = [...START].sort((a, b) => a.v - b.v);
export const REPLAY: { row: Item[]; pair: number }[] = [];
onePass(toItems([2, 3, 4, 5, 1], "q"), REPLAY);
export const MERGE = [toItems([1, 4, 6], "m"), toItems([2, 3, 5], "n")];
