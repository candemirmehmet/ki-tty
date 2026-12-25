// Practice. Normal: a whole hour, read (which band number?) or set (turn the clock to a Handy time).
// Steep: 5 minute steps, read or set with both hands, and now and then the twelve twist (noon or midnight).
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, ClockFace, DigitalClock, Hint, NumberChoices, Person, Scene, Txt, clockDigits, forwardTo, mod, pick as pickLine, sfx, useCounting, useHelp, useKitty, useWatching, nudgeWatch } from "../../kit/index.ts";
import type { Band, Bi, Draw } from "../../kit/index.ts";
import { ActPic, HandyPic, SkyStrip } from "./art.tsx";
import { planOf, readHours } from "./draws.ts";
import type { K, Plan } from "./draws.ts";
import { DayBand, GuideHint, KeysDone, Look, bigLabels, timeLabel, useDayClock } from "./parts.tsx";
import { ACT, PART, T, partOfDay } from "./text.ts";

/** KI-tty's line for a wrong band hour x in a read round. */
function readMiss(p: Plan, x: number): Bi {
  const d = x - p.h;
  if (p.pm) return d === 0 ? T.pWrongForgot : d === 10 ? T.pWrongTen : T.pWrongOver;
  return d === 12 || d === 10 ? T.pWrongMorningPlus : T.pWrongMorningOther;
}

function actOf(p: Plan): Bi {
  return p.kind === "mid" ? PART.night : ACT[p.h24];
}

/** Whole recorded lines said one after the other: the part of the day and the act (exported, so recorded), then the ask. */
function roundLines(p: Plan): readonly Bi[] {
  const act = ACT[p.h24];
  if (p.kind === "noon") return [T.pNoon];
  if (p.kind === "mid") return [T.pMidnight];
  if (!p.steep) return p.kind === "read" ? [partOfDay(p.h24), act, T.pReadAsk] : [act, T.pSetAsk];
  return p.kind === "read" ? [partOfDay(p.h24), act, T.pReadSteepAsk] : [act, T.pSetSteepAsk];
}

function rightLine(p: Plan): Bi {
  if (p.kind === "noon") return T.pNoonRight;
  if (p.kind === "mid") return T.pMidRight;
  if (p.steep) return T.pRightSteep;
  if (p.kind === "set") return T.pRightSet;
  return p.pm ? pickLine(T.pRightPm, p.h) : T.pRightAm;
}

/** The practice board: sky of the round's time, the card, the clock, what she answers with, the band. */
function Frame({ p, done, clock, right, below, hint, lit }: { p: Plan; done: boolean; clock: ReactNode; right: ReactNode; below: ReactNode; hint: ReactNode; lit?: readonly number[] }) {
  const k = useKitty();
  return (
    <div className="clockday-board">
      <SkyStrip hour={p.target / 60} h={64} label={T.skyName[k.lang]} />
      <div className="clockday-row clockday-prow">
        <div className="clockday-card">
          {p.kind === "mid" ? <Person who="papa" size={60} /> : <ActPic h={p.h24} lang={k.lang} />}
          <Txt line={actOf(p)} />
          {p.kind === "set" && <DigitalClock value={p.target} label={timeLabel(p.target)} height={44} />}
        </div>
        {clock}
        <div className="clockday-panel">{right}</div>
      </div>
      <DayBand fill={done ? p.target : 0} paw={done ? p.target : null} stagger lit={lit} />
      {below}
      {hint}
    </div>
  );
}

