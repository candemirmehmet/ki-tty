// A practice round. Normal: n times 10, n times 100, or n0 divided by 10; she moves the digits.
// Steep: n times 20 (first times 2, then times 10) and a times b0 (first a times b, then times 10).
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, MathCard, Scene, Txt, sfx, shuffle, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { DigitShift } from "./Digits.tsx";
import { LOOK } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "first" | "shift" | "done";

interface Plan {
  readonly expr: string;
  readonly from: number;
  readonly shift: 1 | 2 | -1;
  readonly result: number;
  readonly intro: Bi;
  /** Steep only: the first small multiplication and its answer. */
  readonly first?: { readonly answer: number; readonly options: readonly number[] };
}

function planFor(op: number, n: number, m: number): Plan {
  if (op === 1) return { expr: `${n} × 100`, from: n, shift: 2, result: n * 100, intro: T.pTimes(n, 100) };
  if (op === 2) return { expr: `${n * 10} : 10`, from: n * 10, shift: -1, result: n, intro: T.pDiv(n * 10) };
  if (op === 3) {
    const x = 2 * n;
    return { expr: `${n} × 20`, from: x, shift: 1, result: x * 10, intro: T.s20(n), first: { answer: x, options: [x, n + 2, x + 10] } };
  }
  if (op === 4) {
    const x = n * m;
    return { expr: `${n} × ${m}0`, from: x, shift: 1, result: x * 10, intro: T.s30(n, m), first: { answer: x, options: [x, n + m, x + n] } };
  }
  return { expr: `${n} × 10`, from: n, shift: 1, result: n * 10, intro: T.pTimes(n, 10) };
}

export function TimesRound({ op, n, m, children }: { op: number; n: number; m: number; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [plan] = useState(() => planFor(op, n, m));
  const [options] = useState(() => shuffle(plan.first?.options ?? []));
  const [phase, setPhase] = useState<Phase>(plan.first ? "first" : "shift");
  const [hint, setHint] = useState<Bi | null>(null);
  useHelp(phase === "first" ? T.helpPick : null);

  useEffect(() => {
    k.setHat(null);
    k.say(plan.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (x: number) => {
    k.cut();
    if (x === plan.first?.answer) {
      k.react("hop");
      sfx.pop();
      setPhase("shift");
      k.say(T.sFirst(x), { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    if (op === 3) k.say(T.sGentle2(n), { mood: "thinking" });
    else
      k.say(T.sGentle3(n, m), {
        then: () => count.run("groups", n, { step: 850, say: (i) => String(i * m), then: () => k.say(T.sCounted, { mood: "curious", queue: true }) }),
      });
  };

  const finish = () => {
    setPhase("done");
    k.react("cheer");
    sfx.done();
    k.say(T.pDone(plan.result), { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
  };

  return (
    <>
      <Scene>
        <div className="tt-head">
          <MathCard>
            {plan.expr} = {phase === "done" ? plan.result : "?"}
          </MathCard>
          {plan.first && phase !== "first" && (
            <MathCard>
              {op === 3 ? `${n} × 2 = ${plan.first.answer}` : `${n} × ${m} = ${plan.first.answer}`}
            </MathCard>
          )}
        </div>
        {phase === "first" ? (
          <>
            <p className="tt-small">
              <Txt line={op === 3 ? { de: `${n} × 2 = ?`, tr: `${n} × 2 = ?` } : { de: `${n} × ${m} = ?`, tr: `${n} × ${m} = ?` }} />
            </p>
            <div className="tt-btns">
              {options.map((x) => (
                <BigButton key={x} tone="plain" onClick={() => pick(x)}>
                  {x}
                </BigButton>
              ))}
            </div>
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
          <DigitShift key={plan.from} from={plan.from} shift={plan.shift} onHint={setHint} onDone={finish} />
        )}
      </Scene>
      <Actions>
        {phase === "first" && <Hint line={T.hintPick} />}
        {phase === "shift" && hint && <Hint line={hint} />}
        {children}
      </Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
