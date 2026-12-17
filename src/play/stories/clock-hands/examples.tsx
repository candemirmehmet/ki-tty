// The idea screen (4:00 and 4:30 side by side) and its three examples with Papa, Mama and Oma.
import { useState } from "react";
import { Actions, BackArrow, BigButton, Card, ClockFace, Hint, NumberChoices, Person, PractiseButton, Scene, Txt, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, ClockSlice, Who } from "../../kit/index.ts";
import { HALF_SPOKES, HOUR_BAND, NameCard, turnColor } from "./parts.tsx";
import { T, dial, hour12, isHalf, timeWords } from "./text.ts";

/** Her pick against the time shown: the line that says what that pick would look like. */
export function missLine(pick: number, shown: number): Bi {
  // At 12:00 the long-hand misread is 12:00 itself, so there is none; its stand-in 750 is a half picked for a full hour.
  const long = isHalf(shown) ? 360 : shown === 720 ? null : 720;
  if (pick === long) return T.missLong;
  if (isHalf(pick)) return isHalf(shown) ? T.missHalf : T.missHalfForFull;
  if (isHalf(shown)) return T.missFull;
  return hour12(pick) === hour12(shown) ? T.missLong : T.exHelp;
}

interface Example {
  readonly who: Who;
  readonly line: Bi;
  readonly t: number;
  readonly options: readonly number[];
}
/** The right answer sits smallest, middle, largest across the three. */
const EXAMPLES: readonly Example[] = [
  { who: "papa", line: T.exPapa, t: 360, options: [360, 390, 720] },
  { who: "mama", line: T.exMama, t: 450, options: [390, 450, 510] },
  { who: "babaanne", line: T.exOma, t: 150, options: [90, 120, 150] },
];

const RING: ClockSlice = { id: "ring", from: 0, to: 720, scale: "short", band: HOUR_BAND, color: "#D9C7AA", opacity: 0.25 };

export function IdeaBoard({ onPractise }: { onPractise: () => void }) {
  const k = useKitty();
  const [ex, setEx] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const last = ex === EXAMPLES.length - 1;
  useHelp(ex === null ? null : done ? (last ? T.helpExDoneLast : T.helpExDone) : T.exHelp);

  const open = (i: number | null) => {
    k.cut();
    setEx(i);
    setPicked(null);
    setDone(false);
    if (i !== null) k.say(EXAMPLES[i].line, { mood: "curious" });
  };
  const pick = (x: number) => {
    k.cut();
    if (ex === null) return;
    const { t } = EXAMPLES[ex];
    setPicked(x);
    if (x === t) {
      sfx.group();
      setDone(true);
      k.say(pickLine(T.exRight, dial(t)), { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(missLine(x, t), { mood: "thinking" });
  };

  if (ex === null) {
    const c = turnColor(0);
    return (
      <>
        <Scene>
          <div className="clock-hands-idea">
            <ClockFace
              size={220}
              value={240}
              labels={{ face: T.capFull }}
              slices={[RING, { id: "disc", from: 180, to: 240, color: c, opacity: 0.35 }, { id: "piece", from: 180, to: 240, scale: "short", band: HOUR_BAND, color: c, opacity: 0.9 }]}
            />
            <ClockFace
              size={220}
              value={270}
              labels={{ face: T.capHalf }}
              spokes={HALF_SPOKES}
              slices={[
                RING,
                { id: "disc", from: 240, to: 270, color: c, opacity: 0.35, badge: <span className="clock-hands-half">½</span> },
                { id: "piece", from: 240, to: 270, scale: "short", band: HOUR_BAND, color: c, opacity: 0.9 },
              ]}
            />
            <div className="clock-hands-row">
              <span className="clock-hands-bead" style={{ background: c }} aria-hidden="true" />
              <span className="clock-hands-cap">
                <Txt line={T.capFull} />
              </span>
            </div>
            <span className="clock-hands-cap">
              <Txt line={T.capHalf} />
            </span>
            <NameCard which="short" filled compact onTap={() => (k.cut(), k.say(T.nameShort))} />
            <NameCard which="long" filled compact onTap={() => (k.cut(), k.say(T.nameLong))} />
          </div>
        </Scene>
        <Actions>
          <Hint line={T.hintIdea} />
          <BigButton tone="plain" guide onClick={() => open(0)}>
            <Txt line={T.exMore} /> ▶
          </BigButton>
          <PractiseButton onClick={onPractise} />
        </Actions>
      </>
    );
  }

  const e = EXAMPLES[ex];
  return (
    <>
      <Scene>
        <div className="clock-hands-ex">
          <div className="clock-hands-ex-top">
            <Card>
              <Person who={e.who} size={150} />
            </Card>
            <ClockFace size={300} value={e.t} labels={{ face: T.exClock }} />
          </div>
          <Hint line={done ? (last ? T.helpExDoneLast : T.helpExDone) : T.hintEx} />
          <NumberChoices key={ex} options={e.options} picked={picked} onPick={pick} text={timeWords} say={timeWords} size={56} guide={!done} disabled={done} />
        </div>
      </Scene>
      <Actions compact>
        <BackArrow label={ex === 0 ? T.toIdea : T.exPrev} onClick={() => open(ex === 0 ? null : ex - 1)} />
        {!last && (
          <BigButton tone="plain" guide={done} onClick={() => open(ex + 1)}>
            <Txt line={T.exMore} /> ▶
          </BigButton>
        )}
        <PractiseButton guide={done && last} onClick={onPractise} />
      </Actions>
    </>
  );
}
