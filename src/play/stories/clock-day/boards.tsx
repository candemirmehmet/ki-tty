// The boards of the slow way: two rounds of the day (with KI-tty's claim between them), the family's
// moments, the fold of the band and the WHY.
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  DigitalClock,
  Hint,
  JudgeButtons,
  KIT,
  MathCard,
  NumberChoices,
  Person,
  PickPlace,
  Piece,
  Scene,
  Spot,
  TurnButton,
  Txt,
  WhyChooser,
  sfx,
  showMe,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi, HandKind } from "../../kit/index.ts";
import { MOMENTS, MoonIcon, Nightcap, SkyStrip, SunIcon, skyColor } from "./art.tsx";
import { gapOptions } from "./draws.ts";
import { DayBand, GuideHint, Look, Pip, Tagesplan, bigLabels, daySlices, momentPins, timeLabel, useDayClock } from "./parts.tsx";
import { T } from "./text.ts";

type DayStep = "round1" | "claim" | "round2";

/** The day board's frame: sky, the clock between two panels, what lies under it, and the hint. */
function Board({ sky, left, clock, right, under, hint }: { sky: ReactNode; left: ReactNode; clock: ReactNode; right: ReactNode; under: ReactNode; hint: ReactNode }) {
  return (
    <div className="clockday-board">
      {sky}
      <div className="clockday-row">
        <div className="clockday-panel">{left}</div>
        {clock}
        <div className="clockday-panel">{right}</div>
      </div>
      {under}
      {hint}
    </div>
  );
}

/** A choice button that keeps a neutral outline once picked (never a right or wrong colour). */
export function Picked({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="clockday-picked" data-on={on || undefined}>
      {children}
    </span>
  );
}

/**
 * Round 1 (midnight to noon), KI-tty's claim at noon and round 2 (noon to midnight) on one clock: the steps
 * change by `to`, so the clock keeps its value; a step bar jump remounts the board at `start`.
 */
