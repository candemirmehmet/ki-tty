// The parts the boards share: the turning clock with its sky slices, the day band, the round pips, the
// mini clocks and the Tagesplan, and the story's CSS.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, ClockFace, GOLD, Txt, sfx, useKitty, wedgePath } from "../../kit/index.ts";
import type { Bi, ClockFaceProps, ClockSlice, ClockSweep } from "../../kit/index.ts";
import { MOMENTS, MoonIcon, Paw, SunIcon, skyColor } from "./art.tsx";
import { T, disp } from "./text.ts";

export const OUTER: readonly [number, number] = [0.7, 0.96];
export const INNER: readonly [number, number] = [0.44, 0.68];
const PALE = "#ECE8F2";

/** The moment names, in the order of MOMENTS. */
export const MOMENT_NAMES: readonly Bi[] = [T.mBreakfast, T.mSchool, T.mOma, T.mDinner, T.mSleep];

/** "15 Uhr" or "15.30 Uhr" / "saat 15.30" for a value in minutes. */
export function timeLabel(v: number): Bi {
  const x = ((Math.round(v) % 1440) + 1440) % 1440;
  return T.timeCard(disp(Math.floor(x / 60), x % 60));
}

/**
 * The hour wedges of passed time, each in its hour's sky colour: hours 0..11 on the outer ring, 12..23 on the
 * inner one. From `from` up to `to` minutes (whole hours drawn); `glow` lights the hours in [glow[0], glow[1]).
 * `partial` adds a pale wedge that follows the short hand into the hour in progress.
 */
export function daySlices(to: number, opts: { from?: number; glow?: readonly [number, number] | null; partial?: boolean } = {}): ClockSlice[] {
  const out: ClockSlice[] = [];
  const h0 = Math.floor((opts.from ?? 0) / 60);
  const h1 = Math.floor(to / 60);
  for (let h = h0; h < h1 && h < 24; h++) {
    const lit = opts.glow ? h >= opts.glow[0] && h < opts.glow[1] : false;
    out.push({ id: `h${h}`, from: h * 60, to: (h + 1) * 60, scale: "short", color: skyColor(h), opacity: lit ? 0.95 : 0.75, band: h < 12 ? OUTER : INNER, outline: lit ? "gold" : null });
  }
  if (opts.partial && h1 < 24) out.push({ id: "now", from: h1 * 60, to: "hand", scale: "short", color: skyColor(h1), opacity: 0.3, band: h1 < 12 ? OUTER : INNER });
  return out;
}

/**
 * The value of a turnable clock, KI-tty's sweeps (value and sweep in one update, a counter key) and the whole
 * hour the hands have reached (`drawn`, from the face's hour events, so slices and sky follow the drawing).
 */
export function useDayClock(start: number) {
  const [v, setV] = useState(start);
  const [drawn, setDrawn] = useState(Math.floor(start / 60) * 60);
  const [sw, setSw] = useState<ClockSweep | null>(null);
  const keys = useRef(0);
  const vRef = useRef(v);
  vRef.current = v;
  // A jump flushes a running sweep: its late hour events and onDone belong to the old way and are dropped.
  const jumping = useRef(false);
  // The face flushes in its layout effect, before this effect of the same commit clears the flag.
  useEffect(() => {
    jumping.current = false;
  });
  return {
    v,
    drawn,
    sweep: sw,
    /** Her own drag, walk or key: the face reports the value. */
    set: (x: number) => setV(x),
    /** KI-tty's way (the +1 button, a chip tap): drawn from the current value, onDone once at the end. */
    turnTo(to: number, onDone?: () => void, perRound = 400) {
      const key = ++keys.current;
      setSw({
        key,
        from: vRef.current,
        perRound,
        onDone: () => {
          setSw((s) => (s?.key === key ? null : s));
          if (!jumping.current) onDone?.();
        },
      });
      setV(to);
    },
    /** A new value at once (a fresh start, back to 12:00 after a wrong set). */
    jump(to: number) {
      jumping.current = true;
      setSw(null);
      setV(to);
      setDrawn(Math.floor(to / 60) * 60);
    },
    onHour(x: number, dir: 1 | -1, flushed: boolean) {
      if (jumping.current) return;
      setDrawn(dir > 0 ? x : x - 60);
      if (dir > 0 && !flushed) sfx.clack();
    },
  };
}
export type DayClock = ReturnType<typeof useDayClock>;

/**
 * «Fertig» for a turn by arrow keys, which never answers by itself. Its place is held from the start (hidden,
 * out of the tab order), so nothing moves when it shows.
 */
