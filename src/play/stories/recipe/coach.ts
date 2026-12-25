// What she should do next on a board, for the show-me hand and the hint. The hand never shows a move the
// robot would get wrong: it takes back a card that does not fit yet, or places one that fits after the row so far.
import type { Bi } from "../../kit/index.ts";
import { simulate } from "./Board.tsx";
import type { Card } from "./Board.tsx";
import type { Routine } from "./routines.tsx";
import { handMove, repairMove } from "./draws.ts";
import type { Move } from "./draws.ts";
import { T } from "./text.ts";

const firstBad = (routine: Routine, row: readonly (Card | undefined)[]): number | undefined =>
  simulate(routine, row).frames.find((f) => !f.ok)?.slot;

export function nextMove(routine: Routine, cards: readonly Card[], slots: readonly (string | null)[], failed: boolean): Move {
  const row = slots.map((id) => (id ? cards.find((c) => c.id === id) : undefined));
  const gap = slots.indexOf(null);
  if (gap === -1) {
    if (!failed) return null; // the row is full: «Los» is the move
    const bad = firstBad(routine, row);
    return bad === undefined ? { back: slots.length - 1 } : { back: bad };
  }
  const prefix = row.slice(0, gap);
  const bad = firstBad(routine, prefix);
  if (bad !== undefined) return { back: bad };

  // Preferred order: the routine's own steps, the "3 mal" card right after its target; never a foreign card.
  const target = routine.repeat?.target;
  const order: Card[] = [];
  for (const s of routine.steps) {
    const own = cards.find((c) => c.step?.id === s.id && !c.foreign);
    if (own) order.push(own);
    const rep = s.id === target ? cards.find((c) => c.step === null) : undefined;
    if (rep) order.push(rep);
  }
  const used = new Set(prefix.map((c) => c?.id));
  const last = prefix[prefix.length - 1];
  const rep = order.find((c) => c.step === null);
  const pending = rep && !used.has(rep.id) && last?.step?.id === target ? [rep] : [];
  const pick = [...pending, ...order].find((c) => !used.has(c.id) && firstBad(routine, [...prefix, c]) === undefined);
  if (!pick) return prefix.length > 0 ? { back: prefix.length - 1 } : null;
  const at = slots.indexOf(pick.id);
  return at === -1 ? { card: pick.id, slot: gap } : { back: at };
}

/**
 * What the show-me hand shows on a board in the build phase. `failed`: a run failed and the row has not been full
 * since. On the full row it taps the first card that went wrong; while she repairs, the next card out of place.
 */
export function handTarget(routine: Routine, cards: readonly Card[], slots: readonly (string | null)[], failed: boolean): Move {
  if (!failed) return null;
  if (slots.every((s) => s !== null)) return handMove(nextMove(routine, cards, slots, true), true);
  return repairMove(cards, slots, (row, full) => {
    const sim = simulate(routine, row);
    return full ? sim.success : sim.frames.every((f) => f.ok);
  });
}

/** A hint under the scene, KI-tty's help line, and whether the hint is read aloud (not when she just said it). */
export interface Lines {
  readonly hint: Bi;
  readonly help: Bi;
  readonly spoken: boolean;
}
const quiet = (hint: Bi, help: Bi): Lines => ({ hint, help, spoken: false });

/** The lines for a board: they follow what is to be done now. None while the robot runs (the kit's "Schau zu"). */
export function boardLines(slots: readonly (string | null)[], running: boolean, failed: boolean, build: { hint: Bi; help: Bi }): Lines | null {
  if (running) return null;
  if (slots.every((s) => s !== null)) return failed ? quiet(T.hFix, T.helpFix) : quiet(T.full, T.helpGo);
  return { ...build, spoken: true };
}

/** The lines for each step of the sandwich story and the part of it on screen; null where a bench explains itself. */
export function stepLines(step: string, sub: string, slots: readonly (string | null)[], failed: boolean): Lines | null {
  switch (step) {
    case "intro":
      return { hint: T.hStart, help: T.helpStart, spoken: true };
    case "build":
      if (sub === "show") return null;
      if (sub === "edit" && slots.every((x) => x === null)) return { hint: T.hShow, help: T.helpShow, spoken: true };
      return boardLines(slots, sub === "run", failed, { hint: T.doBuild, help: T.helpBuild });
    case "claim":
      return sub === "ask" ? quiet(T.hChoose, T.helpClaim) : null;
    case "why":
      return quiet(T.hWhy, T.helpWhy);
    case "swap":
      if (sub === "swap") return quiet(T.hSwap, T.helpSwap);
      if (sub === "swapGo") return quiet(T.hGoOnly, T.helpSwapGo);
      if (sub === "compare") return quiet(T.hCompare, T.helpCompare);
      return null;
    case "idea":
      return quiet(T.hNext, T.helpNext);
    default:
      return null;
  }
}
