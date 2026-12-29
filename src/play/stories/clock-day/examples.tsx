// The idea (the band curls into the two rings, then the picture sum 3 + one round = 15:00) and its three
// examples with Papa, Oma and Opa.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BackArrow,
  BigButton,
  ClockFace,
  Decision,
  DigitalClock,
  Hint,
  KIT,
  MoreExamples,
  NumberChoices,
  Person,
  PractiseButton,
  Scene,
  Txt,
  at,
  sfx,
  shuffle,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BedPic, BoardPic, CakePic, HandyPic, RingChip, SkyStrip } from "./art.tsx";
import { Picked } from "./boards.tsx";
import { DayBand, GuideHint, KeysDone, Look, MiniClock, bigLabels, daySlices, timeLabel, useDayClock } from "./parts.tsx";
import type { Pin } from "./parts.tsx";
import { T } from "./text.ts";

function Row({ left, clock, right }: { left: ReactNode; clock: ReactNode; right: ReactNode }) {
  return (
    <div className="clockday-row">
      <div className="clockday-panel">{left}</div>
      {clock}
      <div className="clockday-panel">{right}</div>
    </div>
  );
}

/** The trick, the inner ring and what it is good for; "Noch ein Beispiel" opens the examples. */
export function IdeaBoard({ onPractise }: { onPractise: () => void }) {
  const k = useKitty();
  const [ex, setEx] = useState<number | null>(null);
  const [morph, setMorph] = useState(!k.calm);
  useWatch(ex === null && morph);
  const go = (i: number | null) => {
    k.cut();
    setEx(i);
  };
  if (ex !== null) return <Example key={ex} i={ex} onBack={() => go(ex === 0 ? null : ex - 1)} onMore={() => go(ex + 1)} onPractise={onPractise} />;
  return (
    <>
      <Scene>
        <div className="clockday-board">
          <SkyStrip hour={12} panorama label={T.skyName[k.lang]} />
          <Row
            left={
              <div role="img" aria-label={`${T.handyLabel[k.lang]} 15:00`}>
                <HandyPic text="15:00" />
              </div>
            }
            clock={<ClockFace size={288} value={1440} labels={{ face: T.bigClock }} slices={morph ? [] : daySlices(1440)} inner24={morph ? "off" : "on"} />}
            right={
              <>
                <div role="img" aria-label={`${T.boardLabel[k.lang]} 19:00`}>
                  <BoardPic lang={k.lang} text="19:00" />
                </div>
                <MiniClock size={64} value={420} label={T.clockAt(7)} />
              </>
            }
          />
          <div style={{ height: 70, display: "grid", placeItems: "center" }}>
            {morph ? (
              <motion.div
                initial={{ opacity: 1, y: 0, scale: 1 }}
                animate={{ opacity: 0, y: -140, scale: 0.45, rotate: 90 }}
                transition={{ duration: 1.4, ease: "easeIn" }}
                onAnimationComplete={() => setMorph(false)}
              >
                <DayBand fill={1440} paw={null} />
              </motion.div>
            ) : (
              <motion.div className="clockday-sum" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <MiniClock size={64} value={900} label={T.clockAt(3)} badge="sun" slices={daySlices(900, { from: 720, glow: [12, 15] })} />
                <span aria-hidden="true">+</span>
                <span role="img" aria-label={T.ringChip[k.lang]}>
                  <RingChip />
                </span>
                <span aria-hidden="true">=</span>
                <DigitalClock value={900} label={timeLabel(900)} height={56} />
              </motion.div>
            )}
          </div>
          <div className="clockday-hint">
            <Hint line={T.hintIdea} />
          </div>
        </div>
      </Scene>
      <Actions compact>
        <div className="clockday-acts">
          <MoreExamples line={T.exMore} quiet guide onClick={() => go(0)} />
          <PractiseButton onClick={onPractise} />
        </div>
      </Actions>
      <Look />
    </>
  );
}

const LAST = 2;
const EX_LINE: readonly Bi[] = [T.exPapa, T.exOma, T.exOpa];

