// Practice. Normal: 1:05 to 12:55 in fives, read and set in turn. Steep: minutes 1 to 59 that are not a
// multiple of 5 (read, set) and "x vor h" rounds (20, 10 or 5 before the full hour), in turn.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  GOLD,
  NumberChoices,
  PASSED_COLOR,
  Scene,
  TurnButton,
  Txt,
  pick as pickLine,
  sfx,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Band, Draw } from "../../kit/index.ts";
import { kindOf, readOptions, vorMinutes } from "./draws.ts";
import type { K } from "./draws.ts";
import { useMissHelp } from "./examples.tsx";
import { ALL, HintBox, LABELS, Look, PRAC, Row, WordCard, chipItems, knobCovers, useSweep } from "./parts.tsx";
import { T } from "./text.ts";
import { disp, parts, wordsDe, wordsTr } from "./time.ts";

export function Round({ draw, band, round, onDone, bar }: { draw: Draw<K>; band: Band; round: number; onDone: () => void; bar: ReactNode }) {
  const kind = kindOf(round, band);
  const steep = band === "steep";
  if (kind === "read") {
    const R = 60 * draw.h + (steep ? draw.m : 5 * draw.m);
    return <ReadRound time={R} steep={steep} onDone={onDone} bar={bar} />;
  }
  if (kind === "vor") {
    const x = vorMinutes(draw.v);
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

function ReadRound({ time, steep, onDone, bar }: { time: number; steep: boolean; onDone: () => void; bar: ReactNode }) {
  const k = useKitty();
  const [h, m] = parts(time);
  const [{ options, misses }] = useState(() => readOptions(h, m, steep));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const help = useMissHelp(time);
  useHelp(T.helpRead);
  useEffect(() => {
    k.setHat(null);
    k.say(T.pracRead, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per mount

  const pick = (x: number) => {
    k.cut();
    if (done) return;
    setPicked(x);
    if (x === time) {
      sfx.group();
      help.show(null);
      setDone(true);
      k.say(T.pracRight, { mood: "happy" });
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
            <NumberChoices options={options} text={disp} label={T.optionsLabel} picked={picked} onPick={pick} />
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
    k.say(T.pracSet, { mood: "curious" });
    if (vor) k.say(pickLine(T.pracVor, x), { queue: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per mount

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
      k.say(T.pracSetRight, { mood: "happy" });
      onDone();
      return;
    }
    setTried(true);
    setHourMiss(!sameHour);
    k.react("wrongPick");
    if (!sameHour) k.say(v > want ? T.setHourBack : T.setHourOn, { mood: "thinking" });
    else k.say(T.setOff, { mood: "thinking" });
  };

  // Only after her first Fertig, so the +1 and -1 buttons never point toward the answer before a try.
  const near = tried && steep && sameHour && Math.abs(want - v) < 5 && v !== want;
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
          slices={
            !done
              ? undefined
              : vor
                ? [{ id: "vor", from: want, to: start, color: GOLD, badge: String(x) }] // the minutes left to the full hour
                : [{ id: "past", from: hour0, to: want, color: PASSED_COLOR }]
          }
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
