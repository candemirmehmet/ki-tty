// Parts shared by the steps: the colour code of passed time, the bead bar and its two buttons, the week
// wheel (kit Dial n 7) with its turning shows, the December sheet with the paw, and the story's CSS.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BigButton,
  Decision,
  Dial,
  GOLD,
  GridAt,
  MonthSheet,
  PawGlyph,
  PawSvg,
  TURN_COLORS,
  Txt,
  WEEKDAYS,
  at as atIdx,
  dayAt,
  monthLayout,
  useGrid,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, DayLook, DialSlice, DialSlot, DialTurn, GridCell } from "../../kit/index.ts";
import { T } from "./text.ts";

/** Week 1 light blue, 2 light green, 3 lilac, 4 peach; the rest is gold. The same on sheet, beads and wheel. */
export const WEEK_COLORS: readonly string[] = [TURN_COLORS[0], TURN_COLORS[2], TURN_COLORS[4], TURN_COLORS[3]];
export const REST = GOLD;
export const weekColor = (i: number): string => atIdx(WEEK_COLORS, i % WEEK_COLORS.length, "week colour");
export const mod7 = (n: number) => ((n % 7) + 7) % 7;

export const YEAR = 2026;
export const DEC = 12;

// ------------------------------------------------------------------------------------------------
// Beads: one per day. A segment is one press: a week fills 7, a day fills 1.

export type Seg = "week" | "day";

export function beadColors(segs: readonly Seg[]): string[] {
  const out: string[] = [];
  let w = 0;
  for (const s of segs) {
    if (s === "week") {
      for (let i = 0; i < 7; i++) out.push(weekColor(w));
      w += 1;
    } else out.push(REST);
  }
  return out;
}

/** "7 + 7 + 2": weeks as 7, a run of single days as its count. */
export function splitText(segs: readonly Seg[]): string {
  const parts: number[] = [];
  let run = 0;
  for (const s of segs) {
    if (s === "week") {
      if (run) parts.push(run);
      run = 0;
      parts.push(7);
    } else run += 1;
  }
  if (run) parts.push(run);
  return parts.join(" + ");
}

/** A day-by-day colour for the sheet: the colour of the bead that reached day start + i + 1. */
export function dayTints(start: number, segs: readonly Seg[]): Record<number, string> {
  const out: Record<number, string> = {};
  beadColors(segs).forEach((c, i) => {
    out[start + i + 1] = c;
  });
  return out;
}

export function useBeads(total: number) {
  const [segs, setSegs] = useState<readonly Seg[]>([]);
  const filled = segs.reduce((n, s) => n + (s === "week" ? 7 : 1), 0);
  const left = total - filled;
  return { segs, setSegs, filled, left, done: left === 0 };
}

export function BeadBar({ total, segs, size, gap = 3, split }: { total: number; segs: readonly Seg[]; size: number; gap?: number; split?: boolean }) {
  const { calm } = useKitty();
  const colors = beadColors(segs);
  const blocks = Array.from({ length: Math.ceil(total / 7) }, (_, b) => Array.from({ length: Math.min(7, total - b * 7) }, (_, i) => b * 7 + i));
  return (
    <div className="cj-beads" role="img" aria-label={`${colors.length} / ${total}`}>
      <div className="cj-bead-row">
        {blocks.map((b, bi) => (
          <span key={bi} className="cj-bead-block" style={{ gap }}>
            {b.map((i) => (
              <span
                key={i}
                className="cj-bead"
                data-on={colors[i] ? "" : undefined}
                style={{
                  width: size,
                  height: size,
                  background: colors[i] ?? "#fff",
                  transitionDelay: calm || !colors[i] ? "0ms" : `${(i % 7) * 45}ms`,
                  transitionDuration: calm ? "0ms" : "200ms",
                }}
              />
            ))}
          </span>
        ))}
      </div>
      {split && segs.length > 0 && colors.length === total && (
        <motion.span className="cj-split" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {splitText(segs)}
        </motion.span>
      )}
    </div>
  );
}

