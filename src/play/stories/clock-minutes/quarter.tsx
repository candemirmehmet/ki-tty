// The quarters with Oma's cake (quarter), then setting and reading to the minute with Opa (minute).
import { useState } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  GOLD,
  NextButton,
  NumberChoices,
  PASSED_COLOR,
  Person,
  Scene,
  TurnButton,
  Txt,
  at,
  celebrate,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, ClockAround, ClockSlice } from "../../kit/index.ts";
import { CakePlate, PhoneCard } from "./art.tsx";
import { busOptions } from "./draws.ts";
import { ALL, BIG, GoldDot, HintBox, LABELS, Look, Row, WordCard, chipItems, knobCovers, useSweep } from "./parts.tsx";
import { T } from "./text.ts";

const H0 = 180;
const DONE_LINES: readonly Bi[] = [T.q1Done, T.q2Done, T.q3Done, T.q4Done];
const PHRASES: readonly Bi[] = [T.labelQ1, T.labelQ2, T.labelQ3, T.labelQ4];

export function Quarter({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [v, setV] = useState(H0);
  const [q, setQ] = useState(0);
  const base = H0 + 15 * q;
  const target = base + 15;
  const tN = (target - H0) / 5;
  const full = q === 4;
  const sweep = useSweep();
  useHelp(full ? null : pick(T.helpQuarter, tN));

  const onSettle = (x: number) => {
    if (full) return;
    if (x === target) {
      k.cut();
      setQ(q + 1);
      // One sound per moment: the fourth quarter's cheer replaces the group notes.
      if (q === 3) celebrate(k, "task");
      else sfx.group();
      k.say(at(DONE_LINES, q, "quarter line"), { mood: q === 3 ? "proud" : "happy" });
      return;
    }
    if (x > base) {
      k.cut();
      k.say(pick(T.quarterOff, tN), { mood: "thinking" });
    }
  };

  // A tap goes to the number, back as well as on (a tap past the target can be undone by a tap); a report
  // tap gets no onSettle, so it runs the same check.
  const onNumber = (n: number) => {
    if (full) return;
    k.cut();
    const to = Math.min(H0 + 60, Math.max(base, H0 + 5 * n));
    if (to !== v) {
      sweep.start({ from: v, ms: Math.min(1200, Math.abs(to - v) * 30 + 150) });
      setV(to);
    }
    onSettle(to);
  };

  const slices: ClockSlice[] = [{ id: "past", from: H0, to: "hand", color: PASSED_COLOR }];
  if (q === 3) slices.push({ id: "missing", from: H0 + 45, to: H0 + 60, color: GOLD, look: "dashed", opacity: 0.34 });
  const around: ClockAround[] = chipItems(H0, ALL);
  if (q >= 2) around.push({ id: "dot", at: H0 + 30, scale: "short", r: 0.62, size: 16, pic: <GoldDot /> });
  const ahead = target > v;

  return (
    <>
      <Scene>
        <Row
          clock={
            <ClockFace
              {...BIG}
              value={v}
              labels={LABELS}
              drive={full ? "none" : "long"}
              snap={5}
              min={base}
              max={H0 + 60}
              numberTap={full ? "off" : "report"}
              numberState={(n) => (H0 + 5 * n >= base && H0 + 5 * n !== v ? "open" : "off")}
              onChange={(x) => setV(x)}
              onSettle={onSettle}
              onNumber={onNumber}
              sweep={sweep.sw}
              slices={slices}
              spokes={[0, 15, 30, 45].map((m) => ({ id: `q${m}`, at: H0 + m }))}
              around={around}
              guide={full ? undefined : ahead ? { knob: "from", number: { n: tN, kind: "to" } } : { knob: "from" }}
            />
          }
          panel={
            <>
              <CakePlate blue={q} goldLast={q === 3} />
              <WordCard text={q > 0 ? k.t(at(PHRASES, q - 1, "quarter phrase")) : ""} />
              <DigitalClock value={v} height={44} label={T.displayLabel(v)} />
            </>
          }
        />
      </Scene>
      <Actions>
        {full ? (
          <NextButton onClick={onNext} />
        ) : (
          <HintBox line={pick(T.hintTo, tN)} tap={!ahead} />
        )}
      </Actions>
      <Look />
    </>
  );
}

type Phase = "set" | "read" | "done";
const OPA_AT = H0 + 17;
const BUS_AT = H0 + 38;

export function Minute({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [phase, setPhase] = useState<Phase>("set");
  const [v, setV] = useState(H0);
  const [offHelp, setOffHelp] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [miss, setMiss] = useState<8 | 40 | null>(null);
  const [options] = useState(() => busOptions());
  const sweep = useSweep();
  const m = v - H0;
  const shown = c.shown("read");
  useHelp(phase === "set" ? T.helpMinSet : phase === "read" ? T.helpMinRead : null);

  const nudge = (d: 1 | -1) => {
    k.cut();
    const to = Math.min(H0 + 59, Math.max(H0, v + d));
    if (to === v) return;
    sweep.start({ from: v, ms: 200, watch: false });
    setV(to);
  };

  const onNumber = (n: number) => {
    k.cut();
    const val = n === 12 ? H0 : H0 + 5 * n;
    if (val === v) return;
    sweep.start({ from: v, ms: Math.max(260, Math.abs(val - v) * 30) });
    setV(val);
  };

  const done = () => {
    k.cut();
    if (v !== OPA_AT) {
      setOffHelp(true);
      k.react("wrongPick");
      k.say(T.minOff, { mood: "thinking" });
      return;
    }
    // Opa is here; at once KI-tty turns the clock on to his bus (board change in the handler, not in a then).
    sfx.group();
    setOffHelp(false);
    setPhase("read");
    sweep.start({ from: OPA_AT, ms: 900 });
    setV(BUS_AT);
    k.say(T.min1Done, { mood: "happy" });
    k.say(T.minReadShow, { queue: true });
    k.say(T.minReadAsk, { queue: true });
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === 38) {
      sfx.group();
      setMiss(null);
      setPhase("done");
      k.say(T.min2Right, { mood: "happy" });
      return;
    }
    if (n === 8) {
      setMiss(8);
      k.react("wrongPick");
      k.say(T.min2Wrong8);
      c.run("read", 10, { say: (i) => String(i <= 7 ? 5 * i : 35 + i - 7), then: () => k.say(T.pickAgain, { queue: true }) });
      return;
    }
    setMiss(40);
    k.react("wrongPick");
    k.say(T.min2Wrong40);
    k.say(T.pickAgain, { queue: true });
  };

  const glowSet = phase === "set" && (v === H0 || offHelp);
  const glow = (n: number) => (glowSet && n <= 3) || (miss === 8 && n <= Math.min(7, shown)) || (miss === 40 && n === 8);
  const litMarks = miss === 8 && shown > 7 ? { from: H0 + 35, to: H0 + 35 + shown - 7 } : undefined;
  const outline = phase === "set" && offHelp ? [16, 17] : miss === 40 ? [39, 40] : undefined;

  // The hand per the script: knob to the 3 while far from it, then the one-mark buttons, then Fertig.
  const coveredThree = knobCovers(BIG.size, v, 3);
  const toThree = phase === "set" && m < 13 && !coveredThree;
  const stepGuide = phase === "set" && !toThree && m < 17;
  const backGuide = phase === "set" && m > 17;

  return (
    <>
      <Scene>
        <Row
          clock={
            <ClockFace
              {...BIG}
              value={v}
              labels={LABELS}
              drive={phase === "set" ? "long" : "none"}
              snap={1}
              min={H0}
              max={H0 + 59}
              numberTap={phase === "set" ? "report" : "off"}
              numberState={(n) => ((n === 12 ? H0 : H0 + 5 * n) === v ? "off" : "open")}
              onChange={(x) => setV(x)}
              onNumber={onNumber}
              sweep={sweep.sw}
              slices={[{ id: "past", from: H0, to: "hand", color: PASSED_COLOR }]}
              litMarks={litMarks}
              outlineMarks={outline}
              around={chipItems(H0, ALL, { glow })}
              guide={toThree ? { knob: "from", number: { n: 3, kind: "to" } } : undefined}
            />
          }
          panel={
            <>
              <Person who="dede" size={90} />
              <PhoneCard text="3:17" bus={phase !== "set"} />
              {phase === "set" && (
                <>
                  <TurnButton label={T.btnStep} caption={T.btnStep} icon="plus" size={56} pop guide={stepGuide} onPress={() => nudge(1)} />
                  <TurnButton label={T.btnStepBack} caption={T.btnStepBack} icon="minus" size={56} pop guide={backGuide} onPress={() => nudge(-1)} />
                </>
              )}
              <DigitalClock
                value={phase === "done" ? BUS_AT : null}
                lit={phase === "done"}
                height={44}
                label={phase === "done" ? T.displayLabel(BUS_AT) : T.displayDark}
              />
            </>
          }
          width={200}
        />
      </Scene>
      <Actions>
        {phase === "set" && (
          <>
            <HintBox line={T.hintMinSet} />
            <BigButton tone="plain" pop guide={m === 17} onClick={done}>
              <Txt line={T.btnDone} />
            </BigButton>
          </>
        )}
        {phase === "read" && (
          <>
            <HintBox line={T.hintPick} />
            <NumberChoices options={options} picked={picked} onPick={pick} />
          </>
        )}
        {phase === "done" && (
          <NextButton onClick={onNext} />
        )}
      </Actions>
      <Look />
    </>
  );
}
