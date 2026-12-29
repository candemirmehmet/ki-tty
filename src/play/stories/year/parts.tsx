// Shared parts of the year story: the year ring (kit Dial with seasons), day chips, the fists (interactive
// and as a small picture), the stone strip of leap years, and the story's CSS.
import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { Dial, GOLD, POP, Spot, at, calmMotion, daysIn, monthAt as monthNames, must, polar, useDial, useKitty } from "../../kit/index.ts";
import type { Bi, DialHand, DialSlice, DialSlot, DialTurn, Who } from "../../kit/index.ts";
import { FistsG, FistsSvg, LEN_COLOR, SEASON, SeasonGlyph, seasonOf } from "./art.tsx";
import type { Season } from "./art.tsx";
import { T } from "./text.ts";

export const YEAR = 2026;
export const MONTHS_1_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const mon = (m: number): number => (((m - 1) % 12) + 12) % 12 + 1;
/** Days of month m in 2026 (Februar 28). */
export const len = (m: number): number => daysIn(mon(m), YEAR);
export const isHill = (m: number): boolean => len(m) === 31;

export const FAMILY: readonly Who[] = ["papa", "mama", "dede", "babaanne"];
export const BD: Readonly<Record<Who, number>> = { papa: 3, mama: 7, dede: 10, babaanne: 2 };

/** An absolutely placed box on a board. */
export function Abs({ x, y, w, h, className, style, children }: { x: number; y: number; w?: number; h?: number; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={`year-abs${className ? ` ${className}` : ""}`} style={{ left: x, top: y, width: w, height: h, ...style }}>
      {children}
    </div>
  );
}

/** A day count chip: 31 gold, 30 blue, 28 violet; ghost is KI-tty's grey guess. `flip` turns it in once. */
export function DayChip({
  n,
  ghost = false,
  hidden = false,
  grey = false,
  size = 24,
  flip = false,
  delay = 0,
  star = false,
  onDone,
}: {
  n: number;
  ghost?: boolean;
  hidden?: boolean;
  /** A plain grey count (the "every month 30" guess of the year step). */
  grey?: boolean;
  size?: number;
  flip?: boolean;
  delay?: number;
  star?: boolean;
  /** When the flip or fade-in is over. */
  onDone?: () => void;
}) {
  const { calm } = useKitty();
  return (
    <motion.span
      key={ghost ? "g" : "s"}
      className="year-chip"
      data-ghost={ghost || undefined}
      style={{ background: ghost || hidden ? "#fff" : grey ? "#E4E1DC" : LEN_COLOR(n), fontSize: Math.round(size * 0.62), minWidth: size + 4, height: size }}
      initial={flip ? { rotateY: 180 } : ghost ? { opacity: 0 } : false}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={calmMotion(calm, { duration: 0.25, delay })}
      onAnimationComplete={onDone}
    >
      {hidden ? "?" : n}
      {star && <span className="year-chip-star">29</span>}
    </motion.span>
  );
}

/** The face of a month slot: short name, the month number like a clock number, and an optional chip. */
export function SlotFace({ m, size, num = false, chip, live = false }: { m: number; size: number; num?: boolean; chip?: ReactNode; live?: boolean }) {
  const { lang } = useKitty();
  return (
    <span className="year-slot" data-live={live || undefined} style={{ fontSize: Math.round(size * 0.26), ...(live ? { width: size - 8, height: size - 8 } : null) }}>
      <b>{monthNames(mon(m)).short[lang]}</b>
      {num && <small>{mon(m)}</small>}
      {chip}
    </span>
  );
}

export type RingSlot = Omit<DialSlot, "id" | "pos" | "label" | "r" | "size"> & { readonly label?: Bi };

