// The fast way on a bed whose centre is set: a bag dropped at the edge brings its partner to the opposite
// patch, so the lines through the centre stay lit; once the bed is full she swaps pairs until every line
// glows. Used by the finish step and the normal practice round.
import { useRef } from "react";
import { sfx, useKitty } from "../../kit/index.ts";
import { CENTRE, CORNERS, inRow, isFull, litCount, nearestFix, pairMove } from "./logic.ts";
import type { Bed } from "./logic.ts";
import { T } from "./text.ts";

export interface PairsOpts {
  readonly bed: Bed;
  readonly setBed: (bed: Bed) => void;
  /** Every bag of the round. */
  readonly set: readonly number[];
  /** What a pair adds up to (line minus centre). */
  readonly t: number;
  /** The line total. */
  readonly target: number;
  /** The round's shift: bags are offset + 1 .. offset + 9 (0 in the story). */
  readonly offset: number;
  readonly onSolved: () => void;
}

export function usePairs(o: PairsOpts) {
  const k = useKitty();
  const fails = useRef(0);
  const solved = isFull(o.bed) && litCount(o.bed, o.target) === 8;

  const drop = (a: number, to: number | "row"): boolean | void => {
    const next = pairMove(o.bed, a, to, o.t, o.set);
    // Only a drop onto its own place (or a row bag onto the row) leaves nothing to do.
    if (next === null) return undefined;
    k.cut();
    o.setBed(next);
    if (!isFull(next)) return true;
    const lit = litCount(next, o.target);
    if (lit === 8) {
      o.onSolved();
      return undefined;
    }
    fails.current += 1;
    sfx.lookAgain();
    k.say(T.finishFull(lit), { mood: "thinking" });
    if (fails.current === 2) k.say(T.cornerTip, { queue: true });
    if (fails.current === 4) {
      const odd = [1, 3, 7, 9].map((x) => x + o.offset).filter((x) => CORNERS.some((i) => next[i] === x));
      if (odd.length > 0) k.say(T.edgeTip(Math.min(...odd)), { queue: true });
    }
    return undefined;
  };

  // Filling: the lowest bag in the row onto the first free edge patch. Full: the bag that sits where the
  // nearest solution has another one, onto its place there.
  let guide: { bag: number; patch: number } | null = null;
  if (!solved) {
    if (isFull(o.bed)) guide = nearestFix(o.bed, o.offset);
    else {
      const bag = inRow(o.set, o.bed)[0];
      const patch = o.bed.findIndex((v, i) => v === null && i !== CENTRE);
      if (bag !== undefined && patch >= 0) guide = { bag, patch };
    }
  }

  return {
    drop,
    guide,
    solved,
    reset: () => {
      fails.current = 0;
    },
  };
}