/** The pictures on the two buttons: the beads they fill. */
export function WeekPic({ size = 11 }: { size?: number }) {
  return (
    <span className="cj-pic">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className="cj-bead" data-on="" style={{ width: size, height: size, background: WEEK_COLORS[0] }} />
      ))}
    </span>
  );
}
export function DayPic({ size = 16 }: { size?: number }) {
  return (
    <span className="cj-pic">
      <span className="cj-bead" data-on="" style={{ width: size, height: size, background: REST }} />
    </span>
  );
}

/**
 * Woche and 1 Tag as one decision: which to press is hers, so no hand points at either (the split into weeks and
 * rest is the trick). After a help press the kit rings the whole box.
 */
export function FillButtons({ onWeek, onDay }: { onWeek: () => void; onDay: () => void }) {
  return (
    <Decision className="cj-buttons">
      <BigButton tone="plain" pop onClick={onWeek}>
        <WeekPic /> <Txt line={T.btnWeek} />
      </BigButton>
      <BigButton tone="plain" pop onClick={onDay}>
        <DayPic /> <Txt line={T.btnDay} />
      </BigButton>
    </Decision>
  );
}

// ------------------------------------------------------------------------------------------------
// The week wheel. The story drives the hand: a week is one full round (700 ms) and leaves a round mark,
// a day is one step and fills its slice gold.

interface WheelState {
  readonly at: number;
  readonly turn: DialTurn | null;
  readonly rings: readonly string[];
  readonly golds: readonly number[];
  readonly busy: boolean;
}

export interface Wheel extends WheelState {
  /** Her press: one round or one step, at once. */
  push(seg: Seg): void;
  /** KI-tty's show: the segments one after the other under one watch, then `then`. */
  play(segs: readonly Seg[], then?: () => void): void;
  /** Back to the start (or to `from`), nothing drawn. */
  reset(from?: number): void;
}

/**
 * `show`: segments KI-tty plays when the wheel mounts (the first goes in with the mount, as the Dial plays a
 * turn it mounts with; the rest follow from onDone). `watch: false` for a show nobody waits for.
 * `filled`: segments already done when it mounts, drawn still.
 */
export function useWheel(
  start: number,
  opts: { readonly show?: readonly Seg[]; readonly filled?: readonly Seg[]; readonly watch?: boolean; readonly onShown?: () => void } = {},
): Wheel {
  const watch = opts.watch ?? true;
  const keys = useRef(0);
  const ended = useRef(new Set<number>());
  const atRef = useRef(start);
  const ringsRef = useRef(0);
  const queue = useRef<Seg[]>([]);
  const then = useRef<(() => void) | undefined>(undefined);

  const turnFor = (seg: Seg, key: number, from: number, chained: boolean): DialTurn => ({
    key,
    from,
    watch,
    ...(seg === "week" ? { perRound: 700 } : { perStep: 320 }),
    onDone: () => {
      // A Dial that plays a turn again (a StrictMode rehearsal) must not run the chain twice.
      if (ended.current.has(key)) return;
      ended.current.add(key);
      setSt((s) => (s.turn?.key === key ? { ...s, turn: null } : s));
      if (chained) next();
    },
  });

  const [st, setSt] = useState<WheelState>(() => {
    const first = opts.show?.[0];
    if (!first) {
      // Still drawing of segments already done (assignments only, as below).
      let at = start;
      const rings: string[] = [];
      const golds: number[] = [];
      for (const seg of opts.filled ?? []) {
        if (seg === "week") {
          at += 7;
          rings.push(weekColor(rings.length));
        } else golds.push((at += 1));
      }
      atRef.current = at;
      ringsRef.current = rings.length;
      return { at, turn: null, rings, golds, busy: false };
    }
    // Assignments only: StrictMode runs this twice.
    keys.current = 1;
    atRef.current = start + (first === "week" ? 7 : 1);
    ringsRef.current = first === "week" ? 1 : 0;
    queue.current = opts.show!.slice(1);
    then.current = opts.onShown;
    return {
      at: atRef.current,
      turn: turnFor(first, 1, start, true),
      rings: first === "week" ? [weekColor(0)] : [],
      golds: first === "day" ? [atRef.current] : [],
      busy: true,
    };
  });
  useWatch(st.busy && watch);

  function apply(seg: Seg, chained: boolean) {
    const key = ++keys.current;
    const from = atRef.current;
    const to = from + (seg === "week" ? 7 : 1);
    atRef.current = to;
    const color = weekColor(ringsRef.current);
    if (seg === "week") ringsRef.current += 1;
    const turn = turnFor(seg, key, from, chained);
    setSt((s) => ({
      ...s,
      at: to,
      turn,
      rings: seg === "week" ? [...s.rings, color] : s.rings,
      golds: seg === "day" ? [...s.golds, to] : s.golds,
    }));
  }
  function next() {
    const seg = queue.current.shift();
    if (seg) {
      apply(seg, true);
      return;
    }
    setSt((s) => ({ ...s, busy: false }));
    const f = then.current;
    then.current = undefined;
    f?.();
  }

  return {
    ...st,
    push: (seg) => apply(seg, false),
    play: (segs, done) => {
      queue.current = [...segs];
      then.current = done;
      setSt((s) => ({ ...s, busy: segs.length > 0 }));
      next();
    },
    reset: (from = start) => {
      queue.current = [];
      then.current = undefined;
      atRef.current = from;
      ringsRef.current = 0;
      setSt({ at: from, turn: null, rings: [], golds: [], busy: false });
    },
  };
}