/** The year ring: Dial n 12, Januar at the 1 and Dezember at the 12, the four seasons painted behind. */
export function YearRing({
  size,
  margin = 0,
  slotR,
  slotSize,
  slot,
  hand = null,
  turn = null,
  slices,
  center,
  children,
}: {
  size: number;
  margin?: number;
  /** Px from the centre to the slots' centres. */
  slotR: number;
  slotSize: number;
  slot?: (m: number) => RingSlot | null;
  hand?: DialHand | null;
  turn?: DialTurn | null;
  slices?: readonly DialSlice[];
  center?: ReactNode;
  children?: ReactNode;
}) {
  const { calm } = useKitty();
  const R = size / 2;
  const c = size / 2 + margin;
  const seasons: DialSlice[] = ([0, 1, 2, 3] as const).map((s: Season) => ({
    id: `season${s}`,
    from: -0.5 + 3 * s,
    to: 2.5 + 3 * s,
    color: SEASON[s].paint,
    opacity: 1,
    pic: (
      <g className={!calm && (s === 0 || s === 3) ? "year-drift" : undefined}>
        {[-14, 14].map((d) => {
          const p = polar(c, c, 0.42 * R, (1 + 3 * s) * 30 + d);
          return <SeasonGlyph key={d} season={s} x={p.x} y={p.y} s={Math.max(10, 0.11 * R)} />;
        })}
      </g>
    ),
  }));
  const slots: DialSlot[] = [];
  if (slot) {
    for (const m of MONTHS_1_12) {
      const sl = slot(m);
      if (sl) slots.push({ ...sl, id: `m${m}`, pos: m, label: sl.label ?? T.lblSlot(m), r: slotR / R, size: slotSize });
    }
  }
  return (
    <Dial
      n={12}
      size={size}
      margin={margin}
      label={T.lblYear}
      ticks
      slices={[...seasons, ...(slices ?? [])]}
      slots={slots}
      hand={hand}
      turn={turn}
      center={center}
    >
      {children}
    </Dial>
  );
}

/** Passed months as slices in their season's strong colour, from month `from` up to (not with) `to`. */
export function passedSlices(from: number, to: number, band: readonly [number, number]): DialSlice[] {
  const out: DialSlice[] = [];
  for (let m = from; m < to; m++) out.push({ id: `pass${m}`, from: m - 0.5, to: m + 0.5, color: SEASON[seasonOf(m)].strong, opacity: 0.9, band });
  return out;
}

/** Steps of a hand from a to `at`, one coloured piece per month step, colours alternating. */
export function stepSlices(a: number, at: number, band: readonly [number, number]): DialSlice[] {
  const out: DialSlice[] = [];
  const n = Math.floor(at - a + 1e-6);
  for (let i = 0; i < n; i++) out.push({ id: `step${a + i}`, from: a + i, to: a + i + 1, color: i % 2 === 0 ? "#FFB38A" : "#9BDEAC", opacity: 0.85, band });
  return out;
}

/** Inside a Dial: something placed at a position, `r` px from the centre. */
export function AtPos({ pos, r, w, h, className, children, guide }: { pos: number; r: number; w: number; h: number; className?: string; children?: ReactNode; guide?: "to" | "from" | "tap" }) {
  const g = useDial();
  const p = g.point(pos, r / g.R);
  return (
    <div className={`year-at${className ? ` ${className}` : ""}`} data-guide={guide} style={{ left: p.x - w / 2, top: p.y - h / 2, width: w, height: h }}>
      {children}
    </div>
  );
}

/** The centre disc of a ring. */
export function CenterDisc({ d, children, size }: { d: number; children: ReactNode; size?: number }) {
  return (
    <div className="year-center" style={{ width: d, height: d, fontSize: size ?? Math.round(d * 0.28) }}>
      {children}
    </div>
  );
}

// ------------------------------------------------------------------------------------------------
// The fists. Places in board px (the fists drawn at x 30..630, y 110..340); hills above the knuckles,
// valleys in the dips, the gap where the fists touch.

export const PLACE_X: Readonly<Record<number, number>> = { 1: 66, 2: 102, 3: 138, 4: 174, 5: 210, 6: 246, 7: 282, 8: 378, 9: 414, 10: 450, 11: 486, 12: 522 };
const HILLS = [66, 138, 210, 282, 378, 450, 522];
const VALLEYS = [102, 174, 246, 414, 486, 558];
export const GAP_X = 330;
const monthAt = (x: number): number | null => {
  const e = Object.entries(PLACE_X).find(([, v]) => v === x);
  return e ? Number(e[0]) : null;
};
const placeY = (hill: boolean) => (hill ? 68 : 132);

/** A month placed on the fists: name and its days; Februar with a little 29 star. */
export function PlaceChip({ m }: { m: number }) {
  const { lang, calm } = useKitty();
  const n = len(m);
  return (
    <motion.span
      className="year-place-chip"
      style={{ background: LEN_COLOR(n) }}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={calmMotion(calm, POP)}
    >
      <b>{monthNames(m).short[lang]}</b>
      <span>{n}</span>
      {m === 2 && <i className="year-chip-star">29</i>}
    </motion.span>
  );
}

