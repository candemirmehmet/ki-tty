// Step 7: 12 x 30 = 360, plus a pearl for each hill month (367), minus Februar's two (365); then the
// leap day: four quarter days make the 29 Februar of 2028.
import { motion } from "motion/react";
import { useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MonthSheet,
  NumberChoices,
  Person,
  PickPlace,
  Piece,
  Scene,
  Spot,
  ToKitty,
  Txt,
  dayAt,
  nudgeWatch,
  polar,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
  useWatching,
} from "../../kit/index.ts";
import { DayCircleSvg, EarthLoopSvg, PearlSvg, QuarterSvg } from "./art.tsx";
import { Abs, CenterDisc, DayChip, MONTHS_1_12, MiniFists, SlotFace, YearRing, isHill } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "p360" | "pearls" | "stack" | "fly" | "feb" | "leapBtn" | "leap" | "leapDone";

const RING = { x: 8, y: 8, R: 200, slotR: 150 } as const;
const HILL_MONTHS = MONTHS_1_12.filter(isHill);
const pearlPoint = (m: number) => polar(RING.x + RING.R, RING.y + RING.R, RING.slotR + 34, m * 30);
const pearlCell = (i: number) => ({ x: 448 + (i % 3) * 60, y: 150 + Math.floor(i / 3) * 60 });
const TRAY = { x: 448, y: 200, w: 180, h: 72 } as const;
const YEARS = [2025, 2026, 2027, 2028] as const;
const LEAP_SHEET = { x: 470, y: 206, pitch: 24 } as const;
const CIRCLE = { x: 230, y: 190, d: 200 } as const;

