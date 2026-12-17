import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Card, Hint, KIT, NumberChoices, Person, Scene, Txt, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";
import { DrumSvg, PathSvg, ScarfSvg } from "./art.tsx";
import { StairsLook } from "./parts.tsx";
import { sumMiss, sumOptions } from "./practice.tsx";
import { T } from "./text.ts";

/** The same trick elsewhere: two smaller answers, then the next one. Prediction only, no building. */
interface Example {
  readonly who: readonly Who[];
  readonly line: Bi;
  readonly art: ReactNode;
  /** The sizes (fields, beats, rows) of the three cards; the last one is asked. */
  readonly sizes: readonly [number, number, number];
  /** The two known counts, smaller first. The options are drawn on each visit (sumOptions). */
  readonly known: readonly [number, number];
}

export const EXAMPLES: readonly Example[] = [
  { who: ["papa"], line: T.exPapa, art: <PathSvg />, sizes: [4, 5, 6], known: [5, 8] },
  { who: ["dede"], line: T.exOpa, art: <DrumSvg />, sizes: [5, 6, 7], known: [8, 13] },
  { who: ["babaanne", "mama"], line: T.exOma, art: <ScarfSvg />, sizes: [6, 7, 8], known: [13, 21] },
];

function SizeCard({ size, value, glow = false }: { size: number; value: number | null; glow?: boolean }) {
  return (
    <div className="stairs-ex-card">
      <div className="stairs-ex-units" aria-hidden="true">
        {Array.from({ length: size }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <div className={`stairs-ex-num${glow ? " stairs-glow" : ""}`} data-open={value === null}>
        {value ?? "?"}
      </div>
    </div>
  );
}

export function ExampleScene({
  ex,
  backLine,
  onBack,
  onMore,
  onPractise,
}: {
  ex: Example;
  backLine: Bi;
  onBack: () => void;
  onMore?: () => void;
  onPractise: () => void;
}) {
  const k = useKitty();
  const [a, b] = ex.known;
  const answer = a + b;
  const [done, setDone] = useState(false);
  const [glow, setGlow] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [options] = useState(() => sumOptions(a, b));

  useHelp(done ? (onMore ? T.helpExDone : T.helpExDoneLast) : T.exHelp);

  useEffect(() => {
    k.setHat(null);
    k.say(ex.line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (x: number) => {
    k.cut();
    setPick(x);
    if (x === answer) {
      sfx.group();
      setDone(true);
      setGlow(false);
      k.say(pickLine(T.exRight, answer), { mood: "happy" });
      k.say(onMore ? T.helpExDone : T.helpExDoneLast, { queue: true });
      return;
    }
    sfx.lookAgain();
    setGlow(true);
    k.say(sumMiss(x, b), { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        <Card className="stairs-wide">
          <div className="stairs-ex">
            <div className="stairs-ex-people">
              {ex.who.map((w) => (
                <Person key={w} who={w} size={56} />
              ))}
              {ex.art}
            </div>
            <div className="stairs-ex-cards">
              <SizeCard size={ex.sizes[0]} value={a} glow={glow} />
              <SizeCard size={ex.sizes[1]} value={b} glow={glow} />
              <SizeCard size={ex.sizes[2]} value={done ? answer : null} />
            </div>
          </div>
        </Card>
      </Scene>
      <Actions>
        <BigButton tone="plain" quiet onClick={onBack}>
          ◀ <Txt line={backLine} />
        </BigButton>
        {!done && (
          <>
            <NumberChoices options={options} picked={pick} onPick={choose} guide />
            <Hint line={T.hintPredict} />
          </>
        )}
        {done && onMore && (
          <BigButton tone="sun" quiet guide onClick={onMore}>
            <Txt line={T.exMore} /> ▶
          </BigButton>
        )}
        {done && (
          <BigButton tone="go" quiet guide={!onMore} onClick={onPractise}>
            <Txt line={KIT.practise} /> ▶
          </BigButton>
        )}
      </Actions>
      <StairsLook />
    </>
  );
}
