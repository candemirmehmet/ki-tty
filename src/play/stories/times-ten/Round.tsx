// A practice round. Normal: n times 10, n times 100, or n0 divided by 10; she moves the digits.
// Steep: n0 divided by 10 (a four-digit start), n times 20 (first times 2, then times 10) and n times m0
// (first n times m, then times 10). The draws and the plan live in draws.ts.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, MathCard, NumberChoices, Scene, Txt, celebrate, pick as pickLine, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { DigitShift } from "./Digits.tsx";
import { firstOptions, planFor } from "./draws.ts";
import type { IntroKey, TtRound } from "./draws.ts";
import { LOOK } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "first" | "shift" | "done";

const introLine = (key: IntroKey, m: number): Bi =>
  key === "s30" ? pickLine(T.s30, m) : { pTimes10: T.pTimes10, pTimes100: T.pTimes100, pDiv: T.pDiv, s20: T.s20 }[key];

/** `children(done)`: the round's ways on; `done` once the new number stands (the hand then points at Nochmal, B13). */
export function TimesRound({ round, children }: { round: TtRound; children: (done: boolean) => ReactNode }) {
  const { op, n, m } = round;
  const k = useKitty();
  const count = useCounting();
  const [plan] = useState(() => planFor(op, n, m));
  // The small factor of a steep round: 2 for × 20, m for × m0.
  const f = op === 3 ? 2 : m;
  // Computed once per round, so the answer's place rule under its key holds.
  const [options] = useState(() => firstOptions(round));
  const [phase, setPhase] = useState<Phase>(plan.first ? "first" : "shift");
  const [hint, setHint] = useState<Bi | null>(null);
  // Her last wrong pick stays outlined until her next pick (B11).
  const [picked, setPicked] = useState<number | null>(null);
  // The wrong number whose reaction still runs: a second tap on it changes nothing, so no line is said twice.
  const wrongRun = useRef<number | null>(null);
  useHelp(phase === "first" ? T.helpPick : null);

  useEffect(() => {
    k.setHat(null);
    k.say(introLine(plan.intro, m), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round

  const pick = (x: number) => {
    if (x === wrongRun.current) return;
    k.cut();
    wrongRun.current = null;
    if (x === plan.first?.answer) {
      setPicked(null);
      k.react("hop");
      sfx.pop();
      setPhase("shift");
      k.say(T.sFirst, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    setPicked(x);
    wrongRun.current = x;
    const over = () => {
      if (wrongRun.current === x) wrongRun.current = null;
    };
    if (op === 3) k.say(T.sGentle2, { then: over });
    else
      k.say(pickLine(T.sGentle3, m), {
        then: () =>
          count.run("groups", n, {
            step: 850,
            say: (i) => String(i * m),
            then: () => k.say(T.sCounted, { mood: "curious", queue: true, then: over }),
          }),
      });
  };

  const finish = () => {
    setPhase("done");
    celebrate(k, "task");
    k.say(T.pDone, { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
  };

  return (
    <>
      <Scene>
        {plan.first ? (
          // The split written out: n × b0 = n × b × 10, then (n × b) × 10, then the result.
          <div className="tt-head tt-chain">
            <MathCard>
              {plan.expr} = {n} × {f} × 10
            </MathCard>
            {phase !== "first" && (
              <MathCard>
                = {plan.first.answer} × 10 = {phase === "done" ? plan.result : "?"}
              </MathCard>
            )}
          </div>
        ) : (
          <div className="tt-head">
            <MathCard>
              {plan.expr} = {phase === "done" ? plan.result : "?"}
            </MathCard>
          </div>
        )}
        {phase === "first" ? (
          <>
            <p className="tt-small">
              <Txt line={{ de: `${n} × ${f} = ?`, tr: `${n} × ${f} = ?` }} />
            </p>
            <NumberChoices options={options} picked={picked} onPick={pick} />
            {op === 4 && (
              <div className="tt-groups" aria-hidden="true">
                {Array.from({ length: n }, (_, i) => (
                  <span key={i} data-on={count.shown("groups") > i}>
                    {count.shown("groups") > i ? (i + 1) * m : m}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <DigitShift key={plan.from} from={plan.from} shift={plan.shift} free onHint={setHint} onDone={finish} />
        )}
      </Scene>
      <Actions>
        {phase === "first" && <Hint line={T.hintPick} />}
        {phase === "shift" && hint && <Hint line={hint} />}
        {children(phase === "done")}
      </Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
