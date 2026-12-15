// Bake: the names of the hands, then the slow way: she turns the long hand from 10:40 to 11:15 and the
// fives are counted one by one.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Actions, BigButton, ClockFace, KIT, Scene, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { HandKind } from "../../kit/index.ts";
import { AMBER, CakeSvg, OvenScene, TrainPreview } from "./art.tsx";
import { Board, CLOCK_LABELS, FACE, Feed, HintTap, Readout, TimeChip, TimeLine, goalAround, useLiveStore } from "./parts.tsx";
import { T, digital, durShort } from "./text.ts";

const START = 640; // 10:40
const OUT = 675; // 11:15
const CEIL = 700; // 11:40
const LIT = [9, 10, 11, 12, 1, 2, 3];

type Phase = "names" | "turn" | "done";

export function BakeStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const live = useLiveStore(START);
  const [v, setV] = useState(START);
  const [phase, setPhase] = useState<Phase>("names");
  const [tags, setTags] = useState(true);
  const ph = useRef<Phase>("names");
  const go = (p: Phase) => {
    ph.current = p;
    setPhase(p);
  };

  useHelp(phase === "names" ? T.helpNames : phase === "turn" ? T.helpBake : T.helpNext);

  const namesDone = () => {
    if (ph.current !== "names") return;
    k.cut();
    go("turn");
    k.say(T.yelkovanTap, { mood: "happy" });
    k.say(T.bakeTurn, { queue: true });
  };

  const done = () => {
    k.cut();
    sfx.group();
    go("done");
    c.run("bake", LIT.length, {
      say: (i) => String(5 * i),
      then: () => {
        k.say(T.bakeDone, { mood: "happy" });
        k.say(T.bakeSlow, { queue: true });
      },
    });
  };

  const settle = (x: number) => {
    if (ph.current !== "turn") return;
    setTags(false);
    if (x === OUT) done();
    else if (x > OUT) {
      k.cut();
      sfx.lookAgain();
      k.say(T.bakePast(x), { mood: "thinking" });
    }
  };

  const handTap = (h: HandKind) => {
    k.cut();
    if (h === "short") k.say(T.akrepTap, { mood: "curious" });
    else if (ph.current === "names") namesDone();
    else k.say(ph.current === "turn" ? T.hintBake : T.hintNext);
  };

  const fly = k.calm ? undefined : "cd-fly-bake";
  const lit = LIT.slice(0, c.shown("bake"));
  const turning = phase !== "done";

  const clock = (
    <ClockFace
      size={FACE.size}
      margin={FACE.margin}
      value={v}
      drive={turning ? "long" : "none"}
      snap={5}
      min={START}
      max={CEIL}
      numberTap={turning && phase === "turn" ? "forward" : "off"}
      labels={CLOCK_LABELS}
      onChange={(x, how) => {
        setV(x);
        if (ph.current === "names" && how === "drag") namesDone();
      }}
      onSettle={(x) => settle(x)}
      onKnobTap={phase === "names" ? namesDone : undefined}
      onHandTap={handTap}
      slices={turning ? [{ id: "bake", from: START, to: "hand", color: AMBER, opacity: 0.55, badge: <motion.span layoutId={fly} className="cd-dotchip" style={{ background: AMBER }} /> }] : []}
      litNumbers={lit}
      tags={phase === "names" || (phase === "turn" && tags) ? { short: T.tagAkrep, long: T.tagYelkovan } : undefined}
      around={[goalAround(OUT, 0, k.calm, <CakeSvg size={22} />)]}
      pulse={phase === "names"}
      guide={phase === "names" ? { knob: "tap" } : phase === "turn" ? { knob: "from", number: { n: 3, kind: "to" } } : undefined}
    >
      <Feed live={live} />
    </ClockFace>
  );

  return (
    <>
      <Scene>
        <Board
          clock={clock}
          card={phase === "done" ? <TrainPreview /> : <OvenScene />}
          chips={
            <>
              <TimeChip label={T.chipOven} time={START} icon={<CakeSvg size={28} />} />
              <TimeChip label={T.chipOut} time={OUT} icon={<CakeSvg size={28} />} />
            </>
          }
          readout={<Readout live={live} />}
          line={
            <TimeLine
              from={START}
              to={CEIL}
              marks={[OUT]}
              look="ticks"
              flags={[
                { id: "s", at: START, label: digital(START) },
                { id: "e", at: OUT, label: digital(OUT), icon: <CakeSvg size={30} /> },
              ]}
              segs={phase === "done" ? [{ id: "bake", from: START, to: OUT, color: AMBER, label: durShort(OUT - START), fly }] : []}
              rider={{ pic: <CakeSvg size={36} />, w: 36, live }}
            />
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
          <HintTap line={phase === "names" ? T.hintTapHand : T.hintBake} />
        )}
      </Actions>
    </>
  );
}