export interface FistsBoardProps {
  /** Shift of the whole board in px (practice: -20). */
  readonly dy?: number;
  readonly placed: readonly number[];
  /** The month in hand, or null when nothing can be placed. */
  readonly next: number | null;
  /** The next month's place is the one marked spot (one click places); else every place is unmarked. */
  readonly markNext: boolean;
  readonly guideNext: boolean;
  /** Places lit by the counting help (months). */
  readonly lit?: readonly number[];
  readonly free?: boolean;
}

export function FistsBoard({ dy = 0, placed, next, markNext, guideNext, lit = [], free = false }: FistsBoardProps) {
  const { lang } = useKitty();
  const spots: { x: number; hill: boolean | null }[] = [...HILLS.map((x) => ({ x, hill: true })), ...VALLEYS.map((x) => ({ x, hill: false })), { x: GAP_X, hill: null }];
  return (
    <>
      <Abs x={30} y={110 + dy} w={600} h={230}>
        <FistsSvg width={600} />
      </Abs>
      {spots.map(({ x, hill }) => {
        const m = monthAt(x);
        const isNext = next !== null && m === next;
        const has = m !== null && placed.includes(m);
        const y = (hill === true ? 40 : 104) + dy;
        return (
          <Spot
            key={x}
            id={hill === null ? "gap" : `p${x}`}
            label={hill === null ? T.lblGap : { de: `${(hill ? T.lblHill : T.lblValley).de} ${m ?? ""}`.trim(), tr: `${(hill ? T.lblHill : T.lblValley).tr} ${m ?? ""}`.trim() }}
            accepts={next !== null && !has}
            unmarked={!(markNext && isNext)}
            guide={guideNext && isNext}
            className="year-place"
            style={{ position: "absolute", left: x - 28, top: y, width: 56, height: 56 }}
          >
            {has && m !== null ? (
              <PlaceChip m={m} />
            ) : hill === null ? null : (
              <span className="year-place-mark" data-hill={hill || undefined} data-lit={(m !== null && lit.includes(m)) || undefined} aria-hidden="true">
                <svg width={22} height={14} viewBox="0 0 22 14">
                  {hill ? <path d="M1 13 L8 3 L12 8 L15 5 L21 13 Z" fill="#E0B43A" /> : <path d="M1 2 Q11 16 21 2" fill="none" stroke="#5B8FD0" strokeWidth={3} strokeLinecap="round" />}
                </svg>
              </span>
            )}
          </Spot>
        );
      })}
      {free && (
        <Abs x={594 - 28} y={40 + dy} w={56} h={56} className="year-free">
          <span lang={lang}>{T.free[lang]}</span>
        </Abs>
      )}
    </>
  );
}

/** The fists as a small picture with the months on their places. */
export function MiniFists({
  width,
  months = MONTHS_1_12,
  lit = [],
  outline = [],
  label = T.lblFists,
  free = false,
}: {
  width: number;
  months?: readonly number[];
  lit?: readonly number[];
  outline?: readonly number[];
  label?: Bi;
  /** The grey "frei" dot on the right little-finger knuckle. */
  free?: boolean;
}) {
  const { lang } = useKitty();
  // Names at 40 in the viewBox read at about 14 px when the picture is 220 px wide.
  return (
    <svg width={width} height={(width * 316) / 600} viewBox="0 24 600 316" role="img" aria-label={label[lang]} className="year-mini-fists">
      <g transform="translate(0 110)">
        <FistsG />
      </g>
      {HILLS.map((x) => (
        <path key={`h${x}`} d={`M${x - 30 - 14} 92 L${x - 30} 74 L${x - 30 + 14} 92 Z`} fill="#F5D774" opacity={0.6} />
      ))}
      {months.map((m) => {
        const hill = isHill(m);
        const x = must(PLACE_X[m], "month place") - 30;
        const y = placeY(hill);
        return (
          <g key={m}>
            {outline.includes(m) && <circle cx={x} cy={y} r={40} fill="none" stroke={GOLD} strokeWidth={6} />}
            <circle cx={x} cy={y} r={34} fill={lit.includes(m) ? LEN_COLOR(len(m)) : hill ? "#FFF3C4" : m === 2 ? "#EFE6FB" : "#DCEAFB"} stroke={LEN_COLOR(len(m))} strokeWidth={lit.includes(m) ? 6 : 3} />
            <text x={x} y={y + 14} fontSize={40} fontWeight={800} textAnchor="middle" fill="#3b3a55">
              {monthNames(m).short[lang]}
            </text>
          </g>
        );
      })}
      {free && (
        <g>
          <circle cx={564} cy={placeY(true)} r={34} fill="#e6e6ea" stroke="#b9b9c2" strokeWidth={3} />
          <text x={564} y={placeY(true) + 11} fontSize={30} fontWeight={700} textAnchor="middle" fill="#777">
            {T.free[lang]}
          </text>
        </g>
      )}
    </svg>
  );
}

