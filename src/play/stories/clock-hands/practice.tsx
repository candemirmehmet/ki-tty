// Practice: set the cuckoo clock, read it, or say how many rounds lie between two full hours.
// A time is minutes on the 12 hour dial; a counts half hours from 12:00.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Actions, ClockFace, Hint, NumberChoices, Person, PracticeBar, Scene, at, celebrate, handsApart, mod, pick as pickLine, sfx, useHelp, useKitty, useLangChange } from "../../kit/index.ts";
import type { Band, Draw, Practice, Who } from "../../kit/index.ts";
import type { ReactNode } from "react";
import { BackRoundButton, LABELS, PersonWithWatch, RoundButton } from "./boards.tsx";
import { missLine } from "./examples.tsx";
import { readOptions, repeatsRead, shownTime, turnsOptions } from "./draws.ts";
import type { K } from "./draws.ts";
import { BeadString, Board, CuckooHouse, FlyingDisc, PRACTICE_GEO, nextStop, useBeadId, useTurnClock } from "./parts.tsx";
import { T, dial, isHalf, timeWords } from "./text.ts";

const WHO: readonly Who[] = ["papa", "mama", "dede", "babaanne"];

export function PracticeStep({ practice, onBack }: { practice: Practice<K>; onBack: () => void }) {
  const [doneRound, setDoneRound] = useState(-1);
  const p = practice;
  // The last round she saw. A draw that repeats its read time is skipped before it paints (layout effect), so
  // ReadRound never mounts and says its line for it.
  const seen = useRef<{ round: number; nums: Draw<K> } | null>(null);
  const skip = p.nums !== null && seen.current?.round !== p.round && repeatsRead(seen.current?.nums ?? null, p.nums);
  useLayoutEffect(() => {
    if (!p.nums) return;
    if (skip) p.next();
    else seen.current = { round: p.round, nums: p.nums };
  }, [p.round]); // eslint-disable-line react-hooks/exhaustive-deps -- once per round: p and skip are read at that round's start
  const bar = <PracticeBar practice={p} back={{ label: T.toIdea, onClick: onBack }} guide={doneRound === p.round} />;
  if (!p.nums || skip) {
    return (
      <>
        <Scene>{null}</Scene>
        <Actions compact>{bar}</Actions>
      </>
    );
  }
  const round = p.round;
  return <Round key={round} draw={p.nums} band={p.band} who={at(WHO, round % WHO.length)} onDone={() => setDoneRound(round)} bar={bar} />;
}

interface RoundProps {
  readonly draw: Draw<K>;
  readonly band: Band;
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
  // K4: no hand on the set clock until a wrong settle (one KI-tty answers with a miss line). A stop short of the
  // target is a step on the way: "Eine Runde" settles after every press, and a hand then would count the rest for her.
  const [missed, setMissed] = useState(false);
  const toldForward = useRef(false);
  const toldWrap = useRef(false);
  useEffect(() => k.say(T.pSetScene, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round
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
        celebrate(k, "step");
        setDone(true);
        onDone();
        k.say(pickLine(T.exRight, dial(target)), { mood: "happy" });
        k.say(T.pNextDo, { queue: true });
      } else if (x > target) {
        setMissed(true);
        k.cut();
        k.react("wrongPick");
        k.say(isHalf(target) ? T.stopBackHalf : T.stopBackFull, { mood: "thinking" });
      } else if (k.lang === "tr" && isHalf(target) && x === target - 60) {
        // From a half-hour start the rounds pass target - 60 on the way, so only a full-hour start makes it a slip.
        if (!isHalf(start)) setMissed(true);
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
            guide={missed && !done && !over && !stop.round ? { knob: "from", number: { n: stop.n, kind: "to" } } : undefined}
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
              guide={missed && !done && stop.round}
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

function ReadRound({ draw, who, onDone, bar }: RoundProps) {
  const k = useKitty();
  const r = shownTime(draw.a);
  const [options, setOptions] = useState(() => readOptions(r, k.lang));
  const [picked, setPicked] = useState<number | null>(null);
  // Before her first pick the trap follows the language (B2); after it, the options she answered stay.
  useLangChange((to) => {
    if (picked === null) setOptions(readOptions(r, to));
  });
  const [done, setDone] = useState(false);
  useEffect(() => k.say(draw.mode === 4 ? T.pReadClose : T.pRead, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round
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
    k.say(missLine(x, r));
    k.react("wrongPick");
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
      middle={<NumberChoices options={options} picked={picked} onPick={pick} text={timeWords} say={timeWords} size={56} disabled={done} />}
    />
  );
}

// ---------------------------------------------------------------------------------------------------

function TurnsRound({ draw, who, onDone, bar }: RoundProps) {
  const k = useKitty();
  const beadId = useBeadId();
  const start = draw.a * 30;
  const target = (draw.a + draw.d) * 30;
  const rounds = draw.d / 2;
  const [options] = useState(() => turnsOptions(rounds, start, target));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const pickRef = useRef<number | null>(null);
  const toldForward = useRef(false);
  useEffect(() => k.say(T.pTurnsAsk, { mood: "curious" }), []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round
  useHelp(done ? T.helpPDone : T.helpPTurns);
  const tc = useTurnClock({
    start,
    min: start,
    max: target,
    onSettle: (x) => {
      if (x !== target || done) return;
      k.cut();
      celebrate(k, "step");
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
      middle={<NumberChoices options={options} picked={picked} onPick={pick} label={T.yourGuess} size={56} disabled={picked !== null} />}
    />
  );
}
