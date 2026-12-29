// The fast way on a bed whose centre is set: a bag dropped at the edge brings its partner to the opposite
// patch, so the lines through the centre stay lit; once the bed is full she swaps pairs until every line
// glows. Used by the finish step and the normal practice round.
// The hand helps only while the bed fills; on a full bed the swaps are hers.
import { useState } from "react";
import { MISS_HELP_AT, useKitty, useMisses } from "../../kit/index.ts";
import { CORNERS, fillGuide, isFull, litCount, pairMove } from "./logic.ts";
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
  // Her misses on this bed (B12); `reset` starts a new count.
  const [tries, setTries] = useState(0);
  const misses = useMisses(tries);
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
    const fails = misses.miss();
    k.react("wrongPick");
    k.say(T.finishFull, { mood: "thinking" });
    if (fails === MISS_HELP_AT) k.say(T.cornerTip, { queue: true });
    if (fails === 4) {
      const oddInCorner = [1, 3, 7, 9].some((x) => CORNERS.some((i) => next[i] === x + o.offset));
      if (oddInCorner) k.say(T.edgeTip, { queue: true });
    }
    return undefined;
  };

  // Filling: the lowest bag in the row onto the first free edge patch. A full bed gets no hand: every swap is
  // her decision (the bed sits in a Decision, so help rings the bed or the Hint).
  const guide = solved ? null : fillGuide(o.bed, o.set);

  return {
    drop,
    guide,
    solved,
    reset: () => setTries((n) => n + 1),
  };
}
