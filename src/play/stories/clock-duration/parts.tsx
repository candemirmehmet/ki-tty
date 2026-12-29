// The clock board shared by bake, claim, split, the examples and the practice: the live value of the
// clock, the time line, the sum strip, the chips and the layout.
import { motion } from "motion/react";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { DigitalClock, GOLD, Hint, TurnButton, nudgeWatch, sfx, useClockShown, useKitty, useWatching } from "../../kit/index.ts";
import type { Bi, ClockAround, ClockLabels } from "../../kit/index.ts";
import { GoalFlag, INK } from "./art.tsx";
import { T, digital, durShort, timeSaid } from "./text.ts";

// ---------------------------------------------------------------------------------------------------
// The value as drawn. The story's value jumps to the end of a sweep at once; the rider, the readout and
// the countdown chip follow the drawn hand instead, through this small store fed from inside the face.

export interface Live {
  get(): number;
  set(v: number): void;
  subscribe(f: () => void): () => void;
}

export function useLiveStore(initial: number): Live {
  const [live] = useState<Live>(() => {
    let v = initial;
    const subs = new Set<() => void>();
    return {
      get: () => v,
      set(n) {
        if (n === v) return;
        v = n;
        subs.forEach((f) => f());
      },
      subscribe(f) {
        subs.add(f);
        return () => {
          subs.delete(f);
        };
      },
    };
  });
  return live;
}

export function useLive(live: Live): number {
  return useSyncExternalStore(live.subscribe, live.get);
}

/** Put inside a ClockFace: feeds the drawn value into the store. */
export function Feed({ live }: { live: Live }) {
  const shown = useClockShown();
  useLayoutEffect(() => live.set(shown), [shown, live]);
  return null;
}

export const CLOCK_LABELS: ClockLabels = {
  face: T.ariaClock,
  knob: T.ariaYelkovan,
  valueText: timeSaid,
  number: T.ariaNumber,
  short: T.ariaAkrep,
  long: T.ariaLong,
};

/** The main face: 304 px with an 8 px margin, a 320 px box. */
export const FACE = { size: 304, margin: 8 } as const;

/** The goal flag on the rim at minute `at`; `wiggle` changes when she runs into it (calm: a gold outline). */
export function goalAround(at: number, wiggle: number, calm: boolean, icon?: ReactNode): ClockAround {
  return {
    id: "goal",
    at,
    r: 1.02,
    size: 34,
    pic: (
      <motion.span
        key={wiggle}
        style={{ display: "block", transformOrigin: "20% 90%" }}
        animate={wiggle > 0 && !calm ? { rotate: [0, -16, 14, -8, 0] } : { rotate: 0 }}
        transition={{ duration: 0.5 }}
      >
        <GoalFlag icon={icon} gold={wiggle > 0 && calm} />
      </motion.span>
    ),
  };
}

// ---------------------------------------------------------------------------------------------------
// Time line

/**
 * x of a time on a line from `from` to `to`, `width` px. Every interval between two marks is at least
 * minW px wide; the others share the rest in proportion, so a 5 minute rest stays tappable and readable.
 */
export function lineScale(from: number, to: number, marks: readonly number[], width: number, minW: number): (t: number) => number {
  const pts = [...new Set([from, to, ...marks.filter((m) => m > from && m < to)])].sort((a, b) => a - b);
  const lens = pts.slice(1).map((p, i) => p - pts[i]);
  const fixed = lens.map(() => false);
  let k = width / (to - from);
  for (let it = 0; it <= lens.length; it++) {
    const freeLen = lens.reduce((s, l, i) => s + (fixed[i] ? 0 : l), 0);
    const nFixed = fixed.filter(Boolean).length;
    if (freeLen <= 0) break;
    k = (width - nFixed * minW) / freeLen;
    let changed = false;
    lens.forEach((l, i) => {
      if (!fixed[i] && l * k < minW) {
        fixed[i] = true;
        changed = true;
      }
    });
    if (!changed) break;
  }
  if (k <= 0) return (t) => ((t - from) / (to - from)) * width;
  const xs = [0];
  lens.forEach((l, i) => xs.push(xs[i] + (fixed[i] ? minW : l * k)));
  return (t) => {
    if (t <= pts[0]) return 0;
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i]) return xs[i - 1] + ((t - pts[i - 1]) / (pts[i] - pts[i - 1])) * (xs[i] - xs[i - 1]);
    }
    return xs[xs.length - 1];
  };
}

