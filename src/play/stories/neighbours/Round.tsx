// Practice: plus or minus with new numbers, done by her in the houses like the worked sums.
import { useState } from "react";
import type { ReactNode } from "react";
import { BigButton, PracticeBar, Txt, sfx, usePractice, useKitty } from "../../kit/index.ts";
import type { Practice } from "../../kit/index.ts";
import { MINUS, PLUS } from "./logic.ts";
import type { Op } from "./logic.ts";
import { T } from "./text.ts";
import { Worker } from "./Worker.tsx";

export interface NbPractice {
  readonly op: Op;
  readonly p: Practice<"a" | "b">;
  choose(op: Op): void;
}

/** Two practice draws, one per operation; switching keeps the band and starts a round if one is running. */
export function useNbPractice(): NbPractice {
  const k = useKitty();
  const plus = usePractice(PLUS);
  const minus = usePractice(MINUS);
  const [op, setOp] = useState<Op>("+");
  const p = op === "+" ? plus : minus;
  return {
    op,
    p,
    choose(next) {
      if (next === op) return;
      // The old sum's lines and its done fallback must not play into the new one.
      k.cut();
      sfx.page();
      setOp(next);
      if (p.nums) (next === "+" ? plus : minus).next(p.band);
    },
  };
}

/**
 * Back, plus and minus, and the kit's bar in one row. «◀ Zur Auswahl» stays a text button (task 12 Step 4, R-S2,
 * FT47: `BackArrow` would drop its visible text). With `done`, the show-me hand points at «Nochmal».
 */
export function PracticeControls({ pr, done = false, onBack }: { pr: NbPractice; done?: boolean; onBack: () => void }) {
  const k = useKitty();
  // The kit's bar starts the new round; the old round's lines and laters must stop first.
  const fresh: Practice<"a" | "b"> = {
    ...pr.p,
    next: (band) => {
      k.cut();
      pr.p.next(band);
    },
  };
  return (
    <div className="nb-row nb-prow">
      <BigButton tone="plain" onClick={onBack}>
        ◀ <Txt line={T.back} />
      </BigButton>
      <span className="nb-ops" role="group">
        <button type="button" className="nb-op" aria-pressed={pr.op === "+"} aria-label={k.t(T.opPlus)} onClick={() => pr.choose("+")}>
          +
        </button>
        <button type="button" className="nb-op" aria-pressed={pr.op === "−"} aria-label={k.t(T.opMinus)} onClick={() => pr.choose("−")}>
          −
        </button>
      </span>
      <PracticeBar practice={fresh} guide={done} />
    </div>
  );
}

export function NbRound({ a, b, op, children }: { a: number; b: number; op: Op; children: (done: boolean) => ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  return (
    <Worker
      a={op === "+" ? a : Math.max(a, b)}
      b={op === "+" ? b : Math.min(a, b)}
      op={op}
      intro={T.pNew}
      doneHelp={T.help.practiceDone}
      onDone={() => {
        setDone(true);
        k.say(T.help.practiceDone, { mood: "happy" });
      }}
    >
      {children(done)}
    </Worker>
  );
}