export function KeysDone({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <span className="clockday-keysdone" style={{ visibility: on ? "visible" : "hidden" }}>
      <BigButton tone="go" disabled={!on} onClick={onClick}>
        <Txt line={T.btnDone} />
      </BigButton>
    </span>
  );
}

/** The labels every big clock of the story carries. */
export function bigLabels(): ClockFaceProps["labels"] {
  return { face: T.bigClock, knob: T.yelkovanLabel, valueText: timeLabel, number: T.dialNumber, short: T.akrepLabel, long: T.yelkovanLabel };
}

/** A small still clock: no numbers below 64 px, an optional sun or moon badge and inner slices. */
export function MiniClock({ size, value, label, badge, slices }: { size: number; value: number; label: Bi; badge?: "sun" | "moon"; slices?: readonly ClockSlice[] }) {
  return (
    <span className="clockday-mini" style={{ width: size, height: size }}>
      <ClockFace size={size} value={value} labels={{ face: label }} numbers={size >= 64 ? "all" : "none"} slices={slices} />
      {badge && <span className="clockday-mini-badge">{badge === "sun" ? <SunIcon size={Math.max(16, size * 0.3)} /> : <MoonIcon size={Math.max(16, size * 0.3)} />}</span>}
    </span>
  );
}

/** A 64 px pie that fills as its round goes: a picture of progress, never a score. */
export function Pip({ frac, label }: { frac: number; label: Bi }) {
  const f = Math.max(0, Math.min(1, frac));
  return (
    <div className="clockday-pip">
      <svg width={64} height={64} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx={32} cy={32} r={29} fill="#fff" stroke="#5B3A29" strokeWidth={3} />
        {f > 0 && <path d={wedgePath(32, 32, 0, 27, 0, f * 360)} fill={GOLD} />}
        <circle cx={32} cy={32} r={3} fill="#5B3A29" />
      </svg>
      <span className="clockday-pip-label">
        <Txt line={label} />
      </span>
    </div>
  );
}

export interface Pin {
  readonly id: string;
  /** Boundary hour, 0..24. */
  readonly h: number;
  readonly pic: ReactNode;
  readonly stem: number;
  readonly glow?: boolean;
}

/**
 * The day as a band of 24 hour cells, each filled in its sky colour up to `fill` minutes (from `from`).
 * Labels sit at the boundaries 0..24; `only` keeps just those labels (thin ticks for the rest), `dimAfter`
 * dims labels above 12 that the paw has not reached, `outline` rings labels. `lit` lights cells in counting
 * order with their count. `stagger` brings the cells in one by one (calm: at once).
 */
