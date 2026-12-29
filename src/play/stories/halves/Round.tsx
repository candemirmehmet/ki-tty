// Practice: normal hides KI-tty in 16 or 32 sheds; steep is always 1 to 100: two rounds in three she finds
// KI-tty's number, one in three the roles turn.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { drawNumbers, pick } from "../../kit/index.ts";
import type { Band, Draw, Practice } from "../../kit/index.ts";
import { PRACTICE, sizeOf, steepKind } from "./draws.ts";
import type { K } from "./draws.ts";
import { GuessExample } from "./Guess.tsx";
import { KittyGuess } from "./KittyGuess.tsx";
import { ShedGame } from "./ShedGame.tsx";
import { T } from "./text.ts";

/**
 * Like the kit's usePractice, but the hiding place never repeats even when the row size changes:
 * the kit only refuses a draw equal in every number.
 */
export function useHalvesPractice(): Practice<K> {
  const [state, setState] = useState<{
    nums: Draw<K> | null;
    band: Band;
    round: number;
  }>({ nums: null, band: "normal", round: 0 });
  const ref = useRef(state);
  ref.current = state;
  return {
    ...state,
    next(band) {
      const b = band ?? ref.current.band;
      const prev = ref.current.nums;
      const nums = drawNumbers(PRACTICE[b], (n) => (PRACTICE.where?.(n, b) ?? true) && n.at !== prev?.at, prev);
      const next = { nums, band: b, round: ref.current.round + 1 };
      ref.current = next;
      setState(next);
    },
  };
}

/**
 * `back` (the way she came) and `bar` (new numbers, steeper) sit in the bar of every round. `bar` gets `found`: once
 * the round is solved no decision is left on the board, so the practice bar is the hand's target.
 */
export function HalvesRound({
  band,
  nums,
  back,
  bar,
}: {
  band: Band;
  nums: Draw<K>;
  back: ReactNode;
  bar: (found: boolean) => ReactNode;
}) {
  const n = sizeOf(band, nums.size);
  if (band === "steep") {
    return steepKind(nums.size) === "guess" ? (
      <GuessExample secret={nums.at} knob="stay" back={back} bar={bar} doneHint={T.practiceDoneHint} doneHelp={T.helpPracticeDone} />
    ) : (
      <KittyGuess total={n} back={back} bar={bar} />
    );
  }
  return (
    <ShedGame n={n} at={nums.at} intro={pick(T.pScene, n)} doneHint={T.practiceDoneHint} doneHelp={T.helpPracticeDone} bar={bar}>
      {back}
    </ShedGame>
  );
}
