// Practice. Normal: 1:05 to 12:55 in fives, read and set in turn. Steep: minutes 1 to 59 that are not a
// multiple of 5 (read, set) and "x vor h" rounds (20, 10 or 5 before the full hour), in turn.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  NumberChoices,
  PASSED_COLOR,
  Scene,
  TurnButton,
  Txt,
  sfx,
  shuffle,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/index.ts";
import { useMissHelp } from "./examples.tsx";
import type { Miss } from "./examples.tsx";
import { ALL, HintBox, LABELS, Look, PRAC, Row, WordCard, chipItems, knobCovers, useSweep } from "./parts.tsx";
import { T } from "./text.ts";
import { disp, parts, wordsDe, wordsTr, wrapHour } from "./time.ts";

export type K = "h" | "m" | "v";
/** m: normal, the number the long hand points at (minutes 5m); steep, the minutes. v: which "vor" (20, 10, 5). */
export const SPEC: PracticeSpec<K> = {
  normal: { h: [1, 12], m: [1, 11], v: [0, 0] },
  steep: { h: [1, 12], m: [1, 59], v: [0, 2] },
  where: (n, band) => band === "normal" || n.m % 5 !== 0,
};

export type Kind = "read" | "set" | "vor";
export function kindOf(round: number, band: Band): Kind {
  return band === "normal" ? ((round - 1) % 2 === 0 ? "read" : "set") : (["read", "set", "vor"] as const)[(round - 1) % 3];
}

const LO = 60;
const HI = 779;
const valid = (x: number) => x >= LO && x <= HI;

/**
 * Three times for a read round: the right one R and two tempting mistakes, chosen so that exactly `slot`
 * of them are smaller than R (0 top, 1 middle, 2 bottom of the column), so no place always wins.
 * In steep rounds every mistake keeps minutes that are not a multiple of 5, like R, so the last digit
 * gives nothing away; that drops the swap and the "number" mistake at the 5 and the 10.
 */
export function readOptions(h: number, m: number, steep: boolean, slot: number): { options: number[]; misses: Map<number, Miss> } {
  const R = 60 * h + m;
  const f = Math.floor(m / 5);
  const r = m % 5;
  const pool = new Map<number, Miss>();
  const add = (x: number, miss: Miss) => {
    if (valid(x) && x !== R && !pool.has(x)) pool.set(x, miss);
  };
  if (f >= 1 && !(steep && f % 5 === 0)) add(60 * h + f, { kind: "number", n: f, r });
  // The hour before while the short hand has just passed h, the next one once it is past halfway, so the
  // earlier of two same-minute options is not always right.
  add(m < 30 ? (h > 1 ? R - 60 : 720 + m) : h < 12 ? R + 60 : 60 + m, { kind: "hour" });
  if (h < 12 && !steep) add(60 * (f === 0 ? 12 : f) + 5 * h, { kind: "swap" });
  if (steep && f >= 1) {
    add(60 * h + 5 * f - r, { kind: "marks", n: f, r }); // the marks counted back from the number
    add(60 * h + 5 * f + 5 + r, { kind: "marks", n: f, r }); // the marks counted on from the next number
  }
  add(R + 5, { kind: "five" });
  add(R - 5, { kind: "five" });
  const keys = shuffle([...pool.keys()]);
  const small = keys.filter((x) => x < R);
  const large = keys.filter((x) => x > R);
  for (let t = 0; t < 3; t++) {
    const s = (slot + t) % 3;
    if (small.length >= s && large.length >= 2 - s) {
      const two = [...small.slice(0, s), ...large.slice(0, 2 - s)];
      return { options: [R, ...two], misses: new Map(two.map((x) => [x, pool.get(x) as Miss])) };
    }
    const fall = s === 0 ? [R + 5, R + 10] : s === 1 ? [R - 5, R + 5] : [R - 5, R - 10];
    if (fall.every(valid)) return { options: [R, ...fall], misses: new Map(fall.map((x) => [x, { kind: "five" } as Miss])) };
  }
  // Unreachable for 60 < R < 779; kept so a round always has options.
  return { options: [R, R + 5, R - 5].filter(valid), misses: new Map() };
}

export function Round({ draw, band, round, slot, onDone, bar }: { draw: Draw<K>; band: Band; round: number; slot: number; onDone: () => void; bar: ReactNode }) {
  const kind = kindOf(round, band);
  const steep = band === "steep";
  if (kind === "read") {
    const R = 60 * draw.h + (steep ? draw.m : 5 * draw.m);
    return <ReadRound time={R} steep={steep} slot={slot} onDone={onDone} bar={bar} />;
  }
  if (kind === "vor") {
    const x = [20, 10, 5][draw.v] ?? 20;
    const start = 60 * (draw.h + 1);
    return <SetRound want={start - x} start={start} vor x={x} steep onDone={onDone} bar={bar} />;
  }
  const W = 60 * draw.h + (steep ? draw.m : 5 * draw.m);
  return <SetRound want={W} start={60 * draw.h} vor={false} x={0} steep={steep} onDone={onDone} bar={bar} />;
}

function Frame({ clock, panel, hint, bar }: { clock: ReactNode; panel: ReactNode; hint: ReactNode; bar: ReactNode }) {
  return (
    <>
      <Scene>
        <Row clock={clock} panel={panel} width={210} />
        {hint}
      </Scene>
      <Actions compact>{bar}</Actions>
      <Look />
    </>
  );
}