export interface TLSeg {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly color: string;
  readonly label?: Bi;
  readonly look?: "solid" | "hatch" | "dashed" | "ghost";
  /** A gold outline; the number is its place in a row that lights one after the other. */
  readonly glow?: number | null;
  /** Thin lines inside the segment (two hour blocks in one piece). */
  readonly dividers?: readonly number[];
  /** layoutId: the label flies in from the clock's slice dot with the same id. */
  readonly fly?: string;
  readonly tap?: { readonly label: Bi; readonly onTap: () => void; readonly guide?: boolean };
}

export interface TLFlag {
  readonly id: string;
  readonly at: number;
  readonly label?: string;
  readonly icon?: ReactNode;
  /** A full hour: a taller pole and a bold label. */
  readonly tall?: boolean;
  /** Pops in (calm: fades). */
  readonly pop?: boolean;
  readonly glow?: boolean;
}

export interface TimeLineProps {
  readonly from: number;
  readonly to: number;
  /** Times that split the scale (every segment end), fixed for a whole round so nothing shifts. */
  readonly marks?: readonly number[];
  readonly look?: "plain" | "ticks" | "rails";
  readonly flags?: readonly TLFlag[];
  readonly segs?: readonly TLSeg[];
  readonly rider?: { readonly pic: ReactNode; readonly w: number; readonly live: Live; readonly glow?: boolean };
  readonly compact?: boolean;
  readonly minW?: number;
}

const LINE_W = 620;
const PAD = 14;

