// The clock boards of the slow way: intro, names, turn, hours, claim, half and why. Each board is mounted
// fresh per step visit (key), so its state starts as if every step before it were done.
import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  Decision,
  Hint,
  JudgeButtons,
  KIT,
  NumberChoices,
  Person,
  Scene,
  StartButton,
  TurnButton,
  Txt,
  WhyChooser,
  answerOptions,
  handsApart,
  mod,
  sfx,
  shuffle,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, ClockFaceProps, ClockSlice, HandKind } from "../../kit/index.ts";
import { BackTurnIcon, CakeSvg, KeySvg } from "./art.tsx";
import {
  BeadString,
  Board,
  CuckooHouse,
  FlyingDisc,
  HALF_SPOKES,
  HOUR_BAND,
  MAIN_GEO,
  NameCard,
  nextStop,
  turnColor,
  useBeadId,
  useFlash,
  useTurnClock,
} from "./parts.tsx";
import { HOURS_MISTAKES, HOURS_RIGHT } from "./draws.ts";
import { T } from "./text.ts";

export const LABELS: ClockFaceProps["labels"] = { face: T.clockFace, knob: T.knob, valueText: T.valueText, number: T.numberAria, short: T.handShort, long: T.handLong };
const G = MAIN_GEO;

/** "Weiter": the one way on once a board is done. */
export function NextButton({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  return (
    <BigButton
      tone="go"
      pop
      guide
      onClick={() => {
        k.cut();
        onNext();
      }}
    >
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** The hint, with the show-me hand on it: for a decision, where the hand must never point at an answer. */
export function GuideHint({ line }: { line: Bi }) {
  return (
    <div className="clock-hands-guide-wrap" data-guide="tap">
      <Hint line={line} />
    </div>
  );
}

/** "Eine Runde": the trick after turning by hand. */
export function RoundButton({ onPress, disabled = false, guide = false }: { onPress: () => void; disabled?: boolean; guide?: boolean }) {
  return <TurnButton label={T.roundBtnAria} caption={T.roundBtn} icon="round" pop disabled={disabled} guide={guide} onPress={onPress} />;
}

/** "Zurück drehen": the click way back, in the round button's place once she is past the target. */
export function BackRoundButton({ onPress }: { onPress: () => void }) {
  return <TurnButton label={T.backBtnAria} caption={T.backBtn} icon={<BackTurnIcon />} guide onPress={onPress} />;
}

function OpaWithKey() {
  return (
    <div className="clock-hands-person" style={{ marginTop: 150 }}>
      <Person who="dede" size={150} />
      <KeySvg size={56} />
    </div>
  );
}

/** Opa and his wristwatch, which shows the time to reach. */
export function PersonWithWatch({ who = "dede", time, size = 92 }: { who?: "dede" | "papa" | "mama" | "babaanne"; time: number; size?: number }) {
  return (
    <div className="clock-hands-opa">
      <Person who={who} size={size} />
      <ClockFace size={100} frame="watch" value={time} numbers="quarters" labels={{ face: T.watchFace, valueText: T.valueText }} />
    </div>
  );
}

function OmaWithCake() {
  return (
    <div className="clock-hands-opa">
      <Person who="babaanne" size={110} />
      <CakeSvg size={84} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------

export function IntroBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  return (
    <>
      <Scene>
        <Board
          left={
            <CuckooHouse geo={G} bird={null}>
              <ClockFace size={G.size} margin={G.margin} value={180} labels={LABELS} />
            </CuckooHouse>
          }
          right={<OpaWithKey />}
        />
      </Scene>
      <Actions>
        <Hint line={T.hintIntro} />
        <StartButton
          guide
          onClick={() => {
            k.cut();
            sfx.meow();
            onNext();
          }}
        />
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// names: tap the short hand, the long hand, then each by its second name.

const CHECK = [540, 240, 420, 300] as const; // 9:00, 4:00, 7:00, 5:00: the hands stand 90 degrees or more apart
type Hand = "short" | "long";

export function NamesBoard({ cycle, onNext }: { cycle: number; onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<"short" | "long" | "ask" | "done">("short");
  const [cards, setCards] = useState({ short: false, long: false });
  const [glow, setGlow] = useState<Hand | null>(null);
  const [flash, setFlash] = useFlash<Hand>(1000);
  const [order] = useState<readonly Hand[]>(() => shuffle(["short", "long"] as const));
  const [askIdx, setAskIdx] = useState(0);
  const [v, setV] = useState(180);
  const [sw, setSw] = useState<ClockFaceProps["sweep"]>(null);
  const keys = useRef(0);
  const askLine = (h: Hand) => (h === "short" ? T.askShort : T.askLong);
  const asked = order[askIdx];

  const onHand = (hand: HandKind) => {
    if (hand === "second") return;
    k.cut();
    if (phase === "short") {
      if (hand !== "short") {
        sfx.lookAgain();
        k.say(T.wrongWantShort);
        k.react("wrongPick");
        return;
      }
      setGlow("short");
      setCards((c) => ({ ...c, short: true }));
      setPhase("long");
      k.say(T.nameShort, { mood: "happy" });
      k.say(T.longDo, { queue: true });
      return;
    }
    if (phase === "long") {
      if (hand !== "long") {
        sfx.lookAgain();
        k.say(T.wrongWantLong);
        k.react("wrongPick");
        return;
      }
      // The board changes at once: both cards, the hands move to a new hour, the first question.
      const to = CHECK[cycle % CHECK.length];
      const key = ++keys.current;
      setCards({ short: true, long: true });
      setGlow(null);
      setPhase("ask");
      setAskIdx(0);
      setSw({ key, from: to - 60, ms: 600, watch: false, onDone: () => setSw((s) => (s?.key === key ? null : s)) });
      setV(to);
      k.say(T.nameLong, { mood: "happy" });
      k.say(askLine(order[0]), { queue: true });
      return;
    }
    if (phase === "ask") {
      if (hand !== asked) {
        sfx.lookAgain();
        setFlash(hand);
        k.say(asked === "short" ? T.askWrongShort : T.askWrongLong);
        k.react("wrongPick");
        return;
      }
      sfx.group();
      k.say(T.askRight, { mood: "happy" });
      if (askIdx === 0) {
        setAskIdx(1);
        k.say(askLine(order[1]), { queue: true });
      } else {
        setPhase("done");
        k.say(T.namesDone, { queue: true });
      }
      return;
    }
    k.say(hand === "short" ? T.nameShort : T.nameLong);
  };

  const replay = (h: Hand) => {
    k.cut();
    k.say(h === "short" ? T.nameShort : T.nameLong);
  };

  const hint = phase === "short" ? T.hintShort : phase === "long" ? T.hintLong : phase === "ask" ? (asked === "short" ? T.hintAskShort : T.hintAskLong) : T.hintNamesDone;
  useHelp(phase === "short" ? T.helpShort : phase === "long" ? T.helpLong : phase === "ask" ? T.helpAsk : T.helpNamesDone);

  return (
    <>
      <Scene>
        <Board
          left={
            <CuckooHouse geo={G} bird={null}>
              <ClockFace
                size={G.size}
                margin={G.margin}
                value={v}
                sweep={sw}
                labels={LABELS}
                onHandTap={onHand}
                glowHand={flash ?? glow}
                guide={phase === "short" ? { hand: "short" } : phase === "long" ? { hand: "long" } : undefined}
              />
            </CuckooHouse>
          }
          right={
            phase === "ask" ? (
              // The card of the asked hand would name the answer: while she is asked, the cards are part of the decision.
              <Decision className="clock-hands-names">
                <NameCard which="short" filled={cards.short} onTap={() => replay("short")} />
                <NameCard which="long" filled={cards.long} onTap={() => replay("long")} />
              </Decision>
            ) : (
              <>
                <NameCard which="short" filled={cards.short} onTap={() => replay("short")} />
                <NameCard which="long" filled={cards.long} onTap={() => replay("long")} />
              </>
            )
          }
        />
      </Scene>
      <Actions>
        <Hint line={hint} />
        {phase === "done" && <NextButton onNext={onNext} />}
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// turn: one round by hand, then another; the short hand creeps one number per round.

export function TurnBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const beadId = useBeadId();
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useFlash<Hand>(1000);
  const toldForward = useRef(false);
  const tc = useTurnClock({
    start: 180,
    min: 180,
    max: 300,
    ratchet: true,
    onArrive: (x) => {
      k.cut();
      if (x === 240) {
        k.say(T.turnOne, { mood: "happy" });
        k.say(T.turnAgain, { queue: true });
      } else if (x === 300) {
        setDone(true);
        k.say(T.turnTwo, { mood: "happy" });
        k.say(T.speed, { queue: true });
      }
    },
    onBackBlocked: () => {
      if (toldForward.current) return;
      toldForward.current = true;
      k.cut();
      k.say(T.turnForward, { mood: "thinking" });
    },
  });
  useHelp(done ? T.helpTurnDone : null);

  const onHand = (hand: HandKind) => {
    k.cut();
    if (hand === "short") {
      setFlash("short");
      k.say(T.shortFollows, { mood: "thinking" });
    } else k.say(T.hintTurn);
  };

  return (
    <>
      <Scene>
        <Board
          left={
            <CuckooHouse geo={G} bird={tc.bird}>
              <ClockFace
                size={G.size}
                margin={G.margin}
                labels={LABELS}
                drive="long"
                numberTap="forward"
                pace={400}
                pulse
                arrow={tc.arrow ? "cw" : null}
                disabled={done}
                onHandTap={handsApart(tc.v) ? onHand : undefined}
                glowHand={flash}
                slices={tc.slices()}
                guide={done ? undefined : { knob: "from", number: { n: mod(tc.v, 60) < 30 ? 6 : 12, kind: "to" } }}
                {...tc.props}
              >
                {tc.flying !== null && <FlyingDisc id={beadId} index={tc.flying} />}
              </ClockFace>
            </CuckooHouse>
          }
          right={
            <>
              <BeadString id={beadId} turns={tc.turns} flying={tc.flying} />
              {done && (
                <>
                  <NameCard which="short" filled compact moving onTap={() => (k.cut(), k.say(T.nameShort))} />
                  <NameCard which="long" filled compact moving onTap={() => (k.cut(), k.say(T.nameLong))} />
                </>
              )}
            </>
          }
        />
      </Scene>
      <Actions>
        <Hint line={done ? T.hintTurnDone : T.hintTurn} />
        {done && <NextButton onNext={onNext} />}
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// hours: predict the rounds from 5:00 to 8:00, then check with "Eine Runde".

export function HoursBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [options] = useState(() => answerOptions(HOURS_RIGHT, HOURS_MISTAKES, { count: 3, key: "clock-hands:hours", min: 1 }));
  const beadId = useBeadId();
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [flash, setFlash] = useFlash<Hand>(1000);
  const toldForward = useRef(false);
  const pickRef = useRef<number | null>(null);
  const tc = useTurnClock({
    start: 300,
    min: 300,
    max: 480,
    ratchet: true,
    onArrive: (x) => {
      k.cut();
      if (x !== 480) return;
      setDone(true);
      sfx.group();
      const p = pickRef.current;
      k.say(p === 3 ? T.hoursRight : T.hoursOther, { mood: "happy" });
      k.say(T.hoursIdea, { queue: true });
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
  useHelp(picked === null ? T.helpPredict : done ? T.helpTurnDone : T.helpHours);

  const pick = (x: number) => {
    k.cut();
    pickRef.current = x;
    setPicked(x);
    k.say(T.predicted, { mood: "curious" });
  };
  const onHand = (hand: HandKind) => {
    k.cut();
    if (hand === "short") {
      setFlash("short");
      k.say(T.shortFollows, { mood: "thinking" });
    } else k.say(T.hintHours);
  };

  return (
    <>
      <Scene>
        <Board
          left={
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
                onHandTap={handsApart(tc.v) ? onHand : undefined}
                glowHand={flash}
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
              <PersonWithWatch time={480} />
            </>
          }
        />
      </Scene>
      <Actions>
        <Hint line={picked === null ? T.hintPredict : done ? T.hintTurnDone : T.hintHours} />
        {/* The choices belong to the prediction only: while she turns, Actions hold the hint alone (DE wraps to two lines). */}
        {done ? (
          <NextButton onNext={onNext} />
        ) : (
          picked === null && <NumberChoices options={options} picked={picked} onPick={pick} label={T.yourGuess} />
        )}
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// claim: KI-tty reads the long hand and says twelve; she judges, then the cuckoo counts eight.

export function ClaimBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [phase, setPhase] = useState<"judge" | "tap" | "done">("judge");
  const [glowNum, flashNum] = useFlash<12>(1000);
  useHelp(phase === "judge" ? T.helpJudge : phase === "tap" ? T.helpTapHour : T.helpClaimDone);

  const judge = (which: "agree" | "other") => {
    k.cut();
    setPhase("tap");
    if (which === "other") {
      k.say(T.otherAsk, { mood: "curious" });
      return;
    }
    // KI-tty's claim is always wrong, so agreeing with it is her wrong pick.
    k.say(T.agreeGentle);
    k.react("wrongPick");
  };
  const onHand = (hand: HandKind) => {
    k.cut();
    if (hand !== "short") {
      sfx.lookAgain();
      flashNum(12);
      k.say(T.tapLongInClaim);
      k.react("wrongPick");
      return;
    }
    setPhase("done");
    counting.current = true;
    c.run("cuckoo", 8, {
      speak: true,
      then: () => {
        counting.current = false;
        k.setHat(null);
        k.say(T.claimFix, { mood: "confused" });
        k.say(T.readRule, { mood: "happy", queue: true });
      },
    });
  };
  // A card tap cuts, and a cut during the eight calls would drop the count's end and with it the fix:
  // the cards wait until the cuckoo is done. (Weiter leaves, and the next step's onEnter clears the hat.)
  const counting = useRef(false);
  const replay = (line: Bi) => {
    if (counting.current) return;
    k.cut();
    k.say(line);
  };
  const counted = c.shown("cuckoo");

  return (
    <>
      <Scene>
        <Board
          left={
            <CuckooHouse geo={G} bird={null} count={counted}>
              <ClockFace
                size={G.size}
                margin={G.margin}
                value={480}
                labels={LABELS}
                onHandTap={phase === "tap" ? onHand : undefined}
                glowHand={phase === "done" ? "short" : null}
                glowNumbers={phase === "done" ? [8] : glowNum ? [12] : undefined}
              />
            </CuckooHouse>
          }
          right={
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 140 }}>
              <NameCard which="short" filled compact guide={false} onTap={() => replay(T.nameShort)} />
              <NameCard which="long" filled compact onTap={() => replay(T.nameLong)} />
            </div>
          }
        />
      </Scene>
      <Actions>
        {phase === "judge" ? <GuideHint line={T.hintJudge} /> : <Hint line={phase === "tap" ? T.hintTapHour : T.hintClaimDone} />}
        {phase === "judge" && (
          <JudgeButtons
            choices={[
              { id: "agree", line: T.btnAgree },
              { id: "other", line: T.btnOther },
            ]}
            onPick={judge}
          />
        )}
        {phase === "done" && <NextButton onNext={onNext} />}
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// half: half a round to 3:30, then she sets 5:30 herself.

const HALF_TARGET = 330;

export function HalfBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const beadId = useBeadId();
  const [phase, setPhase] = useState<"a" | "b" | "done">("a");
  const [ghosts, flashGhosts] = useFlash<true>(2000);
  const [flash, setFlash] = useFlash<Hand>(1000);
  const toldForward = useRef(false);
  const settle = (x: number) => {
    if (phase === "a") {
      if (x !== 210) return;
      // The half shows, and the board turns into phase B at once.
      k.cut();
      sfx.group();
      flashGhosts(true);
      setPhase("b");
      tc.restart(210, 1);
      k.say(T.halfLook, { mood: "happy" });
      k.say(T.halfName, { queue: true });
      k.say(T.halfSet, { queue: true });
      return;
    }
    if (phase !== "b") return;
    if (x === HALF_TARGET) {
      k.cut();
      sfx.done();
      setPhase("done");
      flashGhosts(true);
      k.say(T.halfSetDone, { mood: "happy" });
    } else if (x > HALF_TARGET) {
      k.cut();
      sfx.lookAgain();
      k.say(T.stopBackHalf, { mood: "thinking" });
    } else if (k.lang === "tr" && x === HALF_TARGET - 60) {
      k.cut();
      k.say(T.stopOn, { mood: "thinking" });
    }
  };
  const tc = useTurnClock({
    start: 180,
    min: phase === "a" ? 180 : 210,
    max: phase === "a" ? 210 : 450,
    onSettle: settle,
    onBackBlocked: () => {
      if (toldForward.current) return;
      toldForward.current = true;
      k.cut();
      k.say(T.turnForward, { mood: "thinking" });
    },
  });
  const onHand = (hand: HandKind) => {
    k.cut();
    if (hand === "short") {
      setFlash("short");
      k.say(T.shortFollows, { mood: "thinking" });
    } else k.say(phase === "a" ? T.hintHalf : T.hintHalfSet);
  };
  useHelp(phase === "a" ? null : phase === "b" ? T.helpHalfSet : T.helpTurnDone);

  // The half of phase A stays painted until she turns on from 3:30.
  const atHalf = tc.v === 210 && tc.turns === 0;
  const halfA: ClockSlice[] =
    phase !== "a" && atHalf
      ? [
          { id: "aDisc", from: 180, to: 210, color: turnColor(0), opacity: 0.35, badge: <span className="clock-hands-half">½</span> },
          { id: "aPiece", from: 180, to: 210, scale: "short", band: HOUR_BAND, color: turnColor(0), opacity: 0.9 },
        ]
      : [];
  // At 5:30 her own result is painted as the WHY board will show it: the half from 5:00 in the last turn's colour.
  const halfB: ClockSlice[] =
    phase === "done"
      ? [
          { id: "bDisc", from: 300, to: HALF_TARGET, color: turnColor(2), opacity: 0.35, badge: <span className="clock-hands-half">½</span> },
          { id: "bPiece", from: 300, to: HALF_TARGET, scale: "short", band: HOUR_BAND, color: turnColor(2), opacity: 0.9 },
        ]
      : [];
  const over = phase === "b" && tc.v > HALF_TARGET;
  const stop = nextStop(tc.v, HALF_TARGET);
  const guide: ClockFaceProps["guide"] =
    phase === "a" ? { knob: "from", number: { n: 6, kind: "to" } } : phase === "b" && !over && !stop.round ? { knob: "from", number: { n: stop.n, kind: "to" } } : undefined;
  const ghostAt = phase === "done" ? [300, 360] : [180, 240];

  return (
    <>
      <Scene>
        <Board
          left={
            <CuckooHouse geo={G} bird={tc.bird}>
              <ClockFace
                size={G.size}
                margin={G.margin}
                labels={LABELS}
                drive="long"
                numberTap="forward"
                pace={400}
                arrow={tc.arrow ? "cw" : null}
                disabled={phase === "done"}
                onHandTap={handsApart(tc.v) ? onHand : undefined}
                glowHand={flash}
                slices={[...tc.slices(phase === "a" && tc.v === 210), ...halfA, ...halfB]}
                spokes={tc.v === 210 || phase === "done" ? HALF_SPOKES : undefined}
                ghosts={
                  ghosts
                    ? [
                        { id: "gFrom", value: ghostAt[0], hand: "short" },
                        { id: "gTo", value: ghostAt[1], hand: "short" },
                      ]
                    : undefined
                }
                guide={guide}
                {...tc.props}
              >
                {tc.flying !== null && <FlyingDisc id={beadId} index={tc.flying} offset={tc.offset} />}
              </ClockFace>
            </CuckooHouse>
          }
          right={
            <>
              <BeadString id={beadId} turns={tc.turns} flying={tc.flying} offset={tc.offset} />
              {over ? (
                <BackRoundButton
                  onPress={() => {
                    k.cut();
                    tc.runTo(tc.v - 60);
                  }}
                />
              ) : (
                phase !== "a" && (
                  <RoundButton
                    disabled={phase === "done"}
                    guide={phase === "b" && stop.round}
                    onPress={() => {
                      k.cut();
                      tc.runTo(tc.v + 60);
                    }}
                  />
                )
              )}
              <OmaWithCake />
            </>
          }
        />
      </Scene>
      <Actions>
        <Hint line={phase === "a" ? T.hintHalf : phase === "b" ? T.hintHalfSet : T.hintTurnDone} />
        {phase === "done" && <NextButton onNext={onNext} />}
      </Actions>
    </>
  );
}

// ---------------------------------------------------------------------------------------------------
// why: the frozen 5:30, half a round and half a way in the same colour.

export function WhyBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const beadId = useBeadId();
  const [done, setDone] = useState(false);
  const [glow, flashGlow] = useFlash<"b" | "c">(2000);
  useHelp(done ? T.helpTurnDone : null);
  const color = turnColor(2);
  const slices: ClockSlice[] = [
    { id: "ring", from: 0, to: 720, scale: "short", band: HOUR_BAND, color: "#D9C7AA", opacity: 0.25 },
    { id: "disc", from: 300, to: 330, color, opacity: 0.35, badge: <span className="clock-hands-half">½</span> },
    { id: "piece", from: 300, to: 330, scale: "short", band: HOUR_BAND, color, opacity: 0.9, outline: glow === "b" ? "gold" : null },
  ];
  const pick = (id: string) => {
    k.cut();
    if (id === "a") {
      sfx.group();
      setDone(true);
      k.say(T.whyRight, { mood: "happy" });
    } else if (id === "b") {
      flashGlow("b");
      k.say(T.whyGentleB);
      k.react("wrongPick");
    } else {
      flashGlow("c");
      k.say(T.whyGentleC);
      k.react("wrongPick");
    }
  };
  return (
    <>
      <Scene>
        <div className="clock-hands-why">
          <ClockFace
            size={320}
            value={330}
            labels={{ face: T.clockFace }}
            slices={slices}
            spokes={HALF_SPOKES}
            ghosts={[
              { id: "g5", value: 300, hand: "short" },
              { id: "g6", value: 360, hand: "short" },
            ]}
            glowHand={glow === "c" ? "long" : null}
            litMarks={glow === "c" ? { from: 300, to: 330 } : undefined}
          />
          {/* 380, not the script's 400: room for a reason card that wraps one line more after the native check. */}
          <div className="clock-hands-panel" style={{ height: 380 }}>
            <BeadString id={beadId} turns={2} offset={1} />
            <OmaWithCake />
          </div>
        </div>
      </Scene>
      <Actions>
        {done ? <Hint line={T.hintTurnDone} /> : <GuideHint line={T.hintWhy} />}
        {done ? (
          <NextButton onNext={onNext} />
        ) : (
          <WhyChooser
            prompt={null}
            right="a"
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={pick}
          />
        )}
      </Actions>
    </>
  );
}