function ReadRound({ time, steep, slot, onDone, bar }: { time: number; steep: boolean; slot: number; onDone: () => void; bar: ReactNode }) {
  const k = useKitty();
  const [h, m] = parts(time);
  const [{ options, misses }] = useState(() => readOptions(h, m, steep, slot));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const help = useMissHelp(time);
  useHelp(T.helpRead);
  useEffect(() => {
    k.setHat(null);
    k.say(T.pracRead, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (x: number) => {
    k.cut();
    if (done) return;
    setPicked(x);
    if (x === time) {
      sfx.group();
      help.show(null);
      setDone(true);
      k.say(T.exRight(time), { mood: "happy" });
      onDone();
      return;
    }
    help.show(misses.get(x) ?? { kind: "five" });
  };

  return (
    <Frame
      bar={bar}
      clock={<ClockFace {...PRAC} value={time} labels={{ face: T.clockLabel }} {...help.props} />}
      panel={
        <>
          <DigitalClock value={done ? time : null} lit={done} height={56} label={done ? T.displayLabel(time) : T.displayDark} />
          <div className="cm-stack">
            <NumberChoices options={options} text={disp} label={T.optionsLabel} picked={picked} onPick={pick} guide={!done} />
          </div>
        </>
      }
      hint={<HintBox line={T.hintEx} />}
    />
  );
}

function SetRound({
  want,
  start,
  vor,
  x,
  steep,
  onDone,
  bar,
}: {
  want: number;
  start: number;
  vor: boolean;
  x: number;
  steep: boolean;
  onDone: () => void;
  bar: ReactNode;
}) {
  const k = useKitty();
  const [v, setV] = useState(start);
  const [tried, setTried] = useState(false);
  const [hourMiss, setHourMiss] = useState(false);
  const [done, setDone] = useState(false);
  const sweep = useSweep();
  useHelp(T.helpSet);
  useEffect(() => {
    k.setHat(null);
    k.say(T.pracSet(want, vor), { mood: "curious" });
    if (vor) k.say(T.pracVor(wrapHour(start / 60), x), { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [wantH, wm] = parts(want);
  const hour0 = want - wm;
  const f = Math.floor(wm / 5);
  const fiveN = f === 0 ? 12 : f;
  const sameHour = Math.floor(v / 60) === Math.floor(want / 60);
  // A number tap goes to that number in the card's hour (the 12 back to where the round started), so it
  // never crosses the 12 and the tap the show-me hand points at always lands where KI-tty says.
  const numberAt = (n: number) => (n === 12 ? start : hour0 + 5 * n);

  const move = (to: number, ms: number, watch = true) => {
    if (to === v) return;
    sweep.start({ from: v, ms, watch });
    setV(to);
  };
  const onNumber = (n: number) => {
    k.cut();
    const to = numberAt(n);
    move(to, Math.min(1200, Math.abs(to - v) * 25 + 150));
  };
  const nudge = (d: 1 | -1) => {
    k.cut();
    move(v + d, 200, false);
  };

  const check = () => {
    k.cut();
    if (v === want) {
      sfx.group();
      setDone(true);
      setHourMiss(false);
      k.say(T.pracSetRight(want, vor), { mood: "happy" });
      onDone();
      return;
    }
    setTried(true);
    setHourMiss(!sameHour);
    if (!sameHour) k.say(T.setHourOff(v, want, vor, v > want ? "back" : "forward"), { mood: "thinking" });
    else k.say(T.setOff(v, want, vor), { mood: "thinking" });
  };

  const near = steep && sameHour && Math.abs(want - v) < 5 && v !== want;
  const toFive = tried && !done && v !== want && !near && !knobCovers(PRAC.size, v, fiveN);
  const showHour = hourMiss && !sameHour && !done;

  return (
    <Frame
      bar={bar}
      clock={
        <ClockFace
          {...PRAC}
          value={v}
          labels={LABELS}
          drive={done ? "none" : "long"}
          snap={steep ? 1 : 5}
          numberTap={done ? "off" : "report"}
          numberState={(n) => (numberAt(n) === v ? "off" : "open")}
          onChange={(y) => setV(y)}
          onNumber={onNumber}
          sweep={sweep.sw}
          slices={done ? [{ id: "past", from: hour0, to: want, color: PASSED_COLOR }] : undefined}
          around={tried ? chipItems(v - (((v % 60) + 60) % 60), ALL, { size: 34 }) : undefined}
          tags={showHour ? { short: T.tagShort } : undefined}
          glowNumbers={showHour ? [wantH, (wantH % 12) + 1] : undefined}
          guide={toFive ? { knob: "from", number: { n: fiveN, kind: "to" } } : undefined}
        />
      }
      panel={
        <>
          <WordCard big text={k.t({ de: wordsDe(want, vor), tr: wordsTr(want, vor) })} label={k.t(T.taskLabel(want, vor))} />
          <DigitalClock value={done ? want : null} lit={done} height={56} label={done ? T.displayLabel(want) : T.displayDark} />
          {steep && !done && (
            <>
              <TurnButton label={T.btnStep} caption={T.btnStep} icon="plus" size={52} pop guide={near && v < want} onPress={() => nudge(1)} />
              <TurnButton label={T.btnStepBack} caption={T.btnStepBack} icon="minus" size={52} pop guide={near && v > want} onPress={() => nudge(-1)} />
            </>
          )}
          {!done && (
            <BigButton tone="plain" pop onClick={check}>
              <Txt line={T.btnDone} />
            </BigButton>
          )}
        </>
      }
      hint={<HintBox line={T.hintSet} tap={!done && (!tried || (!toFive && !near))} />}
    />
  );
}