export function DayBand({
  fill,
  from = 0,
  paw,
  only,
  dimAfter,
  outline,
  lit,
  pins,
  stagger = false,
  cw = 26,
  labelPx = 13,
}: {
  fill: number;
  from?: number;
  paw: number | null;
  only?: readonly number[];
  dimAfter?: number | null;
  outline?: readonly number[];
  lit?: readonly number[];
  pins?: readonly Pin[];
  stagger?: boolean;
  cw?: number;
  labelPx?: number;
}) {
  const { calm, lang } = useKitty();
  const pad = 14;
  const W = 24 * cw + 2 * pad;
  const top = labelPx + 4;
  const cellH = 32;
  const cellsEnd = top + cellH;
  const pawRow = paw === null && pins && pins.length > 0 ? 4 : 18;
  const pinTop = cellsEnd + pawRow;
  const maxStem = pins && pins.length > 0 ? Math.max(...pins.map((p) => p.stem)) : -1;
  const H = maxStem >= 0 ? pinTop + maxStem + 32 : cellsEnd + pawRow;
  const x = (b: number) => pad + b * cw;
  const f0 = Math.floor(from / 60);
  return (
    <svg className="clockday-band" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T.bandName[lang]}>
      {Array.from({ length: 25 }, (_, b) => {
        const shown = !only || only.includes(b);
        if (!shown) return <line key={`t${b}`} x1={x(b)} y1={top - 6} x2={x(b)} y2={top} stroke="#8C7B6B" strokeWidth={1.5} />;
        const dim = dimAfter !== undefined && dimAfter !== null && b > 12 && b > dimAfter;
        const ring = outline?.includes(b);
        return (
          <g key={`l${b}`} opacity={dim ? 0.35 : 1}>
            {ring && <rect x={x(b) - 15} y={0} width={30} height={labelPx + 4} rx={8} fill="none" stroke={GOLD} strokeWidth={3} />}
            <text x={x(b)} y={labelPx} textAnchor="middle" fontSize={labelPx} fontWeight={800} fill="#4A2E1F">
              {b}
            </text>
          </g>
        );
      })}
      {Array.from({ length: 24 }, (_, i) => {
        const part = Math.max(0, Math.min(1, (fill - i * 60) / 60));
        const on = i >= f0 && part > 0;
        const litAt = lit ? lit.indexOf(i) : -1;
        return (
          <g key={`c${i}`}>
            <rect x={x(i) + 1} y={top} width={cw - 2} height={cellH} rx={4} fill={PALE} />
            {on &&
              (stagger && !calm ? (
                <motion.rect x={x(i) + 1} y={top} width={(cw - 2) * part} height={cellH} rx={4} fill={skyColor(i)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (i - f0) * 0.08, duration: 0.15 }} />
              ) : (
                <rect x={x(i) + 1} y={top} width={(cw - 2) * part} height={cellH} rx={4} fill={skyColor(i)} />
              ))}
            {litAt >= 0 && (
              <>
                <rect x={x(i) + 1} y={top} width={cw - 2} height={cellH} rx={4} fill={GOLD} fillOpacity={0.55} stroke={GOLD} strokeWidth={3} />
                <text x={x(i) + cw / 2} y={top + cellH / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#4A2E1F">
                  {litAt + 1}
                </text>
              </>
            )}
          </g>
        );
      })}
      {Array.from({ length: 25 }, (_, b) => (
        <line key={`b${b}`} x1={x(b)} y1={top} x2={x(b)} y2={cellsEnd} stroke="#fff" strokeWidth={2} />
      ))}
      {paw !== null && (
        <motion.g initial={false} animate={{ x: x(paw / 60) - 8 }} transition={calm ? { duration: 0 } : { duration: 0.3 }} style={{ y: cellsEnd + 1 }}>
          <Paw size={16} />
        </motion.g>
      )}
      {/* Stems and glows first, every picture after them: a glow never covers a neighbour's picture (7 and 8). */}
      {pins?.map((p) => (
        <g key={`s${p.id}`}>
          <line x1={x(p.h)} y1={cellsEnd} x2={x(p.h)} y2={pinTop + p.stem} stroke="#8C7B6B" strokeWidth={2} />
          {p.glow && <circle cx={x(p.h)} cy={pinTop + p.stem + 15} r={15} fill="#fff" stroke={GOLD} strokeWidth={3} />}
        </g>
      ))}
      {pins?.map((p) => (
        <g key={`p${p.id}`} transform={`translate(${x(p.h) - 14} ${pinTop + p.stem + 1})`}>
          {p.pic}
        </g>
      ))}
    </svg>
  );
}

/** The moment pins on the band; `stems` keep neighbours (7 and 8) apart on two heights. */
export function momentPins(glow: readonly number[], hours: readonly number[] = [7, 8, 15, 18, 20]): Pin[] {
  return MOMENTS.filter((m) => hours.includes(m.h)).map((m) => ({ id: `m${m.h}`, h: m.h, pic: m.pic(28), stem: m.h === 8 ? 22 : 6, glow: glow.includes(m.h) }));
}

/** The Tagesplan: five moments, each with its mini clock and band number once she has turned to it. */
export function Tagesplan({ reached, outline, pulse }: { reached: readonly number[]; outline: readonly number[]; pulse: boolean }) {
  const { calm, lang } = useKitty();
  return (
    <div className="clockday-plan">
      <h3>
        <Txt line={T.tagesplan} />
      </h3>
      {MOMENTS.map((m, i) => {
        const on = reached.includes(m.h);
        const ring = outline.includes(m.h);
        return (
          <div key={m.h} className="clockday-plan-row" data-ring={ring || undefined}>
            <span className="clockday-plan-pic" role="img" aria-label={MOMENT_NAMES[i][lang]}>
              {m.pic(40)}
            </span>
            <span className="clockday-plan-socket">
              {on && (
                <motion.span
                  initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.3, y: -20 }}
                  animate={ring && pulse && !calm ? { opacity: 1, scale: [1, 1.15, 1], y: 0 } : { opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: calm ? 0.2 : 0.5 }}
                >
                  <MiniClock size={44} value={m.h * 60} label={timeLabel(m.h * 60)} />
                </motion.span>
              )}
            </span>
            <span className="clockday-plan-chip">{on ? m.h : ""}</span>
          </div>
        );
      })}
    </div>
  );
}

/** A wrapper the show-me hand taps: the Hint, where the hand must never point at an answer. */
export function GuideHint({ children }: { children: ReactNode }) {
  return (
    <div className="clockday-hint" data-guide="tap">
      {children}
    </div>
  );
}