function useRoundLine(p: Plan, intro: boolean) {
  const k = useKitty();
  useEffect(() => {
    const [first, ...rest] = roundLines(p);
    if (intro) {
      k.say(T.pSteepIntro, { mood: "curious" });
      k.say(first, { queue: true });
    } else k.say(first, { mood: "curious" });
    for (const l of rest) k.say(l, { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

function useFinish(p: Plan, onDone: () => void) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  return {
    done,
    finish() {
      sfx.group();
      setDone(true);
      onDone();
      k.say(rightLine(p), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
    },
  };
}

export function Round({ draw, band, intro, onDone }: { draw: Draw<K>; band: Band; intro: boolean; onDone: () => void }) {
  const [p] = useState(() => planOf(draw, band));
  const body = p.kind === "set" ? p.steep ? <SteepSetRound p={p} intro={intro} onDone={onDone} /> : <SetRound p={p} intro={intro} onDone={onDone} /> : <ReadRound p={p} intro={intro} onDone={onDone} />;
  return (
    <>
      <Scene>{body}</Scene>
      <Look />
    </>
  );
}

/** Read the clock (and the sky): which number does the band, or the Handy, show? */
function ReadRound({ p, intro, onDone }: { p: Plan; intro: boolean; onDone: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const twist = p.kind === "noon" || p.kind === "mid";
  // The twists keep their two fixed options (0 and 12): no third slip has a line yet (section 11).
  const [values] = useState(() => (twist ? [p.mm, 720 + p.mm] : readHours(p).map((x) => (p.steep ? x * 60 + p.mm : x))));
  useRoundLine(p, intro);
  const { done, finish } = useFinish(p, onDone);
  const [picked, setPicked] = useState<number | null>(null);
  const [counting, setCounting] = useState(false);
  const shown = cnt.shown("p");
  const startH = p.pm ? 12 : 0;
  const right = twist ? (p.kind === "noon" ? 720 + p.mm : p.mm) : p.steep ? p.target : p.h24;
  useHelp(done ? T.helpPDone : twist ? T.helpPTwelve : T.helpPRead);

  const pick = (x: number) => {
    k.cut();
    cnt.clear();
    setPicked(x);
    setCounting(false);
    if (x === right) {
      finish();
      return;
    }
    k.react("wrongPick");
    if (twist) {
      k.say(p.kind === "noon" ? T.pNoonPicked0 : T.pMidPicked12);
      return;
    }
    const hour = p.steep ? Math.floor(x / 60) : x;
    setCounting(true);
    k.say(readMiss(p, hour), { then: () => cnt.run("p", p.h, { say: (i) => String(startH + i) }) });
  };
  return (
    <Frame
      p={p}
      done={done}
      lit={counting ? Array.from({ length: shown }, (_, i) => startH + i) : undefined}
      clock={<ClockFace size={280} value={p.target} labels={{ face: T.bigClock }} ghosts={counting ? [{ id: "g", value: (startH + shown) * 60, hand: "short" }] : undefined} />}
      right={
        <div role="img" aria-label={T.handyLabel[k.lang]}>
          <HandyPic text={done ? clockDigits(p.target) : "?"} />
        </div>
      }
      below={
        <NumberChoices
          options={values}
          picked={picked}
          disabled={done}
          label={T.hintPredict}
          text={p.steep ? (v) => clockDigits(v) : undefined}
          say={p.steep ? (v) => timeLabel(v) : undefined}
          onPick={pick}
        />
      }
      hint={
        done ? null : (
          <GuideHint>
            <Hint line={T.hintPredict} />
          </GuideHint>
        )
      }
    />
  );
}

/** Set a whole hour: turn the long hand until the short hand stands on the number (release answers), or tap the number. */
function SetRound({ p, intro, onDone }: { p: Plan; intro: boolean; onDone: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const start = p.pm ? 720 : 0;
  const c = useDayClock(start);
  useRoundLine(p, intro);
  const { done, finish } = useFinish(p, onDone);
  const [counting, setCounting] = useState(false);
  // A turn by arrow keys is answered by «Fertig», never by itself.
  const [keyed, setKeyed] = useState(false);
  const shown = cnt.shown("p");
  const startH = start / 60;
  useHelp(done ? T.helpPDone : T.helpPSet);

  const answer = (x: number) => {
    if (done || x === start) return;
    k.cut();
    cnt.clear();
    setKeyed(false);
    const n = Math.floor(x / 60) % 12 || 12;
    if (n === p.h) {
      setCounting(false);
      finish();
      return;
    }
    c.jump(start);
    setCounting(true);
    const R = p.h24;
    const line = !p.pm ? T.pWrongMorningOther : n === R % 10 ? T.pSetDrop : T.pWrongOver;
    k.react("wrongPick");
    k.say(line, { then: () => cnt.run("p", p.h, { say: (i) => String(startH + i), then: () => k.say(T.pSetAgain) }) });
  };
  return (
    <Frame
      p={p}
      done={done}
      lit={counting ? Array.from({ length: shown }, (_, i) => startH + i) : undefined}
      clock={
        <ClockFace
          size={280}
          value={c.v}
          sweep={c.sweep}
          drive="long"
          snap={60}
          min={start}
          max={start + 720}
          numberTap="hour"
          pace={100}
          disabled={done}
          labels={bigLabels()}
          ghosts={counting && !done ? [{ id: "g", value: (startH + shown) * 60, hand: "short" }] : undefined}
          onChange={c.set}
          onHour={c.onHour}
          // Queued, so a counting help still pending after a wrong set goes on.
          onKnobTap={() => k.say(T.hintSet, { queue: true })}
          onHandTap={(hand) => k.say(hand === "short" ? T.akrepTapSet : T.hintSet, { queue: true })}
          onSettle={(x, how) => {
            if (how === "key") setKeyed(x !== start);
            else answer(x);
          }}
        />
      }
      right={<KeysDone on={keyed && !done} onClick={() => answer(c.v)} />}
      below={null}
      hint={
        done ? null : (
          <GuideHint>
            <Hint line={T.hintSet} />
          </GuideHint>
        )
      }
    />
  );
}

/** Set hours and minutes: drag the long hand in 5 minute steps, or pick a hand chip and tap a number; then Fertig. */
function SteepSetRound({ p, intro, onDone }: { p: Plan; intro: boolean; onDone: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const watching = useWatching();
  const start = p.pm ? 720 : 0;
  const c = useDayClock(start);
  useRoundLine(p, intro);
  const { done, finish } = useFinish(p, onDone);
  const [chip, setChip] = useState<"hour" | "min" | null>(null);
  const [counting, setCounting] = useState(false);
  const shown = cnt.shown("p");
  const startH = start / 60;
  const changed = c.v !== start;
  useHelp(done ? T.helpPDone : T.helpPSteep);

  const check = () => {
    k.cut();
    cnt.clear();
    setCounting(false);
    const hourOk = Math.floor(c.v / 60) % 12 === p.h % 12;
    const minOk = mod(c.v, 60) === p.mm;
    if (hourOk && minOk) {
      finish();
      return;
    }
    k.react("wrongPick");
    if (hourOk) {
      k.say(T.pSteepMinOff);
      return;
    }
    setCounting(true);
    k.say(minOk ? T.pSteepHourOff : T.pSteepBothOff, { then: () => cnt.run("p", p.h, { say: (i) => String(startH + i) }) });
  };
  const toNumber = (n: number) => {
    k.cut();
    if (chip === "hour") c.turnTo(forwardTo(c.v, n, "hour"), undefined, 150);
    else c.turnTo(forwardTo(c.v, n, "long"));
  };
  const chipButton = (which: "hour" | "min", line: Bi) => (
    <button
      type="button"
      className="clockday-chip"
      aria-pressed={chip === which}
      aria-disabled={watching || done}
      data-pop=""
      onClick={() => {
        if (watching) {
          nudgeWatch();
          return;
        }
        if (done) return;
        sfx.tap();
        setChip(which);
      }}
    >
      <Txt line={line} />
    </button>
  );
  return (
    <Frame
      p={p}
      done={done}
      lit={counting ? Array.from({ length: shown }, (_, i) => startH + i) : undefined}
      clock={
        <ClockFace
          size={280}
          value={c.v}
          sweep={c.sweep}
          drive="long"
          snap={5}
          min={start}
          numberTap="report"
          numberState={() => (chip === null ? "notYet" : "open")}
          disabled={done}
          labels={bigLabels()}
          ghosts={counting && !done ? [{ id: "g", value: (startH + shown) * 60, hand: "short" }] : undefined}
          onChange={c.set}
          onHour={c.onHour}
          onNumber={toNumber}
          // The number under the knob is inert and the knob takes its tap: with a chip chosen that tap means
          // the number, not the kit's +5 minute nudge (h equal to m, as at 4:20). With the minute chip the long
          // hand is already on it, so the tap moves nothing.
          onKnobTap={chip === null ? undefined : chip === "hour" ? () => toNumber(mod(c.v, 60) / 5 || 12) : () => k.say(T.hintSteepSet, { queue: true })}
          onHandTap={(hand) => k.say(hand === "short" ? T.akrepTapSteep : T.hintSteepSet, { queue: true })}
        />
      }
      right={
        <>
          <div className="clockday-panel" data-guide={!changed && !done ? "tap" : undefined}>
            {chipButton("hour", T.chipHour)}
            {chipButton("min", T.chipMinute)}
          </div>
          <BigButton tone="go" pop guide={changed && !done} disabled={done} onClick={check}>
            <Txt line={T.btnDone} />
          </BigButton>
        </>
      }
      below={null}
      hint={
        done ? null : (
          <div className="clockday-hint">
            <Hint line={T.hintSteepSet} />
          </div>
        )
      }
    />
  );
}