export function DayBoard({ start, step, to, onNext }: { start: DayStep; step: DayStep; to: (id: DayStep) => void; onNext: () => void }) {
  const k = useKitty();
  const c = useDayClock(start === "round1" ? 0 : 720);
  const said = useRef({ note: false, sun: false, nums: false, down: false });
  const [dayDone, setDayDone] = useState(false);
  const [night, setNight] = useState(false);
  // The slow day: from the third hour of round 1 the hand shows once that a number tap jumps (to the 6).
  const [jumpShown, setJumpShown] = useState(false);
  const min = step === "round1" ? 0 : 720;
  const max = step === "round1" ? 720 : 1440;
  const still = step === "claim" || dayDone;

  const settled = (x: number) => {
    const s = said.current;
    if (step === "round1") {
      if (x >= 720) {
        k.cut();
        sfx.group();
        k.setHat(<Nightcap />);
        to("claim");
        k.say(T.claim, { mood: "sleepy" });
        return;
      }
      if (x > 0 && !s.note) {
        s.note = true;
        k.say(T.yelkovanNote, { queue: true });
      }
      if (x >= 180 && x < 360 && !jumpShown) setJumpShown(true);
      if (x >= 360 && !s.sun) {
        s.sun = true;
        k.say(T.sunUp, { queue: true });
      }
    } else if (step === "round2") {
      if (x >= 1440) {
        k.cut();
        sfx.done();
        k.react("cheer");
        setDayDone(true);
        k.say(T.roundsDone, { mood: "happy" });
        return;
      }
      if (x >= 780 && !s.nums) {
        s.nums = true;
        k.say(T.newNumbers, { queue: true });
      }
      if (x >= 1080 && !s.down) {
        s.down = true;
        k.say(T.sunDown, { queue: true });
      }
    }
  };
  const settledRef = useRef(settled);
  settledRef.current = settled;

  const stepHour = () => {
    k.cut();
    if (c.v >= max) return;
    const end = Math.min(max, Math.floor(c.v / 60) * 60 + 60);
    c.turnTo(end, () => settledRef.current(end));
  };
  const handTap = (hand: HandKind) => {
    if (hand === "short") {
      k.cut();
      k.say(T.akrepTap);
    } else stepHour();
  };
  const judge = (which: "night" | "sun") => {
    k.cut();
    if (which === "night") {
      setNight(true);
      // KI-tty's own show of its wrong claim (B8 keeps squash and its mood): it falls asleep and T.nightGentle wakes it in the noon sun.
      k.react("squash");
      k.setMood("sleepy");
      k.say(T.nightGentle, { mood: "sleepy" });
      return;
    }
    k.setHat(null);
    k.react("hop");
    sfx.group();
    to("round2");
    k.say(T.sunRight, { mood: "happy" });
    k.say(T.round2, { queue: true });
  };
  useHelp(step === "round2" && dayDone ? T.helpRoundsDone : null);
  const jumpGuide = step === "round1" && jumpShown && c.v >= 180 && c.v < 360;
  // Once, when the 6 becomes the guide: the hand comes now, after the sweep of her third hour.
  useEffect(() => {
    if (jumpShown) showMe();
  }, [jumpShown]);

  const hour = c.drawn / 60;
  return (
    <>
      <Scene>
        <Board
          sky={<SkyStrip hour={hour} label={T.skyName[k.lang]} />}
          left={
            <>
              <Pip frac={Math.min(c.drawn, 720) / 720} label={T.round1Label} />
              <Pip frac={Math.max(0, c.drawn - 720) / 720} label={T.round2Label} />
            </>
          }
          clock={
            <ClockFace
              size={288}
              value={c.v}
              sweep={c.sweep}
              drive="long"
              snap={60}
              min={min}
              max={max}
              numberTap="hour"
              pace={100}
              disabled={still}
              labels={bigLabels()}
              slices={daySlices(c.drawn, { partial: true })}
              guide={jumpGuide ? { number: { n: 6, kind: "tap" } } : undefined}
              onChange={c.set}
              onHour={c.onHour}
              onSettle={(x) => settled(x)}
              onHandTap={handTap}
            />
          }
          right={<TurnButton label={T.stepBtn} caption="+1" size={88} disabled={still} guide={!still && !jumpGuide} onPress={stepHour} />}
          under={<DayBand fill={c.drawn} paw={c.drawn} dimAfter={hour} />}
          hint={
            step === "claim" ? (
              <GuideHint>
                <Hint line={T.hintJudge} />
              </GuideHint>
            ) : (
              <div className="clockday-hint">
                <Hint line={dayDone ? T.hintNext : T.hintTurn} />
              </div>
            )
          }
        />
      </Scene>
      <Actions compact>
        <div className="clockday-acts">
          {step === "claim" && (
            // data-night keeps the tried mark on «Gute Nacht» (the kit shuffles the order).
            <div className="clockday-judge" data-night={night || undefined}>
              <JudgeButtons
                choices={[
                  {
                    id: "night",
                    line: T.btnNight,
                    sign: (
                      <span className="clockday-moon">
                        <MoonIcon size={32} />
                      </span>
                    ),
                  },
                  { id: "sun", line: T.btnSun, sign: <SunIcon size={32} /> },
                ]}
                onPick={judge}
              />
            </div>
          )}
          {step === "round2" && dayDone && (
            <BigButton
              tone="go"
              guide
              onClick={() => {
                k.cut();
                onNext();
              }}
            >
              <Txt line={KIT.next} /> ▶
            </BigButton>
          )}
        </div>
      </Actions>
      <Look />
    </>
  );
}

const MOMENT_LINE: Readonly<Record<number, Bi>> = { 7: T.atBreakfast, 8: T.atSchool, 15: T.atOma, 18: T.atDinner };