function Example({ i, onBack, onMore, onPractise }: { i: number; onBack: () => void; onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  useEffect(() => {
    k.say(at(EX_LINE, i, "example line"), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the example's line, once per example
  useHelp(done ? (i === LAST ? T.helpExDoneLast : T.helpExDone) : i === 0 ? T.helpExSet : i === 1 ? T.helpExPick : T.helpExWho);
  const body = i === 0 ? <PapaEx done={done} onDone={() => setDone(true)} /> : i === 1 ? <OmaEx done={done} onDone={() => setDone(true)} /> : <BedEx done={done} onDone={() => setDone(true)} />;
  return (
    <>
      <Scene>{body}</Scene>
      <Actions compact>
        <div className="clockday-acts">
          <BackArrow label={i === 0 ? T.toIdea : T.exPrev} onClick={onBack} />
          {i < LAST && (
            <MoreExamples line={T.exMore} quiet guide={done} onClick={onMore} />
          )}
          <PractiseButton onClick={onPractise} guide={done && i === LAST} />
        </div>
      </Actions>
      <Look />
    </>
  );
}

function ExHint({ line, done }: { line: Bi; done: boolean }) {
  if (done) return null;
  return (
    <GuideHint>
      <Hint line={line} />
    </GuideHint>
  );
}

/** Papa's train (bus in Turkish) leaves at 17.00: she sets the clock, starting at 12:00. */
function PapaEx({ done, onDone }: { done: boolean; onDone: () => void }) {
  const k = useKitty();
  const c = useDayClock(720);
  const cnt = useCounting();
  const [counting, setCounting] = useState(false);
  // A turn by arrow keys is answered by «Fertig», never by itself.
  const [keyed, setKeyed] = useState(false);
  const shown = cnt.shown("papa");
  const answer = (x: number) => {
    if (done || x === 720) return;
    k.cut();
    cnt.clear();
    setKeyed(false);
    const n = Math.floor(x / 60) % 12 || 12;
    if (n === 5) {
      setCounting(false);
      sfx.group();
      onDone();
      k.say(T.exPapaRight, { mood: "happy" });
      return;
    }
    c.jump(720);
    setCounting(true);
    k.react("wrongPick");
    k.say(n === 7 ? T.exPapaSeven : T.exPapaOther, { then: () => cnt.run("papa", 5, { say: (j) => String(12 + j), then: () => k.say(T.pSetAgain) }) });
  };
  return (
    <div className="clockday-board">
      <SkyStrip hour={17} label={T.skyName[k.lang]} />
      <Row
        left={<Person who="papa" size={64} />}
        clock={
          <ClockFace
            size={288}
            value={c.v}
            sweep={c.sweep}
            drive="long"
            snap={60}
            min={720}
            max={1440}
            numberTap="hour"
            pace={100}
            disabled={done}
            labels={bigLabels()}
            slices={done ? daySlices(1020, { from: 720 }) : []}
            ghosts={counting && !done ? [{ id: "g", value: 720 + shown * 60, hand: "short" }] : undefined}
            onChange={c.set}
            onHour={c.onHour}
            // Queued, so a counting help still pending after a wrong set goes on.
            onKnobTap={() => k.say(T.hintSet, { queue: true })}
            onHandTap={(hand) => k.say(hand === "short" ? T.akrepTapSet : T.hintSet, { queue: true })}
            onSettle={(x, how) => {
              if (how === "key") setKeyed(x !== 720);
              else answer(x);
            }}
          />
        }
        right={
          <>
            <div role="img" aria-label={`${T.boardLabel[k.lang]} 17:00`}>
              <BoardPic lang={k.lang} text="17:00" />
            </div>
            <KeysDone on={keyed && !done} onClick={() => answer(c.v)} />
          </>
        }
      />
      <DayBand fill={done ? 1020 : 0} from={720} paw={done ? 1020 : null} stagger lit={counting ? Array.from({ length: shown }, (_, j) => 12 + j) : undefined} />
      <ExHint line={T.hintSet} done={done} />
    </div>
  );
}

/** Oma's cake at 4 in the afternoon: which number does Mama write, as on the Handy? */
function OmaEx({ done, onDone }: { done: boolean; onDone: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const [picked, setPicked] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);
  const shown = cnt.shown("oma");
  const pick = (n: number) => {
    k.cut();
    cnt.clear();
    setPicked(n);
    setCounting(false);
    if (n === 16) {
      sfx.group();
      onDone();
      k.say(T.exOmaRight, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    if (n === 17) {
      setCounting(true);
      k.say(T.exOmaSeventeen, { then: () => cnt.run("oma", 4, { say: (j) => String(12 + j) }) });
      return;
    }
    k.say(n === 4 ? T.exOmaFour : T.exOmaFourteen);
  };
  return (
    <div className="clockday-board">
      <SkyStrip hour={16} label={T.skyName[k.lang]} />
      <Row
        left={
          <>
            <Person who="babaanne" size={64} />
            <div className="clockday-note" role="img" aria-label={T.noteCard[k.lang]}>
              {done ? <DigitalClock value={960} label={timeLabel(960)} height={44} /> : "?"}
            </div>
          </>
        }
        clock={<ClockFace size={288} value={960} labels={{ face: T.bigClock }} ghosts={counting ? [{ id: "g", value: 720 + shown * 60, hand: "short" }] : undefined} />}
        right={<CakePic size={64} />}
      />
      <NumberChoices options={[4, 14, 16, 17]} picked={picked} onPick={pick} disabled={done} label={T.hintPredict} />
      <ExHint line={T.hintPredict} done={done} />
    </div>
  );
}

/**
 * Opa at 10 in the evening, Oma at 21 Uhr: who is in bed first? Comparing the bare numbers (10 and 21) picks
 * Opa, so only plus 12 finds Oma. The cards' sides are shuffled per visit.
 */
function BedEx({ done, onDone }: { done: boolean; onDone: () => void }) {
  const k = useKitty();
  const [order] = useState(() => shuffle(["dede", "babaanne"] as const));
  const [opaTried, setOpaTried] = useState(false);
  const pick = (who: "dede" | "babaanne") => {
    k.cut();
    if (who === "babaanne") {
      sfx.group();
      onDone();
      k.say(T.exOpaRight, { mood: "happy" });
      return;
    }
    setOpaTried(true);
    k.react("wrongPick");
    k.say(T.exOpaWrong);
  };
  const pins: Pin[] =
    done || opaTried
      ? [
          { id: "oma", h: 21, pic: <Person who="babaanne" size={26} />, stem: 4, glow: done },
          { id: "opa", h: 22, pic: <Person who="dede" size={26} />, stem: 20 },
        ]
      : [];
  return (
    <div className="clockday-board">
      <SkyStrip hour={19.5} h={56} label={T.skyName[k.lang]} />
      <Decision className="clockday-who">
        {order.map((who) => (
          <div key={who} className="clockday-who-col">
            <div className="clockday-who-card">
              <Person who={who} size={80} />
              <BedPic size={40} moon={false} />
              {who === "babaanne" ? (
                <DigitalClock value={1260} label={timeLabel(1260)} height={48} />
              ) : (
                <>
                  <MiniClock size={64} value={1320} label={T.cardOpa10} badge="moon" />
                  <Txt line={T.cardOpa10} />
                </>
              )}
            </div>
            <Picked on={who === "dede" && opaTried}>
              <BigButton tone="plain" onClick={() => pick(who)} disabled={done}>
                <Person who={who} size={40} />
                <Txt line={who === "dede" ? KIT.dede : KIT.babaanne} />
              </BigButton>
            </Picked>
          </div>
        ))}
      </Decision>
      <DayBand fill={0} paw={null} pins={pins.length > 0 ? pins : undefined} />
      <ExHint line={T.hintWho} done={done} />
    </div>
  );
}
