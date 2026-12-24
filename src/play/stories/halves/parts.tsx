// Pictures, the shrinking strip and the number line for the halves story.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Txt, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { T } from "./text.ts";

/** The part of a row still in play, both ends included (1-based). */
export interface Span {
  readonly lo: number;
  readonly hi: number;
}
export const size = (s: Span): number => s.hi - s.lo + 1;
export const last = (steps: readonly Span[]): Span => steps[steps.length - 1] ?? { lo: 1, hi: 1 };

/** The spans a middle cut walks through when hunting `at` in 1..n. */
export function halving(n: number, at: number): Span[] {
  const out: Span[] = [{ lo: 1, hi: n }];
  let lo = 1;
  let hi = n;
  while (lo < hi) {
    const g = Math.floor((lo + hi) / 2);
    if (at <= g) hi = g;
    else lo = g + 1;
    out.push({ lo, hi });
  }
  return out;
}

export type ShedState = "closed" | "open" | "found";

/** A garden shed with a red roof. Open shows the dark inside; found has KI-tty peeking out. */
export function ShedSvg({ w = 48, state = "closed" }: { w?: number; state?: ShedState }) {
  return (
    <svg width={w} height={w * 1.15} viewBox="0 0 40 46" aria-hidden="true">
      <rect x="5" y="17" width="30" height="27" rx="2" fill="#D9A066" stroke="#8C5A2B" strokeWidth="2" />
      <path d="M1 19 L20 3 L39 19 Z" fill="#C0533B" stroke="#8E3A28" strokeWidth="2" strokeLinejoin="round" />
      {state === "closed" ? (
        <>
          <rect x="13" y="25" width="14" height="19" rx="1.5" fill="#A86B3C" stroke="#7A4A24" strokeWidth="1.5" />
          <circle cx="24" cy="35" r="1.6" fill="#F4D35E" />
        </>
      ) : (
        <>
          <rect x="13" y="25" width="14" height="19" fill="#3B2A1C" />
          <path d="M13 25 L7 27 L7 44 L13 44 Z" fill="#A86B3C" stroke="#7A4A24" strokeWidth="1.2" />
          {state === "found" && (
            <g>
              <path d="M14 34 L15 28 L19 32 Z M26 34 L25 28 L21 32 Z" fill="#F28C28" />
              <circle cx="20" cy="37" r="6" fill="#F28C28" />
              <circle cx="17.8" cy="36" r="1" fill="#222" />
              <circle cx="22.2" cy="36" r="1" fill="#222" />
              <path d="M18.5 39 Q20 40.2 21.5 39" stroke="#222" strokeWidth="0.8" fill="none" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}

/** A short picket fence, `h` tall. `ghost` is the dashed outline that marks a free gap. */
export function FenceSvg({ h = 64, ghost = false }: { h?: number; ghost?: boolean }) {
  const fill = ghost ? "none" : "#F3E3C3";
  const stroke = ghost ? "#a99f8f" : "#9C7A4A";
  const dash = ghost ? "3 3" : undefined;
  return (
    <svg width={(h * 24) / 64} height={h} viewBox="0 0 24 64" aria-hidden="true">
      <rect x="0" y="22" width="24" height="5" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" strokeDasharray={dash} />
      <rect x="0" y="44" width="24" height="5" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" strokeDasharray={dash} />
      {[1.5, 9.5, 17.5].map((x) => (
        <path key={x} d={`M${x} 63 V10 L${x + 2.5} 4 L${x + 5} 10 V63 Z`} fill={fill} stroke={stroke} strokeWidth="1.5" strokeDasharray={dash} />
      ))}
    </svg>
  );
}

export function KeySvg({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="9" cy="16" r="6" fill="none" stroke="#D4A017" strokeWidth="3.5" />
      <path d="M15 16 H29 M24 16 V21 M28 16 V20" stroke="#D4A017" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function DictSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="7" y="4" width="30" height="40" rx="3" fill="#6C7BD9" stroke="#46519E" strokeWidth="2" />
      <rect x="36" y="8" width="7" height="8" rx="1.5" fill="#F4B942" />
      <rect x="36" y="20" width="7" height="8" rx="1.5" fill="#2EC4B6" />
      <rect x="36" y="32" width="7" height="8" rx="1.5" fill="#FF7A6B" />
      <text x="22" y="29" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">
        A Z
      </text>
    </svg>
  );
}

export function BookSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="12" width="40" height="26" rx="3" fill="#C0533B" stroke="#8E3A28" strokeWidth="2" />
      <rect x="8" y="16" width="34" height="18" fill="#FFF8EA" />
      {[19, 23, 27, 31].map((y) => (
        <path key={y} d={`M8 ${y} H42`} stroke="#E3D6BE" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

export function GuessSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="19" fill="#F4B942" stroke="#C98F12" strokeWidth="2.5" />
      <text x="24" y="32" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">
        ?
      </text>
    </svg>
  );
}

export function ComputerSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="6" width="40" height="28" rx="4" fill="#3E4A5C" />
      <rect x="8" y="10" width="32" height="20" rx="2" fill="#BFE9E4" />
      {[14, 19, 24].map((y) => (
        <path key={y} d={`M12 ${y} H${y === 19 ? 34 : 28}`} stroke="#2EC4B6" strokeWidth="2.5" strokeLinecap="round" />
      ))}
      <path d="M20 34 L18 42 H30 L28 34 Z" fill="#59677D" />
    </svg>
  );
}

/** An open book, the page number large on the right page; "?" while it is shut. */
export function OpenBookSvg({ page }: { page: number | null }) {
  return (
    <svg width={220} height={128} viewBox="0 0 220 128" aria-hidden="true">
      <path d="M110 20 C80 8 40 8 8 16 V116 C40 108 80 108 110 120 Z" fill="#fff" stroke="#8C6A45" strokeWidth="3" />
      <path d="M110 20 C140 8 180 8 212 16 V116 C180 108 140 108 110 120 Z" fill="#FFFAF0" stroke="#8C6A45" strokeWidth="3" />
      {[40, 56, 72, 88].map((y) => (
        <path key={y} d={`M24 ${y} H94`} stroke="#E3D6BE" strokeWidth="3" strokeLinecap="round" />
      ))}
      <text x="162" y="82" textAnchor="middle" fontSize="44" fontWeight="800" fill="#46519E">
        {page ?? "?"}
      </text>
    </svg>
  );
}

/** A small bar of `total` cells with the kept span coloured. */
function Thumb({ total, span }: { total: number; span: Span }) {
  if (total <= 32) {
    return (
      <svg viewBox={`0 0 ${total} 6`} preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <rect key={i} x={i + 0.12} y="0" width="0.76" height="6" fill={i + 1 >= span.lo && i + 1 <= span.hi ? "#2EC4B6" : "#E3DDD2"} />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox={`0 0 ${total} 6`} preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="0" width={total} height="6" fill="#E3DDD2" />
      <rect x={span.lo - 1} y="0" width={Math.max(0.8, size(span))} height="6" fill="#2EC4B6" />
    </svg>
  );
}

/** The row after each cut, left to right, with how many are left. `shown` reveals only the first ones. */
export function Strip({ total, steps, shown, caption }: { total: number; steps: readonly Span[]; shown?: number; caption?: Bi }) {
  const k = useKitty();
  const list = shown === undefined ? steps : steps.slice(0, shown);
  return (
    <div className="hv-strip" role="img" aria-label={`${k.t(T.stripLabel)}: ${list.map(size).join(", ")}`}>
      {list.map((s, i) => (
        <motion.span key={i} className="hv-cell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
          {i > 0 && (
            <span className="hv-arrow" aria-hidden="true">
              ›
            </span>
          )}
          <span className="hv-thumb">
            <Thumb total={total} span={s} />
            <b>{size(s)}</b>
          </span>
        </motion.span>
      ))}
      {caption && (
        <span className="hv-caption">
          <Txt line={caption} />
        </span>
      )}
    </div>
  );
}

export interface Mark {
  readonly v: number;
  readonly dir: "up" | "down" | "hit";
}

/** 1..total as a line; the span still in play is coloured, earlier guesses sit on it as dots. */
export function NumberLine({ total, span, marks = [], label }: { total: number; span: Span; marks?: readonly Mark[]; label: Bi }) {
  const k = useKitty();
  const W = 800;
  const P = 24;
  const unit = (W - 2 * P) / total;
  const cx = (v: number) => P + (v - 0.5) * unit;
  const step = total === 64 ? 8 : 10;
  const ticks = [1, ...Array.from({ length: Math.floor(total / step) }, (_, i) => (i + 1) * step)];
  return (
    <svg className="hv-line" viewBox={`0 0 ${W} 92`} role="img" aria-label={k.t(label)}>
      <rect x={P} y={44} width={W - 2 * P} height={12} rx={6} fill="#E9E2D6" />
      <rect
        x={P + (span.lo - 1) * unit}
        y={40}
        width={Math.max(6, size(span) * unit)}
        height={20}
        rx={8}
        fill="#2EC4B6"
        className={k.calm ? undefined : "hv-range"}
      />
      {ticks.map((t) => (
        <g key={t}>
          <path d={`M${cx(t)} 60 V66`} stroke="#8a8170" strokeWidth="2" />
          <text x={cx(t)} y={84} textAnchor="middle" fontSize="17" fill="#5b5245">
            {t}
          </text>
        </g>
      ))}
      {marks.map((m, i) => {
        const fill = m.dir === "hit" ? "#F4B942" : "#6C7BD9";
        return (
          <g key={i} opacity={i === marks.length - 1 ? 1 : 0.55}>
            <circle cx={cx(m.v)} cy={50} r={7} fill={fill} stroke="#fff" strokeWidth="2" />
            <text x={cx(m.v)} y={30} textAnchor="middle" fontSize="18" fontWeight="700" fill={fill}>
              {m.v}
              {m.dir === "up" ? " ›" : m.dir === "down" ? " ‹" : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const LOOK = `
.hv-tap { display: inline-flex; }
.hv-top { display: flex; align-items: center; justify-content: center; gap: 18px; min-height: 84px; }
.hv-who { display: flex; flex-direction: column; align-items: center; font-size: 14px; }
.hv-who-pic { display: flex; align-items: flex-end; }
.hv-fencebox { display: grid; place-items: center; width: 84px; height: 84px; flex: none; background: #f3ede3; border-radius: 18px; }
.hv-piece { display: grid; place-items: center; width: 64px; height: 76px; }
.hv-strip { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 4px; flex: 1; max-width: 640px; min-height: 40px; }
.hv-cell { display: inline-flex; align-items: center; gap: 4px; }
.hv-thumb { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 64px; font-size: 15px; }
.hv-thumb svg { display: block; width: 100%; height: 12px; border-radius: 3px; }
.hv-arrow { color: #8a8170; font-size: 20px; }
.hv-caption { flex-basis: 100%; text-align: center; font-size: 17px; }
.hv-yard { display: flex; flex-direction: column; align-items: center; }
.hv-row { position: relative; display: flex; align-items: flex-end; }
.hv-shed { display: flex; flex-direction: column; align-items: center; padding: 0; font: inherit; color: inherit; background: none; border: 0; transition: opacity 0.5s; }
.hv-shed[data-out="true"] { opacity: 0.12; }
button.hv-shed { position: relative; z-index: 1; min-height: 48px; cursor: pointer; border-radius: 10px; background: #fff3c4; box-shadow: 0 0 0 3px #f4b942; }
button.hv-shed:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.hv-num { color: #6b5f4f; line-height: 1.1; }
.hv-grass { height: 8px; background: #9BD17A; border-radius: 4px; }
.hv-track { position: relative; margin-top: 4px; }
.hv-gap { display: grid; place-items: center; padding: 0; border-radius: 12px; }
.hv-lead { position: absolute; width: 2px; margin-left: -1px; background: #c9bfae; pointer-events: none; }
.hv-lead::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 12px; background: #6b5f4f; }
.hv-gap:focus-visible + .hv-lead, .hv-gap.is-ready + .hv-lead, .hv-lead.is-over { width: 4px; margin-left: -2px; background: var(--violet, #6c7bd9); }
.hv-gap:focus-visible + .hv-lead::before, .hv-gap.is-ready + .hv-lead::before, .hv-lead.is-over::before { background: var(--violet, #6c7bd9); }
.hv-placed { position: absolute; bottom: 14px; pointer-events: none; }
.hv-board { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.hv-line-row { display: flex; align-items: center; gap: 14px; width: 100%; justify-content: center; }
.hv-label { display: flex; align-items: center; gap: 6px; min-width: 130px; font-size: 18px; font-weight: 700; }
.hv-claim { padding: 8px 18px; font-size: 24px; font-weight: 800; background: #fff3c4; border: 3px solid #f4b942; border-radius: 18px; }
.hv-idea { padding: 10px 22px; font-size: 24px; font-weight: 800; text-align: center; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 20px; }
.hv-uses { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.hv-use { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 150px; padding: 8px; font-size: 16px; text-align: center; background: #fff; border-radius: 16px; box-shadow: 0 2px 0 #0000001a; }
.hv-million { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px 6px; max-width: 820px; font-size: 14px; color: #4d4538; }
.hv-million b { font-size: 16px; }
.hv-line { display: block; width: min(100%, 800px); height: auto; }
.hv-range { transition: x 0.5s, width 0.5s; }
.hv-calm .hv-range { transition: none; }
.hv-bookrow { display: flex; align-items: center; justify-content: center; gap: 24px; }
.hv-goal { padding: 8px 16px; font-size: 20px; font-weight: 700; background: #fff3c4; border-radius: 16px; }
.hv-pick { display: flex; align-items: center; justify-content: center; gap: 12px; }
.hv-step { min-width: 52px; min-height: 52px; font: inherit; font-size: 28px; font-weight: 700; background: #fff; border: 3px solid #e8d9bf; border-radius: 16px; cursor: pointer; }
.hv-step:focus-visible, .hv-slider:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.hv-big { min-width: 86px; font-size: 44px; font-weight: 800; text-align: center; color: #46519E; }
.hv-slider { width: 420px; height: 52px; margin: 0; background: transparent; -webkit-appearance: none; appearance: none; cursor: pointer; }
.hv-slider::-webkit-slider-runnable-track { height: 14px; background: #e9e2d6; border-radius: 7px; }
.hv-slider::-webkit-slider-thumb { width: 48px; height: 48px; margin-top: -17px; background: #6C7BD9; border: 4px solid #fff; border-radius: 50%; box-shadow: 0 2px 0 #0003; -webkit-appearance: none; appearance: none; }
.hv-slider::-moz-range-track { height: 14px; background: #e9e2d6; border-radius: 7px; }
.hv-slider::-moz-range-thumb { box-sizing: border-box; width: 48px; height: 48px; background: #6C7BD9; border: 4px solid #fff; border-radius: 50%; }
.hv-guess { display: flex; align-items: center; gap: 12px; padding: 6px 18px; font-size: 20px; background: #fff; border-radius: 18px; box-shadow: 0 2px 0 #0000001a; }
`;

/**
 * Marks the one button to click next for the show-me hand (BigButton takes no data attributes). `on={false}`
 * keeps the wrapper but drops the mark, so the button inside is not remounted and keeps her focus.
 */
export function Tap({ children, on = true }: { children: ReactNode; on?: boolean }) {
  return (
    <span className="hv-tap" data-guide={on ? "tap" : undefined}>
      {children}
    </span>
  );
}
