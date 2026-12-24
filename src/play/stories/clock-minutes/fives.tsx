// The trick: number by number once round, 5 minutes each, until the short hand stands on the 4 (fives);
// then why the 3 means 15 minutes (why).
import { useState } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  KIT,
  MathCard,
  PASSED_COLOR,
  Person,
  Scene,
  Txt,
  WhyChooser,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import { Oven } from "./art.tsx";
import { ALL, BIG, HintBox, LABELS, Look, Row, chipItems, upTo, useSweep } from "./parts.tsx";
import { T } from "./text.ts";

const H0 = 180;

export function Fives({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [v, setV] = useState(H0 + 15);
  const [at, setAt] = useState(H0 + 15);
  const [wave, setWave] = useState(0);
  const sweep = useSweep();
  const full = at === H0 + 60;
  const atN = (at - H0) / 5;
  const next = at + 5;
  useHelp(full ? null : T.helpFives);

  const arrive = (x: number) => {
    setAt(x);
    k.cut();
    const n = (x - H0) / 5;
    if (n < 12) {
      k.say(pick(T.fivesAt, 5 * n));
      return;
    }
    sfx.group();
    k.react("cheer");
    setWave((w) => w + 1);
    k.say(T.fivesFull, { mood: "proud" });
    k.say(T.fivesIdea, { queue: true });
  };

  const onNumber = (n: number) => {
    k.cut();
    const val = H0 + 5 * n;
    if (val === next) {
      sweep.start({ from: v, ms: 320 });
      setV(val);
      return;
    }
    k.say(T.fivesInOrder, { mood: "thinking" });
  };

  return (
    <>
      <Scene>
        <Row
          clock={
            <ClockFace
              {...BIG}
              value={v}
              labels={LABELS}
              drive={full ? "none" : "long"}
              snap={5}
              min={at}
              max={full ? at : next}
              numberTap={full ? "off" : "report"}
              numberState={(n) => (H0 + 5 * n <= at ? "off" : "open")}
              onChange={(x) => setV(x)}
              onStep={(x, dir) => {
                if (dir > 0 && x === at + 5) arrive(x);
              }}
              onSettle={(x) => {
                // A drag that went on and came back within one gesture: the hand returns to the number reached.
                if (x < at) {
                  sweep.start({ from: x, ms: 200, watch: false });
                  setV(at);
                }
              }}
              onNumber={onNumber}
              sweep={sweep.sw}
              litMarks={{ from: H0, to: at }}
              slices={[{ id: "past", from: H0, to: "hand", color: PASSED_COLOR }]}
              ghosts={full ? [{ id: "was", value: H0, hand: "short" }] : undefined}
              glowNumbers={full ? [3, 4] : undefined}
              around={chipItems(H0, upTo(atN), { waveKey: wave })}
              guide={full ? undefined : { knob: "from", number: { n: atN + 1, kind: "to" } }}
            />
          }
          panel={
            <>
              <Oven cake="golden" display={<DigitalClock value={at} height={44} label={T.displayLabel(at)} />} />
              <Person who="babaanne" size={100} />
            </>
          }
        />
      </Scene>
      <Actions>
        {full ? (
          <BigButton guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <HintBox line={pick(T.hintTo, atN + 1)} />
        )}
      </Actions>
      <Look />
    </>
  );
}

const WHY_SIZE = { size: 240, margin: 36 } as const;

export function Why({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [done, setDone] = useState(false);
  const [countB, setCountB] = useState(false);
  const [mathC, setMathC] = useState(false);
  const shown = c.shown("why");

  const pick = (id: string) => {
    k.cut();
    setMathC(false);
    setCountB(false);
    if (id === "a") {
      sfx.group();
      setDone(true);
      k.say(T.whyRight, { mood: "happy" });
    } else if (id === "b") {
      setCountB(true);
      k.react("wrongPick");
      k.say(T.whyGentleB1);
      c.run("why", 5, { speak: true, then: () => k.say(T.whyGentleB2, { queue: true }) });
    } else {
      setMathC(true);
      k.react("wrongPick");
      k.say(T.whyGentleC);
    }
  };

  return (
    <>
      <Scene>
        <div className="cm-row cm-why">
          <div className="cm-left">
            <ClockFace
              {...WHY_SIZE}
              value={H0 + 15}
              labels={{ face: T.clockLabel }}
              litMarks={{ from: H0, to: countB ? H0 + shown : H0 + 15 }}
              slices={[{ id: "past", from: H0, to: H0 + 15, color: PASSED_COLOR }]}
              around={chipItems(H0, ALL, { size: 30, glow: (n) => mathC && n === 4 })}
            />
            {mathC && <MathCard>4 + 12 = 16</MathCard>}
          </div>
          <WhyChooser
            prompt={null}
            right="a"
            onPick={pick}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
          />
        </div>
      </Scene>
      <Actions>
        {done ? (
          <BigButton guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <HintBox line={T.hintWhy} tap />
        )}
      </Actions>
      <Look />
    </>
  );
}