export interface WheelTaps {
  readonly onTap: (pos: number) => void;
  readonly tried?: readonly number[];
  readonly picked?: number | null;
  readonly disabled?: boolean;
  /** The slice the show-me hand points at (her own stepping in practice). */
  readonly guide?: number | null;
}

/** The Wochenrad: Mo at the top, clockwise; the akrep-look hand with a paw tip. */
/** `at` and `extra` draw a counting show (the hand per tick, gold slices) over the wheel's own state. */
export function WeekWheel({
  wheel,
  size,
  taps,
  hub,
  at,
  extra = [],
}: {
  wheel: Wheel;
  size: number;
  taps?: WheelTaps;
  hub?: { label: Bi; onTap: () => void; guide?: boolean };
  at?: number;
  extra?: readonly number[];
}) {
  const { lang } = useKitty();
  const R = size / 2;
  const ring0 = hub ? 31 : Math.max(10, 0.14 * R);
  const ringW = Math.max(4, 0.045 * R);
  const slices: DialSlice[] = [
    { id: "we", from: 4.5, to: 6.5, color: "#FFB38A", opacity: 0.2, band: [0.6, 0.96] },
    ...[...wheel.golds, ...extra].map((p, i) => ({ id: `g${i}`, from: p - 0.5, to: p + 0.5, color: REST, opacity: 0.75, band: [0.6, 0.93] as const })),
    ...wheel.rings.map((c, i) => {
      const r0 = (ring0 + i * (ringW + 2)) / R;
      return { id: `r${i}`, from: 0, to: 7, color: c, opacity: 0.95, band: [r0, r0 + ringW / R] as const };
    }),
    ...(taps?.tried ?? []).map((p) => ({ id: `t${p}`, from: p - 0.5, to: p + 0.5, color: "#ffffff", opacity: 0, band: [0.6, 0.96] as const, outline: "neutral" as const })),
  ];
  const slots: DialSlot[] | undefined = taps
    ? WEEKDAYS.map((w, p) => ({
        id: `s${p}`,
        pos: p,
        kind: "tap" as const,
        label: w.long,
        wedge: true,
        disabled: taps.disabled,
        guide: taps.guide === p || undefined,
        mark: taps.picked === p ? ("picked" as const) : taps.tried?.includes(p) ? ("tried" as const) : null,
        onTap: () => taps.onTap(p),
        children: (
          <span className="cj-wd" data-weekend={p >= 5 || undefined} style={{ fontSize: Math.round(0.14 * R) }}>
            {w.short[lang]}
          </span>
        ),
      }))
    : undefined;
  return (
    <Dial
      n={7}
      size={size}
      label={T.wheelName}
      labels={taps ? undefined : (p) => atIdx(WEEKDAYS, p, "weekday").short}
      labelSize={Math.round(0.14 * R)}
      ticks
      slices={slices}
      slots={slots}
      hand={{ look: "short", at: at ?? wheel.at, tip: <PawGlyph r={Math.max(7, 0.1 * R)} /> }}
      turn={at === undefined ? wheel.turn : null}
      centerTap={hub}
    />
  );
}

