// Practice: set the cuckoo clock, read it, or say how many rounds lie between two full hours.
// A time is minutes on the 12 hour dial; a counts half hours from 12:00.
import { useEffect, useRef, useState } from "react";
import { Actions, ClockFace, Hint, NumberChoices, Person, PracticeBar, Scene, mod, pick as pickLine, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Draw, Practice, PracticeSpec, Who } from "../../kit/index.ts";
import type { ReactNode } from "react";
import { BackRoundButton, LABELS, PersonWithWatch, RoundButton } from "./boards.tsx";
import { missLine } from "./examples.tsx";
import { BeadString, Board, CuckooHouse, FlyingDisc, PRACTICE_GEO, handsApart, nextStop, useBeadId, useTurnClock } from "./parts.tsx";
import { T, dial, hour12, isHalf, nextHour, timeWords } from "./text.ts";

export type K = "mode" | "a" | "d";
/**
 * Modes: 0 set, 1 read (normal); 2 set across 12, 3 whole rounds, 4 read with the hands close (steep).
 * Normal set: start 1:00 to 10:00 on a full hour, 30 min to 3 h on, target 1:30 to 11:30, no passing 12.
 * Normal read: 1:00 to 10:30, without 5:30 and 6:30. Steep set: start 7:00 to 11:30, 2 h to 5 h on, across 12.
 * Steep rounds: from a full hour, 2 to 5 whole rounds. Steep read: 12:00, 1:00, 11:00, 5:30, 6:30.
 */
export const SPEC: PracticeSpec<K> = {
  normal: { mode: [0, 1], a: [2, 21], d: [1, 6] },
  steep: { mode: [2, 4], a: [0, 23], d: [4, 10] },
  where: (n, band) =>
    band === "normal"
      ? n.mode === 0
        ? n.a % 2 === 0 && n.a + n.d <= 23
        : n.a !== 11 && n.a !== 13
      : n.mode === 2
        ? n.a >= 14 && n.a + n.d >= 24
        : n.mode === 3
          ? n.a % 2 === 0 && n.a >= 2 && n.a <= 20 && n.d % 2 === 0
          : [0, 2, 22, 11, 13].includes(n.a),
};

/** A shown time: 12:00 and 12:30 stay high (720, 750) so the options sort in dial order. */
const shownTime = (a: number): number => (a === 0 ? 720 : a === 1 ? 750 : a * 30);
const full = (h: number): number => (h === 12 ? 720 : h * 60);

/** Two of the pool next to `right`, so that right lands on `slot` (0 smallest, 1 middle, 2 largest); else the next slot. */
export function placeAt(right: number, pool: readonly number[], slot: number): number[] {
  const c = [...new Set(pool)].filter((x) => x !== right && x > 0);
  for (let s = 0; s < 3; s++) {
    const want = (slot + s) % 3;
    for (let i = 0; i < c.length; i++)
      for (let j = i + 1; j < c.length; j++) {
        const opts = [right, c[i], c[j]].sort((x, y) => x - y);
        if (opts.indexOf(right) === want) return opts;
      }
  }
  return [right, ...c.slice(0, 2)];
}

/** Distractors in order of preference: the long-hand misread, the trap of her language, then the rest. */
function readOptions(r: number, slot: number, lang: "de" | "tr"): number[] {
  const h = hour12(r);
  const prev = h === 1 ? 12 : h - 1;
  const next = nextHour(h);
  const half = isHalf(r);
  const long = half ? 360 : r === 720 ? 750 : 720;
  const trap = lang === "de" ? full(prev) + 30 : full(next) + 30;
  const other = lang === "de" ? full(next) + 30 : full(prev) + 30;
  // The hour before comes last, so a full hour can also sit largest; its pick gets the reading help (exHelp).
  const pool = half ? [long, trap, other, full(h), full(next)] : [long, trap, other, full(h) + 30, full(prev)];
  return placeAt(r, pool, slot);
}

const WHO: readonly Who[] = ["papa", "mama", "dede", "babaanne"];

