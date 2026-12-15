// Claim: KI-tty says "16 minus 14 is 2 hours"; she tests it with two whole rounds and judges it.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, KIT, Scene, Txt, shuffle, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSweep, HandKind } from "../../kit/index.ts";
import { StationIcon, TEAL, TEAL_DARK, TrainSvg, TrainTicket } from "./art.tsx";
import { Board, CLOCK_LABELS, FACE, Feed, HintTap, HourButton, Readout, TimeChip, TimeLine, useLive, useLiveStore } from "./parts.tsx";
import type { Live } from "./parts.tsx";
import { T, digital, durShort } from "./text.ts";

export const DEPART = 880; // 14:40
export const ARRIVE = 975; // 16:15
const CEIL = 1000; // 16:40

type Judge = "short" | "exact" | "long";
const JUDGE_LINE = { short: T.btnShort, exact: T.btnExact, long: T.btnLong } as const;

/** Opa's station on the rails; he waves when the train reaches it. */
export function OpaStation({ live }: { live?: Live }) {
  return live ? <WavingOpa live={live} /> : <StationIcon />;
}
function WavingOpa({ live }: { live: Live }) {
  return <StationIcon wave={useLive(live) >= ARRIVE} />;
}

export function ClaimStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const live = useLiveStore(DEPART);
  const [v, setV] = useState(DEPART);
  const [rounds, setRounds] = useState(0);
  const roundsRef = useRef(0);
  const [judge, setJudge] = useState<Judge | null>(null);
  const [order] = useState<Judge[]>(() => shuffle(["short", "exact", "long"] as Judge[]));
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const sweeps = useRef(0);
  // Kept once found: a later tap on another judge button must not take the right answer back.
  const [right, setRight] = useState(false);
  const judging = rounds === 2 && !right;

  useHelp(rounds < 2 ? T.helpRounds : right ? T.helpNext : T.helpJudge);

  const reach = (x: number, dir: number) => {
    if (dir < 0) return;
    if (x === DEPART + 60 && roundsRef.current === 0) {
      roundsRef.current = 1;
      k.cut();
      sfx.group();
      setRounds(1);
      k.say(T.round1, { mood: "happy" });
    } else if (x === CEIL && roundsRef.current === 1) {
      roundsRef.current = 2;
      k.cut();
      sfx.group();
      setRounds(2);
      k.say(T.round2, { mood: "curious" });
      k.say(T.judgeAsk, { queue: true });
    }
  };

  const oneRound = () => {
    k.cut();
    const to = Math.min(CEIL, v + 60);
    if (to === v) return;
    const key = ++sweeps.current;
    setSw({ key, from: v, onDone: () => setSw((s) => (s?.key === key ? null : s)) });
    setV(to);
  };

  const pick = (j: Judge) => {
    k.cut();
    if (right) return;
    setJudge(j);
    if (j === "long") {
      setRight(true);
      sfx.done();
      k.say(T.judgeRight, { mood: "happy" });
      k.say(T.judgeNext, { queue: true });
    } else {
      sfx.lookAgain();
      k.say(j === "exact" ? T.judgeExact : T.judgeShort, { mood: "thinking" });
    }
  };

  const handTap = (h: HandKind) => {
    k.cut();
    k.say(h === "short" ? T.akrepTap : rounds < 2 ? T.hintRounds : T.hintJudge, { mood: "curious" });
  };

  const glow = judge === "exact" || judge === "short";
  const dot = (id: string, color: string) => <motion.span layoutId={k.calm ? undefined : id} className="cd-dotchip" style={{ background: color }} />;
  const slices =
    rounds === 0
      ? [{ id: "r1", from: DEPART, to: "hand" as const, color: TEAL, opacity: 0.6, badge: dot("cd-fly-r1", TEAL) }]
      : rounds === 1
        ? [{ id: "r2", from: DEPART + 60, to: "hand" as const, color: TEAL_DARK, opacity: 0.6, badge: dot("cd-fly-r2", TEAL_DARK) }]
        : [];

  const clock = (
    <ClockFace
      size={FACE.size}
      margin={FACE.margin}
      value={v}
      drive={rounds < 2 ? "long" : "none"}
      snap={5}
      min={DEPART + 60 * rounds}
      max={CEIL}
      numberTap={rounds < 2 ? "forward" : "off"}
      labels={CLOCK_LABELS}
      onChange={(x) => setV(x)}
      onStep={(x, dir) => reach(x, dir)}
      onSettle={(x) => {
        // A drag that reached 15:40 keeps its old floor until release: put the hand back on the finished round.
        const floor = DEPART + 60 * roundsRef.current;
        if (x < floor) setV(floor);
      }}
      onHandTap={handTap}
      sweep={sw}
      slices={slices}
    >
      <Feed live={live} />
    </ClockFace>
  );

  const fly1 = k.calm ? undefined : "cd-fly-r1";
  const fly2 = k.calm ? undefined : "cd-fly-r2";
  const segs = [
    ...(rounds >= 1 ? [{ id: "r1", from: DEPART, to: DEPART + 60, color: TEAL, label: durShort(60), fly: fly1 }] : []),
    ...(rounds >= 2
      ? [
          // One whole "1 Std." block; the hatch lies over its part after 16:15.
          { id: "r2", from: DEPART + 60, to: CEIL, color: TEAL_DARK, label: durShort(60), fly: fly2 },
          { id: "over", from: ARRIVE, to: CEIL, color: TEAL_DARK, look: "hatch" as const, label: right ? durShort(CEIL - ARRIVE) : undefined },
        ]
      : []),
  ];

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
          round={rounds < 2 ? <HourButton onPress={oneRound} guide /> : null}
          line={
            <TimeLine
              from={DEPART}
              to={CEIL}
              marks={[DEPART + 60, ARRIVE]}
              look="rails"
              flags={[
                { id: "s", at: DEPART, label: digital(DEPART) },
                { id: "opa", at: ARRIVE, label: k.t(T.stationOpa), icon: <OpaStation live={live} />, glow },
              ]}
              segs={segs}
              rider={{ pic: <TrainSvg w={72} />, w: 72, live, glow }}
            />
          }
          bottom={
            rounds === 2 ? (
              <div className="cd-judge cd-row">
                {order.map((j) => (
                  <span key={j} className="cd-pick" data-picked={judge === j || undefined}>
                    <BigButton tone="plain" onClick={() => pick(j)}>
                      <Txt line={JUDGE_LINE[j]} />
                    </BigButton>
                  </span>
                ))}
              </div>
            ) : null
          }
        />
      </Scene>
      <Actions compact>
        {right ? (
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
          <HintTap line={judging ? T.hintJudge : T.hintRounds} guide={judging} />
        )}
      </Actions>
    </>
  );
}
