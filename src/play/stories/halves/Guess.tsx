// Worked example (b): KI-tty thinks of a number from 1 to 100; she guesses, KI-tty says bigger or smaller.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, Scene, Txt, randInt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import { LOOK, NumberLine, Strip, Tap, last, size } from "./parts.tsx";
import type { Bi } from "../../kit/index.ts";
import type { Mark, Span } from "./parts.tsx";
import { T } from "./text.ts";

const TOTAL = 100;
const mid = (s: Span) => Math.floor((s.lo + s.hi) / 2);

/** `back` is always in the bar; `menu` and `after` (her next line) come once the number is found. */
export function GuessExample({ back, menu, after }: { back: ReactNode; menu: ReactNode; after: Bi }) {
  const k = useKitty();
  // Never the starting value of the slider, so the first guess always teaches something.
  const [secret] = useState(() => {
    let s = randInt(1, TOTAL);
    while (s === 50) s = randInt(1, TOTAL);
    return s;
  });
  const [steps, setSteps] = useState<readonly Span[]>([{ lo: 1, hi: TOTAL }]);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [pick, setPick] = useState(50);
  const [found, setFound] = useState(false);
  const span = last(steps);
  useHelp(found ? T.helpMenu : T.xHelp);

  useEffect(() => {
    k.setHat(null);
    k.say(T.xIntro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const guess = () => {
    if (found) return;
    k.cut();
    const g = pick;
    if (g === secret) {
      setFound(true);
      setMarks([...marks, { v: g, dir: "hit" }]);
      setSteps([...steps, { lo: g, hi: g }]);
      k.react("cheer");
      k.say(T.xFound(g, marks.length + 1), {
        mood: "proud",
        then: () => k.say(after, { mood: "happy" }),
      });
      return;
    }
    const up = secret > g;
    const next = up ? { lo: g + 1, hi: span.hi } : { lo: span.lo, hi: g - 1 };
    sfx.pop();
    setSteps([...steps, next]);
    setMarks([...marks, { v: g, dir: up ? "up" : "down" }]);
    setPick(mid(next));
    k.say(up ? T.xBigger(g, size(next)) : T.xSmaller(g, size(next)), {
      mood: "curious",
    });
  };

  const nudge = (d: number) => {
    sfx.tap();
    setPick(Math.min(span.hi, Math.max(span.lo, pick + d)));
  };

  return (
    <>
      <Scene>
        <div className="hv-board">
          <NumberLine total={TOTAL} span={span} marks={marks} label={T.numbers(span.lo, span.hi)} />
          <Strip total={TOTAL} steps={steps} />
          {!found && (
            <div className="hv-pick">
              <button type="button" className="hv-step" aria-label={k.t(T.xMinus)} onClick={() => nudge(-1)}>
                −
              </button>
              <input
                type="range"
                className="hv-slider"
                min={span.lo}
                max={span.hi}
                value={pick}
                aria-label={k.t(T.xYour)}
                onChange={(e) => setPick(Number(e.target.value))}
              />
              <button type="button" className="hv-step" aria-label={k.t(T.xPlus)} onClick={() => nudge(1)}>
                +
              </button>
              <span className="hv-big" aria-live="polite">
                {pick}
              </span>
            </div>
          )}
        </div>
      </Scene>
      <Actions>
        {back}
        {!found && (
          <>
            <Tap>
              <BigButton tone="sun" onClick={guess}>
                <Txt line={T.xGuessBtn} />
              </BigButton>
            </Tap>
            <Hint line={marks.length === 0 ? T.xPick : T.xPickAgain} />
          </>
        )}
        {found && (
          <>
            {menu}
            <Hint line={T.menuHint} />
          </>
        )}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