/** A fresh day with the family: the turning halts at each moment, the Tagesplan collects their clocks. */
export function MomentsBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useDayClock(0);
  const [reached, setReached] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const predicting = reached.includes(18) && picked === null;
  const still = predicting || done;
  const max = predicting ? 1080 : 1200;

  const settled = (x: number) => {
    const h = x / 60;
    if (!MOMENTS.some((m) => m.h === h) || reached.includes(h)) return;
    k.cut();
    sfx.place();
    setReached((r) => (r.includes(h) ? r : [...r, h]));
    if (h === 20) {
      sfx.group();
      setDone(true);
      k.say(picked === 8 ? T.sleepRight : picked === 2 ? T.sleepTwo : T.sleepFour, { mood: "happy" });
      k.say(T.sameEight, { queue: true });
      return;
    }
    k.say(MOMENT_LINE[h]);
    if (h === 18) k.say(T.predictSleep, { queue: true });
  };
  const settledRef = useRef(settled);
  settledRef.current = settled;
  const stepHour = () => {
    k.cut();
    if (c.v >= max) return;
    const end = Math.min(max, Math.floor(c.v / 60) * 60 + 60);
    c.turnTo(end, () => settledRef.current(end));
  };
  useHelp(predicting ? T.helpPredict : done ? T.helpMomentsDone : null);

  return (
    <>
      <Scene>
        <Board
          sky={<SkyStrip hour={c.drawn / 60} h={64} label={T.skyName[k.lang]} />}
          left={<Tagesplan reached={reached} outline={done ? [8, 20] : []} pulse={done} />}
          clock={
            <ClockFace
              size={288}
              value={c.v}
              sweep={c.sweep}
              drive="long"
              snap={60}
              min={0}
              max={max}
              stops={[420, 480, 900, 1080, 1200]}
              numberTap="hour"
              pace={100}
              disabled={still}
              labels={bigLabels()}
              slices={daySlices(c.drawn, { partial: true })}
              onChange={c.set}
              onHour={c.onHour}
              onSettle={(x) => settled(x)}
              onHandTap={(hand) => {
                if (hand === "short") {
                  k.cut();
                  k.say(T.akrepTap);
                } else stepHour();
              }}
            />
          }
          right={<TurnButton label={T.stepBtn} caption="+1" size={88} disabled={still} guide={!still} onPress={stepHour} />}
          under={<DayBand fill={c.drawn} paw={c.drawn} only={[7, 8, 15, 18, 20]} labelPx={16} outline={done ? [8, 20] : []} pins={momentPins(reached)} />}
          hint={
            predicting ? (
              <GuideHint>
                <Hint line={T.hintPredict} />
              </GuideHint>
            ) : (
              <div className="clockday-hint">
                <Hint line={done ? T.hintNext : T.hintMoment} />
              </div>
            )
          }
        />
      </Scene>
      <Actions compact>
        <div className="clockday-acts">
          {reached.includes(18) && !done && (
            <NumberChoices
              options={[2, 4, 8]}
              picked={picked}
              label={T.hintPredict}
              onPick={(n) => {
                k.cut();
                setPicked(n);
                k.say(T.predicted);
              }}
            />
          )}
          {done && (
            <BigButton
              tone="go"
              guide
              onClick={() => {
                k.cut();
                onNext();
              }}
            >
              <Txt line={KIT.next} /> ▶
            </BigButton>
          )}
        </div>
      </Actions>
      <Look />
    </>
  );
}

// The fold board: cells of 44 px, 12 per round.
const FW = 44;
const FPAD = 12;
const fx = (b: number) => FPAD + b * FW;
const FOLD_W = 12 * FW + 2 * FPAD;