// ------------------------------------------------------------------------------------------------
// The December 2026 sheet with the paw.

const LAY = monthLayout(YEAR, DEC);
/** Rows of the sheet: title band, weekday row, 5 weeks. */
export const SHEET_ROWS = 2 + LAY.weeks;
export const decAt = (d: number) => dayAt(YEAR, DEC, d);

export interface SheetProps {
  readonly pitch: number;
  readonly scope: string;
  readonly looks?: Readonly<Record<number, DayLook>>;
  readonly paw?: number | null;
  /** A soft pulse on this day (calm: a still outline). */
  readonly pulse?: number | null;
  readonly glow?: number | null;
  /** Week jumps drawn as curved arrows straight down: each entry is the day the jump starts on. */
  readonly jumps?: readonly number[];
  readonly children?: ReactNode;
}

export function Sheet({ pitch, scope, looks, paw = null, pulse = null, glow = null, jumps = [], children }: SheetProps) {
  const cells: GridCell[] = [];
  if (pulse !== null) {
    const a = decAt(pulse);
    cells.push({ id: `nx${pulse}`, r: a.r, c: a.c, glow: true, pic: <span className="cj-fill" /> });
  }
  if (paw !== null) {
    const a = decAt(paw);
    cells.push({ id: "paw", r: a.r, c: a.c, pic: <span className="cj-pawcell"><PawSvg size={Math.round(pitch * (pitch > 48 ? 0.58 : 0.62))} /></span> });
  }
  return (
    <MonthSheet year={YEAR} month={DEC} pitch={pitch} label={T.sheet} weekend look={(d) => looks?.[d]} columnGlow={glow} scope={scope} cells={cells}>
      <JumpArrows from={jumps} />
      {children}
    </MonthSheet>
  );
}

