// Shared parts of this story: the minute chips round the rim (the Minutenkranz), the walk badge, the "?"
// chip, the sweep counter, the hint box that can carry the show-me hand, the layout row and the story CSS.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Hint, angleAt, polar, useKitty } from "../../kit/index.ts";
import type { Bi, ClockAround, ClockLabels, ClockSweep } from "../../kit/index.ts";
import { CHIP_BLUE } from "./art.tsx";
import { T } from "./text.ts";

/** The kitchen clock: face 344 + 48 px each side for the chip ring = a 440 px box. */
export const BIG = { size: 344, margin: 48 } as const;
/** The practice clock: 312 + 44 = a 400 px box (numbers stay tappable from 280). */
export const PRAC = { size: 312, margin: 44 } as const;

export const LABELS: ClockLabels = { face: T.clockLabel, knob: T.knobLabel, number: T.numLabel, valueText: T.timeValue };

/** The value of dial number n (1..12) in the hour that starts at `hour0`: n 12 is the full hour after it. */
export const numberValue = (hour0: number, n: number): number => hour0 + 5 * n;

/**
 * The kit's overlap rule, worked out here so the story knows when the knob covers number n and the hand
 * must point elsewhere (the kit then drops the number's guide). Same geometry as ClockFace: knob at 0.86 R,
 * numbers at 0.70 R, 56 px knob target, 52 px number targets from size 304 (48 below).
 */
export function knobCovers(size: number, value: number, n: number): boolean {
  const R = size / 2;
  const k = polar(0, 0, 0.86 * R, angleAt(value, "long"));
  const p = polar(0, 0, 0.7 * R, n * 30);
  const numPx = size >= 304 ? 52 : 48;
  return Math.hypot(k.x - p.x, k.y - p.y) < numPx / 2 + 28;
}

type SweepOpts = Omit<ClockSweep, "key" | "onDone">;

/**
 * KI-tty's turns of the clock: `start(opts)` sets a sweep with a fresh counter key, cleared in its own
 * onDone. Set the clock's value in the same handler (one update), as the kit README asks.
 */
export function useSweep(first?: SweepOpts) {
  const n = useRef(0);
  const setRef = useRef<(f: (s: ClockSweep | null) => ClockSweep | null) => void>(() => {});
  const make = (o: SweepOpts): ClockSweep => {
    const key = ++n.current;
    return { ...o, key, onDone: () => setRef.current((s) => (s?.key === key ? null : s)) };
  };
  const [sw, setSw] = useState<ClockSweep | null>(() => (first ? make(first) : null));
  setRef.current = setSw;
  return { sw, start: (o: SweepOpts) => setSw(make(o)) };
}

/** One blue chip of the Minutenkranz: pops in (calm: fades in), a soft glow as a help, a flash in a wave. */
export function MinuteChip({ text, size = 40, glow = false, flash }: { text: string; size?: number; glow?: boolean; flash?: number }) {
  const { calm } = useKitty();
  const wave = flash !== undefined && !calm;
  return (
    <motion.span
      className="cm-chip"
      data-glow={glow || undefined}
      data-calm={calm || undefined}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45), background: CHIP_BLUE }}
      initial={calm ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
      animate={wave ? { scale: [1, 1.35, 1], opacity: 1 } : calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={wave ? { delay: flash, duration: 0.35 } : { duration: calm ? 0.15 : 0.25 }}
    >
      {text}
    </motion.span>
  );
}

/**
 * The chips of `nums` (1..12) as ClockFace around items, at the minute 5n of the hour that starts at hour0.
 * `waveKey` restarts the flash wave (100 ms apart).
 */
export function chipItems(
  hour0: number,
  nums: readonly number[],
  o: { size?: number; glow?: (n: number) => boolean; waveKey?: number; text?: (n: number) => string } = {},
): ClockAround[] {
  return nums.map((n, i) => ({
    id: `chip${n}-${o.waveKey ?? 0}`,
    at: hour0 + 5 * n,
    pic: <MinuteChip text={o.text ? o.text(n) : String(5 * n)} size={o.size} glow={o.glow?.(n)} flash={o.waveKey ? i * 0.1 : undefined} />,
  }));
}

export const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const upTo = (n: number): number[] => ALL.filter((x) => x <= n);

/** The walk's count of marks, riding on the chip ring at the hand. */
export function RingBadge({ n }: { n: number }) {
  return <span className="cm-badge">{n}</span>;
}

/** The "?" chip of the claim, and the running count in it. */
export function QChip({ text }: { text: string }) {
  return <span className="cm-q">{text}</span>;
}

/** The gold dot halfway on the short hand's way from the 3 to the 4. */
export function GoldDot() {
  return <span className="cm-dot" />;
}