export function PracticeStep({ practice, onBack }: { practice: Practice<K>; onBack: () => void }) {
  const [doneRound, setDoneRound] = useState(-1);
  const [cycle] = useState(() => shuffle([0, 1, 2]));
  // The slot cycle moves on per pick question (read and turns), not per round: set rounds leave it where it is.
  const picks = useRef({ round: -1, n: -1 });
  const p = practice;
  if (p.nums && picks.current.round !== p.round) {
    picks.current = { round: p.round, n: picks.current.n + (p.nums.mode === 0 || p.nums.mode === 2 ? 0 : 1) };
  }
  const bar = <PracticeBar practice={p} back={{ label: T.toIdea, onClick: onBack }} guide={doneRound === p.round} />;
  if (!p.nums) {
    return (
      <>
        <Scene>{null}</Scene>
        <Actions compact>{bar}</Actions>
      </>
    );
  }
  const round = p.round;
  return <Round key={round} draw={p.nums} band={p.band} slot={cycle[mod(Math.max(0, picks.current.n), 3)]} who={WHO[round % 4]} onDone={() => setDoneRound(round)} bar={bar} />;
}

interface RoundProps {
  readonly draw: Draw<K>;
  readonly band: Band;
  readonly slot: number;
  readonly who: Who;
  readonly onDone: () => void;
  readonly bar: ReactNode;
}

function Round(props: RoundProps) {
  const m = props.draw.mode;
  if (m === 1 || m === 4) return <ReadRound {...props} />;
  if (m === 3) return <TurnsRound {...props} />;
  return <SetRound {...props} />;
}