/** Curved blue arrows from a day to the same weekday one row down. */
function JumpArrows({ from }: { from: readonly number[] }) {
  const g = useGrid();
  const { calm } = useKitty();
  if (from.length === 0) return null;
  return (
    <GridAt at={{ r: 0, c: 0, rows: SHEET_ROWS, cols: 7 }}>
      <svg className="cj-arrows" width={g.w} height={g.h} aria-hidden="true">
        {from.map((d) => {
          const a = g.box(decAt(d));
          const b = g.box(decAt(d + 7));
          const x = a.left + a.width * 0.82;
          const y1 = a.top + a.height * 0.55;
          const y2 = b.top + b.height * 0.35;
          const bend = a.width * 0.42;
          return (
            <g key={d}>
              <motion.path
                d={`M${x} ${y1} Q ${x + bend} ${(y1 + y2) / 2} ${x} ${y2}`}
                fill="none"
                stroke="#2459A6"
                strokeWidth={4}
                strokeLinecap="round"
                initial={calm ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45 }}
              />
              <path d={`M${x + 6} ${y2 - 7} L${x} ${y2} L${x + 8} ${y2 + 2}`} fill="none" stroke="#2459A6" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
    </GridAt>
  );
}

/** A small chip: a picture and a short text. */
export function Chip({ pic, text }: { pic?: ReactNode; text: Bi | string }) {
  const { lang } = useKitty();
  return (
    <span className="cj-chip">
      {pic}
      {typeof text === "string" ? text : text[lang]}
    </span>
  );
}

export function CalendarJumpsLook() {
  return (
    <style href="ki-tty-calendar-jumps" precedence="default">{`
.cj-col { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; max-width: 660px; margin: 0 auto; }
.cj-strip { display: flex; align-items: center; justify-content: center; gap: 10px; height: 52px; }
.cj-chip { display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 14px; font-size: 22px; font-weight: 800; color: #3b2a1e; background: #fff; border-radius: 999px; box-shadow: 0 3px 0 #0000001a; }
.cj-arrow { font-size: 26px; color: #2459A6; font-weight: 800; }
.cj-who { position: relative; display: grid; place-items: center; width: 48px; height: 52px; }
.cj-who-empty { width: 40px; height: 40px; border: 3px dashed #cdbfae; border-radius: 50%; }
.cj-who-skate { position: absolute; right: -14px; bottom: 0; }
.cj-row { display: flex; align-items: flex-start; justify-content: center; gap: 16px; }
.cj-beads { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.cj-bead-row { display: flex; align-items: center; gap: 8px; }
.cj-bead-block { display: inline-flex; }
.cj-bead { display: inline-block; flex: none; border-radius: 50%; border: 2px solid #b9b3c9; box-sizing: border-box; transition-property: background-color; }
.cj-bead[data-on] { border-color: #ffffffcc; box-shadow: inset -2px -3px 0 #0000001f; }
.cj-split { font-size: 18px; font-weight: 800; color: #4a3a2e; line-height: 1; }
.cj-pic { display: inline-flex; gap: 2px; align-items: center; }
.cj-buttons { display: flex; align-items: center; justify-content: center; gap: 16px; min-height: 72px; }
.cj-buttons .pl-big, .cj-actions .pl-big { padding: 12px 22px; font-size: 24px; }
.cj-actions { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: nowrap; }
.cj-fill { display: block; width: 100%; height: 100%; border-radius: 6px; }
.cj-pawcell { display: flex; align-items: flex-end; justify-content: flex-end; width: 100%; height: 100%; padding: 1px; box-sizing: border-box; pointer-events: none; }
.cj-arrows { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
.cj-wd { font-weight: 800; color: #5b3a29; }
.cj-wd[data-weekend] { color: #c9573f; }
.cj-card { display: flex; align-items: center; justify-content: center; gap: 14px; height: 80px; padding: 0 18px; background: #fff; border-radius: 24px; box-shadow: 0 5px 0 #0000001a; }
.cj-card[data-small] { height: 60px; }
.cj-ask { display: grid; place-items: center; width: 100%; height: 100%; }
.cj-flag { display: flex; align-items: center; justify-content: flex-end; width: 100%; height: 100%; padding-right: 4px; box-sizing: border-box; pointer-events: none; }
.cj-flag span { padding: 2px 6px; font-size: 13px; font-weight: 800; color: #fff; background: #3b2f2f; border-radius: 8px 2px 2px 8px; white-space: nowrap; }
.cj-sunmark { position: absolute; left: 2px; top: 2px; display: flex; pointer-events: none; }
.cj-claimed { position: relative; display: grid; place-items: center; }
.cj-think { position: absolute; right: -12px; top: -14px; padding: 0 5px; font-size: 12px; font-weight: 800; line-height: 18px; color: #4b58b8; background: #fff; border: 2px dashed var(--violet); border-radius: 10px; white-space: nowrap; pointer-events: none; }
.cj-idea { display: flex; align-items: center; justify-content: center; gap: 28px; }
.cj-idea-left, .cj-idea-right { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.cj-blocks { display: flex; gap: 6px; }
.cj-block { display: grid; place-items: center; min-width: 28px; height: 28px; padding: 0 6px; font-size: 18px; font-weight: 800; color: #3b2a1e; border-radius: 8px; }
.cj-caption { font-size: 20px; font-weight: 800; color: #4a3a2e; }
.cj-why-top { display: flex; align-items: center; justify-content: center; gap: 20px; }
.cj-intro { display: flex; align-items: center; gap: 24px; }
`}</style>
  );
}
