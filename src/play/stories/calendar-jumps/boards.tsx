// Steps intro to idea: the title, hopping to Oma, the week guess, Woche and 1 Tag, KI-tty's claim, the WHY
// and the idea.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  FLY,
  GridTap,
  Hint,
  JudgeButtons,
  MonthSheet,
  NextButton,
  Person,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WEEKDAYS,
  WhyChooser,
  at,
  celebrate,
  monthLayout,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { CellRect, ClockSweep, DayLook, Who } from "../../kit/index.ts";
import { AskSvg, CalendarJumpIcon, PotSvg, SkateSvg, SunSvg } from "./art.tsx";
import { BeadBar, Chip, DEC, FillButtons, REST, Sheet, WEEK_COLORS, WeekWheel, YEAR, dayTints, decAt, useBeads, useWheel, weekColor } from "./parts.tsx";
import type { Seg, Wheel } from "./parts.tsx";
import { T } from "./text.ts";

type Looks = Record<number, DayLook>;

export function Next({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  return (
    <NextButton
      onClick={() => {
        k.cut();
        onNext();
      }}
    />
  );
}

/** A family member who flies from the strip onto a date (calm: appears there). */
function Flyer({ who, size, calm, extra }: { who: Who; size: number; calm: boolean; extra?: ReactNode }) {
  return (
    <motion.span
      layoutId={calm ? undefined : `cj-${who}`}
      initial={calm ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ layout: FLY }}
      style={{ position: "relative", display: "grid", placeItems: "center" }}
    >
      <Person who={who} size={size} />
      {extra}
    </motion.span>
  );
}

function Strip({ wd, d, plus, who, arrived, todayPic, skate = false }: { wd: number; d: number; plus: number; who: Who; arrived: boolean; todayPic?: ReactNode; skate?: boolean }) {
  const { calm } = useKitty();
  return (
    <div className="cj-strip">
      <Chip pic={todayPic ?? <SunSvg size={32} />} text={T.chipDay(at(WEEKDAYS, wd, "weekday").short, d)} />
      <span className="cj-arrow" aria-hidden="true">
        →
      </span>
      <Chip text={`+${plus}`} />
      {arrived ? (
        <span className="cj-who">
          <span className="cj-who-empty" />
        </span>
      ) : (
        <span className="cj-who">
          <Flyer who={who} size={40} calm={calm} extra={skate ? <span className="cj-who-skate"><SkateSvg size={24} /></span> : undefined} />
        </span>
      )}
    </div>
  );
}

/** The empty cells of the December sheet (before the 1st, after the 31st). */
const EMPTY: readonly CellRect[] = (() => {
  const lay = monthLayout(YEAR, DEC);
  const used = new Set(lay.cells.map((c) => `${c.r}:${c.c}`));
  const out: CellRect[] = [];
  for (let r = 0; r < lay.weeks; r++) for (let c = 0; c < 7; c++) if (!used.has(`${r}:${c}`)) out.push({ r: 2 + r, c });
  return out;
})();
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// ------------------------------------------------------------------------------------------------

