// Step "idea": the secret of 60 in pictures (fair shares, 60 against 100, Babylon, the time words), and its
// three examples as sub-screens: Oma's cake (45), Opa's egg (3), Mama's train (150).
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BackArrow, Card, ClockFace, MoreExamples, NumberChoices, PASSED_COLOR, Person, PractiseButton, Scene, at, calmMotion, must, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, ClockSlice, Who } from "../../kit/index.ts";
import { CakeSvg, EggTimerSvg, TabletSvg, TrainSvg } from "./art.tsx";
import { HintBox, LABELS60, PCOLOR, PLAYERS, Pie, SEC_COLOR, Shelf, SixtyLook, colorAt } from "./parts.tsx";
import type { Tok } from "./parts.tsx";
import { T } from "./text.ts";

const SHARES: readonly number[] = [2, 3, 4, 5, 6, 10, 12];
const WORDS: readonly { line: Bi; m: number }[] = [
  { line: T.quarterLabel, m: 15 },
  { line: T.halfLabel, m: 30 },
  { line: T.threeQLabel, m: 45 },
  { line: T.ninetyLabel, m: 90 },
];

export function IdeaBoard({ onMore, onPractise }: { onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  return (
    <>
      <Scene>
        <div className="sixty-col">
          <div className="sixty-minis" role="img" aria-label={k.t(T.minis)}>
            {SHARES.map((n, i) => (
              <motion.div
                key={n}
                className="sixty-mini"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={calmMotion(k.calm, { delay: i * 0.12, duration: 0.3 })}
              >
                <Pie size={72} ticks={false} parts={Array.from({ length: n }, (_, j) => ({ v: 60 / n, color: colorAt(PLAYERS, j % PLAYERS.length) }))} />
                <b style={{ fontSize: 20 }}>{60 / n}</b>
              </motion.div>
            ))}
          </div>
          <div className="sixty-row">
            <div className="sixty-mini">
              <Pie size={150} parts={(["papa", "mama", "dede"] as const).map((p) => ({ v: 20, color: PCOLOR[p], label: 20 }))} />
              <span>{k.t(T.whyLabel60)}</span>
            </div>
            <div className="sixty-mini">
              <Pie
                size={150}
                total={100}
                glow={[0]}
                parts={[
                  { v: 33, color: PCOLOR.papa, label: 33 },
                  { v: 33, color: PCOLOR.mama, label: 33 },
                  { v: 34, color: PCOLOR.dede, label: 34 },
                ]}
              />
              <span>{k.t(T.whyLabel100)}</span>
            </div>
            <div className="sixty-mini" role="img" aria-label={k.t(T.tablet)}>
              <TabletSvg size={120} />
            </div>
          </div>
          <div className="sixty-words">
            {WORDS.map((w) => (
              <div key={w.m} className="sixty-word">
                <span style={{ display: "flex" }}>
                  {w.m > 60 && <Pie size={30} ticks={false} parts={[{ v: 60, color: PASSED_COLOR }]} />}
                  <Pie size={w.m > 60 ? 30 : 40} ticks={false} parts={[{ v: w.m > 60 ? w.m - 60 : w.m, color: PASSED_COLOR }]} />
                </span>
                <span>
                  {k.t(w.line)}
                  <br />
                  <b>{w.m}</b>
                </span>
              </div>
            ))}
          </div>
          <HintBox line={T.hintIdea} />
        </div>
      </Scene>
      <Actions compact>
        <div className="sixty-act">
          <MoreExamples line={T.exMore} quiet guide onClick={onMore} />
          <PractiseButton onClick={onPractise} />
        </div>
      </Actions>
      <SixtyLook />
    </>
  );
}

interface Example {
  readonly who: Who;
  readonly line: Bi;
  readonly pic: (calm: boolean) => ReactNode;
  /** The given time as tags under the picture, so it stays on screen after the question is said. */
  readonly given: readonly Bi[];
  /** The right answer is the largest, the smallest, then the middle. */
  readonly options: readonly number[];
  readonly right: number;
  readonly miss: Readonly<Record<number, Bi>>;
  readonly rightLine: Bi;
  /** What the counting help says as the picture fills, one word per part. */
  readonly counts: (lang: "de" | "tr") => readonly string[];
}

export const EXAMPLES: readonly Example[] = [
  {
    who: "babaanne",
    line: T.exOma,
    pic: () => <CakeSvg />,
    given: [T.halfLabel, T.quarterLabel],
    options: [15, 30, 45],
    right: 45,
    miss: { 15: T.exOma15, 30: T.exOma30 },
    rightLine: T.exOmaRight,
    counts: (lang) => [T.halfLabel[lang], T.quarterLabel[lang]],
  },
  {
    who: "dede",
    line: T.exOpa,
    pic: (calm) => <EggTimerSvg calm={calm} />,
    given: [T.exOpaTag],
    options: [3, 18, 30],
    right: 3,
    miss: { 18: T.exOpa18, 30: T.exOpa30 },
    rightLine: T.exOpaRight,
    counts: () => ["60", "120", "180"],
  },
  {
    who: "mama",
    line: T.exMama,
    pic: () => <TrainSvg />,
    given: [T.exMamaTag],
    options: [120, 150, 250],
    right: 150,
    miss: { 120: T.exMama120, 250: T.exMama250 },
    rightLine: T.exMamaRight,
    counts: () => ["60", "120", "150"],
  },
];

const CAKE2 = "#FFB38A";

export function ExampleScene({ idx, onBack, onMore, onPractise }: { idx: number; onBack: () => void; onMore?: () => void; onPractise: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const ex = at(EXAMPLES, idx, "sixty example");
  const [pick, setPick] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const n = done ? (k.calm && c.shown("r") > 0 ? ex.counts(k.lang).length : c.shown("r")) : 0;

  useHelp(done ? (onMore ? T.helpExDone : T.helpExDoneLast) : T.exHelp);
  useEffect(() => {
    k.say(ex.line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; the board or round is keyed

  const choose = (x: number) => {
    k.cut();
    setPick(x);
    if (x !== ex.right) {
      k.react("wrongPick");
      k.say(must(ex.miss[x], "sixty miss line"));
      return;
    }
    sfx.group();
    setDone(true);
    // The parts fill after the right line, each with its word; the help line comes last.
    const words = ex.counts(k.lang);
    k.say(ex.rightLine, {
      mood: "happy",
      then: () => c.run("r", words.length, { say: (i) => at(words, i - 1, "count word"), step: 1100, then: () => k.say(onMore ? T.helpExDone : T.helpExDoneLast, { queue: true }) }),
    });
  };

  let slices: ClockSlice[] = [];
  let tokens: Tok[] = [];
  let tokLabel: Bi = T.tokenHour;
  let seconds: number | null = null;
  if (idx === 0) {
    if (n >= 1) slices.push({ id: "half", from: 0, to: 30, color: PCOLOR.babaanne });
    if (n >= 2) slices.push({ id: "quarter", from: 30, to: 45, color: CAKE2 });
  } else if (idx === 1) {
    seconds = 0;
    tokLabel = T.tokenMinute;
    tokens = Array.from({ length: n }, (_, i) => ({ id: `m${i}`, parts: [{ v: 60, color: SEC_COLOR }] }));
  } else {
    tokens = Array.from({ length: Math.min(2, n) }, (_, i) => ({ id: `h${i}`, parts: [{ v: 60, color: PASSED_COLOR }] }));
    if (n >= 3) slices = [{ id: "half", from: 0, to: 30, color: PASSED_COLOR }];
  }

  return (
    <>
      <Scene>
        <div className="sixty-col">
          <Card>
            <div className="sixty-ex">
              <div className="sixty-ex-left">
                <Person who={ex.who} size={80} />
                {ex.pic(k.calm)}
                <div className="sixty-legend">
                  {ex.given.map((g, i) => (
                    <span key={i} className="sixty-tag">
                      {k.t(g)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="sixty-ex-left">
                <ClockFace size={200} value={0} hands={{ short: false, long: false }} seconds={seconds} labels={LABELS60} slices={slices} />
                {idx === 0 ? (
                  <div className="sixty-legend">
                    {n >= 1 && (
                      <span className="sixty-tag" style={{ borderColor: PCOLOR.babaanne }}>
                        {k.t(T.halfLabel)}
                      </span>
                    )}
                    {n >= 2 && (
                      <span className="sixty-tag" style={{ borderColor: CAKE2 }}>
                        {k.t(T.quarterLabel)}
                      </span>
                    )}
                  </div>
                ) : (
                  <Shelf tokens={tokens} label={tokLabel} />
                )}
              </div>
            </div>
          </Card>
          {!done && <NumberChoices options={ex.options} picked={pick} onPick={choose} />}
          <HintBox line={done ? (onMore ? T.hintIdea : T.hintPractise) : T.hintPredict} />
        </div>
      </Scene>
      <Actions compact>
        <div className="sixty-act">
          <BackArrow label={idx === 0 ? T.toIdea : T.exPrev} onClick={onBack} />
          {onMore && (
            <MoreExamples line={T.exMore} quiet guide={done} onClick={onMore} />
          )}
          <PractiseButton onClick={onPractise} guide={done && !onMore} />
        </div>
      </Actions>
      <SixtyLook />
    </>
  );
}
