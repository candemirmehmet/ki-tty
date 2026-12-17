// Practice: normal hides KI-tty in 16 or 32 sheds; steep turns the roles on a number line to 64 or 100.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { drawNumbers, pick } from "../../kit/index.ts";
import type { Band, Draw, Practice, PracticeSpec } from "../../kit/index.ts";
import { KittyGuess } from "./KittyGuess.tsx";
import { ShedGame } from "./ShedGame.tsx";
import { T } from "./text.ts";

type K = "size" | "at";

const SIZES: Readonly<Record<Band, readonly [number, number]>> = {
  normal: [16, 32],
  steep: [64, 100],
};
const sizeOf = (band: Band, i: number): number => SIZES[band][i === 1 ? 1 : 0];

const SPEC: PracticeSpec<K> = {
  normal: { size: [0, 1], at: [1, 32] },
  steep: { size: [0, 1], at: [1, 100] },
};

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
      const nums = drawNumbers(SPEC[b], (n) => n.at <= sizeOf(b, n.size) && n.at !== prev?.at, prev);
      const next = { nums, band: b, round: ref.current.round + 1 };
      ref.current = next;
      setState(next);
    },
  };
}

/** `back` (the way she came) and `bar` (new numbers, steeper) sit in the bar of every round. */
export function HalvesRound({ band, nums, back, bar }: { band: Band; nums: Draw<K>; back: ReactNode; bar: ReactNode }) {
  const n = sizeOf(band, nums.size);
  if (band === "steep") return <KittyGuess total={n} back={back} bar={bar} />;
  return (
    <ShedGame n={n} at={nums.at} intro={pick(T.pScene, n)} doneHint={T.practiceDoneHint} doneHelp={T.helpPracticeDone}>
      {back}
      {bar}
    </ShedGame>
  );
}
