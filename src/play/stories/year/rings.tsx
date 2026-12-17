// Steps 1 to 3: the week ring, the year ring with its Jahreszeiger, the birthdays on the ring.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, ClockFace, Dial, Hint, KIT, Person, PickPlace, Piece, Scene, Txt, WEEKDAYS, pick, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, ClockSweep, DialTurn, Who } from "../../kit/index.ts";
import { BagSvg, CakeSvg, KiteSvg, SeasonIcon, SunSvg, WallCalendarSvg, seasonOf } from "./art.tsx";
import type { Season } from "./art.tsx";
import { Abs, AtPos, BD, CenterDisc, FAMILY, SlotFace, YearRing, mon, passedSlices } from "./parts.tsx";
import { T } from "./text.ts";

export type Placed = Partial<Record<Who | "you", number>>;

/** Birthday stickers beside their month slots, inside a Dial. With `layout` a card flies into its sticker. */
export function BdStickers({ placed, r, size, layout = false }: { placed: Placed; r: number; size: number; layout?: boolean }) {
  const { calm } = useKitty();
  return (
    <>
      {(Object.entries(placed) as [Who | "you", number][]).map(([who, m]) => (
        <AtPos key={who} pos={m + 0.34} r={r} w={size} h={size}>
          <motion.div layoutId={layout && !calm ? `year-bd-${who}` : undefined} style={{ display: "grid", placeItems: "center" }}>
            {who === "you" ? <CakeSvg size={size} calm={calm} /> : <Person who={who} size={size * 0.88} />}
          </motion.div>
        </AtPos>
      ))}
    </>
  );
}

/** Every family birthday, plus her cake when she has placed it. */
export const allBirthdays = (you: number | null): Placed => ({ ...BD, ...(you === null ? {} : { you }) });

