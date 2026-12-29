import { useEffect, useState } from "react";
import { Actions, Card, FLY_MS, Hint, MoreExamples, NumberChoices, Person, PractiseButton, Scene, Txt, celebrate, nudgeWatch, pick as pickLine, useHelp, useKitty, useWatch, useWatching } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { CubeDemoSvg } from "./art.tsx";
import { TwiceLook } from "./parts.tsx";
import { T, pairKey } from "./text.ts";

/** Prediction only: something small, made a times as long and d times as wide. The right slot differs per example. */
interface Example {
  readonly who: Who;
  readonly line: Bi;
  readonly a: number;
  readonly d: number;
  readonly options: readonly number[];
}

export const EXAMPLES: readonly Example[] = [
  { who: "papa", line: T.exPaint, a: 3, d: 3, options: [3, 6, 9] }, // right is the largest
  { who: "dede", line: T.exBulbs, a: 2, d: 3, options: [6, 7, 12] }, // right is the smallest
  { who: "mama", line: T.exPhoto, a: 4, d: 4, options: [8, 16, 32] }, // right is the middle
];

const CUBES = 8;

/** The idea step: Opa's cube box fills itself (watched), then examples on request and the way into practice. */
export function IdeaScene({ onPractise }: { onPractise: () => void }) {
  const k = useKitty();
  const [cubes, setCubes] = useState(0);
  const [ex, setEx] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  useWatch(cubes < CUBES);
  const watching = useWatching();
  const asking = ex !== null && !done;
  useHelp(ex === null ? null : done ? T.helpExDone : T.exHelp);

  useEffect(() => {
    if (cubes >= CUBES) return;
    // The next cube starts when the last one has landed. A plain timer: a k.cut() must not stop the box filling.
    const t = window.setTimeout(() => setCubes(cubes + 1), FLY_MS);
    return () => window.clearTimeout(t);
  }, [cubes]);

  const more = () => {
    k.cut();
    const next = ex === null ? 0 : (ex + 1) % EXAMPLES.length;
    setEx(next);
    setDone(false);
    setPicked(null);
    k.say(EXAMPLES[next].line, { mood: "curious" });
  };

  const choose = (x: number) => {
    k.cut();
    if (ex === null) return;
    const { a, d } = EXAMPLES[ex];
    setPicked(x);
    if (x === a * d) {
      celebrate(k, "step");
      setDone(true);
      k.say(pickLine(T.exRight, pairKey(a, d)), { mood: "happy" });
      k.say(T.helpExDone, { queue: true });
      return;
    }
    k.react("wrongPick");
    k.say(x === a + d ? T.exPlus : x === a ? T.exOne : T.exOther);
  };

  const shown = ex === null ? null : EXAMPLES[ex];
  return (
    <>
      <Scene>
        <div className="twice-scene">
          <div className="twice-cube">
            <CubeDemoSvg n={cubes} calm={k.calm} />
          </div>
          {shown && (
            <Card className="twice-ex-card">
              <div className="twice-ex">
                <Person who={shown.who} size={56} />
                <Txt line={shown.line} />
              </div>
            </Card>
          )}
          {shown && asking && <NumberChoices key={ex} options={shown.options} picked={picked} onPick={choose} />}
          <Hint key={`${ex}:${done}`} line={asking ? T.hintPredict : T.hintIdea} />
        </div>
      </Scene>
      <Actions compact>
        {!asking && (
          <>
            <MoreExamples
              line={T.exMore}
              guide
              onClick={() => {
                // Locked while the box fills, like the pop button it was (README: a control of your own).
                if (watching) {
                  nudgeWatch();
                  return;
                }
                more();
              }}
            />
            <PractiseButton onClick={onPractise} />
          </>
        )}
      </Actions>
      <TwiceLook />
    </>
  );
}
