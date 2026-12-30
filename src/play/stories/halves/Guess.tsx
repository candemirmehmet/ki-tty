// Worked example (b), and the steep practice round: KI-tty thinks of a number from 1 to 100; she guesses,
// KI-tty says bigger or smaller.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Decision, Hint, Scene, TapButton, Txt, randInt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { nextKnob } from "./draws.ts";
import type { Knob } from "./draws.ts";
import { LOOK, NumberLine, Strip, Tap, last } from "./parts.tsx";
import type { Bi } from "../../kit/index.ts";
import type { Mark, Span } from "./parts.tsx";
import { T } from "./text.ts";

const TOTAL = 100;

/**
 * `back` is always in the bar, and `bar` (practice: new numbers, steeper) too, so «Steiler» keeps its pressed
 * look in every round. `menu` and `after` (her next line) come once the number is found. `secret` defaults to a
 * random number, never 50 (the knob's start, so the first guess always teaches something). `knob`: after a
 * wrong guess the knob jumps to the middle (the example) or stays next to her last guess (practice: the halving
 * is hers to do, and the hint stays «Schieb den Knopf», since «steht wieder in der Mitte» would be false).
 */
export function GuessExample({
  back,
  menu,
  after,
  secret: given,
  knob = "middle",
  bar,
  doneHint = T.menuHint,
  doneHelp = T.helpMenu,
}: {
  back: ReactNode;
  menu?: ReactNode;
  after?: Bi;
  secret?: number;
  knob?: Knob;
  bar?: (found: boolean) => ReactNode;
  doneHint?: Bi;
  doneHelp?: Bi;
}) {
  const k = useKitty();
  const [secret] = useState(() => {
    if (given !== undefined) return given;
    let s = randInt(1, TOTAL);
    while (s === 50) s = randInt(1, TOTAL);
    return s;
  });
  const [steps, setSteps] = useState<readonly Span[]>([{ lo: 1, hi: TOTAL }]);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [pick, setPick] = useState(50);
  const [found, setFound] = useState(false);
  const span = last(steps);
  useHelp(found ? doneHelp : T.xHelp);

  useEffect(() => {
    k.setHat(null);
    k.say(T.xIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: an example or round remounts (key)

  const guess = () => {
    if (found) return;
    k.cut();
    const g = pick;
    if (g === secret) {
      setFound(true);
      setMarks([...marks, { v: g, dir: "hit" }]);
      setSteps([...steps, { lo: g, hi: g }]);
      k.react("cheer");
      k.say(T.xFound, {
        mood: "proud",
        then: after ? () => k.say(after, { mood: "happy" }) : undefined,
      });
      return;
    }
    const up = secret > g;
    const next = up ? { lo: g + 1, hi: span.hi } : { lo: span.lo, hi: g - 1 };
    sfx.pop();
    setSteps([...steps, next]);
    setMarks([...marks, { v: g, dir: up ? "up" : "down" }]);
    setPick(nextKnob(next, g, knob));
    k.say(up ? T.xBigger : T.xSmaller, {
      mood: "curious",
    });
  };

  const nudge = (d: number) => {
    setPick(Math.min(span.hi, Math.max(span.lo, pick + d)));
  };

  const stay = knob === "stay";
  return (
    <>
      <Scene>
        <div className="hv-board">
          <NumberLine total={TOTAL} span={span} marks={marks} label={T.numbers(span.lo, span.hi)} />
          <Strip total={TOTAL} steps={steps} />
          {!found && (
            // Her number pick: a Decision, so KI-tty stays awake and the hand rings it whole (B16).
            <Decision className="hv-pick">
              <TapButton className="hv-step" aria-label={k.t(T.xMinus)} onClick={() => nudge(-1)}>
                −
              </TapButton>
              <input
                type="range"
                className="hv-slider"
                min={span.lo}
                max={span.hi}
                value={pick}
                aria-label={k.t(T.xYour)}
                onChange={(e) => setPick(Number(e.target.value))}
              />
              <TapButton className="hv-step" aria-label={k.t(T.xPlus)} onClick={() => nudge(1)}>
                +
              </TapButton>
              <span className="hv-big" aria-live="polite">
                {pick}
              </span>
            </Decision>
          )}
        </div>
      </Scene>
      <Actions>
        {back}
        {!found && (
          <>
            {/* The wrapper stays mounted when the hand leaves «Raten», so a keyboard press keeps its focus. */}
            <Tap on={!stay || marks.length === 0}>
              <BigButton tone="sun" onClick={guess}>
                <Txt line={T.xGuessBtn} />
              </BigButton>
            </Tap>
            <Hint line={stay || marks.length === 0 ? T.xPick : T.xPickAgain} />
          </>
        )}
        {found && (
          <>
            {menu}
            <Hint line={doneHint} />
          </>
        )}
        {bar?.(found)}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