export function IntroBoard({ onStart }: { onStart: () => void }) {
  const k = useKitty();
  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <CalendarJumpIcon size={150} />
          <MonthSheet year={YEAR} month={DEC} pitch={40} label={T.sheet} weekend />
        </TitleCard>
      </Scene>
      <Actions compact>
        <StartButton
          pop
          quiet
          onClick={() => {
            k.cut();
            sfx.meow();
            onStart();
          }}
        />
      </Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

/** Day by day from Do 3 to Do 10: Oma comes. */
export function HopBoard({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const [pos, setPos] = useState(3);
  const done = pos >= 10;
  useHelp(done ? T.helpNext : null);

  const tap = (d: number | null) => {
    k.cut();
    if (done) return;
    if (d !== pos + 1) {
      k.react("wrongPick");
      k.say(T.hopOneByOne, { mood: "thinking" });
      return;
    }
    setPos(d);
    sfx.ding(d - 3);
    if (d === 7) k.say(T.hopWrap);
    if (d === 10) {
      sfx.group();
      k.say(T.hopDone, { mood: "happy" });
    }
  };

  const looks: Looks = { 3: { sticker: <SunSvg size={30} /> } };
  for (let d = 4; d <= pos; d++) looks[d] = { tint: WEEK_COLORS[0], badge: d - 3 };
  if (done) looks[10] = { ...looks[10], sticker: <Flyer who="babaanne" size={28} calm={k.calm} /> };

  return (
    <>
      <Scene>
        <div className="cj-col">
          <Strip wd={3} d={3} plus={7} who="babaanne" arrived={done} />
          <Sheet pitch={56} scope={scope} looks={looks} paw={pos} pulse={done ? null : pos + 1}>
            {!done &&
              DAYS.map((d) => <GridTap key={d} at={decAt(d)} label={T.day(d)} guide={d === pos + 1} onTap={() => tap(d)} />)}
            {!done && EMPTY.map((at, i) => <GridTap key={`e${i}`} at={at} label={T.emptyCell} onTap={() => tap(null)} />)}
          </Sheet>
          <Hint line={done ? T.hintNext : T.hintHop} />
        </div>
      </Scene>
      <Actions compact>{done && <Next onNext={onNext} />}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

/** Her guess for 7 days after Oma: the right cell drops one row; any other guess is a hop show. */
export function WeekBoard({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [phase, setPhase] = useState<"ask" | "right" | "count">("ask");
  const [picked, setPicked] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const counted = c.shown("hop");
  // The counting resets on any cut: keep its end on the board.
  useEffect(() => {
    if (phase === "count" && counted >= 7) setLanded(true);
  }, [phase, counted]);
  const hops = phase === "right" || landed ? 7 : phase === "count" ? counted : 0;
  const done = hops === 7;
  useWatch(phase === "count" && !landed);
  useHelp(done ? T.helpNext : null);

  const guess = (d: number) => {
    k.cut();
    if (phase !== "ask") return;
    setPicked(d);
    if (d === 17) {
      sfx.group();
      setPhase("right");
      k.say(T.weekRight, { mood: "happy" });
      k.say(T.weekColumn, { queue: true });
      return;
    }
    setPhase("count");
    k.say(T.weekCount, { mood: "curious" });
    c.run("hop", 7, {
      then: () => {
        k.say(T.weekLanded, { mood: "happy" });
        k.say(T.weekColumn, { queue: true });
      },
    });
  };

  const looks: Looks = { 3: { sticker: <SunSvg size={30} /> } };
  for (let d = 4; d <= 10; d++) looks[d] = { tint: WEEK_COLORS[0], badge: d - 3 };
  looks[10] = { ...looks[10], sticker: <Person who="babaanne" size={28} /> };
  for (let i = 1; i <= hops; i++) looks[10 + i] = { tint: WEEK_COLORS[1], badge: i };
  if (picked !== null) looks[picked] = { ...looks[picked], mark: "picked" };
  if (done) looks[17] = { ...looks[17], sticker: <Flyer who="papa" size={28} calm={k.calm} /> };

  return (
    <>
      <Scene>
        <div className="cj-col">
          <Strip wd={3} d={10} plus={7} who="papa" arrived={done} skate todayPic={<Person who="babaanne" size={30} />} />
          <Sheet pitch={56} scope={scope} looks={looks} paw={10 + hops} glow={done ? 3 : null} jumps={done ? [10] : []}>
            {phase === "ask" &&
              DAYS.filter((d) => d !== 10).map((d) => <GridTap key={d} at={decAt(d)} label={T.day(d)} onTap={() => guess(d)} />)}
            {phase === "ask" && (
              <GridTap
                at={decAt(10)}
                label={T.paw}
                guide
                onTap={() => {
                  k.cut();
                  k.say(T.weekAsk);
                }}
              />
            )}
          </Sheet>
          <Hint line={done ? T.hintNext : T.hintWeek} />
        </div>
      </Scene>
      <Actions compact>{done && <Next onNext={onNext} />}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

/** Start days of the week jumps: each week segment starts where the beads before it end. */
function jumpStarts(start: number, segs: readonly Seg[]): number[] {
  const out: number[] = [];
  let at = start;
  for (const s of segs) {
    if (s === "week") out.push(at);
    at += s === "week" ? 7 : 1;
  }
  return out;
}

/** The fill rules of ten and claim. Returns the handlers; `onFull` runs in the handler of the last bead. */
export function useFill(total: number, wheel: Wheel | null, onFull: (segs: readonly Seg[]) => void) {
  const k = useKitty();
  const b = useBeads(total);
  const [toldWeek, setToldWeek] = useState(false);
  const [toldEarly, setToldEarly] = useState(false);
  const add = (seg: Seg) => {
    const segs = [...b.segs, seg];
    b.setSegs(segs);
    wheel?.push(seg);
    return segs;
  };
  return {
    ...b,
    week: () => {
      k.cut();
      if (b.left < 7) {
        k.react("wrongPick");
        if (b.left > 0) k.say(T.noWeek, { mood: "thinking" });
        return;
      }
      const segs = add("week");
      sfx.whoosh();
      if (b.left === 7) onFull(segs);
      else if (!toldWeek) {
        setToldWeek(true);
        // In practice the wheel waits for KI-tty's rounds, so the line about it belongs to ten and claim.
        if (wheel) k.say(T.tenWeek);
      }
    },
    day: () => {
      k.cut();
      if (b.left === 0) return;
      const segs = add("day");
      sfx.ding(b.filled + 1);
      if (b.left === 1) onFull(segs);
      else if (b.left >= 7 && !toldEarly) {
        setToldEarly(true);
        k.say(T.dayEarly);
      }
    },
  };
}

/** Opa in 10 days: Woche and 1 Tag. */
export function TenBoard({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const wheel = useWheel(3);
  const f = useFill(10, wheel, () => {
    sfx.group();
    k.say(T.tenDone, { mood: "happy" });
  });
  useHelp(f.done ? T.helpNext : null);

  const looks: Looks = { 3: { sticker: <SunSvg size={24} /> } };
  for (const [d, c] of Object.entries(dayTints(3, f.segs))) looks[Number(d)] = { tint: c };
  if (f.done) looks[13] = { ...looks[13], sticker: <Flyer who="dede" size={22} calm={k.calm} /> };

  return (
    <>
      <Scene>
        <div className="cj-col">
          <div className="cj-row" style={{ alignItems: "center" }}>
            <Strip wd={3} d={3} plus={10} who="dede" arrived={f.done} />
            <BeadBar total={10} segs={f.segs} size={24} gap={4} split />
          </div>
          <div className="cj-buttons">{!f.done && <FillButtons onWeek={f.week} onDay={f.day} />}</div>
          <div className="cj-row">
            <Sheet pitch={44} scope={scope} looks={looks} paw={3 + f.filled} jumps={jumpStarts(3, f.segs)} />
            <WeekWheel wheel={wheel} size={220} />
          </div>
          <Hint line={f.done ? T.hintNext : T.hintFill} />
        </div>
      </Scene>
      <Actions compact>{f.done && <Next onNext={onNext} />}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

/** KI-tty: 30 days after Dienstag is Dienstag again. She judges, then checks with the beads. */
export function ClaimBoard({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const wheel = useWheel(1);
  const [judging, setJudging] = useState(true);
  const f = useFill(
    30,
    wheel,
    () => {
      // The beads show KI-tty's claim was wrong (B18): the one reaction for it, with its own sound.
      k.react("tumble");
      k.say(T.claimLand, { mood: "confused" });
      k.say(T.claimSplit, { mood: "happy", queue: true });
    },
  );
  useHelp(judging ? T.helpJudge : f.done ? T.helpNext : T.helpFill);

  const judge = (which: "agree" | "check") => {
    k.cut();
    setJudging(false);
    k.say(which === "agree" ? T.agreeGentle : T.checkGo, { mood: "curious" });
  };

  const looks: Looks = { 1: { sticker: <PotSvg size={26} /> } };
  for (const [d, c] of Object.entries(dayTints(1, f.segs))) looks[Number(d)] = { ...looks[Number(d)], tint: c };
  // KI-tty's claim stays drawn on the 31st (a thought chip "Di") until the 30th bead brings the grown pot.
  looks[31] = {
    ...looks[31],
    sticker: f.done ? (
      <PotSvg grown size={28} calm={k.calm} />
    ) : (
      <span className="cj-claimed">
        <AskSvg size={28} />
        <span className="cj-think">{at(WEEKDAYS, 1, "weekday").short[k.lang]}</span>
      </span>
    ),
  };

  return (
    <>
      <Scene>
        <div className="cj-col">
          <BeadBar total={30} segs={f.segs} size={16} gap={3} split />
          <div className="cj-buttons">
            {judging ? (
              <JudgeButtons
                choices={[
                  { id: "agree", line: T.btnAgree },
                  { id: "check", line: T.btnCheck },
                ]}
                onPick={judge}
              />
            ) : !f.done ? (
              <FillButtons onWeek={f.week} onDay={f.day} />
            ) : null}
          </div>
          <div className="cj-row">
            <Sheet pitch={44} scope={scope} looks={looks} paw={1 + f.filled} jumps={jumpStarts(1, f.segs)}>
              {judging && (
                <GridTap
                  at={decAt(31)}
                  label={T.pot}
                  guide
                  onTap={() => {
                    k.cut();
                    k.say(T.claim, { mood: "proud" });
                    k.say(T.claimAsk, { queue: true });
                  }}
                />
              )}
            </Sheet>
            <WeekWheel wheel={wheel} size={220} />
          </div>
          <Hint line={judging ? T.hintJudge : f.done ? T.hintNext : T.hintFill} />
        </div>
      </Scene>
      <Actions compact>{f.done && <Next onNext={onNext} />}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

const CLAIM_SEGS: readonly Seg[] = ["week", "week", "week", "week", "day", "day"];

export function WhyBoard({ scope, onNext }: { scope: string; onNext: () => void }) {
  const k = useKitty();
  const wheel = useWheel(1, { filled: CLAIM_SEGS });
  const [done, setDone] = useState(false);
  useHelp(done ? T.helpNext : null);

  const pick = (id: string) => {
    k.cut();
    if (done) return;
    if (id === "right") {
      sfx.group();
      celebrate(k, "task");
      setDone(true);
      k.say(T.whyDone, { mood: "happy" });
    } else if (id === "month") {
      k.react("wrongPick");
      k.say(T.whyMonthLine);
      // From Dienstag, then once more from Samstag (to Montag): 2 steps on from every start day.
      wheel.reset();
      wheel.play(CLAIM_SEGS, () => {
        wheel.reset(5);
        wheel.play(CLAIM_SEGS);
      });
    } else {
      k.react("wrongPick");
      k.say(T.whyLastLine);
    }
  };

  const looks: Looks = { 1: { sticker: <PotSvg size={22} /> } };
  for (const [d, c] of Object.entries(dayTints(1, CLAIM_SEGS))) looks[Number(d)] = { ...looks[Number(d)], tint: c };
  looks[31] = { ...looks[31], sticker: <PotSvg grown size={24} calm /> };

  return (
    <>
      <Scene>
        <div className="cj-col">
          <div className="cj-why-top">
            <Sheet pitch={40} scope={scope} looks={looks} paw={31} />
            <WeekWheel wheel={wheel} size={180} />
          </div>
          <WhyChooser
            prompt={T.whyAsk}
            reasons={[
              { id: "right", text: T.whyRight },
              { id: "month", text: T.whyMonth },
              { id: "last", text: T.whyLast },
            ]}
            onPick={pick}
            right="right"
          />
        </div>
      </Scene>
      <Actions compact>{done && <Next onNext={onNext} />}</Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

/** The idea: 4 rounds and a rest of 2 on the wheel; 12 hours bring the akrep round once. */
export function IdeaBoard({ onExamples, onPractise }: { onExamples: () => void; onPractise: () => void }) {
  const k = useKitty();
  const wheel = useWheel(1, { show: CLAIM_SEGS, watch: false });
  // The face mounts with its 12 hour sweep and plays it once; cleared in its own onDone.
  const [sweep, setSweep] = useState<ClockSweep | null>(() => ({ key: 1, from: 0, ms: 2400, watch: false, onDone: () => setSweep(null) }));
  return (
    <>
      <Scene>
        <div className="cj-col">
          <div className="cj-idea">
            <div className="cj-idea-left">
              <WeekWheel wheel={wheel} size={300} />
              <div className="cj-blocks" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="cj-block" style={{ background: weekColor(i) }}>
                    7
                  </span>
                ))}
                <span className="cj-block" style={{ background: REST }}>
                  2
                </span>
              </div>
            </div>
            <div className="cj-idea-right">
              <ClockFace size={150} margin={28} value={720} labels={{ face: T.clock }} sweep={sweep} arrow={k.calm ? "cw" : null} />
              <span className="cj-caption">
                <Txt line={T.twelve} />
              </span>
            </div>
          </div>
          <Hint line={T.hintIdea} />
        </div>
      </Scene>
      <Actions compact>
        <div className="cj-actions">
          <BigButton
            tone="sun"
            guide
            onClick={() => {
              k.cut();
              onExamples();
            }}
          >
            <Txt line={T.btnExamples} /> ▶
          </BigButton>
          <PractiseButton onClick={onPractise} />
        </div>
      </Actions>
    </>
  );
}
