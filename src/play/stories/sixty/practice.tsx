// Practice. Normal: share an hour fairly among 2 to 6 players (kind 0, a = players: stop at 30, 20, 15, 12 or 10),
// or turn a time word (kind 1, a = quarters 1 to 3: 15, 30, 45 minutes). Steep: turn 75 to 180 minutes with hour
// tokens and pick the total (kind 2, a = quarters 5 to 12), or pick the seconds of 2 to 5 minutes (kind 3,
// a = minutes: 120 to 300). Normal rounds have no options; steep picks place the answer smallest, middle or
// largest in turn (slot).
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, ClockFace, DigitalClock, NumberChoices, PASSED_COLOR, Scene, Txt, clockDigits, crossings, pick as pickLine, randInt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, ClockSlice, Draw, PracticeSpec } from "../../kit/index.ts";
import { BookSvg, HammockSvg, LakeSvg, NotesSvg, PanSvg, RicePotSvg, ShoeSvg, TeapotSvg, ToothbrushSvg } from "./art.tsx";
import {
  Board,
  FACE,
  FaceDisc,
  FamilyPanel,
  HintBox,
  LABELS60,
  LEFT_COLOR,
  MARGIN,
  MinuteCard,
  Nudges,
  PCOLOR,
  PLAYERS,
  PicCard,
  SEC_COLOR,
  Shelf,
  SixtyLook,
  nextNum,
  useLive,
  useTokens,
} from "./parts.tsx";
import type { Tok } from "./parts.tsx";
import { T } from "./text.ts";

export type K = "kind" | "a";
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 1], a: [1, 6] },
  steep: { kind: [2, 3], a: [2, 12] },
  where: (d) => (d.kind === 0 ? d.a >= 2 : d.kind === 1 ? d.a <= 3 : d.kind === 2 ? d.a >= 5 : d.a <= 5),
};

/** Where the right answer sits among three: 0 smallest, 1 middle, 2 largest. */
export type Slot = 0 | 1 | 2;

function build(answer: number, small: readonly number[], large: readonly number[], slot: Slot): number[] | null {
  if (slot === 0) return large.length >= 2 ? [answer, large[0], large[1]] : null;
  if (slot === 1) return small.length >= 1 && large.length >= 1 ? [small[0], answer, large[0]] : null;
  return small.length >= 2 ? [small[0], small[1], answer] : null;
}
/** The slot asked for, or the next one that can be built. */
function placeOptions(answer: number, small: readonly number[], large: readonly number[], slot: Slot): number[] {
  for (let i = 0; i < 3; i++) {
    const o = build(answer, small, large, ((slot + i) % 3) as Slot);
    if (o) return o;
  }
  return [answer];
}
const uniq = (xs: readonly number[], not: readonly number[]): number[] => xs.filter((x, i) => x > 0 && !not.includes(x) && xs.indexOf(x) === i);

export function hoursOptions(a: number, slot: Slot): number[] {
  const t = 15 * a;
  const h = Math.floor(a / 4);
  const r = a % 4;
  const small = uniq([r > 0 ? 60 * h : t - 60, t - 15, t - 30], [t]);
  const large = uniq([100 * h + 25 * r, t + 15, t + 60], [t, ...small]);
  return placeOptions(t, small, large, slot);
}
export function secondsOptions(m: number, slot: Slot): number[] {
  const s = 60 * m;
  const small = uniq([s - 60, s - 30], [s]);
  const large = uniq([100 * m, s + 60], [s, ...small]);
  return placeOptions(s, small, large, slot);
}
function missHours(x: number, a: number): Bi {
  const t = 15 * a;
  const h = Math.floor(a / 4);
  const r = a % 4;
  // Whole hours leave no piece on the clock, so no line may point at one.
  if (r === 0) return x === 100 * h ? T.pMiss100Full : T.pMissHour;
  if (x === 100 * h + 25 * r) return T.pMiss100;
  if (x === 60 * h) return T.pMissPart;
  if (x === t - 60 || x === t + 60) return T.pMissHour;
  return T.pMissNear;
}