/** One half of the band: 12 cells from `first` (0 or 12), labels, pins above (morning) or below (afternoon). */
function HalfBand({ first, lit, morning }: { first: 0 | 12; lit: ReadonlyMap<number, number>; morning: boolean }) {
  const pins = MOMENTS.filter((m) => m.h >= first && m.h <= first + 12);
  const H = 106;
  const cellsY = morning ? 62 : 0;
  const labelsY = morning ? 54 : 62;
  const pinY = morning ? 0 : 70;
  return (
    <svg width={FOLD_W} height={H} viewBox={`0 0 ${FOLD_W} ${H}`} aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const hr = first + i;
        const n = lit.get(hr);
        return (
          <g key={i}>
            <rect x={fx(i) + 1} y={cellsY} width={FW - 2} height={44} rx={6} fill={skyColor(hr)} />
            {n !== undefined && (
              <>
                <rect x={fx(i) + 1} y={cellsY} width={FW - 2} height={44} rx={6} fill="#F5C542" fillOpacity={0.6} stroke="#F5C542" strokeWidth={3} />
                <text x={fx(i) + FW / 2} y={cellsY + 29} textAnchor="middle" fontSize={18} fontWeight={800} fill="#4A2E1F">
                  {n}
                </text>
              </>
            )}
          </g>
        );
      })}
      {Array.from({ length: 13 }, (_, b) => (
        <text key={b} x={fx(b)} y={labelsY} textAnchor="middle" fontSize={18} fontWeight={800} fill="#4A2E1F">
          {first + b}
        </text>
      ))}
      {pins.map((m) => (
        <g key={m.h} transform={`translate(${fx(m.h - first) - 18} ${pinY})`}>
          {m.pic(36)}
        </g>
      ))}
    </svg>
  );
}

function RowName({ line, night }: { line: Bi; night: boolean }) {
  return (
    <div className="clockday-fold-name">
      {night ? <MoonIcon size={32} /> : <SunIcon size={32} />}
      <Txt line={line} />
    </div>
  );
}