function Layout({ house, right, hint, middle, bar }: { house: ReactNode; right: ReactNode; hint: ReactNode; middle?: ReactNode; bar: ReactNode }) {
  return (
    <>
      <Scene>
        <div className="clock-hands-practice">
          <Board h={PRACTICE_GEO.h} left={house} right={right} />
          {hint}
          <div className="clock-hands-middle">{middle}</div>
        </div>
      </Scene>
      <Actions compact>{bar}</Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------

function SetRound({ draw, who, onDone, bar }: RoundProps) {
  const k = useKitty();
  const beadId = useBeadId();
  const start = draw.a * 30;
  const target = (draw.a + draw.d) * 30;
  const [done, setDone] = useState(false);
  const toldForward = useRef(false);
  const toldWrap = useRef(false);
  useEffect(() => k.say(T.pSetScene, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPSet);
  const tc = useTurnClock({
    start,
    min: start,
    max: start + 360,
    onArrive: (x) => {
      if (x !== 720 || toldWrap.current) return;
      toldWrap.current = true;
      k.cut();
      k.say(T.pWrap, { mood: "curious" });
    },
    onSettle: (x) => {
      if (done) return;
      if (x === target) {
        k.cut();
        sfx.done();
        setDone(true);
        onDone();
        k.say(pickLine(T.exRight, dial(target)), { mood: "happy" });
        k.say(T.pNextDo, { queue: true });
      } else if (x > target) {
        k.cut();
        sfx.lookAgain();
        k.say(isHalf(target) ? T.stopBackHalf : T.stopBackFull, { mood: "thinking" });
      } else if (k.lang === "tr" && isHalf(target) && x === target - 60) {
        k.cut();
        k.say(T.stopOn, { mood: "thinking" });
      }
    },
    onBackBlocked: () => {
      if (toldForward.current) return;
      toldForward.current = true;
      k.cut();
      k.say(T.turnForward, { mood: "thinking" });
    },
  });
  const over = tc.v > target;
  const stop = nextStop(tc.v, target);
  const G = PRACTICE_GEO;
  return (
    <Layout
      bar={bar}
      hint={<Hint line={done ? T.hintPDone : pickLine(T.hintPSet, dial(target))} />}
      house={
        <CuckooHouse geo={G} bird={tc.bird}>
          <ClockFace
            size={G.size}
            margin={G.margin}
            labels={LABELS}
            drive="long"
            numberTap="forward"
            pace={400}
            arrow={tc.arrow ? "cw" : null}
            disabled={done}
            onHandTap={
              handsApart(tc.v)
                ? (h) => {
                    k.cut();
                    if (h === "short") k.say(T.shortFollows, { mood: "thinking" });
                  }
                : undefined
            }
            slices={tc.slices()}
            guide={done || over || stop.round ? undefined : { knob: "from", number: { n: stop.n, kind: "to" } }}
            {...tc.props}
          >
            {tc.flying !== null && <FlyingDisc id={beadId} index={tc.flying} />}
          </ClockFace>
        </CuckooHouse>
      }
      right={
        <>
          <BeadString id={beadId} turns={tc.turns} flying={tc.flying} />
          {!done && over ? (
            <BackRoundButton
              onPress={() => {
                k.cut();
                tc.runTo(tc.v - 60);
              }}
            />
          ) : (
            <RoundButton
              disabled={done}
              guide={!done && stop.round}
              onPress={() => {
                k.cut();
                tc.runTo(tc.v + 60);
              }}
            />
          )}
          <Person who={who} size={130} />
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------------------------------

function ReadRound({ draw, slot, who, onDone, bar }: RoundProps) {
  const k = useKitty();
  const r = shownTime(draw.a);
  const [options] = useState(() => readOptions(r, slot, k.lang));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => k.say(draw.mode === 4 ? T.pReadClose : T.pRead, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPRead);
  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === r) {
      sfx.group();
      setDone(true);
      onDone();
      k.say(pickLine(T.exRight, dial(r)), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      return;
    }
    sfx.lookAgain();
    k.say(missLine(x, r), { mood: "thinking" });
  };
  const G = PRACTICE_GEO;
  return (
    <Layout
      bar={bar}
      hint={<Hint line={done ? T.hintPDone : T.hintPRead} />}
      house={
        <CuckooHouse geo={G} bird={null}>
          <ClockFace size={G.size} margin={G.margin} value={r} labels={{ face: T.clockFace }} />
        </CuckooHouse>
      }
      right={
        <div style={{ marginTop: 120 }}>
          <Person who={who} size={150} />
        </div>
      }
      middle={<NumberChoices options={options} picked={picked} onPick={pick} text={timeWords} say={timeWords} size={56} guide={!done} disabled={done} />}
    />
  );
}

// ---------------------------------------------------------------------------------------------------

function TurnsRound({ draw, slot, who, onDone, bar }: RoundProps) {
  const k = useKitty();
  const beadId = useBeadId();
  const start = draw.a * 30;
  const target = (draw.a + draw.d) * 30;
  const rounds = draw.d / 2;
  // placeAt takes the first fitting pair: for the middle the hours go first, so "the middle of k-1, k, k+1" never decides.
  const [options] = useState(() => {
    const near = [rounds - 1, rounds + 1];
    const hours = [hour12(target), hour12(start)];
    return placeAt(rounds, slot === 1 ? [...hours, ...near] : [...near, ...hours], slot);
  });
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const pickRef = useRef<number | null>(null);
  const toldForward = useRef(false);
  useEffect(() => k.say(T.pTurnsAsk, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(done ? T.helpPDone : T.helpPTurns);
  const tc = useTurnClock({
    start,
    min: start,
    max: target,
    onSettle: (x) => {
      if (x !== target || done) return;
      k.cut();
      sfx.done();
      setDone(true);
      onDone();
      const p = pickRef.current ?? 0;
      k.say(pickLine(p === rounds ? T.pTurnsDone : T.pTurnsOther, rounds), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
    },
    onBackBlocked: () => {
      if (toldForward.current) return;
      toldForward.current = true;
      k.cut();
      k.say(T.turnForward, { mood: "thinking" });
    },
  });
  const turning = picked !== null && !done;
  const onNumber = mod(tc.v, 60) === 0;
  const pick = (x: number) => {
    k.cut();
    pickRef.current = x;
    setPicked(x);
    k.say(T.pTurnsGo, { mood: "curious" });
  };
  const G = PRACTICE_GEO;
  return (
    <Layout
      bar={bar}
      hint={<Hint line={picked === null ? T.hintPredict : done ? T.hintPDone : T.hintPTurns} />}
      house={
        <CuckooHouse geo={G} bird={tc.bird}>
          <ClockFace
            size={G.size}
            margin={G.margin}
            labels={LABELS}
            drive="long"
            numberTap="forward"
            pace={400}
            arrow={tc.arrow ? "cw" : null}
            disabled={!turning}
            onHandTap={
              handsApart(tc.v)
                ? (h) => {
                    k.cut();
                    if (h === "short") k.say(T.shortFollows, { mood: "thinking" });
                  }
                : undefined
            }
            slices={tc.slices()}
            guide={turning && !onNumber ? { knob: "from", number: { n: 12, kind: "to" } } : undefined}
            {...tc.props}
          >
            {tc.flying !== null && <FlyingDisc id={beadId} index={tc.flying} />}
          </ClockFace>
        </CuckooHouse>
      }
      right={
        <>
          <BeadString id={beadId} turns={tc.turns} flying={tc.flying} />
          <RoundButton
            disabled={!turning}
            guide={turning && onNumber}
            onPress={() => {
              k.cut();
              tc.runTo(tc.v + 60);
            }}
          />
          <PersonWithWatch who={who} time={target} />
        </>
      }
      middle={<NumberChoices options={options} picked={picked} onPick={pick} label={T.yourGuess} size={56} guide={picked === null} disabled={picked !== null} />}
    />
  );
}
