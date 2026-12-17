// Practice. Normal: a whole hour, read (which band number?) or set (turn the clock to a Handy time).
// Steep: 5 minute steps, read or set with both hands, and now and then the twelve twist (noon or midnight).
import { useEffect, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { BigButton, ClockFace, DigitalClock, Hint, NumberChoices, Person, Scene, Txt, clockDigits, forwardTo, mod, pick as pickLine, randInt, sfx, useCounting, useHelp, useKitty, useWatching, nudgeWatch } from "../../kit/index.ts";
import type { Band, Bi, Draw, PracticeSpec } from "../../kit/index.ts";
import { ActPic, HandyPic, SkyStrip } from "./art.tsx";
import { DayBand, GuideHint, Look, bigLabels, handsApart, timeLabel, useDayClock } from "./parts.tsx";
import { ACT, PART, T, partOfDay } from "./text.ts";

// h: the number on the dial (1..11). pm (normal): 0 first round, 1 and 2 second round, so h24 is 1..11 or 13..23
// and 12 and 0 never come. part (steep): 0 first round, 1 and 2 second round, 3 noon twist, 4 midnight twist
// (twists only as read rounds). m: minutes m * 5, 5..55. kind: 0 read, 1 set.
export type K = "h" | "pm" | "part" | "m" | "kind";
export const SPEC: PracticeSpec<K> = {
  normal: { h: [1, 11], pm: [0, 2], part: [0, 0], m: [0, 0], kind: [0, 1] },
  steep: { h: [1, 11], pm: [0, 0], part: [0, 4], m: [1, 11], kind: [0, 1] },
  where: (n, band) => band === "normal" || n.part <= 2 || n.kind === 0,
};

type Kind = "read" | "set" | "noon" | "mid";
interface Plan {
  readonly kind: Kind;
  readonly steep: boolean;
  /** The number on the dial, 1..11 (12 for the twists). */
  readonly h: number;
  readonly h24: number;
  readonly mm: number;
  /** Second round (13..23). */
  readonly pm: boolean;
  /** The time in minutes, 0..1439. */
  readonly target: number;
}

function planOf(d: Draw<K>, band: Band): Plan {
  const steep = band === "steep";
  const mm = steep ? d.m * 5 : 0;
  const kind: Kind = steep && d.part === 3 ? "noon" : steep && d.part === 4 ? "mid" : d.kind === 0 ? "read" : "set";
  const pm = steep ? d.part === 1 || d.part === 2 : d.pm > 0;
  const h24 = kind === "noon" ? 12 : kind === "mid" ? 0 : pm ? d.h + 12 : d.h;
  return { kind, steep, h: kind === "noon" || kind === "mid" ? 12 : d.h, h24, mm, pm, target: h24 * 60 + mm };
}

/** Where the right answer sat in the last read rounds: its place and how many rounds in a row. */
export interface PlaceRun {
  readonly place: number;
  readonly times: number;
}

/**
 * Three options for a read round, as band hours: the right one and two tempting ones from the pools, with
 * the right one smallest, middle or largest (after the kit sorts), at random among the places the pools
 * allow, and never three rounds in a row at the same place when another is possible (a strict rotation
 * would be a pattern she can learn). Every option stays within 1..23.
 */
function readHours(p: Plan, last: PlaceRun | null): { hours: number[]; place: number } {
  const { h } = p;
  const below = p.pm ? [h, h + 10, h + 11] : [h - 1, h - 2].filter((x) => x >= 1);
  const above = p.pm ? [h + 13, h + 14].filter((x) => x <= 23) : [h + 12, h + 10];
  const allowed = [0, 1, 2].filter((q) => q <= below.length && 2 - q <= above.length);
  const pool = last !== null && last.times >= 2 && allowed.length > 1 ? allowed.filter((q) => q !== last.place) : allowed;
  const place = pool[randInt(0, pool.length - 1)];
  return { hours: [...below.slice(0, place), p.h24, ...above.slice(0, 2 - place)], place };
}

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

export function Round({ draw, band, intro, lastPlace, onDone }: { draw: Draw<K>; band: Band; intro: boolean; lastPlace: RefObject<PlaceRun | null>; onDone: () => void }) {
  const [p] = useState(() => planOf(draw, band));
  const body = p.kind === "set" ? p.steep ? <SteepSetRound p={p} intro={intro} onDone={onDone} /> : <SetRound p={p} intro={intro} onDone={onDone} /> : <ReadRound p={p} intro={intro} lastPlace={lastPlace} onDone={onDone} />;
  return (
    <>
      <Scene>{body}</Scene>
      <Look />
    </>
  );
}

/** Read the clock (and the sky): which number does the band, or the Handy, show? */
function ReadRound({ p, intro, lastPlace, onDone }: { p: Plan; intro: boolean; lastPlace: RefObject<PlaceRun | null>; onDone: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const twist = p.kind === "noon" || p.kind === "mid";
  const [{ values, run }] = useState((): { values: number[]; run: PlaceRun | null } => {
    if (twist) return { values: [p.mm, 720 + p.mm], run: null };
    const last = lastPlace.current;
    const r = readHours(p, last);
    return { values: r.hours.map((x) => (p.steep ? x * 60 + p.mm : x)), run: { place: r.place, times: last?.place === r.place ? last.times + 1 : 1 } };
  });
  // Set, not counted up here: StrictMode runs this twice.
  useEffect(() => {
    if (run) lastPlace.current = run;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
    if (twist) {
      k.say(p.kind === "noon" ? T.pNoonPicked0 : T.pMidPicked12, { mood: "thinking" });
      return;
    }
    const hour = p.steep ? Math.floor(x / 60) : x;
    setCounting(true);
    k.say(readMiss(p, hour), { mood: "thinking", then: () => cnt.run("p", p.h, { say: (i) => String(startH + i) }) });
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
  const shown = cnt.shown("p");
  const startH = start / 60;
  useHelp(done ? T.helpPDone : T.helpPSet);

  const answer = (x: number) => {
    if (done || x === start) return;
    k.cut();
    cnt.clear();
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
    k.say(line, { mood: "thinking", then: () => cnt.run("p", p.h, { say: (i) => String(startH + i), then: () => k.say(T.pSetAgain) }) });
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
          onHandTap={handsApart(c.v) ? (hand) => k.say(hand === "short" ? T.akrepTapSet : T.hintSet, { queue: true }) : undefined}
          onSettle={(x, how) => {
            if (how !== "key") answer(x);
          }}
        />
      }
      right={null}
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
    if (hourOk) {
      k.say(T.pSteepMinOff, { mood: "thinking" });
      return;
    }
    setCounting(true);
    k.say(minOk ? T.pSteepHourOff : T.pSteepBothOff, { mood: "thinking", then: () => cnt.run("p", p.h, { say: (i) => String(startH + i) }) });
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
          onHandTap={handsApart(c.v) ? (hand) => k.say(hand === "short" ? T.akrepTapSteep : T.hintSteepSet, { queue: true }) : undefined}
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