/** The band cut at noon: the afternoon half goes under the morning half, and the columns show plus 12. */
export function FoldBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const [folded, setFolded] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [gap] = useState(() => gapOptions());
  const shown = cnt.shown("gap");
  // Counting 1..12 from the 6 down to the 18: the six morning cells after 6, then the six afternoon cells.
  const lit = new Map<number, number>();
  for (let i = 1; i <= shown; i++) lit.set(5 + i, i);
  const pick = (n: number) => {
    k.cut();
    cnt.clear();
    setPicked(n);
    if (n === 12) {
      sfx.group();
      setDone(true);
      k.say(T.gapRight, { mood: "happy" });
      k.say(T.plusTwelve, { queue: true });
      return;
    }
    k.react("wrongPick");
    k.say(n === 2 ? T.gapTwo : T.gapEighteen, { then: () => cnt.run("gap", 12, { speak: true, then: () => k.say(T.gapRetry) }) });
  };
  useHelp(folded ? (done ? T.helpFoldDone : T.helpGap) : null);

  const lower = (
    <div className="clockday-fold-row" style={{ position: "static" }}>
      <RowName line={T.round2Label} night />
      <HalfBand first={12} lit={lit} morning={false} />
    </div>
  );
  return (
    <>
      <Scene>
        <PickPlace
          onPlace={(_, spot) => {
            if (spot !== "slot") return false;
            k.cut();
            setFolded(true);
            k.say(T.folded);
            return true;
          }}
        >
          <div className="clockday-board">
            <div style={{ position: "relative" }}>
              <div className="clockday-fold-row" style={{ position: "static" }}>
                <RowName line={T.round1Label} night={false} />
                <HalfBand first={0} lit={lit} morning />
              </div>
              <div style={{ height: 8 }} />
              {folded ? (
                k.calm ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {lower}
                  </motion.div>
                ) : (
                  <motion.div layoutId="clockday-half" transition={{ duration: 0.6 }}>
                    {lower}
                  </motion.div>
                )
              ) : (
                <div className="clockday-fold-row" style={{ position: "static" }}>
                  <div className="clockday-fold-name" />
                  <Spot id="slot" label={T.halfSlot} guide className="clockday-slot" />
                </div>
              )}
              {folded && (
                <svg className="clockday-links" width={FOLD_W + 88} height={180} viewBox={`0 0 ${FOLD_W + 88} 180`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
                  {[3, 6, 8].map((b) => (
                    <line key={b} x1={88 + fx(b)} y1={58} x2={88 + fx(b)} y2={160} stroke="#8C7B6B" strokeWidth={3} strokeDasharray="6 6" />
                  ))}
                </svg>
              )}
            </div>
            <div style={{ minHeight: 120, display: "flex", alignItems: "center" }}>
              {!folded && (
                <Piece id="half" label={T.halfPiece} guide layoutId={k.calm ? undefined : "clockday-half"}>
                  {lower}
                </Piece>
              )}
              {done && (
                <div className="clockday-maths">
                  <MathCard>3 + 12 = 15</MathCard>
                  <MathCard delay={0.3}>6 + 12 = 18</MathCard>
                  <MathCard delay={0.6}>8 + 12 = 20</MathCard>
                </div>
              )}
            </div>
            {folded && !done ? (
              <GuideHint>
                <Hint line={T.hintPredict} />
              </GuideHint>
            ) : (
              <div className="clockday-hint">
                <Hint line={done ? T.hintNext : T.hintFold} />
              </div>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>
        <div className="clockday-acts">
          {folded && !done && <NumberChoices options={gap} picked={picked} onPick={pick} />}
          {done && (
            <BigButton
              tone="go"
              guide
              onClick={() => {
                k.cut();
                onNext();
              }}
            >
              <Txt line={KIT.next} /> ▶
            </BigButton>
          )}
        </div>
      </Actions>
      <Look />
    </>
  );
}

const REASONS = [
  { id: "a", text: T.whyA },
  { id: "b", text: T.whyB },
  { id: "c", text: T.whyC },
];

/** 15:00 on the clock and the 3 under the short hand: why is it 15? */
export function WhyBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const cnt = useCounting();
  const [counting, setCounting] = useState(false);
  const [done, setDone] = useState(false);
  const shown = cnt.shown("why");
  const pick = (id: string) => {
    k.cut();
    cnt.clear();
    setCounting(false);
    if (id === "a") {
      sfx.group();
      k.react("cheer");
      setDone(true);
      k.say(T.whyRight, { mood: "happy" });
      return;
    }
    setCounting(true);
    k.react("wrongPick");
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC, {
      then: () => cnt.run("why", 3, { say: (i) => String(12 + i), then: () => k.say(T.whyOnce) }),
    });
  };
  return (
    <>
      <Scene>
        <Board
          sky={<SkyStrip hour={15} h={64} label={T.skyName[k.lang]} />}
          left={
            <>
              <Person who="babaanne" size={64} />
              <DigitalClock value={900} label={timeLabel(900)} height={48} />
            </>
          }
          clock={
            <ClockFace
              size={288}
              value={900}
              labels={{ face: T.bigClock }}
              slices={daySlices(900, { glow: counting ? [12, 12 + shown] : null })}
              ghosts={counting ? [{ id: "g", value: 720 + shown * 60, hand: "short" }] : undefined}
            />
          }
          right={null}
          under={
            <div className="clockday-why">
              <WhyChooser reasons={REASONS} onPick={pick} prompt={null} right="a" />
            </div>
          }
          hint={
            done ? (
              <div className="clockday-hint">
                <Hint line={T.hintNext} />
              </div>
            ) : (
              <GuideHint>
                <Hint line={T.hintWhy} />
              </GuideHint>
            )
          }
        />
      </Scene>
      <Actions compact>
        <div className="clockday-acts">
          <AnimatePresence>
            {done && (
              <BigButton
                tone="go"
                guide
                onClick={() => {
                  k.cut();
                  onNext();
                }}
              >
                <Txt line={KIT.next} /> ▶
              </BigButton>
            )}
          </AnimatePresence>
        </div>
      </Actions>
      <Look />
    </>
  );
}