export function TimeLine({ from, to, marks = [], look = "plain", flags = [], segs = [], rider, compact = false, minW = 56 }: TimeLineProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const x = lineScale(from, to, marks, LINE_W, minW);
  const g = compact ? { flagH: 26, trackY: 30, trackH: 40, labY: 74, h: 100, font: 16 } : { flagH: 34, trackY: 38, trackH: 44, labY: 86, h: 128, font: 18 };
  const ticks: number[] = [];
  if (look === "ticks") for (let t = from + 5; t < to; t += 5) ticks.push(t);
  return (
    <div className="cd-line" data-look={look} role="img" aria-label={T.ariaLine[lang]} style={{ height: g.h, width: LINE_W + 2 * PAD }}>
      <div className="cd-track" style={{ left: PAD, top: g.trackY, width: LINE_W, height: g.trackH }}>
        {ticks.map((t) => (
          <span key={t} className="cd-tick" style={{ left: x(t) }} />
        ))}
        {segs.map((s) => {
          const l = x(s.from);
          const w = Math.max(2, x(s.to) - l);
          const lookS = s.look ?? "solid";
          const bg =
            lookS === "hatch"
              ? `repeating-linear-gradient(45deg, ${s.color} 0 6px, #ffffff99 6px 12px)`
              : lookS === "solid"
                ? s.color
                : lookS === "ghost"
                  ? "#e9e9f0aa"
                  : "#ffffffaa";
          const border = lookS === "ghost" ? "3px dashed #a4a3b8" : lookS === "dashed" ? `3px dashed ${s.color}` : `2px solid ${INK}33`;
          const glowOn = s.glow !== undefined && s.glow !== null;
          return (
            <motion.div
              key={s.id}
              className="cd-seg"
              style={{ left: l, width: w, background: bg, border }}
              initial={calm ? { opacity: 0 } : { opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: calm ? 0.2 : 0.35 }}
            >
              {s.dividers?.map((d) => (
                <span key={d} className="cd-divider" style={{ left: x(d) - l - 1 }} />
              ))}
              {glowOn && (
                <motion.span
                  className="cd-seg-glow"
                  style={{ boxShadow: `0 0 0 4px ${GOLD}, 0 0 14px 4px ${GOLD}aa` }}
                  initial={{ opacity: calm ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  transition={calm ? { duration: 0 } : { delay: (s.glow ?? 0) * 0.3, duration: 0.2 }}
                />
              )}
            </motion.div>
          );
        })}
        {rider && <Rider x={x} from={from} to={to} {...rider} trackH={g.trackH} />}
      </div>

      {flags.map((f) => {
        const fx = PAD + x(f.at);
        return (
          <motion.div
            key={f.id}
            className="cd-flag"
            data-tall={f.tall || undefined}
            data-glow={f.glow || undefined}
            style={{ left: fx, height: g.trackY + g.trackH, fontSize: g.font }}
            initial={f.pop ? (calm ? { opacity: 0 } : { opacity: 0, scale: 0.3 }) : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={calm ? { duration: 0.2 } : { type: "spring", stiffness: 300, damping: 15 }}
          >
            <span className="cd-flag-head">
              {f.icon}
              {f.label && <span className="cd-flag-label">{f.label}</span>}
            </span>
            <span className="cd-flag-pole" />
          </motion.div>
        );
      })}

      {segs.map((s) =>
        s.label ? (
          <motion.span
            key={`l${s.id}`}
            layoutId={calm ? undefined : s.fly}
            className="cd-seg-label"
            data-ghost={s.look === "ghost" || undefined}
            style={{ left: PAD + (x(s.from) + x(s.to)) / 2, top: g.labY, fontSize: g.font, borderColor: s.look === "ghost" ? "#a4a3b8" : s.color }}
            initial={calm ? { opacity: 0 } : s.fly ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {s.label[lang]}
          </motion.span>
        ) : null,
      )}

      {segs.map((s, i) => {
        if (!s.tap) return null;
        const tap = s.tap;
        const mid = PAD + (x(s.from) + x(s.to)) / 2;
        const w = Math.max(64, x(s.to) - x(s.from));
        return (
          <button
            key={`t${s.id}`}
            type="button"
            className="cd-seg-tap"
            aria-label={tap.label[lang]}
            aria-disabled={watching}
            data-guide={tap.guide ? "tap" : undefined}
            data-pop=""
            style={{ left: mid - w / 2, top: g.trackY - 6, width: w, height: 56, zIndex: 2 + i }}
            onClick={() => {
              if (watching) {
                nudgeWatch();
                return;
              }
              sfx.tap();
              tap.onTap();
            }}
          />
        );
      })}
    </div>
  );
}

function Rider({ x, from, to, pic, w, live, trackH, glow }: { x: (t: number) => number; from: number; to: number; pic: ReactNode; w: number; live: Live; trackH: number; glow?: boolean }) {
  const v = useLive(live);
  const at = Math.min(to, Math.max(from, v));
  return (
    <span className="cd-rider" data-glow={glow || undefined} style={{ left: x(at) - w / 2, bottom: trackH * 0.25, width: w }}>
      {pic}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------------
// Sum strip, chips, readout, the round button, the layout

export interface SumPart {
  readonly id: string;
  readonly min: number;
  readonly color: string;
}

/** The parts in their colours with "+" and "=", and the total on a white chip. */
export function SumStrip({ parts, total }: { parts: readonly SumPart[]; total: number }) {
  const { lang, calm } = useKitty();
  const items: ReactNode[] = [];
  parts.forEach((p, i) => {
    if (i > 0)
      items.push(
        <span key={`op${i}`} className="cd-sum-op">
          +
        </span>,
      );
    items.push(
      <motion.span
        key={p.id}
        className="cd-sum-chip"
        style={{ background: p.color }}
        initial={calm ? { opacity: 0 } : { opacity: 0, y: -40, scale: 0.6 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={calm ? { duration: 0.2 } : { delay: i * 0.12, type: "spring", stiffness: 300, damping: 18 }}
      >
        {durShort(p.min)[lang]}
      </motion.span>,
    );
  });
  return (
    <div className="cd-sum" aria-label={`${parts.map((p) => durShort(p.min)[lang]).join(" + ")} = ${durShort(total)[lang]}`} role="img">
      {items}
      <span className="cd-sum-op">=</span>
      <motion.span
        className="cd-sum-chip cd-sum-total"
        initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={calm ? { duration: 0.2 } : { delay: parts.length * 0.12 + 0.1, type: "spring", stiffness: 300, damping: 14 }}
      >
        {durShort(total)[lang]}
      </motion.span>
    </div>
  );
}

/** A time chip: a small label over the digits, an optional picture. */
export function TimeChip({ label, time, icon }: { label: Bi; time: number; icon?: ReactNode }) {
  const { lang } = useKitty();
  return (
    <div className="cd-chip">
      {icon && <span className="cd-chip-icon">{icon}</span>}
      <span className="cd-chip-text">
        <span className="cd-chip-label">{label[lang]}</span>
        <span className="cd-chip-time">{digital(time)}</span>
      </span>
    </div>
  );
}

/**
 * The duration chip of the "when does it end" rounds. What is left shows only while the hand stands where the
 * last piece landed (`reached`): between landings the line is blank, so it never shows a remaining time that is
 * false and never does the adding for her. Past the end it says how far, live; "fertig" only once the rest
 * piece landed, so pPast's "turn back until it says fertig" holds.
 */
export function DurChip({ d, end, reached, live }: { d: number; end: number; reached: number; live: Live }) {
  const { lang } = useKitty();
  const v = useLive(live);
  // Whole minutes past the end; a fraction of a minute on the way to the end is not "too far".
  const over = -(Math.ceil(end - v) || 0);
  const state = over > 0 ? "over" : reached >= end ? "done" : Math.abs(v - reached) < 0.5 ? "left" : "blank";
  return (
    <div className="cd-chip" data-wide="">
      <span className="cd-chip-text">
        <span className="cd-chip-label">{T.chipDur[lang]}</span>
        <span className="cd-chip-time cd-chip-dur">{durShort(d)[lang]}</span>
        <span className="cd-chip-left" data-done={state === "done" || undefined} data-over={state === "over" || undefined} data-blank={state === "blank" || undefined}>
          {state === "over" ? T.chipOver(over)[lang] : state === "done" ? T.chipDone[lang] : state === "left" ? T.chipLeft(end - reached)[lang] : "\u00a0"}
        </span>
      </span>
    </div>
  );
}

/** The live digital readout; `hidden` shows '--:--'. */
export function Readout({ live, hidden = false, fixed }: { live: Live; hidden?: boolean; fixed?: number }) {
  const v = Math.round(useLive(live));
  const shown = hidden ? null : (fixed ?? v);
  return <DigitalClock value={shown} label={shown === null ? T.ariaClock : timeSaid(shown)} height={72} />;
}

/** One whole round forward: the round arrow over '+1 Std.'. */
export function HourButton({ onPress, guide = false, disabled = false }: { onPress: () => void; guide?: boolean; disabled?: boolean }) {
  return <TurnButton label={T.ariaRoundStep} caption={T.roundStep} icon="round" size={56} onPress={onPress} guide={guide} disabled={disabled} />;
}

/** A Hint the show-me hand may point at (a click on it reads it again). */
export function HintTap({ line, guide = false }: { line: Bi; guide?: boolean }) {
  return (
    <span className="cd-hint" data-guide={guide ? "tap" : undefined}>
      <Hint line={line} />
    </span>
  );
}

export function Board({
  clock,
  card,
  chips,
  readout,
  round,
  line,
  bottom,
  hint,
  practice = false,
}: {
  clock: ReactNode;
  card: ReactNode;
  chips: ReactNode;
  readout: ReactNode;
  round?: ReactNode;
  line: ReactNode;
  bottom?: ReactNode;
  hint?: ReactNode;
  practice?: boolean;
}) {
  return (
    <div className="cd-board" data-practice={practice || undefined}>
      <div className="cd-clockbox">{clock}</div>
      <div className="cd-side">
        {card}
        <div className="cd-chips">{chips}</div>
        <div className="cd-readrow">
          {readout}
          {round}
        </div>
      </div>
      <div className="cd-linebox">{line}</div>
      {hint && <div className="cd-hintbox">{hint}</div>}
      <div className="cd-bottom">{bottom}</div>
      <ClockDurationStyle />
    </div>
  );
}

/** The story's CSS, once per page. */
export function ClockDurationStyle() {
  return (
    <style href="ki-tty-clock-duration" precedence="default">{`
.cd-board { position: relative; width: 648px; height: 548px; margin: 0 auto; flex: none; }
.cd-board[data-practice] { height: 556px; }
.cd-clockbox { position: absolute; left: 6px; top: 8px; }
.cd-clockbox .pl-clock-tag { white-space: normal; width: max-content; max-width: 150px; text-align: center; line-height: 1.15; }
.cd-side { position: absolute; left: 340px; top: 8px; width: 304px; display: flex; flex-direction: column; gap: 12px; }
.cd-scene { position: relative; width: 300px; height: 164px; display: flex; align-items: flex-end; justify-content: center; gap: 10px; overflow: hidden; background: #fff; border-radius: 22px; box-shadow: 0 6px 0 #0001; }
.cd-chips { display: flex; gap: 12px; height: 56px; }
.cd-chip { display: flex; align-items: center; justify-content: center; gap: 6px; width: 144px; height: 56px; background: #fff; border-radius: 16px; box-shadow: 0 4px 0 #0001; }
.cd-chip[data-wide] { width: 300px; }
.cd-chip-text { display: flex; flex-direction: column; align-items: center; line-height: 1.05; }
.cd-chip-label { font-size: 15px; font-weight: 700; color: #6b6a85; }
.cd-chip-time { font-size: 24px; font-weight: 800; }
.cd-chip-dur { font-size: 20px; }
.cd-chip-left { font-size: 15px; font-weight: 700; color: #4b58b8; }
.cd-chip-left[data-done] { color: #1E9E92; }
.cd-chip-left[data-over] { color: #b4532a; }
.cd-chip-left[data-blank] { visibility: hidden; }
.cd-readrow { display: flex; align-items: center; justify-content: space-between; height: 76px; }
.cd-linebox { position: absolute; left: 0; top: 340px; width: 648px; }
.cd-board[data-practice] .cd-linebox { top: 336px; }
.cd-hintbox { position: absolute; left: 10px; right: 10px; top: 444px; display: flex; justify-content: center; }
.cd-hintbox .pl-hint { font-size: 20px; padding: 8px 18px; }
.cd-bottom { position: absolute; left: 0; right: 0; top: 480px; height: 68px; display: flex; justify-content: center; align-items: center; gap: 14px; }
.cd-board[data-practice] .cd-bottom { top: 498px; height: 58px; }
.cd-line { position: relative; }
.cd-track { position: absolute; border-radius: 12px; }
.cd-line[data-look="plain"] .cd-track, .cd-line[data-look="ticks"] .cd-track { background: #fff8ec; box-shadow: inset 0 0 0 2px #e6d3b3; }
.cd-line[data-look="rails"] .cd-track {
  background:
    linear-gradient(#8a7a6a, #8a7a6a) 0 18% / 100% 4px no-repeat,
    linear-gradient(#8a7a6a, #8a7a6a) 0 82% / 100% 4px no-repeat,
    repeating-linear-gradient(90deg, #c9a77c 0 8px, transparent 8px 22px) 0 10% / 100% 80% no-repeat;
}
.cd-tick { position: absolute; bottom: 0; width: 2px; height: 10px; margin-left: -1px; background: #cdbfae; }
.cd-seg { position: absolute; top: 6px; bottom: 6px; box-sizing: border-box; border-radius: 8px; transform-origin: 50% 50%; }
.cd-line[data-look="rails"] .cd-seg { opacity: 0.88; }
.cd-divider { position: absolute; top: 2px; bottom: 2px; width: 3px; background: #ffffffcc; border-radius: 2px; }
.cd-seg-glow { position: absolute; inset: -3px; border-radius: 10px; pointer-events: none; }
.cd-seg-label { position: absolute; translate: -50% 0; padding: 0 8px; font-weight: 800; white-space: nowrap; background: #fff; border: 3px solid; border-radius: 999px; line-height: 1.25; }
.cd-seg-label[data-ghost] { color: #8a89a3; border-style: dashed; }
.cd-seg-tap { position: absolute; box-sizing: border-box; padding: 0; border: 0; border-radius: 12px; background: transparent; cursor: pointer; }
.cd-seg-tap:not([aria-disabled="true"]) { border: 3px solid #0000002e; background: #ffffff33; }
@media (hover: hover) { .cd-seg-tap:hover:not([aria-disabled="true"]) { background: #ffffff66; } }
.cd-seg-tap:focus-visible { outline: 4px solid var(--violet); outline-offset: 2px; }
.cd-seg-tap[aria-disabled="true"] { cursor: default; }
.cd-flag { position: absolute; top: 0; display: flex; flex-direction: column; align-items: center; translate: -50% 0; pointer-events: none; z-index: 1; }
.cd-flag-head { display: flex; align-items: center; gap: 2px; font-weight: 700; color: #4a4960; white-space: nowrap; }
.cd-flag[data-tall] .cd-flag-head { font-weight: 900; color: ${INK}; }
.cd-flag-label { background: #ffffffd9; border-radius: 8px; padding: 0 4px; }
.cd-flag-pole { flex: 1; width: 3px; background: ${INK}; border-radius: 2px; }
.cd-flag[data-tall] .cd-flag-pole { width: 5px; }
.cd-flag[data-glow] .cd-flag-head { outline: 4px solid ${GOLD}; border-radius: 10px; }
.cd-rider { position: absolute; display: flex; justify-content: center; pointer-events: none; z-index: 1; }
.cd-rider[data-glow] { filter: drop-shadow(0 0 4px ${GOLD}) drop-shadow(0 0 4px ${GOLD}); }
.cd-station { display: inline-flex; flex-direction: column; align-items: center; line-height: 0; }
.cd-sum { display: flex; align-items: center; justify-content: center; gap: 8px; height: 60px; }
.cd-sum-chip { display: inline-flex; align-items: center; height: 50px; padding: 0 12px; font-size: 21px; font-weight: 800; color: #fff; border-radius: 16px; box-shadow: 0 4px 0 #0002; white-space: nowrap; text-shadow: 0 1px 2px #0004; }
.cd-sum-total { color: ${INK}; background: #fff; border: 3px solid #c9cde8; text-shadow: none; }
.cd-sum-op { font-size: 30px; font-weight: 900; color: ${INK}; }
.cd-dotchip { display: block; width: 22px; height: 22px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 2px 0 #0002; }
.cd-goal { position: relative; display: block; width: 34px; height: 34px; border-radius: 10px; }
.cd-goal[data-gold] { outline: 4px solid ${GOLD}; }
.cd-goal-icon { position: absolute; right: -10px; top: -8px; }
.cd-preview { position: absolute; left: 10px; top: 44px; display: flex; align-items: flex-end; gap: 4px; width: 400px; }
.cd-dots { display: flex; gap: 6px; padding-bottom: 14px; }
.cd-dot { display: block; width: 11px; height: 11px; border-radius: 50%; }
.cd-platform { position: absolute; inset: 0; }
.cd-platform-train { position: absolute; left: 70px; top: 46px; }
.cd-platform-mama { position: absolute; left: 6px; top: -32px; }
.cd-platform-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 30px; background: repeating-linear-gradient(90deg, #cdbfae 0 30px, #bfb09f 30px 60px); }
.cd-stack { display: flex; flex-direction: column; align-items: center; }
.cd-stack-under { margin-top: -22px; }
.cd-pool { position: absolute; inset: 0; }
.cd-pool-water { position: absolute; left: 10px; bottom: 6px; }
.cd-pool-person { position: absolute; left: 112px; bottom: 30px; }
.cd-lake { position: absolute; inset: 0; }
.cd-lake-water { position: absolute; left: 4px; top: 8px; }
.cd-lake-person { position: absolute; left: 36px; bottom: 0; }
.cd-hike { position: absolute; inset: 0; }
.cd-hike-mountain { position: absolute; right: 18px; bottom: -14px; color: #9BDEAC; }
.cd-hike-person { position: absolute; left: 40px; bottom: 0; display: flex; align-items: flex-end; }
.cd-threebar { display: flex; width: 70px; height: 10px; border-radius: 5px; overflow: hidden; }
.cd-use-pic { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; width: 120px; height: 120px; }
.cd-hint { display: inline-flex; border-radius: 999px; }
.cd-intro-pic { display: inline-flex; align-items: flex-end; gap: 4px; }
.cd-why-mini .pl-clock-badge { width: auto; height: 26px; padding: 0 6px; font-size: 13px; border-radius: 10px; translate: -8px 8px; }
.cd-why-mini .pl-clock-chip { font-size: 13px; padding: 0 6px; }
.cd-row { display: flex; align-items: center; justify-content: center; gap: 12px; }
.cd-row .pl-big { min-height: 60px; padding: 10px 24px; font-size: 24px; }
.cd-row .pl-hint { font-size: 20px; padding: 8px 18px; }
.cd-judge .pl-decision { flex-wrap: nowrap; }
.cd-judge .pl-big { min-height: 60px; min-width: 180px; padding: 8px 20px; font-size: 24px; justify-content: center; }
.cd-why { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 648px; height: 548px; margin: 0 auto; flex: none; }
.cd-why-top { position: relative; width: 648px; height: 128px; }
.cd-why-mini { position: absolute; top: 0; }
.cd-why-cards { width: 648px; height: 290px; display: flex; align-items: center; }
.cd-why-cards .pl-why-card { font-size: 20px; }
.cd-idea { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 648px; height: 548px; margin: 0 auto; flex: none; }
.cd-idea-panels { display: flex; align-items: stretch; gap: 4px; }
.cd-idea-panel { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 196px; min-height: 250px; box-sizing: border-box; padding: 8px 0 8px; background: #fff; border-radius: 22px; box-shadow: 0 6px 0 #0001; }
.cd-idea-cap { padding: 0 6px; font-size: 16px; font-weight: 800; line-height: 1.1; text-align: center; }
.cd-idea-bar { flex: none; width: 160px; height: 20px; margin-top: auto; border-radius: 10px; }
.cd-idea-plus { align-self: center; font-size: 24px; font-weight: 900; color: ${INK}; }
.cd-idea-uses { display: flex; gap: 30px; }
.cd-idea-use { display: flex; flex-direction: column; align-items: center; font-size: 17px; font-weight: 700; }
`}</style>
  );
}