export function DaysBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const { calm } = k;
  const c = useCounting();
  const watching = useWatching();
  const [phase, setPhase] = useState<Phase>("p360");
  const [pick, setPick] = useState<number | null>(null);
  // Month -> the pearl (0..6) on it.
  const [pearlAt, setPearlAt] = useState<Readonly<Record<number, number>>>({});
  const [flying, setFlying] = useState<readonly number[]>([]);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const [quarters, setQuarters] = useState<readonly number[]>([]);
  // The gold 29 flying into Februar 2028 is KI-tty's show: Weiter waits until it has landed.
  const [goldFly, setGoldFly] = useState(false);
  useWatch(phase === "fly" || goldFly);

  useHelp(
    {
      p360: T.help360,
      pearls: T.helpPearls,
      stack: T.helpPearlsRest,
      fly: T.helpPearlsRest,
      feb: T.helpFeb,
      leapBtn: T.helpBtnLeap,
      leap: T.helpLeap,
      leapDone: T.helpNext,
    }[phase],
  );

  const placedCount = Object.keys(pearlAt).length;
  const firstFreeHill = HILL_MONTHS.find((m) => pearlAt[m] === undefined) ?? null;
  const usedPearls = new Set(Object.values(pearlAt));
  const freePearls = [0, 1, 2, 3, 4, 5, 6].filter((i) => !usedPearls.has(i));

  const total =
    phase === "p360" ? null : phase === "pearls" || phase === "stack" ? 360 + placedCount : phase === "fly" ? 362 + c.shown("pearls") : phase === "feb" ? 367 - eaten.length : 365;

  const pick360 = (n: number) => {
    k.cut();
    setPick(n);
    if (n === 36) k.say(T.miss36, { mood: "thinking" });
    else if (n === 300) k.say(T.miss300, { mood: "thinking" });
    else {
      sfx.group();
      setPhase("pearls");
      k.say(T.right360, { mood: "happy" });
    }
  };

  const onPlace = (piece: string, spot: string) => {
    if (phase === "pearls" && piece.startsWith("pearl") && spot.startsWith("m")) {
      const m = Number(spot.slice(1));
      k.cut();
      if (!isHill(m)) {
        k.say(T.pearlWrong(m), { mood: "thinking" });
        return false;
      }
      if (pearlAt[m] !== undefined) {
        k.say(T.pearlFull(m), { mood: "thinking" });
        return false;
      }
      setPearlAt({ ...pearlAt, [m]: Number(piece.slice(5)) });
      if (placedCount + 1 === 2) {
        setPhase("stack");
        k.say(T.pearlsRest);
      }
      return true;
    }
    if (phase === "leap" && piece.startsWith("q") && spot === "day") {
      k.cut();
      const next = [...quarters, Number(piece.slice(1))];
      setQuarters(next);
      if (next.length === 4) {
        sfx.done();
        k.react("cheer");
        setPhase("leapDone");
        if (!calm) setGoldFly(true);
        k.say(T.leapDone, { mood: "proud" });
      }
      return true;
    }
    return false;
  };

  const sendRest = () => {
    if (watching) {
      nudgeWatch();
      return;
    }
    k.cut();
    sfx.tap();
    const rest = HILL_MONTHS.filter((m) => pearlAt[m] === undefined);
    const next: Record<number, number> = { ...pearlAt };
    rest.forEach((m, i) => {
      next[m] = freePearls[i];
    });
    setPearlAt(next);
    setFlying(rest);
    if (calm) {
      setPhase("feb");
      k.say(T.pearlsDone);
    } else {
      setPhase("fly");
      c.run("pearls", rest.length, { step: 400, say: (i) => String(362 + i), then: () => k.say(T.pearlsDone) });
    }
  };

  const feed = (i: number) => {
    k.cut();
    sfx.chomp();
    const next = [...eaten, i];
    setEaten(next);
    if (next.length === 2) {
      sfx.done();
      k.react("cheer");
      setPhase("leapBtn");
      k.say(T.yearDone, { mood: "happy" });
    }
  };

  const toLeap = () => {
    k.cut();
    setPhase("leap");
    k.say(T.leapIntro, { mood: "curious" });
  };

  const counting = phase === "p360" || phase === "pearls" || phase === "stack" || phase === "fly";
  const chip = (m: number) => {
    if (m === 2 && !counting) {
      const n = 30 - eaten.length;
      return <DayChip n={n} size={22} grey={n === 30} />;
    }
    if (pearlAt[m] !== undefined && !(phase === "fly" && flying.includes(m) && c.shown("pearls") <= flying.indexOf(m))) return <DayChip n={31} size={22} />;
    return <DayChip n={30} size={22} grey={counting || m === 2} />;
  };

  const leapBoard = phase === "leap" || phase === "leapDone";
  const cellAt = dayAt(2028, 2, 29);
  const cell29 = { x: LEAP_SHEET.x + cellAt.c * LEAP_SHEET.pitch + LEAP_SHEET.pitch / 2, y: LEAP_SHEET.y + cellAt.r * LEAP_SHEET.pitch + LEAP_SHEET.pitch / 2 };
  const circleMid = { x: CIRCLE.x + CIRCLE.d / 2, y: CIRCLE.y + CIRCLE.d / 2 };
  const firstQ = [0, 1, 2, 3].find((q) => !quarters.includes(q));

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="year-board" style={{ height: 470 }}>
            {!leapBoard && (
              <>
                <Abs x={RING.x} y={RING.y}>
                  <YearRing
                    size={2 * RING.R}
                    slotR={RING.slotR}
                    slotSize={60}
                    slot={(m) => ({
                      kind: "spot",
                      accepts: phase === "pearls",
                      unmarked: true,
                      guide: phase === "pearls" && m === firstFreeHill,
                      children: <SlotFace m={m} size={60} chip={chip(m)} />,
                    })}
                    center={
                      <CenterDisc d={110} size={32}>
                        <motion.span key={total ?? "none"} initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
                          {total ?? ""}
                        </motion.span>
                      </CenterDisc>
                    }
                  />
                </Abs>
                <Abs x={426} y={16}>
                  <MiniFists width={220} />
                </Abs>

                {Object.entries(pearlAt).map(([ms, i]) => {
                  const m = Number(ms);
                  const p = pearlPoint(m);
                  const flyIdx = phase === "fly" ? flying.indexOf(m) : -1;
                  if (flyIdx >= 0) {
                    const from = { x: TRAY.x + TRAY.w / 2, y: TRAY.y + TRAY.h / 2 };
                    return (
                      <motion.div
                        key={m}
                        className="year-fly"
                        style={{ left: p.x, top: p.y }}
                        initial={{ x: from.x - p.x, y: from.y - p.y }}
                        animate={{ x: 0, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.05 + flyIdx * 0.4 }}
                        onAnimationComplete={flyIdx === flying.length - 1 ? () => setPhase("feb") : undefined}
                      >
                        <PearlSvg size={24} />
                      </motion.div>
                    );
                  }
                  return (
                    <motion.div key={m} className="year-fly" style={{ left: p.x, top: p.y }} layoutId={calm || flying.includes(m) ? undefined : `year-pearl-${i}`}>
                      <PearlSvg size={24} />
                    </motion.div>
                  );
                })}

                {phase === "pearls" &&
                  freePearls.map((i) => (
                    <Abs key={i} x={pearlCell(i).x - 6} y={pearlCell(i).y - 6}>
                      <Piece id={`pearl${i}`} label={T.lblPearl} guide={i === freePearls[0]} layoutId={calm ? undefined : `year-pearl-${i}`}>
                        <PearlSvg size={40} />
                      </Piece>
                    </Abs>
                  ))}

                {phase === "stack" && (
                  <Abs x={TRAY.x} y={TRAY.y}>
                    <button type="button" className="year-pearl-tray" aria-label={k.t(T.lblPearlStack)} aria-disabled={watching} data-pop="" data-guide="tap" onClick={sendRest}>
                      {freePearls.map((i) => (
                        <PearlSvg key={i} size={32} />
                      ))}
                    </button>
                  </Abs>
                )}

                {phase === "feb" &&
                  [0, 1].map((i) =>
                    eaten.includes(i) ? null : (
                      <Abs key={i} x={470 + i * 70} y={340}>
                        <ToKitty label={T.lblGrey} onArrive={() => feed(i)}>
                          <PearlSvg size={52} grey />
                        </ToKitty>
                      </Abs>
                    ),
                  )}
              </>
            )}

            {leapBoard && (
              <>
                {YEARS.map((y, i) => (
                  <Abs key={y} x={12 + i * 160} y={16} w={148} h={150} className="year-leap-card">
                    <b>{y}</b>
                    <EarthLoopSvg size={80} />
                    <span className="year-q-slot">
                      {!quarters.includes(i) && (
                        <Piece id={`q${i}`} label={T.lblQuarter} guide={i === firstQ}>
                          <QuarterSvg size={56} tag={k.t(T.quarterTag)} />
                        </Piece>
                      )}
                    </span>
                  </Abs>
                ))}
                <Abs x={CIRCLE.x} y={CIRCLE.y}>
                  <Spot id="day" label={T.lblDayCircle} accepts={phase === "leap"} className="year-day-spot" style={{ width: CIRCLE.d, height: CIRCLE.d }}>
                    <DayCircleSvg size={CIRCLE.d} filled={quarters.length} gold={phase === "leapDone"} />
                  </Spot>
                </Abs>
                {phase === "leapDone" && (
                  <>
                    <Abs x={LEAP_SHEET.x} y={LEAP_SHEET.y}>
                      <MonthSheet
                        year={2028}
                        month={2}
                        pitch={LEAP_SHEET.pitch}
                        label={T.lblSheet(2, 2028)}
                        look={(d) => (d === 29 ? { mark: "star", sticker: <Person who="babaanne" size={12} /> } : undefined)}
                      />
                    </Abs>
                    <motion.div
                      className="year-fly year-gold29"
                      style={{ left: cell29.x, top: cell29.y }}
                      initial={calm ? { opacity: 0 } : { x: circleMid.x - cell29.x, y: circleMid.y - cell29.y, scale: 3 }}
                      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      transition={calm ? { duration: 0.3 } : { duration: 0.6, delay: 0.5 }}
                      onAnimationComplete={() => setGoldFly(false)}
                    >
                      29
                    </motion.div>
                  </>
                )}
              </>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint
          line={
            { p360: T.hint360, pearls: T.hintPearls, stack: T.hintPearlsRest, fly: T.hintPearlsRest, feb: T.hintFeb, leapBtn: T.hintBtnLeap, leap: T.hintLeap, leapDone: T.hintNext }[phase]
          }
        />
        {phase === "p360" && <NumberChoices options={[36, 300, 360]} picked={pick} onPick={pick360} guide />}
        {phase === "leapBtn" && (
          <BigButton tone="sun" guide onClick={toLeap}>
            <Txt line={T.btnLeap} />
          </BigButton>
        )}
        {phase === "leapDone" && !goldFly && (
          <BigButton tone="go" guide onClick={onNext}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
    </>
  );
}
