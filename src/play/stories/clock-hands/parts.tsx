// Shared parts of the clock-hands boards: the cuckoo house round the kit ClockFace, the turn tracking
// (coloured slices, beads, the bird at each new full hour), the name cards and the story CSS.
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ClockHand, CountBadge, TURN_COLORS, mod, sfx, useClock, useKitty } from "../../kit/index.ts";
import type { ClockFaceProps, ClockSlice, ClockSweep } from "../../kit/index.ts";
import { BirdSvg, HouseArt, OpenShutter, Scorpion, Snail, TickArc, Vane } from "./art.tsx";
import { T, hour12 } from "./text.ts";

// ---------------------------------------------------------------------------------------------------
// Sound and small helpers

/** One cuckoo call: two falling notes. sfx is silent in calm mode and with the sound off by itself.
 * Returns the timer of the second note, for the owner to clear on unmount (k.later would die in the next k.cut). */
export function cuckooCall(): number {
  sfx.ding(5);
  return window.setTimeout(() => sfx.ding(3), 230);
}

/** True while the two hands stand 20 degrees or more apart: only then is each half of a hand tap 48 px with a knob. */
export function handsApart(v: number): boolean {
  const short = mod(v, 720) / 2;
  const long = mod(v, 60) * 6;
  const d = Math.abs(short - long);
  return Math.min(d, 360 - d) >= 20;
}

/** A value that falls back to null after ms (a brief glow). Cleared by its own timer, never by a `then`. */
export function useFlash<V>(ms: number): [V | null, (v: V) => void] {
  const [state, setState] = useState<{ v: V; n: number } | null>(null);
  const n = useRef(0);
  useEffect(() => {
    if (!state) return;
    const t = window.setTimeout(() => setState(null), ms);
    return () => window.clearTimeout(t);
  }, [state, ms]);
  return [state ? state.v : null, (v: V) => setState({ v, n: ++n.current })];
}

export const turnColor = (i: number): string => TURN_COLORS[i % TURN_COLORS.length];
/** The inner hour ring where the short hand's path is painted, as fractions of R. */
export const HOUR_BAND = [0.36, 0.5] as const;
const RING: ClockSlice = { id: "ring", from: 0, to: 720, scale: "short", band: HOUR_BAND, color: "#D9C7AA", opacity: 0.25 };

/** The painted turns from `start`: one finished hour piece per turn, and the turn in progress up to the hands. */
export function turnSlices(start: number, turns: number, extra?: { half?: boolean; offset?: number }): ClockSlice[] {
  const out: ClockSlice[] = [RING];
  const off = extra?.offset ?? 0;
  for (let i = 0; i < turns; i++) {
    out.push({ id: `p${i}`, from: start + 60 * i, to: start + 60 * (i + 1), scale: "short", band: HOUR_BAND, color: turnColor(i + off), opacity: 0.9 });
  }
  const from = start + 60 * turns;
  const c = turnColor(turns + off);
  out.push({ id: "disc", from, to: "hand", color: c, opacity: 0.35, badge: extra?.half ? <span className="clock-hands-half">½</span> : undefined });
  out.push({ id: "cur", from, to: "hand", scale: "short", band: HOUR_BAND, color: c, opacity: 0.9 });
  return out;
}

/** The 12 to 6 line of the half mark. */
export const HALF_SPOKES: NonNullable<ClockFaceProps["spokes"]> = [
  { id: "h12", at: 0, look: "white", r: [0.08, 0.93] },
  { id: "h6", at: 30, look: "white", r: [0.08, 0.93] },
];

/**
 * The next-stop rule (half and practice): the earlier of the target and the next full hour. A whole round away:
 * the round button. Else ring 1 on the knob and ring 2 on the 12 (full hour) or the 6 (half-hour target).
 */