const LOOK = `
.clockday-board { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.clockday-row { display: grid; grid-template-columns: 164px auto 164px; gap: 8px; align-items: center; justify-items: center; }
.clockday-panel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; min-width: 0; }
.clockday-hint { display: flex; justify-content: center; }
.clockday-hint .pl-hint { font-size: 20px; min-height: 48px; padding: 6px 20px; }
.clockday-acts { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: nowrap; }
.clockday-acts .pl-big { font-size: 22px; min-height: 64px; padding: 8px 22px; }
.clockday-acts .pl-choices { flex-wrap: nowrap; }
.clockday-pip { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 16px; font-weight: 700; }
.clockday-mini { position: relative; display: inline-block; }
.clockday-mini-badge { position: absolute; right: -6px; top: -6px; }
.clockday-plan { width: 164px; padding: 6px 4px; background: var(--card); border-radius: 18px; box-shadow: 0 4px 0 #0001; }
.clockday-plan h3 { margin: 0 0 4px; font-size: 16px; text-align: center; }
.clockday-plan-row { display: grid; grid-template-columns: 44px 48px 44px; align-items: center; justify-items: center; height: 50px; border-radius: 12px; border: 3px solid transparent; }
.clockday-plan-row[data-ring] { border-color: var(--sun); background: #fff8dd; }
.clockday-plan-socket { width: 46px; height: 46px; border: 2px dashed #C9B9A6; border-radius: 50%; display: grid; place-items: center; }
.clockday-plan-chip { min-width: 40px; height: 30px; display: grid; place-items: center; font-size: 18px; font-weight: 800; background: #fff; border-radius: 10px; }
.clockday-prow { grid-template-columns: 176px auto 176px; }
.clockday-panel .pl-big { font-size: 22px; min-height: 64px; padding: 8px 22px; }
.clockday-card { width: 170px; padding: 10px 8px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; font-size: 15px; line-height: 1.25; background: var(--card); border-radius: 22px; box-shadow: 0 4px 0 #0001; }
.clockday-act-pic { position: relative; display: inline-flex; }
.clockday-zz { position: absolute; right: -16px; top: -4px; }
.clockday-act-badge { position: absolute; right: -10px; top: -10px; }
.clockday-chip { min-width: 140px; min-height: 56px; font: inherit; font-size: 19px; font-weight: 700; background: #fff; border: 3px solid #C9B9A6; border-radius: 18px; }
.clockday-chip[aria-pressed="true"] { border-color: #4b58b8; background: #EEF0FF; }
.pl-frame .clockday-chip:focus-visible { outline: 4px solid var(--violet); outline-offset: 3px; }
.clockday-judge .pl-decision { gap: 12px; flex-wrap: nowrap; }
.clockday-judge[data-night] .pl-big:has(.clockday-moon) { outline: 4px solid #4b58b8; outline-offset: 3px; }
.clockday-panel .clockday-keysdone .pl-big { min-width: 140px; }
.clockday-why .pl-why { width: 640px; gap: 10px; }
.clockday-why .pl-why-card { min-height: 0; padding: 8px 12px; font-size: 16px; line-height: 1.25; }
.clockday-sum { display: flex; align-items: center; gap: 10px; font-size: 32px; font-weight: 800; }
.clockday-who { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.clockday-who-col { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.clockday-who-card { width: 280px; height: 230px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 10px; background: var(--card); border-radius: 24px; box-shadow: 0 4px 0 #0001; font-size: 18px; font-weight: 700; }
.clockday-who-col .pl-big { font-size: 22px; min-height: 64px; padding: 6px 22px; }
.clockday-note { width: 140px; height: 56px; display: grid; place-items: center; font-size: 30px; font-weight: 800; background: #FFFBEA; border: 2px solid #E6D3B3; border-radius: 10px; transform: rotate(-3deg); }
.clockday-fold-row { display: flex; align-items: center; gap: 8px; }
.clockday-fold-name { width: 80px; display: flex; flex-direction: column; align-items: center; font-size: 14px; font-weight: 700; }
.clockday-board .pl-piece { padding: 0; border-radius: 10px; }
.clockday-slot.pl-spot { width: 548px; height: 106px; border: 3px dashed #8C7B6B; border-radius: 12px; }
.clockday-picked[data-on] .pl-big { outline: 4px solid #4b58b8; outline-offset: 3px; }
.clockday-maths { display: flex; justify-content: center; gap: 12px; }
.clockday-maths .pl-math { font-size: 26px; padding: 6px 14px; }
`;

export function Look() {
  return (
    <style href="ki-tty-clock-day" precedence="default">
      {LOOK}
    </style>
  );
}
