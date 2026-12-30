// Step 4: how long is each month? She opens Januar and brings its last day to the ring; KI-tty brings
// Februar to Juni and guesses the rest with a pattern; she checks Juli and August and judges the pattern.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Actions, FLY, GridPiece, Hint, JudgeButtons, MonthSheet, NextButton, PickPlace, Scene, at, calmMotion, dayAt, monthAt, monthLayout, must, pick, polar, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import { Abs, CenterDisc, DayChip, SlotFace, YEAR, YearRing, len } from "./parts.tsx";
import { BdStickers, allBirthdays } from "./rings.tsx";
import { T } from "./text.ts";

type Phase = "open" | "drag" | "show" | "judge" | "done";

// KI-tty's show: five mini sheets (pitch 12), Februar to Juni.
const MINI: Readonly<Record<number, readonly [number, number]>> = { 2: [392, 40], 3: [480, 40], 4: [568, 40], 5: [436, 160], 6: [524, 160] };
const mini = (m: number) => must(MINI[m], "mini sheet");
const RING = { x: 8, y: 8, R: 180, slotR: 130 } as const;
const slotPoint = (m: number) => polar(RING.x + RING.R, RING.y + RING.R, RING.slotR, m * 30);
const lastDayPoint = (m: number) => {
  const [sx, sy] = mini(m);
  const cell = at(monthLayout(YEAR, m).cells, len(m) - 1, "last day");
  return { x: sx + cell.c * 12 + 6, y: sy + cell.r * 12 + 6 };
};

