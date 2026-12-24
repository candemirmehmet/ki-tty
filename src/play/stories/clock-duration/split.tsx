// Split: she finds the first stop (the 12, the full hour) on the dial, then turns the three parts:
// to the full hour, one whole round, the rest; then she adds them up.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, GOLD, KIT, NumberChoices, Scene, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSlice, ClockSweep, HandKind } from "../../kit/index.ts";
import { CORAL, TEAL, TrainSvg, TrainTicket, VIOLET } from "./art.tsx";
import { ARRIVE, DEPART, OpaStation } from "./claim.tsx";
import { SUM_RIGHT, sumOptions } from "./draws.ts";
import { Board, CLOCK_LABELS, FACE, Feed, HintTap, HourButton, Readout, SumStrip, TimeChip, TimeLine, goalAround, useLiveStore } from "./parts.tsx";
import type { TLFlag, TLSeg } from "./parts.tsx";
import { T, digital, durSaid, durShort } from "./text.ts";

const H1 = 900; // 15:00
const H2 = 960; // 16:00
const END = 1000; // the claim's 16:40: the same scale

type Phase = "find" | "hour" | "round" | "rest" | "sum" | "done";
const PART_END: Partial<Record<Phase, number>> = { hour: H1, round: H2, rest: ARRIVE };
const PART_START: Partial<Record<Phase, number>> = { hour: DEPART, round: H1, rest: H2 };
const PART_COLOR: Partial<Record<Phase, string>> = { hour: CORAL, round: TEAL, rest: VIOLET };
const PART_FLY: Partial<Record<Phase, string>> = { hour: "cd-fly-p1", round: "cd-fly-p2", rest: "cd-fly-p3" };

/** The three parts of the trip, as segments on the rails. */
export function tripSegs(parts: number, glow: "p1" | "all" | null, calm: boolean): TLSeg[] {
  const all: TLSeg[] = [
    { id: "p1", from: DEPART, to: H1, color: CORAL, label: durShort(H1 - DEPART), fly: calm ? undefined : "cd-fly-p1" },
    { id: "p2", from: H1, to: H2, color: TEAL, label: durShort(H2 - H1), fly: calm ? undefined : "cd-fly-p2" },
    { id: "p3", from: H2, to: ARRIVE, color: VIOLET, label: durShort(ARRIVE - H2), fly: calm ? undefined : "cd-fly-p3" },
  ];
  return all.slice(0, parts).map((s, i) => ({ ...s, glow: glow === "all" ? i : glow === "p1" && s.id === "p1" ? 0 : null }));
}

export function tripFlags(hours: boolean, pop: boolean): TLFlag[] {
  return [
    { id: "s", at: DEPART, label: digital(DEPART) },
    ...(hours
      ? [
          { id: "h1", at: H1, label: digital(H1), tall: true, pop },
          { id: "h2", at: H2, label: digital(H2), tall: true, pop },
        ]
      : []),
  ];
}

export const TRIP_SUM = [
  { id: "p1", min: H1 - DEPART, color: CORAL },
  { id: "p3", min: ARRIVE - H2, color: VIOLET },
  { id: "p2", min: H2 - H1, color: TEAL },
] as const;