function Next({ onNext }: { onNext: () => void }) {
  return (
    <BigButton tone="go" guide onClick={onNext}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

// ------------------------------------------------------------------------------------------------

const DAY_LINES: readonly Bi[] = [T.dayDi, T.dayMi, T.dayDo, T.dayFr, T.daySa, T.daySo];

export function WeekBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const { lang, calm } = k;
  const [day, setDay] = useState(0);
  const done = day >= 7;
  const next = (day + 1) % 7;
  useHelp(done ? T.helpNext : null);

  const onPlace = (piece: string, spot: string) => {
    if (piece !== "sun" || done || spot !== `d${next}`) return false;
    k.cut();
    const d = day + 1;
    setDay(d);
    if (d === 7) {
      sfx.group();
      k.react("hop");
      k.say(T.weekRound, { mood: "happy" });
      k.say(T.weekMore, { queue: true });
    } else k.say(DAY_LINES[d - 1]);
    return true;
  };

  const R = 180;
  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="year-board" style={{ height: 470 }}>
            <Abs x={106} y={11}>
              <Dial
                n={7}
                size={2 * R}
                margin={44}
                label={T.lblWeek}
                ticks
                slots={WEEKDAYS.map((w, p) => ({
                  id: `d${p}`,
                  pos: p,
                  kind: "spot" as const,
                  label: w.long,
                  r: 150 / R,
                  size: 72,
                  accepts: !done && p === next,
                  children: (
                    <span className="year-bead" data-weekend={p >= 5 || undefined} data-lit={(done || (p >= 1 && p <= day)) || undefined}>
                      {w.short[lang]}
                      {p >= 5 ? <KiteSvg /> : <BagSvg />}
                    </span>
                  ),
                }))}
                center={
                  done ? (
                    <motion.div className="year-center" style={{ width: 56, height: 56, fontSize: 30 }} initial={calm ? { opacity: 0 } : { scale: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      7
                    </motion.div>
                  ) : (
                    <WallCalendarSvg size={80} />
                  )
                }
              >
                <AtPos pos={day % 7} r={208} w={60} h={60}>
                  <Piece id="sun" label={T.lblSun} disabled={done} layoutId={calm ? undefined : "year-sun"}>
                    <SunSvg size={52} />
                  </Piece>
                </AtPos>
              </Dial>
            </Abs>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={done ? T.hintNext : T.hintWeek} silent={done} />
        {done && <Next onNext={onNext} />}
      </Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

const SEASON_LINE: Readonly<Record<number, Bi>> = { 3: T.seasonSpring, 6: T.seasonSummer, 9: T.seasonAutumn, 12: T.seasonWinter };

export function RingBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  // m: the month the hand has reached, unwrapped 1..13 (13 is Januar of the new year). at: the drawn hand.
  const [m, setM] = useState(1);
  const [at, setAt] = useState(1);
  const [turn, setTurn] = useState<DialTurn | null>(null);
  const [csw, setCsw] = useState<ClockSweep | null>(null);
  const keys = useRef(0);
  const done = m >= 13;
  useHelp(done ? T.helpNext : null);

  const advance = (spin: boolean) => {
    if (done) return;
    k.cut();
    const n = m + 1;
    const key = ++keys.current;
    if (spin) setTurn({ key, from: m, perStep: 300, ease: "spring", watch: false, onDone: () => setTurn((t) => (t?.key === key ? null : t)) });
    setCsw({ key, from: m * 60, ms: 300, ease: "spring", watch: false, onDone: () => setCsw((s) => (s?.key === key ? null : s)) });
    setM(n);
    setAt(n);
    if (n === 13) {
      sfx.group();
      k.react("hop");
      k.say(T.ringRound, { mood: "happy" });
      k.say(T.hintNext, { queue: true });
    } else k.say(SEASON_LINE[n] ?? pick(T.monthOnly, n));
  };

  const R = 220;
  const reached = new Set(Array.from({ length: Math.min(m, 12) }, (_, i) => seasonOf(i + 1)));
  return (
    <>
      <Scene>
        <div className="year-board" style={{ height: 470 }}>
          <Abs x={8} y={8}>
            <YearRing
              size={2 * R}
              slotR={170}
              slotSize={64}
              slices={done ? [] : passedSlices(1, m, [130 / R, 205 / R])}
              turn={turn}
              hand={{
                look: "short",
                at,
                length: 100 / (R * 0.955),
                drag: done
                  ? undefined
                  : {
                      label: T.lblHand,
                      valueText: (v) => pick(T.monthOnly, mon(Math.round(v))),
                      min: m,
                      max: m + 1,
                      pulse: m === 1,
                      guide: "from",
                      onChange: (v) => setAt(v),
                      onSettle: (v) => {
                        if (Math.round(v) > m) advance(false);
                      },
                    },
              }}
              slot={(j) => {
                // The next month glows, as helpRing says: an order, not a decision.
                const live = !done && j === mon(m + 1);
                return { kind: "tap", disabled: !live, onTap: () => advance(true), children: <SlotFace m={j} size={64} num live={live} /> };
              }}
              center={<CenterDisc d={70}>2026</CenterDisc>}
            >
              {!done && <AtPos pos={m + 1} r={170} w={64} h={64} guide="to" />}
            </YearRing>
          </Abs>
          <Abs x={476} y={16}>
            <ClockFace size={160} value={m * 60} sweep={csw} labels={{ face: T.lblClock }} />
          </Abs>
          <Abs x={500} y={200} w={112} h={100} style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {([0, 1, 2, 3] as Season[]).map((s) => (
              <span key={s} className="year-season" data-lit={done || reached.has(s) || undefined}>
                <SeasonIcon season={s} size={36} />
              </span>
            ))}
          </Abs>
        </div>
      </Scene>
      <Actions>
        <Hint line={done ? T.hintNext : T.hintRing} silent={done} />
        {done && <Next onNext={onNext} />}
      </Actions>
    </>
  );
}

// ------------------------------------------------------------------------------------------------

const ORDER: readonly (Who | "you")[] = [...FAMILY, "you"];
const CARD: Readonly<Record<Who | "you", Bi>> = { papa: T.cardPapa, mama: T.cardMama, dede: T.cardOpa, babaanne: T.cardOma, you: T.cardYou };
const BD_LINE: Readonly<Record<Who, Bi>> = { papa: T.bdPapa, mama: T.bdMama, dede: T.bdOpa, babaanne: T.bdOma };
const BD_WRONG: Readonly<Record<Who, Bi>> = { papa: T.bdWrongPapa, mama: T.bdWrongMama, dede: T.bdWrongOpa, babaanne: T.bdWrongOma };

function Pulse({ on, n, children }: { on: boolean; n: number; children: ReactNode }) {
  const { calm } = useKitty();
  return (
    <motion.span key={on ? n : 0} style={{ display: "grid", placeItems: "center" }} animate={on && !calm ? { scale: [1, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
      {children}
    </motion.span>
  );
}

export function BirthdaysBoard({ onNext, onYou }: { onNext: () => void; onYou: (m: number) => void }) {
  const k = useKitty();
  const { calm } = k;
  const [placed, setPlaced] = useState<Placed>({});
  const [pulse, setPulse] = useState<{ m: number; n: number } | null>(null);
  const cur = ORDER.find((w) => placed[w] === undefined) ?? null;
  const done = cur === null;
  useHelp(done ? T.helpNext : cur === "you" ? T.helpYou : null);

  const onPlace = (piece: string, spot: string) => {
    if (cur === null || piece !== `card-${cur}`) return false;
    const j = Number(spot.slice(1));
    k.cut();
    if (cur === "you") {
      setPlaced((p) => ({ ...p, you: j }));
      onYou(j);
      sfx.group();
      k.say(T.bdYou, { mood: "happy" });
      k.say(T.bdDone, { queue: true });
      k.say(T.hintNext, { queue: true });
      return true;
    }
    if (j !== BD[cur]) {
      k.say(BD_WRONG[cur], { mood: "thinking" });
      setPulse((p) => ({ m: BD[cur], n: (p?.n ?? 0) + 1 }));
      return false;
    }
    setPlaced((p) => ({ ...p, [cur]: j }));
    k.say(BD_LINE[cur], { mood: "happy" });
    if (cur === "babaanne") k.say(T.youAsk, { queue: true, mood: "curious" });
    return true;
  };

  const R = 220;
  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="year-board" style={{ height: 470 }}>
            <Abs x={8} y={8}>
              <YearRing
                size={2 * R}
                slotR={170}
                slotSize={64}
                slot={(j) => ({
                  kind: "spot",
                  accepts: cur !== null,
                  unmarked: true,
                  guide: cur !== null && cur !== "you" && BD[cur] === j,
                  children: (
                    <Pulse on={pulse?.m === j} n={pulse?.n ?? 0}>
                      <SlotFace m={j} size={64} num />
                    </Pulse>
                  ),
                })}
                center={<CenterDisc d={70}>2026</CenterDisc>}
              >
                <BdStickers placed={placed} r={204} size={36} layout />
              </YearRing>
            </Abs>
            {ORDER.map((w, i) =>
              placed[w] === undefined ? (
                <Abs key={w} x={464} y={24 + i * 82}>
                  <Piece id={`card-${w}`} label={CARD[w]} disabled={w !== cur} guide={w === cur} layoutId={calm ? undefined : `year-bd-${w}`}>
                    <span className="year-card">
                      {w === "you" ? <CakeSvg size={56} calm={calm} /> : <Person who={w} size={50} />}
                      <Txt line={CARD[w]} />
                    </span>
                  </Piece>
                </Abs>
              ) : null,
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={done ? T.hintNext : T.hintBd} silent={done} />
        {done && <Next onNext={onNext} />}
      </Actions>
    </>
  );
}