export function nextStop(v: number, target: number): { round: boolean; n: 12 | 6 } {
  const nextFull = Math.floor(v / 60) * 60 + 60;
  const next = Math.min(target, nextFull);
  return { round: next - v === 60, n: next % 60 === 0 ? 12 : 6 };
}

// ---------------------------------------------------------------------------------------------------
// The turning clock: value, KI-tty's sweeps, the turns from the phase start, the bird at each new full hour.

export interface Bird {
  readonly key: number;
  readonly hour: number;
}

export interface TurnClockOpts {
  readonly start: number;
  readonly min: number;
  readonly max: number;
  /** The hand holds at the last full hour reached (turn and hours): no going back past a cuckoo. */
  readonly ratchet?: boolean;
  /** A full hour reached going forward for the first time in this phase. */
  readonly onArrive?: (value: number, flushed: boolean) => void;
  /** Her release, the end of a number walk, a knob tap or a round run. */
  readonly onSettle?: (value: number) => void;
  readonly onBackBlocked?: () => void;
}

export function useTurnClock(o: TurnClockOpts) {
  const { calm } = useKitty();
  const ev = useRef(o);
  ev.current = o;
  const [v, setV] = useState(o.start);
  const [sweep, setSweep] = useState<ClockSweep | null>(null);
  const keys = useRef(0);
  const [start, setStartState] = useState(o.start);
  const startRef = useRef(o.start);
  const [turns, setTurns] = useState(0);
  const [floor, setFloor] = useState(o.start);
  const [bird, setBird] = useState<Bird | null>(null);
  const birdKey = useRef(0);
  const reached = useRef(new Set<number>());
  const [flying, setFlying] = useState<number | null>(null);
  const [arrow, setArrow] = useState(false);
  const callTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(callTimer.current), []);

  // The disc stays in the clock for one frame, then the bead takes its layoutId on the string and flies there.
  useEffect(() => {
    if (flying === null) return;
    const r = requestAnimationFrame(() => setFlying(null));
    return () => cancelAnimationFrame(r);
  }, [flying]);

  /** A new phase from `at` (half A to half B): new turns, new colours, the hours count as new. */
  const [offset, setOffset] = useState(0);
  const restart = (at: number, colourOffset = 0) => {
    startRef.current = at;
    setStartState(at);
    setOffset(colourOffset);
    setTurns(0);
    setFloor(at);
    reached.current = new Set();
    setFlying(null);
  };

  /** KI-tty's kind of run (the round button, forward or back): value and sweep in one update. */
  const runTo = (to: number) => {
    const from = v;
    const end = Math.max(ev.current.min, Math.min(ev.current.max, to));
    if (end === from) return;
    const key = ++keys.current;
    setSweep({
      key,
      from,
      onDone: () => {
        setSweep((s) => (s?.key === key ? null : s));
        ev.current.onSettle?.(end);
      },
    });
    setV(end);
  };

  const props = {
    value: v,
    sweep,
    min: o.ratchet ? Math.max(o.min, floor) : o.min,
    max: o.max,
    snap: 5,
    onChange: (x: number) => setV(x),
    onSettle: (x: number) => ev.current.onSettle?.(x),
    onStep: (x: number, dir: 1 | -1) => {
      const d = x - startRef.current;
      if (d <= 0 || d % 60 !== 0) return;
      const n = d / 60;
      if (dir > 0) {
        setTurns(n);
        if (!calm) setFlying(n - 1);
      } else setTurns(n - 1);
    },
    onHour: (x: number, dir: 1 | -1, flushed: boolean) => {
      if (dir < 0 || reached.current.has(x)) return;
      reached.current.add(x);
      setBird({ key: ++birdKey.current, hour: hour12(x) });
      if (!flushed) callTimer.current = cuckooCall();
      if (ev.current.ratchet) setFloor((f) => Math.max(f, x));
      ev.current.onArrive?.(x, flushed);
    },
    onBlocked: (_at: number, dir: 1 | -1, why: "min" | "max" | "stop") => {
      if (dir < 0 && why === "min") {
        setArrow(true);
        ev.current.onBackBlocked?.();
      }
    },
  } satisfies Partial<ClockFaceProps>;

  const slices = (half = false) => turnSlices(start, turns, { half, offset });
  return { v, setV, sweep, start, turns, offset, bird, flying, arrow, props, runTo, restart, slices };
}