export function SplitStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const live = useLiveStore(DEPART);
  const [v, setV] = useState(DEPART);
  const [phase, setPhase] = useState<Phase>("find");
  const ph = useRef<Phase>("find");
  const [ghost, setGhost] = useState<{ n: number; t: number } | null>(null);
  const [wiggle, setWiggle] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // 95 and one of her two slips, its place drawn once per visit.
  const [sum] = useState(() => sumOptions());
  const [glow, setGlow] = useState<"p1" | "all" | null>(null);
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const sweeps = useRef(0);
  const go = (p: Phase) => {
    ph.current = p;
    setPhase(p);
  };
  const parts = phase === "find" || phase === "hour" ? 0 : phase === "round" ? 1 : phase === "rest" ? 2 : 3;

  const HELP = { find: T.helpFind, hour: T.helpToHour, round: T.helpRound, rest: T.helpRest, sum: T.helpSum, done: T.helpNext } as const;
  const HINT = { find: T.hintFind, hour: T.hintToHour, round: T.hintRound, rest: T.hintRest, sum: T.hintSum, done: T.hintNext } as const;
  useHelp(HELP[phase]);

  const find = (n: number) => {
    if (ph.current !== "find") return;
    k.cut();
    if (n === 12) {
      sfx.group();
      setGhost(null);
      go("hour");
      k.say(T.findRight, { mood: "happy" });
      k.say(T.planName, { queue: true });
      return;
    }
    sfx.lookAgain();
    const t = 5 * n > 40 ? 840 + 5 * n : 900 + 5 * n;
    setGhost({ n, t });
    k.say(T.findOther, { mood: "thinking" });
  };

  const arrive = (x: number) => {
    const p = ph.current;
    if (x !== PART_END[p]) return;
    k.cut();
    sfx.group();
    if (p === "hour") {
      go("round");
      c.run("p1", 4, {
        say: (i) => String(5 * i),
        then: () => {
          k.say(T.part1Done, { mood: "happy" });
          k.say(T.part2Do, { queue: true });
        },
      });
    } else if (p === "round") {
      go("rest");
      k.say(T.part2Done, { mood: "happy" });
      k.say(T.part3Do, { queue: true });
    } else if (p === "rest") {
      go("sum");
      c.run("p3", 3, {
        say: (i) => String(5 * i),
        then: () => {
          k.say(T.part3Done, { mood: "happy" });
          k.say(T.sumAsk, { queue: true });
        },
      });
    }
  };

  const oneRound = () => {
    k.cut();
    const cap = PART_END[ph.current];
    if (cap === undefined) return;
    const to = Math.min(cap, v + 60);
    if (to === v) return;
    if (to < v + 60) setWiggle((w) => w + 1);
    const key = ++sweeps.current;
    setSw({
      key,
      from: v,
      onDone: () => {
        setSw((s) => (s?.key === key ? null : s));
        arrive(to);
      },
    });
    setV(to);
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === SUM_RIGHT) {
      sfx.done();
      k.react("cheer");
      setGlow(null);
      go("done");
      k.say(T.sumRight, { mood: "happy" });
    } else if (n === 75) {
      setGlow("p1");
      k.react("wrongPick");
      k.say(T.sumMiss75);
    } else {
      setGlow("all");
      k.react("wrongPick");
      k.say(T.sumMiss120);
    }
  };

  const handTap = (h: HandKind) => {
    k.cut();
    k.say(h === "short" ? T.akrepTap : HINT[ph.current], { mood: "curious" });
  };

  const turning = phase === "hour" || phase === "round" || phase === "rest";
  const end = PART_END[phase];
  const from = PART_START[phase];
  const color = PART_COLOR[phase];
  const fly = PART_FLY[phase];
  const slices: ClockSlice[] = [];
  if (turning && from !== undefined && color) {
    slices.push({ id: phase, from, to: "hand", color, opacity: 0.6, badge: <motion.span layoutId={k.calm ? undefined : fly} className="cd-dotchip" style={{ background: color }} /> });
  }
  if (phase === "round") slices.push({ id: "arc", from: H1, to: H2, scale: "short", color: GOLD, opacity: 0.9, band: [0.6, 0.67] });
  const lit = phase === "round" ? [9, 10, 11, 12].slice(0, c.shown("p1")) : phase === "sum" ? [1, 2, 3].slice(0, c.shown("p3")) : [];
  const minute = phase === "hour" || phase === "rest";

  const clock = (
    <ClockFace
      size={FACE.size}
      margin={FACE.margin}
      value={v}
      drive={phase === "find" ? "locked" : turning ? "long" : "none"}
      snap={5}
      min={from ?? v}
      max={end ?? v}
      numberTap={phase === "find" ? "report" : turning ? "forward" : "off"}
      labels={phase === "find" ? { ...CLOCK_LABELS, number: T.ariaNumberAnswer } : CLOCK_LABELS}
      onChange={(x) => setV(x)}
      onSettle={(x) => arrive(x)}
      onNumber={phase === "find" ? find : undefined}
      onKnobTap={
        phase === "find"
          ? () => {
              k.cut();
              k.say(T.findStart, { mood: "curious" });
            }
          : undefined
      }
      onBlocked={(_, dir, why) => {
        if (dir > 0 && why === "max") setWiggle((w) => w + 1);
      }}
      onHandTap={handTap}
      sweep={sw}
      slices={slices}
      ghosts={ghost ? [{ id: "g", value: ghost.t, hand: "long", chip: digital(ghost.t) }] : []}
      glowHand={phase === "round" ? "short" : null}
      litNumbers={lit}
      around={turning && end !== undefined ? [goalAround(end, wiggle, k.calm)] : []}
      guide={minute && end !== undefined ? { knob: "from", number: { n: end === H1 ? 12 : 3, kind: "to" } } : undefined}
    >
      <Feed live={live} />
    </ClockFace>
  );

  const segs: TLSeg[] =
    phase === "find"
      ? [
          { id: "g1", from: DEPART, to: DEPART + 60, color: "#a4a3b8", look: "ghost", label: durShort(60) },
          { id: "g2", from: DEPART + 60, to: END, color: "#a4a3b8", look: "ghost", label: durShort(60) },
        ]
      : tripSegs(parts, glow, k.calm);

  return (
    <>
      <Scene>
        <Board
          clock={clock}
          card={<TrainTicket />}
          chips={
            <>
              <TimeChip label={T.chipDepart} time={DEPART} />
              <TimeChip label={T.chipArrive} time={ARRIVE} />
            </>
          }
          readout={<Readout live={live} />}
          round={<HourButton onPress={oneRound} guide={phase === "round"} disabled={!turning} />}
          line={
            <TimeLine
              from={DEPART}
              to={END}
              marks={[DEPART + 60, H1, H2, ARRIVE]}
              look="rails"
              flags={[...tripFlags(phase !== "find", true), { id: "opa", at: ARRIVE, label: k.t(T.stationOpa), icon: <OpaStation live={live} /> }]}
              segs={segs}
              rider={{ pic: <TrainSvg w={72} />, w: 72, live }}
            />
          }
          bottom={
            phase === "sum" ? (
              <NumberChoices
                options={sum}
                onPick={pick}
                picked={picked}
                text={durShort}
                say={durSaid}
                label={T.ariaChoices}
                size={52}
              />
            ) : phase === "done" ? (
              <SumStrip parts={TRIP_SUM} total={ARRIVE - DEPART} />
            ) : null
          }
        />
      </Scene>
      <Actions compact>
        {phase === "done" ? (
          <BigButton
            guide
            onClick={() => {
              k.cut();
              onNext();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <HintTap line={HINT[phase]} guide={phase === "find" || phase === "sum"} />
        )}
      </Actions>
    </>
  );
}