/** A Hint in a box; `tap` puts the show-me hand on it where no move can be shown (a judgement, a set round). */
export function HintBox({ line, tap = false }: { line: Bi; tap?: boolean }) {
  return (
    <div className="cm-hint" data-guide={tap ? "tap" : undefined}>
      <Hint line={line} />
    </div>
  );
}

/** The clock left, a panel of pictures and controls right. */
export function Row({ clock, panel, width = 190 }: { clock: ReactNode; panel: ReactNode; width?: number }) {
  return (
    <div className="cm-row">
      {clock}
      <div className="cm-panel" style={{ width }}>
        {panel}
      </div>
    </div>
  );
}

/** The time in words on a white card (the quarter step's phrase card, the practice task card). */
export function WordCard({ text, label, big = false }: { text: string; label?: string; big?: boolean }) {
  return (
    <div className="cm-word" data-big={big || undefined} role={label ? "img" : undefined} aria-label={label}>
      {text}
    </div>
  );
}

export function Look() {
  return (
    <style href="ki-tty-clock-minutes" precedence="default">{`
.cm-row { display: flex; align-items: center; justify-content: center; gap: 14px; }
.cm-panel { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; flex: none; }
.cm-pair { display: flex; gap: 14px; justify-content: center; }
.cm-oven { position: relative; width: 150px; height: 170px; flex: none; }
.cm-oven-display { position: absolute; top: 9px; left: 10px; width: 108px; display: flex; justify-content: center; }
.cm-oven-bell { position: absolute; top: -16px; right: -14px; }
.cm-recipe { display: inline-flex; align-items: center; gap: 6px; width: 110px; min-height: 70px; padding: 4px 8px; box-sizing: border-box;
  font-size: 18px; font-weight: 700; line-height: 1.1; background: #fffdf2; border: 2px solid #e6d3b3; border-radius: 10px; rotate: -4deg; }
.cm-chip { display: grid; place-items: center; color: #fff; font-weight: 800; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 2px 0 #0002; }
.cm-chip[data-glow] { animation: cm-glow 1.4s ease-in-out infinite; }
.cm-chip[data-glow][data-calm] { animation: none; outline: 4px solid #f5c542; outline-offset: 1px; }
@keyframes cm-glow { 0%, 100% { box-shadow: 0 0 0 0 #f5c542; } 50% { box-shadow: 0 0 0 7px #f5c542aa; } }
.cm-badge { display: grid; place-items: center; width: 40px; height: 40px; font-size: 20px; font-weight: 800; color: #fff;
  background: var(--violet, #6c7bd9); border-radius: 50%; border: 2px solid #fff; box-shadow: 0 2px 0 #0002; }
.cm-q { display: grid; place-items: center; width: 100%; height: 100%; font-size: 26px; font-weight: 800; color: #4a2e1f;
  border: 4px solid #f5c542; border-radius: 50%; box-sizing: border-box; }
.cm-dot { display: block; width: 14px; height: 14px; border-radius: 50%; background: #f5c542; border: 2px solid #b38a1c; }
.cm-hint .pl-hint { font-size: 21px; }
.cm-word { display: grid; place-items: center; min-width: 180px; min-height: 64px; padding: 6px 12px; box-sizing: border-box;
  font-size: 22px; font-weight: 800; text-align: center; background: #fff; border-radius: 16px; box-shadow: 0 4px 0 #0001; }
.cm-word[data-big] { width: 200px; min-height: 110px; font-size: 26px; }
.cm-word:empty { visibility: hidden; }
.cm-judge { display: flex; gap: 16px; }
.cm-judge .pl-big, .cm-panel .pl-big { min-height: 64px; padding: 10px 26px; font-size: 24px; }
.cm-why .pl-why { grid-template-columns: 1fr; width: 320px; gap: 12px; }
.cm-why .pl-why-card { min-height: 88px; padding: 12px 16px; font-size: 19px; }
.cm-left { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.cm-stack .pl-choices { flex-direction: column; width: 150px; }
.cm-stack .pl-choice { width: 150px; }
.cm-phone { display: flex; align-items: center; gap: 8px; min-width: 170px; min-height: 56px; padding: 4px 10px; box-sizing: border-box;
  background: #fff; border-radius: 14px; box-shadow: 0 4px 0 #0001; }
.cm-phone-text { font-size: 28px; font-weight: 800; }
.cm-who { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.cm-ex { display: flex; align-items: center; justify-content: center; gap: 14px; }
.cm-ex-mid { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.cm-mini { display: flex; align-items: center; gap: 12px; }
.cm-mini-label { font-size: 22px; font-weight: 800; }
.cm-idea { display: flex; align-items: center; justify-content: center; gap: 22px; }
.cm-idea-minis { display: flex; flex-direction: column; gap: 22px; }
.cm-title-pics { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.cm-title-oma { display: flex; align-items: flex-end; gap: 8px; }
`}</style>
  );
}