const badge = (n: number): ReactNode => <span className="sixty-badge">{n}</span>;
const WORD_PIC: Readonly<Record<number, ReactNode>> = { 1: <RicePotSvg />, 2: <BookSvg />, 3: <ShoeSvg /> };
/** The word round's given time, shown under its picture (the Turkish word for 45 is the minutes). */
const WORD_TAG: Readonly<Record<number, Bi>> = { 1: T.quarterLabel, 2: T.halfLabel, 3: T.threeQLabel };
const SEC_PIC:Readonly<Record<number, ReactNode>> = { 2: <ToothbrushSvg />, 3: <TeapotSvg />, 4: <NotesSvg />, 5: <PanSvg /> };

interface RoundProps {
  readonly onDone: () => void;
  readonly bar: ReactNode;
}

export function Round({ draw, slot, onDone, bar }: RoundProps & { draw: Draw<K>; slot: Slot }) {
  if (draw.kind === 0) return <ShareRound n={draw.a} onDone={onDone} bar={bar} />;
  if (draw.kind === 1) return <WordRound a={draw.a} onDone={onDone} bar={bar} />;
  if (draw.kind === 2) return <HoursRound a={draw.a} slot={slot} onDone={onDone} bar={bar} />;
  return <SecondsRound m={draw.a} slot={slot} onDone={onDone} bar={bar} />;
}

function Frame({ clock, under, answer, right, bar }: { clock: ReactNode; under?: ReactNode; answer: ReactNode; right: ReactNode; bar: ReactNode }) {
  return (
    <>
      <Scene>
        <Board clock={clock} under={under} answer={answer} right={right} />
      </Scene>
      <Actions compact>{bar}</Actions>
      <SixtyLook />
    </>
  );
}

function ShareRound({ n, onDone, bar }: RoundProps & { n: number }) {
  const k = useKitty();
  const c = useCounting();
  const people = PLAYERS.slice(0, n);
  const [v, setV] = useState(0);
  const L = useLive(0);
  const [dealt, setDealt] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.say(pickLine(T.pShare, n));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPTurn);

  const touched = () => {
    if (dealt !== null) {
      setDealt(null);
      c.clear();
    }
  };
  const set = (x: number) => {
    const to = Math.max(0, Math.min(60, x));
    touched();
    setV(to);
    L.setLive(to);
  };

  const fertig = () => {
    k.cut();
    const m = v;
    if (m === 0) {
      sfx.lookAgain();
      k.say(T.zeroSlice, { mood: "thinking" });
      return;
    }
    setDealt(m);
    c.run("deal", n, { step: 300 });
    if (n * m === 60) {
      sfx.group();
      setDone(true);
      onDone();
      k.say(pickLine(T.pShareRight, n), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
    } else if (n * m < 60) k.say(T.pShareLess, { mood: "thinking" });
    else k.say(T.pShareMore, { mood: "thinking" });
  };

  const shown = dealt === null ? 0 : k.calm ? n : c.shown("deal");
  const slices: ClockSlice[] = [];
  if (dealt === null) slices.push({ id: "live", from: 0, to: "hand", color: PCOLOR.papa, badge: L.live > 0 ? badge(L.live) : undefined });
  else {
    const m = dealt;
    for (let i = 0; i < shown; i++) {
      const from = i * m;
      const to = (i + 1) * m;
      const color = PCOLOR[people[i]];
      // Only the part past the 12 is dashed; a slice that crosses it keeps its part inside the hour solid.
      if (to <= 60) slices.push({ id: `d${i}`, from, to, color, look: "solid", badge: m >= 8 ? badge(m) : undefined });
      else {
        if (from < 60) slices.push({ id: `d${i}`, from, to: 60, color, look: "solid" });
        slices.push({ id: `d${i}x`, from: Math.max(from, 60), to, color, look: "dashed" });
      }
    }
    if (shown === n && n * m < 60) slices.push({ id: "left", from: n * m, to: 60, color: LEFT_COLOR, badge: badge(60 - n * m) });
  }

  return (
    <Frame
      bar={bar}
      clock={
        <ClockFace
          size={FACE}
          margin={MARGIN}
          value={v}
          hands={{ short: false }}
          min={0}
          max={60}
          drive={done ? "none" : "long"}
          numberTap={done ? "off" : "forward"}
          pace={200}
          labels={LABELS60}
          onChange={(x, how) => {
            touched();
            setV(x);
            L.onChange(x, how);
          }}
          onStep={L.onStep}
          slices={slices}
          guide={done || L.live > 0 ? undefined : { knob: "from", number: { n: nextNum(L.live), kind: "to" } }}
        />
      }
      under={<Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={done} />}
      answer={
        done ? null : (
          <BigButton tone="plain" pop onClick={fertig}>
            <Txt line={T.btnDone} />
          </BigButton>
        )
      }
      right={
        <>
          {n <= 4 && (
            <PicCard>
              <HammockSvg />
            </PicCard>
          )}
          <FamilyPanel people={people} size={n > 4 ? 46 : 52} />
          <HintBox line={done ? T.pNextDo : T.hintPTurn} guide={!done && L.live > 0} />
        </>
      }
    />
  );
}