export function SheetsBoard({ onNext, you }: { onNext: () => void; you: number | null }) {
  const k = useKitty();
  const { lang, calm } = k;
  const [phase, setPhase] = useState<Phase>("open");
  const [target, setTarget] = useState(1);
  const [sheet, setSheet] = useState<number | null>(null);
  const [sheetKey, setSheetKey] = useState(0);
  const [minis, setMinis] = useState(false);
  const [known, setKnown] = useState<Readonly<Record<number, number>>>({});
  const [ghosts, setGhosts] = useState<Readonly<Record<number, number>>>({});
  const [arrived, setArrived] = useState<number | null>(null);
  const [flipRest, setFlipRest] = useState(false);
  const [flipWatch, setFlipWatch] = useState(false);
  useWatch(phase === "show" || flipWatch);
  // True while judgeAllGentle sounds: a repeat tap on "all" (a double tap) is ignored, so the line is said once.
  const gentleRun = useRef(false);

  useHelp(phase === "open" || phase === "show" ? T.helpSheetTap : phase === "drag" ? T.helpSheetDrag : phase === "judge" ? T.helpJudge : T.helpNext);

  const openSheet = () => {
    k.cut();
    setSheet(target);
    setSheetKey((x) => x + 1);
    setMinis(false);
    setPhase("drag");
    k.say(T.sheetOpen);
  };

  const onPlace = (piece: string, spot: string) => {
    if (piece !== "last" || phase !== "drag" || spot !== `m${target}`) return false;
    k.cut();
    setArrived(target);
    if (target === 1) {
      // One update: her chip, KI-tty's five chips and her guesses for the rest.
      setKnown({ 1: 31, 2: 28, 3: 31, 4: 30, 5: 31, 6: 30 });
      setGhosts({ 7: 31, 8: 30, 9: 31, 10: 30, 11: 31, 12: 30 });
      setSheet(null);
      setMinis(true);
      if (calm) {
        setPhase("open");
        setTarget(7);
      } else setPhase("show");
      k.say(pick(T.days, 1));
      k.say(T.sheetsShow, { queue: true });
      k.say(T.claim, { queue: true, mood: "proud" });
      k.say(T.checkDo, { queue: true });
    } else if (target === 7) {
      setKnown((x) => ({ ...x, 7: 31 }));
      setGhosts(({ 7: _drop, ...rest }) => rest);
      setPhase("open");
      setTarget(8);
      k.say(T.julyOk);
    } else {
      setKnown((x) => ({ ...x, 8: 31 }));
      setGhosts(({ 8: _drop, ...rest }) => rest);
      setSheet(null);
      setPhase("judge");
      k.say(T.augustBreak, { mood: "thinking" });
      k.say(T.judgeAsk, { queue: true });
    }
    return true;
  };

  const judge = (which: "all" | "break") => {
    if (phase !== "judge" || (which === "all" && gentleRun.current)) return;
    k.cut();
    if (which === "all") {
      gentleRun.current = true;
      k.react("wrongPick");
      k.say(T.judgeAllGentle, {
        then: () => {
          gentleRun.current = false;
        },
      });
      return;
    }
    setKnown((x) => ({ ...x, 9: 30, 10: 31, 11: 30, 12: 31 }));
    setGhosts({});
    setFlipRest(true);
    if (!calm) setFlipWatch(true);
    setPhase("done");
    // She caught KI-tty's pattern claim wrong (B18).
    k.react("tumble");
    k.say(T.judgeRight, { mood: "happy" });
    k.say(T.restLine, { queue: true });
  };

  const chipFor = (j: number) => {
    if (phase === "show" && j >= 2 && j <= 6) return null;
    const n = known[j];
    if (n !== undefined) {
      const rest = flipRest && j >= 9;
      const c = <DayChip n={n} size={22} flip={rest} delay={rest ? (j - 9) * 0.25 : 0} onDone={rest && j === 12 ? () => setFlipWatch(false) : undefined} />;
      return arrived === j ? (
        <motion.span layoutId={`year-last-${j}`} transition={calmMotion(calm, FLY)}>
          {c}
        </motion.span>
      ) : (
        c
      );
    }
    const g = ghosts[j];
    return g === undefined ? null : <DayChip n={g} ghost size={22} delay={phase === "show" ? 2.4 : 0} />;
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="year-board" style={{ height: 470 }}>
            <Abs x={RING.x} y={RING.y}>
              <YearRing
                size={2 * RING.R}
                slotR={RING.slotR}
                slotSize={56}
                slot={(j) => {
                  if (phase === "drag") return { kind: "spot", accepts: j === target, children: <SlotFace m={j} size={56} chip={chipFor(j)} /> };
                  // An order, not a decision: the month to open glows, as helpSheetTap says.
                  const live = phase === "open" && j === target;
                  return { kind: "tap", disabled: !live, guide: live, onTap: openSheet, children: <SlotFace m={j} size={56} chip={chipFor(j)} live={live} /> };
                }}
                center={<CenterDisc d={60}>2026</CenterDisc>}
              >
                <BdStickers placed={allBirthdays(you)} r={166} size={26} />
              </YearRing>
            </Abs>

            {sheet !== null && (
              <Abs x={392} y={8}>
                <MonthSheet
                  year={YEAR}
                  month={sheet}
                  pitch={36}
                  label={T.lblSheet(sheet, YEAR)}
                  weekend
                  look={(d) => (d === len(sheet) ? { mark: "circled" } : undefined)}
                  reveal={{ key: sheetKey }}
                >
                  {phase === "drag" && (
                    <GridPiece at={dayAt(YEAR, sheet, len(sheet))} id="last" label={T.lblLastDay} guide layoutId={`year-last-${sheet}`}>
                      <span className="year-lastday">{len(sheet)}</span>
                    </GridPiece>
                  )}
                </MonthSheet>
              </Abs>
            )}

            {minis &&
              [2, 3, 4, 5, 6].map((m) => (
                <Abs key={m} x={mini(m)[0]} y={mini(m)[1] - 22} style={{ display: "block" }}>
                  <div className="year-mini-name">{monthAt(m).short[lang]}</div>
                  <MonthSheet year={YEAR} month={m} pitch={12} title={false} weekdays={false} label={T.lblSheet(m, YEAR)} look={(d) => (d === len(m) ? { mark: "circled" } : undefined)} />
                </Abs>
              ))}

            {phase === "show" &&
              [2, 3, 4, 5, 6].map((m, i) => {
                const to = slotPoint(m);
                const from = lastDayPoint(m);
                return (
                  <motion.div
                    key={m}
                    className="year-fly"
                    style={{ left: to.x, top: to.y + 12 }}
                    initial={{ x: from.x - to.x, y: from.y - to.y - 12 }}
                    animate={{ x: 0, y: 0 }}
                    transition={calmMotion(calm, { ...FLY, delay: 0.3 + i * 0.4 })}
                    onAnimationComplete={
                      i === 4
                        ? () => {
                            setPhase("open");
                            setTarget(7);
                          }
                        : undefined
                    }
                  >
                    <DayChip n={len(m)} size={22} />
                  </motion.div>
                );
              })}

            {phase === "judge" && (
              <Abs x={392} y={110} w={260} className="year-judge" style={{ gap: 18 }}>
                <JudgeButtons
                  choices={[
                    { id: "all", line: T.btnPatternAll },
                    { id: "break", line: T.btnPatternBreak },
                  ]}
                  onPick={judge}
                />
              </Abs>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {phase === "judge" ? (
          <span className="year-hint-wrap" data-guide="tap">
            <Hint line={T.hintJudge} />
          </span>
        ) : (
          // At "done" restLine has just said "Klick auf Weiter": the hint shows it without reading it twice.
          <Hint line={phase === "drag" ? T.hintSheetDrag : phase === "done" ? T.hintNext : T.hintSheetTap} silent={phase === "done"} />
        )}
        {phase === "done" && <NextButton onClick={onNext} />}
      </Actions>
    </>
  );
}
