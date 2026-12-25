// The slow way: the long hand walks mark by mark to the 1 and the 2 (walk), then KI-tty's claim that the
// 3 means 3 minutes, which she judges and settles by counting on from 10 (claim).
import { useEffect, useState } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  JudgeButtons,
  KIT,
  PASSED_COLOR,
  Person,
  Scene,
  TurnButton,
  Txt,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { ClockAround } from "../../kit/index.ts";
import { Oven } from "./art.tsx";
import { BIG, HintBox, LABELS, Look, QChip, RingBadge, Row, chipItems, knobCovers, upTo, useSweep } from "./parts.tsx";
import { T } from "./text.ts";

const H0 = 180; // 3:00, the hour of Oma's kitchen clock
const DARK = <DigitalClock value={null} lit={false} height={44} label={T.displayDark} />;

export function Walk({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [v, setV] = useState(H0);
  const [reach, setReach] = useState(0);
  const [target, setTarget] = useState(H0 + 5);
  const [chips, setChips] = useState<number[]>([]);
  const sweep = useSweep();
  const done = chips.length === 2;
  const targetN = (target - H0) / 5;

  // Every mark reached lights, dings and moves the badge; the number reached turns the badge into a chip.
  const onStep = (x: number, dir: 1 | -1, flushed: boolean) => {
    if (dir < 0) {
      setReach(x - 1 - H0);
      return;
    }
    setReach(x - H0);
    if (!flushed) sfx.ding(x - H0);
    if (x !== target || done) return;
    k.cut();
    if (!flushed) sfx.group();
    if (x === H0 + 5) {
      setChips([1]);
      setTarget(H0 + 10);
      k.say(T.walkAt1, { mood: "happy" });
    } else {
      setChips([1, 2]);
      k.say(T.walkAt2, { mood: "happy" });
    }
  };

  const stepOn = () => {
    if (done || v >= target) return;
    k.cut();
    sweep.start({ from: v, ms: 220, watch: false });
    setV(v + 1);
  };

  const onNumber = (n: number) => {
    const val = H0 + 5 * n;
    if (val === target) {
      k.cut();
      sweep.start({ from: v, ms: (val - v) * 260, ease: "linear" });
      setV(val);
      return;
    }
    k.cut();
    k.say(T.walkOneByOne, { mood: "thinking" });
  };

  const covered = knobCovers(BIG.size, v, targetN);
  const around: ClockAround[] = chipItems(H0, chips);
  if (reach > 0 && reach % 5 !== 0) around.push({ id: "badge", at: H0 + reach, pic: <RingBadge n={reach} /> });

  return (
    <>
      <Scene>
        <Row
          clock={
            <ClockFace
              {...BIG}
              value={v}
              labels={LABELS}
              drive="long"
              snap={1}
              min={H0}
              max={target}
              numberTap="report"
              numberState={(n) => (done || H0 + 5 * n <= v ? "off" : "open")}
              onChange={(x) => setV(x)}
              onStep={onStep}
              onNumber={onNumber}
              sweep={sweep.sw}
              pulse
              litMarks={{ from: H0, to: H0 + reach }}
              slices={[{ id: "past", from: H0, to: "hand", color: PASSED_COLOR }]}
              around={around}
              guide={done || covered ? undefined : { knob: "from", number: { n: targetN, kind: "to" } }}
            />
          }
          panel={
            <>
              <Oven cake="raw" display={DARK} />
              <Person who="babaanne" size={100} />
              {!done && <TurnButton label={T.btnStep} caption={T.btnStep} icon="plus" size={56} pop guide={covered} onPress={stepOn} />}
            </>
          }
        />
      </Scene>
      <Actions>
        {done ? (
          <BigButton guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <HintBox line={pick(T.hintTo, targetN)} />
        )}
      </Actions>
      <Look />
    </>
  );
}

type Judge = "agree" | "count";

export function Claim({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  // KI-tty turns the long hand from the 2 to the 3 as the step opens (the face mounts with the sweep).
  const sweep = useSweep({ from: H0 + 10, ms: 600 });
  const [judged, setJudged] = useState(false);
  const [done, setDone] = useState(false);
  const n = c.shown("claim");
  // Latched, so a later cut (which clears the counting) leaves the counted 15 on screen.
  useEffect(() => {
    if (n === 5) setDone(true);
  }, [n]);
  const counted = done ? 5 : n;
  useHelp(done ? null : judged ? T.helpCount : T.helpClaim);

  const judge = (which: Judge) => {
    k.cut();
    setJudged(true);
    // Agreeing with the wrong claim is her wrong pick; the count settles it either way (FT22).
    if (which === "agree") {
      k.react("wrongPick");
      k.say(T.agreeGentle);
    } else k.say(T.countGo, { mood: "curious" });
  };

  const count = () => {
    k.cut();
    c.run("claim", 5, {
      say: (i) => String(10 + i),
      then: () => {
        sfx.ding(3);
        k.say(T.counted, { mood: "happy" });
        k.react("hop");
      },
    });
  };

  const around: ClockAround[] = chipItems(H0, done ? upTo(3) : upTo(2));
  if (!done)
    around.push({
      id: "q",
      at: H0 + 15,
      r: (BIG.size / 2 + 30) / (BIG.size / 2),
      size: 56,
      pic: <QChip text={n > 0 ? String(10 + n) : "?"} />,
      pulse: judged && n === 0,
      tap: { label: T.qLabel, onTap: count, disabled: !judged },
    });

  return (
    <>
      <Scene>
        <Row
          clock={
            <ClockFace
              {...BIG}
              value={H0 + 15}
              labels={LABELS}
              drive="long"
              disabled
              numberTap="report"
              sweep={sweep.sw}
              litMarks={{ from: H0, to: H0 + 10 + counted }}
              slices={[{ id: "past", from: H0, to: H0 + 10 + counted, color: PASSED_COLOR }]}
              around={around}
              guide={judged && !done && n === 0 ? { around: "q" } : undefined}
            />
          }
          panel={
            <>
              <Oven cake={done ? "golden" : "raw"} bell={done} display={DARK} />
              <Person who="babaanne" size={100} />
            </>
          }
        />
        {/* The hint sits under the clock (440 + 16 + 48 of the 518 px Scene), so the two judge buttons keep one Actions row. */}
        {!done && (judged ? <HintBox line={T.hintTapQ} /> : <HintBox line={T.hintJudge} tap />)}
      </Scene>
      <Actions>
        {done ? (
          <BigButton guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : judged ? null : (
          <div className="cm-judge">
            <JudgeButtons<Judge>
              choices={[
                { id: "agree", line: T.btnAgree },
                { id: "count", line: T.btnCount },
              ]}
              onPick={judge}
            />
          </div>
        )}
      </Actions>
      <Look />
    </>
  );
}