// ------------------------------------------------------------------------------------------------
// The stone strip: one stone per leap year, the paw hops four years at a time.

export function StoneStrip({
  years,
  labelled,
  paw,
  flagYear,
  cakeYear,
  stone,
  gap,
  flag,
  cake,
  pawPic,
  stonePic,
}: {
  years: readonly number[];
  labelled: (y: number) => boolean;
  /** Index of the stone the paw is on, or null. */
  paw: number | null;
  flagYear?: number;
  cakeYear?: number;
  stone: number;
  gap: number;
  flag?: ReactNode;
  cake?: ReactNode;
  pawPic?: ReactNode;
  stonePic: ReactNode;
}) {
  const { calm } = useKitty();
  const w = years.length * stone + (years.length - 1) * gap;
  const xOf = (i: number) => i * (stone + gap);
  return (
    <div className="year-strip" style={{ width: w, height: stone + 64 }}>
      {years.map((y, i) => (
        <div key={y} className="year-stone" style={{ left: xOf(i), top: 40, width: stone, height: stone }}>
          {stonePic}
          {labelled(y) && (
            <motion.span className="year-stone-year" style={{ fontSize: Math.round(stone * 0.28) }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={calmMotion(calm, { duration: 0.25 })}>
              {y}
            </motion.span>
          )}
          {cakeYear === y && cake && <span className="year-stone-cake">{cake}</span>}
        </div>
      ))}
      {flagYear !== undefined && flag && (
        <div className="year-flag" style={{ left: xOf(0) + stone / 2 + ((flagYear - at(years, 0, "years")) / 4) * (stone + gap) - 6, top: 0 }}>
          {flag}
          <span>{flagYear}</span>
        </div>
      )}
      {paw !== null && pawPic && (
        <motion.div
          key={paw}
          className="year-paw"
          style={{ left: xOf(paw) + stone / 2 - 20, top: 14 }}
          initial={paw === 0 ? false : { x: -(stone + gap), y: 0 }}
          animate={calm ? { x: 0, y: 0 } : { x: 0, y: [0, -26, 0] }}
          transition={calmMotion(calm, { duration: 0.4 })}
        >
          {pawPic}
        </motion.div>
      )}
    </div>
  );
}

/** The story's CSS. */
export function YearLook() {
  return (
    <style href="ki-tty-year" precedence="default">{`
.year-board { position: relative; width: 660px; max-width: 100%; margin: 0 auto; flex: none; }
.year-abs { position: absolute; display: grid; place-items: center; }
.year-at { position: absolute; display: grid; place-items: center; pointer-events: none; }
.year-at > button, .year-at .pl-piece { pointer-events: auto; }
.year-slot { display: grid; place-items: center; gap: 1px; line-height: 1; color: #3b2a1f; }
.year-slot b { font-weight: 800; }
.year-slot[data-live] { border-radius: 50%; box-shadow: 0 0 0 4px ${GOLD}; background: #FFF6D6; }
.year-slot small { font-size: 0.7em; font-weight: 700; color: #7a6a5c; }
.year-chip { display: inline-grid; place-items: center; position: relative; padding: 0 4px; border-radius: 999px; font-weight: 800; color: #3b2a1f; box-shadow: inset 0 0 0 2px #0000001f; }
.year-chip[data-ghost] { color: #8a8a8a; box-shadow: none; outline: 2px dashed #9a9a9a; }
.year-chip-star { position: absolute; top: -9px; right: -12px; padding: 0 3px; font-size: 10px; font-style: normal; font-weight: 800; color: #6b4e00; background: ${GOLD}; border-radius: 6px; }
.year-center { display: grid; place-items: center; border-radius: 50%; background: #fffdf6; box-shadow: inset 0 0 0 4px #6A4430; font-weight: 800; color: #4a2e1f; }
.year-drift { animation: year-drift 4s ease-in-out infinite; }
@keyframes year-drift { 50% { transform: translateY(6px); } }
.year-flame { animation: year-flame 0.6s ease-in-out infinite alternate; transform-origin: 9px 4px; transform-box: view-box; }
@keyframes year-flame { to { transform: scale(0.8, 1.15); } }
.year-place { display: grid; place-items: center; border-radius: 50%; }
.year-place-mark { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #DCEAFB99; }
.year-place-mark[data-hill] { background: #FFF1BF99; }
.year-place-mark[data-lit] { outline: 4px solid ${GOLD}; background: #FFE68A; }
.year-place-chip { position: relative; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; line-height: 1; font-size: 13px; color: #3b2a1f; box-shadow: 0 3px 0 #0002; }
.year-place-chip span { font-size: 17px; font-weight: 800; }
.year-free { border-radius: 50%; background: #e6e6ea; color: #777; font-size: 15px; font-weight: 700; }
.year-card { box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 184px; height: 72px; padding: 0 10px; border-radius: 18px; background: #fff; box-shadow: 0 4px 0 #0001; font-size: 18px; font-weight: 700; text-align: left; line-height: 1.15; }
.year-bead { display: grid; place-items: center; gap: 2px; width: 72px; height: 72px; border-radius: 50%; background: #FFFDF6; box-shadow: inset 0 0 0 3px #d8c7ad; font-size: 18px; font-weight: 800; line-height: 1; color: #3b2a1f; }
.year-bead[data-weekend] { background: #FFE9D6; }
.year-bead[data-lit] { box-shadow: inset 0 0 0 3px #d8c7ad, 0 0 0 5px #FFE68Acc; }
.year-season { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #f1ece4; opacity: 0.45; }
.year-season[data-lit] { opacity: 1; box-shadow: 0 0 0 3px ${GOLD}; }
.year-strip { position: relative; }
.year-stone { position: absolute; display: grid; place-items: center; }
.year-stone > svg { position: absolute; inset: auto 0 0 0; }
.year-stone-year { position: relative; z-index: 1; margin-top: 18%; font-weight: 800; color: #3b2a1f; }
.year-stone-cake { position: absolute; top: -26px; right: -8px; }
.year-flag { position: absolute; display: grid; justify-items: start; font-size: 13px; font-weight: 800; color: #1E8F84; }
.year-paw { position: absolute; z-index: 2; }
.year-pearl-tray { display: flex; align-items: center; justify-content: center; gap: 2px; width: 180px; height: 72px; border: 0; border-radius: 22px; background: #FFF6D6; box-shadow: inset 0 0 0 3px #e8c860, 0 4px 0 #0001; }
.year-pearl-tray[aria-disabled="true"] { opacity: 0.55; }
.year-label { font-size: 14px; font-weight: 700; color: #4a3a2e; text-align: center; line-height: 1.2; }
.year-idea-chip { display: flex; align-items: center; justify-content: center; gap: 6px; height: 48px; padding: 0 10px; border-radius: 16px; background: #fff; box-shadow: 0 3px 0 #0001; font-size: 15px; font-weight: 800; white-space: nowrap; }
.year-fly { position: absolute; z-index: 3; translate: -50% -50%; pointer-events: none; }
.year-mini-name { font-size: 14px; font-weight: 800; color: #4a3a2e; text-align: center; height: 20px; }
.year-lastday { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 3px #E0503F; font-size: 18px; font-weight: 800; color: #3b2a1f; }
.year-judge { display: flex; flex-direction: column; align-items: stretch; }
.year-judge .pl-decision { flex-direction: column; flex-wrap: nowrap; align-items: stretch; }
.year-judge .pl-big { justify-content: center; min-height: 72px; padding: 10px 18px; font-size: 22px; line-height: 1.2; }
.year-leap-card { display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 4px 0; border-radius: 20px; background: #fff; box-shadow: 0 4px 0 #0001; font-size: 20px; }
.year-q-slot { display: grid; place-items: center; width: 64px; height: 64px; }
.year-day-spot { border-radius: 50%; }
.year-gold29 { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: ${GOLD}; box-shadow: 0 0 0 2px #B8860B; font-size: 13px; font-weight: 800; color: #3b2a1f; }
.year-idea-month { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 999px; background: #fff; font-size: 11px; font-weight: 800; color: #3b2a1f; }
.year-idea-month[data-long] { background: ${GOLD}; }
.year-hand-names { display: grid; justify-items: start; gap: 2px; font-size: 15px; font-weight: 700; color: #4a3a2e; }
.year-hand-names span { display: flex; align-items: center; gap: 6px; }
.year-run { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; box-shadow: inset 0 0 0 4px #3b2a1f; }
.year-deck { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; width: 120px; height: 72px; border-radius: 16px; background: #fff; box-shadow: 0 4px 0 #0001; font-size: 22px; }
.year-deck b { font-size: 20px; }
.pl-card.year-idea, .pl-card.year-ex { padding: 8px; }
.year-hint-wrap { display: inline-flex; }
`}</style>
  );
}