function WordRound({ a, onDone, bar }: RoundProps & { a: number }) {
  const k = useKitty();
  const [start] = useState(() => randInt(8, 18) * 60);
  const [v, setV] = useState(start);
  const L = useLive(start);
  const [done, setDone] = useState(false);

  useEffect(() => {
    k.say(pickLine(T.pWord, a));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPTurn);

  const set = (x: number) => {
    const to = Math.max(start, Math.min(start + 59, x));
    setV(to);
    L.setLive(to);
  };
  const fertig = () => {
    k.cut();
    const m = v - start;
    if (m === 15 * a) {
      sfx.group();
      setDone(true);
      onDone();
      k.say(pickLine(T.pWordRight, a), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
    } else k.say(pickLine(m < 15 * a ? T.pWordLess : T.pWordMore, a), { mood: "thinking" });
  };

  return (
    <Frame
      bar={bar}
      clock={
        <ClockFace
          size={FACE}
          margin={MARGIN}
          value={v}
          min={start}
          max={start + 59}
          drive={done ? "none" : "long"}
          numberTap={done ? "off" : "forward"}
          pace={200}
          labels={LABELS60}
          onChange={(x, how) => {
            setV(x);
            L.onChange(x, how);
          }}
          onStep={L.onStep}
          slices={[{ id: "w", from: start, to: "hand", color: PASSED_COLOR }]}
          guide={done || L.live > start ? undefined : { knob: "from", number: { n: nextNum(L.live), kind: "to" } }}
        />
      }
      under={
        <Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={done}>
          <DigitalClock value={L.live} label={T.clockAria(clockDigits(L.live))} height={52} />
        </Nudges>
      }
      answer={
        done ? null : (
          <BigButton tone="plain" pop onClick={fertig}>
            <Txt line={T.btnDone} />
          </BigButton>
        )
      }
      right={
        <>
          <PicCard>
            {WORD_PIC[a]}
            <span className="sixty-tag">{k.t(WORD_TAG[a])}</span>
          </PicCard>
          <MinuteCard m={L.live - start} color={PASSED_COLOR} />
          <HintBox line={done ? T.pNextDo : T.hintPTurn} guide={!done && L.live > start} />
        </>
      }
    />
  );
}

function HoursRound({ a, slot, onDone, bar }: RoundProps & { a: number; slot: Slot }) {
  const k = useKitty();
  const tok = useTokens(k.calm);
  const [start] = useState(() => randInt(8, 18) * 60);
  const [v, setV] = useState(start);
  const L = useLive(start);
  const [phase, setPhase] = useState<"turn" | "pick" | "done">("turn");
  const [opts, setOpts] = useState<readonly number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const total = 15 * a;
  const max = start + 239;

  useEffect(() => {
    k.say(pickLine(T.pHours, a));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(phase === "turn" ? T.helpPTurn : phase === "pick" ? T.helpPPick : T.helpPDone);

  const hour = (dir: 1 | -1) => {
    if (dir > 0) tok.add([{ v: 60, color: PASSED_COLOR }]);
    else tok.remove();
  };
  const set = (x: number) => {
    const to = Math.max(start, Math.min(max, x));
    for (const c of crossings(v, to, 60)) if (c > start) hour(to > v ? 1 : -1);
    setV(to);
    L.setLive(to);
  };
  const fertig = () => {
    k.cut();
    if (v - start === total) {
      sfx.group();
      setOpts(hoursOptions(a, slot));
      setPhase("pick");
      k.say(T.pHoursPick);
    } else k.say(pickLine(a % 4 > 0 ? T.pHoursAim : T.pHoursAimFull, a), { mood: "thinking" });
  };
  const choose = (x: number) => {
    k.cut();
    setPick(x);
    if (x === total) {
      sfx.group();
      setPhase("done");
      onDone();
      k.say(pickLine(T.pHoursRight, a), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      return;
    }
    sfx.lookAgain();
    k.say(missHours(x, a), { mood: "thinking" });
  };

  const cur = L.live - start;
  const base = start + 60 * Math.floor(cur / 60);

  return (
    <Frame
      bar={bar}
      clock={
        <ClockFace
          size={FACE}
          margin={MARGIN}
          value={v}
          min={start}
          max={max}
          drive={phase === "turn" ? "long" : "none"}
          numberTap={phase === "turn" ? "forward" : "off"}
          pace={200}
          labels={LABELS60}
          onChange={(x, how) => {
            setV(x);
            L.onChange(x, how);
          }}
          onStep={L.onStep}
          onHour={(x, dir) => {
            if (x > start) hour(dir);
          }}
          slices={[{ id: `r${base}`, from: base, to: "hand", color: PASSED_COLOR }]}
          guide={phase === "turn" && L.live === start ? { knob: "from", number: { n: nextNum(L.live), kind: "to" } } : undefined}
        >
          {tok.flying && <FaceDisc tok={tok.flying} />}
        </ClockFace>
      }
      under={
        <Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={phase !== "turn"}>
          <DigitalClock value={L.live} label={T.clockAria(clockDigits(L.live))} height={52} />
        </Nudges>
      }
      answer={
        phase === "turn" ? (
          <BigButton tone="plain" pop onClick={fertig}>
            <Txt line={T.btnDone} />
          </BigButton>
        ) : phase === "pick" ? (
          <NumberChoices options={opts} picked={pick} guide size={60} onPick={choose} />
        ) : null
      }
      right={
        <>
          <PicCard>
            <LakeSvg />
            <span className="sixty-tag" data-wrap="">
              {k.t(T.hoursTag(a))}
            </span>
          </PicCard>
          <Shelf tokens={tok.list} label={T.tokenHour} />
          <MinuteCard m={cur - 60 * Math.floor(cur / 60)} color={PASSED_COLOR} />
          <HintBox line={phase === "turn" ? T.hintPTurn : phase === "pick" ? T.hintPPick : T.pNextDo} guide={phase === "turn" && L.live > start} />
        </>
      }
    />
  );
}

function SecondsRound({ m, slot, onDone, bar }: RoundProps & { m: number; slot: Slot }) {
  const k = useKitty();
  const c = useCounting();
  const [opts] = useState(() => secondsOptions(m, slot));
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);
  const tokens: Tok[] = Array.from({ length: m }, (_, i) => ({ id: `s${i}`, parts: [{ v: 60, color: SEC_COLOR }] }));

  useEffect(() => {
    k.say(pickLine(T.pSec, m));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPPick);

  const choose = (x: number) => {
    k.cut();
    setPick(x);
    if (x === 60 * m) {
      sfx.group();
      setDone(true);
      onDone();
      k.say(pickLine(T.pSecRight, m), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      return;
    }
    sfx.lookAgain();
    const w = wrong + 1;
    setWrong(w);
    k.say(x === 100 * m ? T.pMissSec100 : T.pMissSecCount, { mood: "thinking" });
    if (w >= 2) c.run("sec", m, { say: (i) => String(60 * i) });
  };

  return (
    <Frame
      bar={bar}
      clock={<ClockFace size={FACE} margin={MARGIN} value={0} seconds={0} hands={{ short: false, long: false }} labels={LABELS60} />}
      under={<div className="sixty-under" />}
      answer={done ? null : <NumberChoices options={opts} picked={pick} guide size={60} onPick={choose} />}
      right={
        <>
          <Shelf tokens={tokens} label={T.tokenMinute} lit={c.shown("sec")} />
          <PicCard>{SEC_PIC[m]}</PicCard>
          <HintBox line={done ? T.pNextDo : T.hintPPick} />
        </>
      }
    />
  );
}