// ---------------------------------------------------------------------------------------------------
// The cuckoo house

export interface HouseGeo {
  readonly size: number;
  readonly margin: number;
  /** Top of the ClockFace box. */
  readonly boxTop: number;
  readonly door: number;
  readonly doorY: number;
  readonly h: number;
}
// The door sits low enough in the gable to fit; it overlaps the box's top margin, where only the back arrow draws (right of 12).
export const MAIN_GEO: HouseGeo = { size: 320, margin: 28, boxTop: 58, door: 46, doorY: 48, h: 452 };
export const PRACTICE_GEO: HouseGeo = { size: 296, margin: 28, boxTop: 38, door: 38, doorY: 40, h: 384 };

/** Opa's cuckoo clock: the house, the door with the bird and its hour badge, and the kit ClockFace on the dial. */
export function CuckooHouse({ geo, bird, count, children }: { geo: HouseGeo; bird: Bird | null; count?: number; children: ReactNode }) {
  const { calm } = useKitty();
  const box = geo.size + 2 * geo.margin;
  const w = box + 16;
  const cx = w / 2;
  const cy = geo.boxTop + box / 2;
  const out = bird !== null || (count ?? 0) > 0;
  const badge = (count ?? 0) > 0 ? count : bird?.hour;
  return (
    <div className="clock-hands-house" style={{ width: w, height: geo.h }}>
      <HouseArt w={w} h={geo.h} cx={cx} cy={cy} r={geo.size / 2} doorY={geo.doorY} door={geo.door} />
      <div className="clock-hands-dial" style={{ left: (w - box) / 2, top: geo.boxTop }}>
        {children}
      </div>
      {out && (
        <>
          <div className="clock-hands-shutter" style={{ left: cx - geo.door / 2 - geo.door * 0.5, top: geo.doorY - geo.door / 2 }}>
            <OpenShutter size={geo.door} />
          </div>
          <motion.div
            key={bird?.key ?? "count"}
            className="clock-hands-bird"
            style={{ left: cx - geo.door / 2, top: geo.doorY - geo.door / 2, width: geo.door, height: geo.door }}
            initial={calm ? { opacity: 0 } : { scale: 0.3, y: 10, opacity: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
            transition={calm ? { duration: 0.15 } : { type: "spring", stiffness: 380, damping: 12 }}
          >
            <BirdSvg size={geo.door - 4} />
          </motion.div>
          {badge !== undefined && (
            <span className="clock-hands-badge-slot" style={{ left: cx + geo.door / 2 + 6, top: geo.doorY - 14 }}>
              <CountBadge key={`${bird?.key}:${badge}`} n={badge} />
            </span>
          )}
        </>
      )}
    </div>
  );
}

/** Inside the ClockFace: the full disc for one frame, so that it flies into its bead by layoutId. */
export function FlyingDisc({ id, index, offset = 0 }: { id: string; index: number; offset?: number }) {
  const g = useClock();
  const d = g.R * 2 * 0.93;
  return (
    <motion.div
      layoutId={`${id}-bead-${index}`}
      className="clock-hands-disc"
      style={{ left: g.cx - d / 2, top: g.cy - d / 2, width: d, height: d, background: turnColor(index + offset) }}
    />
  );
}

/** The cord where every finished turn hangs as a bead in its turn colour. */
export function BeadString({ id, turns, flying = null, offset = 0 }: { id: string; turns: number; flying?: number | null; offset?: number }) {
  const { lang, calm } = useKitty();
  return (
    <div className="clock-hands-beads" role="img" aria-label={T.beadsAria(turns)[lang]}>
      <span className="clock-hands-beads-label" aria-hidden="true">
        {T.beadsLabel[lang]}
      </span>
      <div className="clock-hands-cord" aria-hidden="true">
        {Array.from({ length: turns }, (_, i) =>
          i === flying ? (
            <span key={i} className="clock-hands-bead-slot" />
          ) : (
            <motion.span
              key={i}
              layoutId={`${id}-bead-${i}`}
              className="clock-hands-bead"
              style={{ background: turnColor(i + offset) }}
              initial={calm ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={calm ? { duration: 0.2 } : { duration: 0.6, ease: "easeInOut" }}
            />
          ),
        )}
      </div>
    </div>
  );
}

/** A per-board id for bead layoutIds, so two visits never fly into each other. */
export function useBeadId(): string {
  return useId().replace(/:/g, "");
}

// ---------------------------------------------------------------------------------------------------
// Name cards

/** A name card: the hand drawn as on the clock, with its picture hook. Tapping a filled card says its name line. */
export function NameCard({
  which,
  filled,
  compact = false,
  moving = false,
  guide = false,
  onTap,
}: {
  which: "short" | "long";
  filled: boolean;
  compact?: boolean;
  moving?: boolean;
  guide?: boolean;
  onTap?: () => void;
}) {
  const k = useKitty();
  if (!filled) return <div className="clock-hands-card" data-empty="" data-compact={compact || undefined} aria-hidden="true" />;
  const title = which === "short" ? T.cardShortTitle : T.cardLongTitle;
  const sub = which === "short" ? T.cardShortSub : T.cardLongSub;
  const tr = k.lang === "tr";
  const pic =
    which === "short" ? (
      <svg viewBox="0 0 200 90" width={compact ? 150 : 190} height={compact ? 68 : 86} aria-hidden="true">
        <ClockHand kind="short" R={200} cx={22} cy={52} deg={90} />
        {tr ? <Scorpion x={158} y={52} moving={moving} calm={k.calm} /> : <Snail x={70} y={26} moving={moving} calm={k.calm} />}
      </svg>
    ) : (
      <svg viewBox="0 0 200 90" width={compact ? 150 : 190} height={compact ? 68 : 86} aria-hidden="true">
        {!tr && <TickArc cx={14} cy={45} r={160} moving={moving} calm={k.calm} />}
        <ClockHand kind="long" R={178} cx={14} cy={tr ? 72 : 45} deg={90} />
        {tr && <Vane x={104} y={28} moving={moving} calm={k.calm} />}
      </svg>
    );
  return (
    <motion.button
      type="button"
      className="clock-hands-card"
      data-compact={compact || undefined}
      data-guide={guide ? "tap" : undefined}
      aria-label={`${title[k.lang]}, ${sub[k.lang]}`}
      initial={k.calm ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
      animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={k.calm ? { duration: 0.2 } : { type: "spring", stiffness: 320, damping: 16 }}
      onClick={() => {
        sfx.tap();
        onTap?.();
      }}
    >
      {pic}
      <span className="clock-hands-card-title">{title[k.lang]}</span>
      <span className="clock-hands-card-sub">{sub[k.lang]}</span>
    </motion.button>
  );
}

// ---------------------------------------------------------------------------------------------------
// Layout

/** The clock board: the house left, a 220 px panel right, 660 x 460 (or `h`). */
export function Board({ left, right, h = 460 }: { left: ReactNode; right: ReactNode; h?: number }) {
  return (
    <div className="clock-hands-board" style={{ height: h }}>
      <div className="clock-hands-left">{left}</div>
      <div className="clock-hands-panel">{right}</div>
    </div>
  );
}

export function ClockHandsLook() {
  return (
    <style href="ki-tty-clock-hands" precedence="default">{`
.clock-hands-board { display: flex; align-items: flex-start; justify-content: center; gap: 16px; width: 100%; max-width: 660px; margin: 0 auto; }
.clock-hands-left { flex: none; display: flex; justify-content: center; }
.clock-hands-panel { flex: none; width: 228px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 12px; }
.clock-hands-house { position: relative; flex: none; }
.clock-hands-house-svg { position: absolute; inset: 0; }
.clock-hands-dial { position: absolute; }
.clock-hands-shutter, .clock-hands-bird, .clock-hands-badge-slot { position: absolute; pointer-events: none; }
.clock-hands-bird { display: grid; place-items: center; }
.clock-hands-badge-slot { width: 30px; height: 30px; }
.clock-hands-badge-slot .pl-badge { top: 0; right: auto; left: 0; width: 34px; height: 34px; font-size: 20px; }
.clock-hands-half { display: grid; place-items: center; width: 40px; height: 40px; font-size: 26px; font-weight: 800; color: #4a2e1f; background: #fff; border-radius: 50%; box-shadow: 0 2px 0 #0000001f; }
.clock-hands-disc { position: absolute; border-radius: 50%; opacity: 0.45; pointer-events: none; }
.clock-hands-beads { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 212px; min-height: 76px; }
.clock-hands-beads-label { font-size: 16px; font-weight: 700; color: #6b4630; }
.clock-hands-cord { position: relative; display: flex; justify-content: center; gap: 6px; width: 200px; min-height: 44px; padding-top: 4px; }
.clock-hands-cord::before { content: ""; position: absolute; left: 0; right: 0; top: 22px; height: 3px; background: #8a5a3c; border-radius: 2px; }
.clock-hands-bead, .clock-hands-bead-slot { position: relative; display: block; width: 36px; height: 36px; border-radius: 50%; }
.clock-hands-bead { box-shadow: inset -4px -5px 0 #0000001f, 0 2px 0 #0000001a; border: 2px solid #ffffffaa; }
.clock-hands-card {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; width: 210px; height: 200px; padding: 6px;
  font: inherit; color: #3b2a1e; background: #fff; border: 4px solid #e6d3b3; border-radius: 24px; box-shadow: 0 5px 0 #0000001a;
}
.clock-hands-card[data-compact] { height: 144px; }
.clock-hands-card[data-empty] { background: #ffffff66; border: 4px dashed #cdbfae; box-shadow: none; }
.clock-hands-card-title { font-size: 22px; font-weight: 800; }
.clock-hands-card-sub { font-size: 18px; color: #6b4630; }
.clock-hands-card[data-compact] .clock-hands-card-title { font-size: 20px; }
.clock-hands-card[data-compact] .clock-hands-card-sub { font-size: 16px; }
.clock-hands-opa { display: flex; align-items: flex-end; justify-content: center; gap: 6px; }
.clock-hands-person { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.clock-hands-row { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
.clock-hands-guide-wrap { display: inline-flex; border-radius: 999px; }
.clock-hands-idea { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; justify-items: center; width: 100%; max-width: 660px; margin: 0 auto; }
.clock-hands-cap { display: grid; place-items: center; min-width: 200px; height: 48px; padding: 0 12px; font-size: 26px; font-weight: 800; background: #fff; border-radius: 16px; box-shadow: 0 4px 0 #0000001a; }
.clock-hands-ex { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; max-width: 660px; margin: 0 auto; }
.clock-hands-ex-top { display: flex; align-items: center; justify-content: center; gap: 20px; }
.clock-hands-ex-card { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.clock-hands-ex-card .pl-card { display: flex; flex-direction: column; align-items: center; padding: 12px; }
.clock-hands-practice { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; max-width: 660px; margin: 0 auto; }
.clock-hands-middle { min-height: 64px; display: flex; align-items: center; justify-content: center; }
.clock-hands-why { display: flex; align-items: flex-start; justify-content: center; gap: 16px; height: 380px; width: 100%; max-width: 660px; margin: 0 auto; }
`}</style>
  );
}
