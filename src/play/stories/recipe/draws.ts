// Pure parts of the recipe story, loaded by the node tests: no React, no text.ts, type-only kit imports.
import type { PracticeSpec } from "../../kit/practice.ts";

/** Put `card` on `slot`, or click the card on `back` to take it out of the row. */
export type Move = { readonly card: string; readonly slot: number } | { readonly back: number } | null;

/** One number: which practice routine. The kit never draws the same one twice in a row. */
export function practiceSpec(routines: number): PracticeSpec<"r"> {
  return {
    normal: { r: [0, routines - 1] },
    steep: { r: [0, routines - 1] },
  };
}

/**
 * What the show-me hand may show of `nextMove`: the order is her decision, so it never places a card.
 * Only after a failed run it taps the first card that went wrong, to take it back.
 */
export function handMove(move: Move, failed: boolean): Move {
  return failed && move !== null && "back" in move ? move : null;
}

/**
 * The hand while she repairs a row after a failed run: the first card that sits elsewhere in the working order
 * closest to her row, or null when every card left in the row can stay (then the tray is hers to choose from).
 * A rotation needs several take-backs, and the card the run blamed is not always the one in the way: going by
 * the next card that fits after the row so far leads her in a circle. `works(row, full)`: the cards run without
 * a mistake, and a full row also gets the robot there.
 */
export function repairMove<C extends { readonly id: string }>(
  cards: readonly C[],
  slots: readonly (string | null)[],
  works: (row: readonly C[], full: boolean) => boolean,
): Move {
  const filled = slots.filter((id) => id !== null).length;
  const best = { row: null as readonly C[] | null, hits: -1 };
  const row: C[] = [];
  const used = new Set<string>();
  const walk = (): void => {
    if (best.hits === filled) return; // no order keeps more of her cards
    if (row.length === slots.length) {
      if (!works(row, true)) return;
      const hits = row.filter((c, i) => slots[i] === c.id).length;
      if (hits > best.hits) best.row = [...row];
      best.hits = Math.max(best.hits, hits);
      return;
    }
    for (const c of cards) {
      if (used.has(c.id)) continue;
      row.push(c);
      used.add(c.id);
      if (works(row, false)) walk();
      row.pop();
      used.delete(c.id);
    }
  };
  walk();
  const order = best.row;
  if (!order) return null;
  const at = slots.findIndex((id, i) => id !== null && id !== order[i]?.id);
  return at === -1 ? null : { back: at };
}
