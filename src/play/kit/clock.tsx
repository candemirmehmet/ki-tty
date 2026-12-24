// The clock of the time stories: one face she turns with her own hand, the hand drawing, a round
// "one more round" button and a digital display. The story owns the value (minutes, unwrapped); KI-tty's
// shows set the end value and a sweep with a new key in the same update, and the face draws the way there.
import { motion } from "motion/react";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { GOLD, HAND_INK, angleAt, bandAt, chooserAbove, clockDigits, crossings, forwardTo, handGap, mod, numberUnderKnob, pointerDeg, polar, snapValue, spanDeg, unwrapDelta, wedgePath } from "./clock-math.ts";
import type { HandBand, HandKind, Ring, Scale } from "./clock-math.ts";
import { helpNow, showMe } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { sfx } from "./sound.ts";
import { speakLine } from "./speech.ts";
import { nudgeWatch, useWatch, useWatching } from "./turn.tsx";
import type { Bi, Lang } from "./types.ts";

const FACE = "#FFF8EC";
const RIM = "#5B3A29";
const BROWN = "#4A2E1F";
const PALE = "#CDBFAE";
const KNOB_HIT = 56;

/** For kit parts: a tap on a not-yet control says what comes first and shows the hand, as a locked piece does. */
export function notYetHelp(lang: Lang): void {
  sfx.lookAgain();
  const { help, hint } = helpNow();
  const line = help ?? hint;
  if (line) speakLine(line, lang, { aside: true });
  showMe();
}

// ---------------------------------------------------------------------------------------------------
// Turning: the controlled value, KI-tty's sweeps, her drags, taps and keys. Shared by ClockFace and Dial.

export type Ease = "linear" | "inOut" | "spring";
export type TurnHow = "drag" | "tap" | "key" | "sweep";
type Dir = 1 | -1;
type Why = "min" | "max" | "stop";

const EASE: Readonly<Record<Ease, (t: number) => number>> = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  spring: (t) => {
    const u = t - 1;
    return 1 + 2.4 * u * u * u + 1.4 * u * u;
  },
};

export interface TurnSweep {
  readonly key: string | number;
  readonly from: number;
  readonly ms?: number;
  readonly perRound?: number;
  readonly perStep?: number;
  readonly ease?: Ease;
  readonly watch?: boolean;
  readonly onDone?: () => void;
}

export interface TurningOpts {
  readonly value: number;
  readonly sweep: TurnSweep | null | undefined;
  /** Value units per round (60, 100, or a Dial's n). */
  readonly round: number;
  /** Default ms per round of a sweep. */
  readonly perRound: number;
  readonly snap: number;
  /** onHour fires at each multiple of this; null: never. */
  readonly hour: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly stops?: readonly number[];
  readonly calm: boolean;
  readonly onChange?: (v: number, how: TurnHow) => void;
  readonly onSettle?: (v: number, how: TurnHow) => void;
  readonly onStep?: (v: number, dir: Dir, flushed: boolean) => void;
  readonly onHour?: (v: number, dir: Dir, flushed: boolean) => void;
  readonly onBlocked?: (at: number, dir: Dir, why: Why) => void;
}

interface Run {
  raf: number;
  timer: number;
  readonly to: number;
  at: number;
  readonly done?: () => void;
}

interface Gesture {
  readonly id: number;
  readonly cx: number;
  readonly cy: number;
  readonly inner: number;
  readonly sx: number;
  readonly sy: number;
  readonly lo: number;
  readonly hi: number;
  readonly whyLo: Why;
  readonly whyHi: Why;
  lastDeg: number;
  raw: number;
  whole: number;
  moved: boolean;
  blocked: boolean;
}

function boundsFrom(start: number, min = -Infinity, max = Infinity, stops: readonly number[] = []) {
  let lo = min;
  let hi = max;
  let whyLo: Why = "min";
  let whyHi: Why = "max";
  for (const s of stops) {
    if (s > start && s < hi) {
      hi = s;
      whyHi = "stop";
    }
    if (s < start && s > lo) {
      lo = s;
      whyLo = "stop";
    }
  }
  return { lo, hi, whyLo, whyHi };
}

const NONE = Symbol("none");

/** For kit parts: the drawn value of a turnable face and every way of changing it. */
export function useTurning(o: TurningOpts) {
  const [shown, setShown] = useState(o.value);
  const [watchOn, setWatchOn] = useState(false);
  const [touched, setTouched] = useState(false);
  useWatch(watchOn);
  const ev = useRef(o);
  ev.current = o;
  const cur = useRef<Run | null>(null);
  const own = useRef<number | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const prevVal = useRef(o.value);
  const prevKey = useRef<string | number | typeof NONE>(NONE);

  const emit = (a: number, b: number, flushed: boolean) => {
    const { snap, hour, onStep, onHour } = ev.current;
    if (a === b || (!onStep && !onHour)) return;
    const dir: Dir = b > a ? 1 : -1;
    const list: [number, 0 | 1][] = [];
    if (onStep) for (const v of crossings(a, b, snap)) list.push([v, 0]);
    if (onHour && hour) for (const v of crossings(a, b, hour)) list.push([v, 1]);
    list.sort((x, y) => (x[0] - y[0]) * dir || x[1] - y[1]);
    for (const [v, kind] of list) (kind === 0 ? onStep : onHour)?.(v, dir, flushed);
  };

  const finish = (flushed: boolean) => {
    const r = cur.current;
    if (!r) return;
    cur.current = null;
    cancelAnimationFrame(r.raf);
    window.clearTimeout(r.timer);
    emit(r.at, r.to, flushed);
    setShown(r.to);
    setWatchOn(false);
    r.done?.();
  };

  /** A drawn way from `from` to `to`. mine: her own input (a glide): calm jumps at once, no watch. */
  const run = (from: number, to: number, ms: number, ease: Ease, watch: boolean, done?: () => void, mine = false) => {
    finish(true);
    const entry: Run = { raf: 0, timer: 0, to, at: from, done };
    cur.current = entry;
    if (o.calm && !mine) {
      // Calm: the hands jump, the events flush, the end comes after a short fade, as with Grid flights.
      setShown(to);
      emit(from, to, true);
      entry.at = to;
      if (watch) setWatchOn(true);
      entry.timer = window.setTimeout(() => {
        if (cur.current !== entry) return;
        cur.current = null;
        setWatchOn(false);
        entry.done?.();
      }, 300);
      return;
    }
    if (ms <= 0 || o.calm || from === to) {
      finish(false);
      return;
    }
    if (watch) setWatchOn(true);
    setShown(from);
    const t0 = performance.now();
    const dir = to > from ? 1 : -1;
    const tick = (now: number) => {
      if (cur.current !== entry) return;
      const t = Math.min(1, (now - t0) / ms);
      const p = from + (to - from) * EASE[ease](t);
      setShown(p);
      // Events only move forward along the way, also when a spring overshoots.
      const mono = dir > 0 ? Math.min(to, Math.max(entry.at, p)) : Math.max(to, Math.min(entry.at, p));
      if (mono !== entry.at) {
        emit(entry.at, mono, false);
        entry.at = mono;
      }
      if (t >= 1) {
        finish(false);
        return;
      }
      entry.raf = requestAnimationFrame(tick);
    };
    entry.raf = requestAnimationFrame(tick);
  };

  // Unmount (and StrictMode's rehearsal) drops a running way silently; the key is forgotten so it starts again.
  useLayoutEffect(
    () => () => {
      const r = cur.current;
      if (r) {
        cancelAnimationFrame(r.raf);
        window.clearTimeout(r.timer);
      }
      cur.current = null;
      prevKey.current = NONE;
    },
    [],
  );

  const sweepKey = o.sweep ? o.sweep.key : NONE;
  useLayoutEffect(() => {
    const valueChanged = o.value !== prevVal.current;
    prevVal.current = o.value;
    const keyNew = sweepKey !== prevKey.current;
    prevKey.current = sweepKey;
    const sw = o.sweep;
    if (keyNew && sw) {
      own.current = null;
      const span = Math.abs(o.value - sw.from);
      const ms = sw.ms ?? (sw.perStep !== undefined ? span * sw.perStep : (span / o.round) * (sw.perRound ?? o.perRound));
      run(sw.from, o.value, ms, sw.ease ?? "inOut", sw.watch !== false, sw.onDone);
      return;
    }
    if (!valueChanged) return;
    if (gesture.current) return; // her finger draws the hand
    if (own.current !== null && own.current === o.value) {
      own.current = null;
      return;
    }
    own.current = null;
    finish(true);
    setShown(o.value);
  }, [o.value, sweepKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const clampTo = (start: number, target: number): number => {
    const b = boundsFrom(start, o.min, o.max, o.stops);
    if (target > b.hi) {
      o.onBlocked?.(b.hi, 1, b.whyHi);
      return b.hi;
    }
    if (target < b.lo) {
      o.onBlocked?.(b.lo, -1, b.whyLo);
      return b.lo;
    }
    return target;
  };

  /** KI-tty's kind of way on a tap (a number walk): under the watch, settles at the end. */
  const walk = (target: number, msPerUnit: number, how: TurnHow = "tap") => {
    const from = o.value;
    const to = clampTo(from, target);
    if (to === from) return;
    own.current = to;
    o.onChange?.(to, how);
    run(from, to, Math.abs(to - from) * msPerUnit, "linear", true, () => ev.current.onSettle?.(to, how));
  };

  /** Her own small move (a knob tap, a key): a short glide, no watch. */
  const nudge = (target: number, how: TurnHow, glide: number) => {
    const from = o.value;
    const to = clampTo(from, target);
    if (to === from) return;
    own.current = to;
    o.onChange?.(to, how);
    run(from, to, glide, "inOut", false, () => ev.current.onSettle?.(to, how), true);
  };

  const keyDown = (e: ReactKeyboardEvent) => {
    const s = o.snap;
    const delta: Record<string, number> = { ArrowRight: s, ArrowUp: s, ArrowLeft: -s, ArrowDown: -s, PageUp: 5 * s, PageDown: -5 * s };
    if (e.key === "Home") {
      e.preventDefault();
      nudge(o.value - mod(o.value, o.round), "key", 0);
      return true;
    }
    const d = delta[e.key];
    if (d === undefined) return false;
    e.preventDefault();
    nudge(snapValue(o.value, s) + d, "key", 0);
    return true;
  };

  const begin = (e: ReactPointerEvent, center: { x: number; y: number }, inner: number) => {
    finish(true);
    const b = boundsFrom(o.value, o.min, o.max, o.stops);
    gesture.current = {
      id: e.pointerId,
      cx: center.x,
      cy: center.y,
      inner,
      sx: e.clientX,
      sy: e.clientY,
      ...b,
      lastDeg: pointerDeg(center.x, center.y, e.clientX, e.clientY),
      raw: o.value,
      whole: Math.round(o.value),
      moved: false,
      blocked: false,
    };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const move = (e: ReactPointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - g.cx, e.clientY - g.cy) < g.inner) return;
    const deg = pointerDeg(g.cx, g.cy, e.clientX, e.clientY);
    const d = unwrapDelta(g.lastDeg, deg);
    g.lastDeg = deg;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 6) return;
      g.moved = true;
      setTouched(true);
      sfx.pickUp();
    }
    if (d === null) return;
    const want = g.raw + (d * o.round) / 360;
    const next = Math.min(g.hi, Math.max(g.lo, want));
    if (next !== want && !g.blocked) {
      g.blocked = true;
      if (want > g.hi) o.onBlocked?.(g.hi, 1, g.whyHi);
      else o.onBlocked?.(g.lo, -1, g.whyLo);
    }
    if (next === g.raw) return;
    emit(g.raw, next, false);
    g.raw = next;
    setShown(next);
    const whole = Math.round(next);
    const step = whole > g.whole ? 1 : -1;
    while (g.whole !== whole) {
      g.whole += step;
      o.onChange?.(g.whole, "drag");
    }
  };

  /** Ends a drag. Returns true when the finger never moved: the caller answers it as a tap. */
  const end = (e: ReactPointerEvent): boolean => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return false;
    gesture.current = null;
    (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
    if (!g.moved) return true;
    const to = Math.min(g.hi, Math.max(g.lo, snapValue(g.raw, o.snap)));
    own.current = to;
    o.onChange?.(to, "drag");
    // The glide to the snap: run() fires the events left on the way.
    run(
      g.raw,
      to,
      200,
      "inOut",
      false,
      () => {
        sfx.place();
        ev.current.onSettle?.(to, "drag");
      },
      true,
    );
    return false;
  };

  return { shown, touched, walk, nudge, keyDown, begin, move, end, dragging: () => gesture.current !== null };
}

// ---------------------------------------------------------------------------------------------------
// The hand drawing

export interface ClockHandProps {
  readonly kind: HandKind;
  readonly R: number;
  readonly cx: number;
  readonly cy: number;
  readonly deg: number;
  /** Fraction of R; default 0.55 (short), 0.90 (long, second). */
  readonly length?: number;
  /** Dashed, 40 %. */
  readonly ghost?: boolean;
  /** A soft gold outline; calm: the same, steady. */
  readonly glow?: boolean;
  /** Replaces the hook or the vane, drawn at the tip (0, 0 = the tip). */
  readonly tip?: ReactNode;
}

/** The wave's hand drawing (an SVG <g>): the short hand with its curled hook, the long hand with its vane flag. */
export function ClockHand({ kind, R, cx, cy, deg, length, ghost = false, glow = false, tip }: ClockHandProps) {
  const { calm } = useKitty();
  const L = (length ?? (kind === "short" ? 0.55 : 0.9)) * R;
  const big = R >= 80;
  const ink = HAND_INK[kind];
  const halo = HAND_INK.halo;
  let body: string;
  let extra: string | null = null;
  let extraW = 0;
  let extraFill = false;
  if (kind === "second") {
    const tail = 0.15 * R;
    body = `M${cx} ${cy + tail}L${cx} ${cy - L}`;
  } else {
    const w = kind === "short" ? Math.max(4, 0.095 * R) : Math.max(3, 0.054 * R);
    const hb = w / 2;
    const ht = w * (kind === "short" ? 0.34 : 0.3);
    const back = w * 0.6;
    body =
      `M${cx - hb} ${cy + back}L${cx - ht} ${cy - L}A${ht} ${ht} 0 0 1 ${cx + ht} ${cy - L}` +
      `L${cx + hb} ${cy + back}A${hb} ${hb} 0 0 1 ${cx - hb} ${cy + back}Z`;
    if (big && tip === undefined) {
      if (kind === "short") {
        // The scorpion's tail (akrep): a small curl at the tip.
        const t = cy - L;
        extra = `M${cx} ${t + ht}q${0.1 * R} ${-0.11 * R} ${0.13 * R} ${0.015 * R}q${0.01 * R} ${0.06 * R} ${-0.045 * R} ${0.065 * R}`;
        extraW = Math.max(2.5, 0.032 * R);
      } else {
        // The vane flag (yelkovan): a small sail on the long hand.
        extra = `M${cx} ${cy - 0.8 * R}Q${cx + 0.15 * R} ${cy - 0.75 * R} ${cx + 0.11 * R} ${cy - 0.63 * R}L${cx} ${cy - 0.66 * R}Z`;
        extraFill = true;
      }
    }
  }
  const stroke = kind === "second";
  const rot = `rotate(${deg} ${cx} ${cy})`;
  if (ghost) {
    return (
      <g transform={rot} opacity={0.4} aria-hidden="true">
        <path d={body} fill="none" stroke={ink} strokeWidth={stroke ? 3 : 2.5} strokeDasharray="6 5" strokeLinecap="round" />
      </g>
    );
  }
  const draw = (fill: string, grow: number) => (
    <>
      <path d={body} fill={stroke ? "none" : fill} stroke={fill} strokeWidth={(stroke ? 3 : 0) + grow} strokeLinecap="round" strokeLinejoin="round" />
      {extra && <path d={extra} fill={extraFill ? fill : "none"} stroke={fill} strokeWidth={(extraFill ? 0 : extraW) + grow} strokeLinecap="round" strokeLinejoin="round" />}
    </>
  );
  return (
    <g aria-hidden="true">
      {glow && (
        <g transform={rot} className={calm ? undefined : "pl-clock-glow"} opacity={0.75}>
          {draw(GOLD, 12)}
        </g>
      )}
      <g transform="translate(1.5 2.5)" opacity={0.18}>
        <g transform={rot}>{draw("#000", 0)}</g>
      </g>
      <g transform={rot}>
        {draw(halo, 4)}
        {draw(ink, 0)}
        {kind === "second" && <circle cx={cx} cy={cy + 0.15 * R} r={Math.max(3, 0.035 * R)} fill={ink} />}
        {tip !== undefined && <g transform={`translate(${cx} ${cy - L})`}>{tip}</g>}
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------------------------------
// ClockFace

export type ClockInput = TurnHow;

export interface ClockSlice {
  readonly id: string;
  /** Value units, unwrapped. */
  readonly from: number;
  /** 'hand': up to the long hand as drawn (follows drags and sweeps). */
  readonly to: number | "hand";
  /** Default 'long'; 'short' for hour pieces (30 degrees per hour). */
  readonly scale?: Scale;
  readonly color: string;
  /** Fill, default 0.45; the edge is 2 px in the full colour. */
  readonly opacity?: number;
  /** Fractions of R, default [0, 0.93]. */
  readonly band?: readonly [r0: number, r1: number];
  readonly look?: "solid" | "dashed" | "hatch";
  readonly outline?: "gold" | null;
  /** A 44 px chip at the slice's middle angle, r 0.45 R. */
  readonly badge?: ReactNode;
}
export interface ClockSpoke {
  readonly id: string;
  readonly at: number;
  readonly scale?: Scale;
  readonly look?: "dashed" | "solid" | "white";
  readonly r?: readonly [number, number];
}
export interface ClockGhost {
  readonly id: string;
  readonly value: number;
  readonly hand: "short" | "long";
  readonly chip?: ReactNode;
}
export interface ClockAround {
  readonly id: string;
  /** The value whose angle places it. */
  readonly at: number;
  readonly scale?: Scale;
  /** Fraction of R; default the middle of the margin. */
  readonly r?: number;
  /** Px, default 40. */
  readonly size?: number;
  readonly pic: ReactNode;
  /** Soft breathing; calm: a steady gold outline. */
  readonly pulse?: boolean;
  /** Makes it a 56 px button. */
  readonly tap?: { readonly label: Bi; readonly onTap: () => void; readonly guide?: boolean; readonly disabled?: boolean };
}
export type ClockSweep = Omit<TurnSweep, "perStep">;
export interface ClockLabels {
  /** The whole clock; neutral in read rounds, it never says the time. */
  readonly face: Bi;
  /** Required with drive 'long' or 'locked'. */
  readonly knob?: Bi;
  readonly valueText?: (value: number) => Bi;
  /** Required with numberTap other than 'off'. */
  readonly number?: (n: number) => Bi;
  readonly short?: Bi;
  readonly long?: Bi;
  readonly second?: Bi;
}

export interface ClockFaceProps {
  /** Diameter of the face rim in px, 40..440. */
  readonly size: number;
  /** Px around the rim for chips, flags, tags, the arrow (default 0); the box is size + 2 * margin (frame 'watch': at least 1.1 size wide, 1.75 size high). */
  readonly margin?: number;
  readonly value: number;
  /** Default 60; 100: numbers 10..100, a long mark every 10, no short hand. */
  readonly ring?: Ring;
  /** 0..60: draws the second hand; a +1 change sweeps 1 s linear (calm: jump). */
  readonly seconds?: number | null;
  readonly hands?: { readonly short?: boolean; readonly long?: boolean };
  readonly numbers?: "all" | "quarters" | "none";
  /** 13..24 at 0.50 R. */
  readonly inner24?: "on" | "faded" | "off";
  readonly ticks?: boolean;
  /** 'watch': a strap and a crown (Opa's wristwatch). */
  readonly frame?: "plain" | "watch";
  readonly labels: ClockLabels;
  /** 'long': the knob drags the long hand, the short hand is geared; 'locked': the knob is shown, tap only. */
  readonly drive?: "none" | "long" | "locked";
  /** Value units on release, default 1. */
  readonly snap?: number;
  readonly min?: number;
  readonly max?: number;
  /** A drag or walk halts here; the next gesture goes on past it. */
  readonly stops?: readonly number[];
  readonly numberTap?: "off" | "forward" | "hour" | "report";
  /** Ms per number (5 minutes) in a 'forward' walk, default 300; an 'hour' walk takes 12 * pace / 4 per round. */
  readonly pace?: number;
  readonly numberState?: (n: number) => "open" | "off" | "notYet";
  /** Not yet: every tap reads the help and shows the hand. */
  readonly disabled?: boolean;
  readonly onChange?: (value: number, how: ClockInput) => void;
  readonly onSettle?: (value: number, how: ClockInput) => void;
  readonly onStep?: (value: number, dir: 1 | -1, flushed: boolean) => void;
  readonly onHour?: (value: number, dir: 1 | -1, flushed: boolean) => void;
  readonly onBlocked?: (at: number, dir: 1 | -1, why: "min" | "max" | "stop") => void;
  readonly onNumber?: (n: number) => void;
  readonly onHandTap?: (hand: HandKind) => void;
  readonly onKnobTap?: () => void;
  readonly sweep?: ClockSweep | null;
  readonly slices?: readonly ClockSlice[];
  readonly spokes?: readonly ClockSpoke[];
  readonly ghosts?: readonly ClockGhost[];
  readonly around?: readonly ClockAround[];
  /** Gold minute marks: a value range (from, to], or mark indices 0..ring-1. */
  readonly litMarks?: { readonly from: number; readonly to: number } | readonly number[];
  readonly outlineMarks?: readonly number[];
  /** A soft gold disc behind a number (counting). */
  readonly litNumbers?: readonly number[];
  /** A gold ring round a number. */
  readonly glowNumbers?: readonly number[];
  readonly glowHand?: HandKind | null;
  /** Name tags along the hands. */
  readonly tags?: { readonly short?: Bi; readonly long?: Bi; readonly second?: Bi };
  /** A direction arrow outside the rim from 12 towards 2 (needs margin >= 28). */
  readonly arrow?: "cw" | null;
  /** Knob pulse until her first drag; calm: a steady ring. */
  readonly pulse?: boolean;
  readonly guide?: {
    readonly knob?: "from" | "tap";
    readonly number?: { readonly n: number; readonly kind: "to" | "tap" };
    readonly hand?: HandKind;
    readonly face?: boolean;
    readonly around?: string;
  };
  /** HTML over the box; place things with useClock(). */
  readonly children?: ReactNode;
}

interface ClockGeo {
  readonly R: number;
  readonly cx: number;
  readonly cy: number;
  /** The box's width and height: size + 2 * margin, larger round a watch strap. */
  readonly box: number;
  readonly boxH: number;
  readonly shown: number;
  point(at: number, scale?: Scale, r?: number): { x: number; y: number };
}
const ClockCtx = createContext<ClockGeo | undefined>(undefined);

/** Inside ClockFace children: geometry for HTML overlays (beads, tokens, slice copies that fly by layoutId). */
export function useClock(): ClockGeo {
  const g = useContext(ClockCtx);
  if (g === undefined) throw new Error("useClock needs a ClockFace around it");
  return g;
}

/** 0 to 1 over ms after mount (calm or off: 1 at once). */
function useGrow(ms: number, on: boolean): number {
  const [p, setP] = useState(on ? 0 : 1);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      setP(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return p;
}

function SliceView({ s, R, cx, cy, ring, shown, calm, hatchId }: { s: ClockSlice; R: number; cx: number; cy: number; ring: Ring; shown: number; calm: boolean; hatchId: string }) {
  const grows = !calm && s.to !== "hand";
  const p = useGrow(200, grows);
  const scale = s.scale ?? "long";
  const toVal = s.to === "hand" ? shown : s.to;
  let a = spanDeg(s.from, scale, ring);
  let b = spanDeg(toVal, scale, ring);
  if (b < a) [a, b] = [b, a];
  b = a + (b - a) * p;
  const [r0, r1] = s.band ?? [0, 0.93];
  const d = wedgePath(cx, cy, r0 * R, r1 * R, a, b);
  if (!d) return null;
  const look = s.look ?? "solid";
  const op = s.opacity ?? 0.45;
  const body = (
    <g>
      <path d={d} fill={look === "hatch" ? `url(#${hatchId})` : s.color} fillOpacity={look === "hatch" ? 1 : look === "dashed" ? op * 0.6 : op} fillRule="evenodd" />
      <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeDasharray={look === "dashed" ? "6 5" : undefined} strokeLinejoin="round" />
      {s.outline === "gold" && <path d={d} fill="none" stroke={GOLD} strokeWidth={3.5} strokeLinejoin="round" />}
    </g>
  );
  if (calm && s.to !== "hand") {
    return (
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
        {body}
      </motion.g>
    );
  }
  return body;
}

/** The clock she turns with her own hand. The story owns `value`; see the README for the sweep pattern. */
export function ClockFace(props: ClockFaceProps) {
  const {
    size,
    margin = 0,
    value,
    ring = 60,
    seconds = null,
    hands,
    numbers = "all",
    inner24 = "off",
    ticks = true,
    frame = "plain",
    labels,
    drive = "none",
    snap = 1,
    min,
    max,
    stops,
    numberTap = "off",
    pace = 300,
    numberState,
    disabled = false,
    onNumber,
    onHandTap,
    onKnobTap,
    sweep = null,
    slices,
    spokes,
    ghosts,
    around,
    litMarks,
    outlineMarks,
    litNumbers,
    glowNumbers,
    glowHand = null,
    tags,
    arrow = null,
    pulse = false,
    guide,
    children,
  } = props;
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const R = size / 2;
  // frame 'watch': the box grows round the strap (1.75 R up and down) and the crown (1.1 R right), so nothing
  // draws over a neighbour; a larger margin wins.
  const watchFrame = frame === "watch";
  const boxW = size + 2 * Math.max(margin, watchFrame ? 0.1 * R : 0);
  const boxH = size + 2 * Math.max(margin, watchFrame ? 0.75 * R : 0);
  const cx = boxW / 2;
  const cy = boxH / 2;
  const tier = size < 64 ? 0 : size < 160 ? 1 : 2;

  const t = useTurning({
    value,
    sweep,
    round: ring,
    perRound: 1200,
    snap,
    hour: ring,
    min,
    max,
    stops,
    calm,
    onChange: props.onChange,
    onSettle: props.onSettle,
    onStep: props.onStep,
    onHour: props.onHour,
    onBlocked: props.onBlocked,
  });
  const shown = t.shown;
  const shortOn = ring === 60 && hands?.short !== false;
  const longOn = hands?.long !== false;
  const shortDeg = angleAt(shown, "short");
  const longDeg = angleAt(shown, "long", ring);
  const point = (at: number, scale: Scale = "long", r = 1) => polar(cx, cy, r * R, angleAt(at, scale, ring));

  // The second hand: one mark per change, smooth for a +1 (calm: a jump).
  const [sec, setSec] = useState(() => ({ deg: (seconds ?? 0) * 6, smooth: false }));
  const prevSec = useRef(seconds);
  useLayoutEffect(() => {
    const p = prevSec.current;
    prevSec.current = seconds;
    if (seconds === null || p === seconds) return;
    const step = p === null ? 0 : mod(seconds - p, 60);
    setSec((s) => (step === 1 ? { deg: s.deg + 6, smooth: !calm } : { deg: s.deg - mod(s.deg, 360) + seconds * 6, smooth: false }));
  }, [seconds, calm]);

  const tapNumbers = numberTap !== "off" && size >= 280;
  useEffect(() => {
    if (numberTap !== "off" && size < 280) console.warn(`ClockFace "${labels.face.de}": numbers are tappable from size 280; numberTap is off at size ${size}.`);
  }, [numberTap, size, labels.face.de]);

  const knobOn = (drive === "long" || drive === "locked") && longOn;
  const knob = polar(cx, cy, 0.86 * R, longDeg);
  const knobR = Math.max(13, 0.075 * R);
  const numPx = size >= 304 ? 52 : 48;

  // The numbers of the dial: 1..12, or 10..100 on the hundred ring, with their angle.
  const dialNums = ring === 100 ? Array.from({ length: 10 }, (_, i) => ({ n: (i + 1) * 10, deg: (i + 1) * 36 })) : Array.from({ length: 12 }, (_, i) => ({ n: i + 1, deg: (i + 1) * 30 }));
  const showNums = numbers !== "none" && tier > 0;
  const quarter = (n: number) => (ring === 100 ? n % 25 === 0 : n % 3 === 0);
  const font = Math.max(11, 0.17 * R);

  // Marks lit gold.
  const lit = new Set<number>();
  if (litMarks) {
    if ("from" in litMarks) {
      const lo = Math.ceil(Math.min(litMarks.from, litMarks.to) + 1e-9);
      const hi = Math.max(litMarks.from, litMarks.to);
      if (hi - lo + 1 >= ring) for (let i = 0; i < ring; i++) lit.add(i);
      else for (let v = lo; v <= hi; v++) lit.add(mod(v, ring));
    } else for (const i of litMarks) lit.add(mod(i, ring));
  }

  const locked = watching;
  const tapGate = (extraNotYet = false): boolean => {
    if (locked) {
      nudgeWatch();
      return false;
    }
    if (disabled || extraNotYet) {
      notYetHelp(lang);
      return false;
    }
    return true;
  };

  const knobTap = () => {
    sfx.tap();
    if (onKnobTap) onKnobTap();
    else t.nudge(snapValue(value, snap) + snap, "tap", 200);
  };

  // The shared overlap rule: a tappable number under the knob's circle is covered (inert as a number).
  const numberAt = (deg: number) => polar(cx, cy, 0.7 * R, deg);
  const isCovered = (p: { x: number; y: number }) => knobOn && Math.hypot(p.x - knob.x, p.y - knob.y) < numPx / 2 + KNOB_HIT / 2;
  const facePoint = (e: { clientX: number; clientY: number }) => {
    const r = root.current?.getBoundingClientRect();
    return r ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
  };
  // A pointer tap on the knob's circle that lands in a covered number's ring, outside the knob's core: she tapped
  // where the long hand already points, so the kit's snap stays away (no sound, no lookAgain). A story's own
  // onKnobTap keeps the whole circle: it may be the step's only prompt (clock-duration's split, phase "find").
  const inCoveredRing = (e: { clientX: number; clientY: number }): boolean => {
    const pt = tapNumbers && !onKnobTap ? facePoint(e) : null;
    if (!pt) return false;
    return dialNums.some(({ n, deg }) => {
      const p = numberAt(deg);
      return numberState?.(n) !== "off" && isCovered(p) && numberUnderKnob(pt, p, knob, numPx, KNOB_HIT);
    });
  };

  const numberTapped = (n: number) => {
    if (!tapGate(numberState?.(n) === "notYet")) return;
    sfx.tap();
    onNumber?.(n);
    if (numberTap === "forward") t.walk(forwardTo(value, n, "long", ring), pace / (ring === 100 ? 10 : 5));
    else if (numberTap === "hour") t.walk(forwardTo(value, n, "hour"), (3 * pace) / 60);
  };

  // Hand bands: [hand, r0, r1, width, angle].
  const bands: HandBand[] = [];
  // Close hands on a face too small to split them into two 48 px parts: one band over both opens the chooser.
  let chooser = false;
  if (onHandTap) {
    const longEnd = knobOn ? Math.min(0.74 * R, 0.86 * R - KNOB_HIT / 2) : 0.74 * R;
    if (shortOn && longOn && handGap(shortDeg, longDeg) < 20) {
      const lo = 0.1 * R;
      const hi = knobOn ? longEnd : 0.8 * R;
      if (hi - lo < 96 && labels.short && labels.long) {
        chooser = true;
        bands.push(["long", lo, hi, 56, longDeg]);
      } else {
        // Lying on top of each other the bands would tie: split them along the radius instead, the short hand
        // inside, the long hand outside, each at least 48 px where the face has room for it.
        const split = hi - lo >= 96 ? Math.min(hi - 48, Math.max(lo + 48, 0.45 * R)) : (lo + hi) / 2;
        bands.push(["short", lo, split, 56, shortDeg], ["long", split, hi, 48, longDeg]);
      }
    } else {
      if (shortOn) bands.push(["short", 0.18 * R, Math.max(0.55 * R, 0.18 * R + 48), 56, shortDeg]);
      if (longOn) bands.push(["long", 0.18 * R, longEnd, 48, longDeg]);
    }
    if (seconds !== null) bands.push(["second", 0.18 * R, 0.9 * R, 48, sec.deg]);
  }
  const missingHandLabel = !!onHandTap && ((shortOn && !labels.short) || (longOn && !labels.long) || (seconds !== null && !labels.second));
  useEffect(() => {
    if (missingHandLabel) console.warn(`ClockFace "${labels.face.de}": onHandTap needs labels.short, labels.long (and labels.second with seconds) for its hand buttons.`);
  }, [missingHandLabel, labels.face.de]);
  // The chooser closes on a new value, when she must wait or may not yet, and on a tap anywhere else.
  const [choosing, setChoosing] = useState(false);
  const open = chooser && choosing && !locked && !disabled;
  useEffect(() => setChoosing(false), [value]);
  useEffect(() => {
    if (locked || disabled || !chooser) setChoosing(false);
  }, [locked, disabled, chooser]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el && root.current?.contains(el) && el.closest(".pl-clock-choose-box")) return;
      setChoosing(false);
    };
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open]);
  const handPicked = (h: HandKind) => {
    setChoosing(false);
    if (!tapGate()) return;
    sfx.tap();
    onHandTap?.(h);
  };
  const handTapped = (e: ReactMouseEvent, own: HandKind) => {
    if (!tapGate()) return;
    const pt = e.detail > 0 ? facePoint(e) : null;
    const pick = (pt && bandAt(pt.x, pt.y, cx, cy, bands)) ?? own;
    sfx.tap();
    if (chooser && pick !== "second") setChoosing(true);
    else onHandTap?.(pick);
  };

  const geo: ClockGeo = { R, cx, cy, box: boxW, boxH, shown, point };
  const aroundR = margin > 0 ? 1 + margin / 2 / R : 1;
  const tagAt: Record<HandKind, number> = { short: 0.36, long: 0.56, second: 0.72 };
  const handDeg: Record<HandKind, number> = { short: shortDeg, long: longDeg, second: sec.deg };

  return (
    <ClockCtx value={geo}>
      <div
        ref={root}
        className="pl-clock"
        data-calm={calm || undefined}
        data-frame={frame}
        role="group"
        aria-label={labels.face[lang]}
        lang={HTML_LANG[lang]}
        style={{ width: boxW, height: boxH }}
      >
        <svg className="pl-clock-svg" width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-face`} cx="42%" cy="36%" r="70%">
              <stop offset="0%" stopColor="#FFFEF8" />
              <stop offset="70%" stopColor={FACE} />
              <stop offset="100%" stopColor="#F6E7CC" />
            </radialGradient>
            <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7A5038" />
              <stop offset="100%" stopColor={RIM} />
            </linearGradient>
            {slices?.map((s, i) => (
              <pattern key={s.id} id={`${uid}-hatch-${i}`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width={8} height={8} fill={s.color} fillOpacity={0.18} />
                <rect width={3.5} height={8} fill={s.color} fillOpacity={0.85} />
              </pattern>
            ))}
          </defs>

          {frame === "watch" && <WatchStrap cx={cx} cy={cy} R={R} />}
          <circle cx={cx} cy={cy + Math.max(2, 0.02 * R)} r={R} fill="#0000001f" />
          <circle cx={cx} cy={cy} r={R} fill={`url(#${uid}-rim)`} />
          <circle cx={cx} cy={cy} r={R * 0.965} fill={`url(#${uid}-face)`} />
          <circle cx={cx} cy={cy} r={R * 0.965} fill="none" stroke="#E6D3B3" strokeWidth={Math.max(1, 0.012 * R)} />

          {slices?.map((s, i) => (
            <SliceView key={s.id} s={s} R={R} cx={cx} cy={cy} ring={ring} shown={shown} calm={calm} hatchId={`${uid}-hatch-${i}`} />
          ))}

          {spokes?.map((s) => {
            const [r0, r1] = s.r ?? [0.13, 0.93];
            const deg = angleAt(s.at, s.scale ?? "long", ring);
            const a = polar(cx, cy, r0 * R, deg);
            const b = polar(cx, cy, r1 * R, deg);
            const look = s.look ?? "dashed";
            return (
              <g key={s.id}>
                {look === "white" && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={BROWN} strokeOpacity={0.25} strokeWidth={7} strokeLinecap="round" />}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={look === "white" ? "#fff" : BROWN}
                  strokeWidth={look === "white" ? 4.5 : 3}
                  strokeDasharray={look === "dashed" ? "7 6" : undefined}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {ticks && <Ticks cx={cx} cy={cy} R={R} ring={ring} tier={tier} lit={lit} />}
          {outlineMarks?.map((i) => {
            const p = polar(cx, cy, 0.9 * R, (mod(i, ring) * 360) / ring);
            return <circle key={`o${i}`} cx={p.x} cy={p.y} r={Math.max(5, 0.05 * R)} fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="3 3" />;
          })}

          {showNums &&
            dialNums.map(({ n, deg }) => {
              if (numbers === "quarters" && !quarter(n)) return null;
              const p = polar(cx, cy, 0.7 * R, deg);
              const fs = ring === 100 && n === 100 ? font * 0.8 : font;
              return (
                <g key={n}>
                  {litNumbers?.includes(n) &&
                    (calm ? (
                      <circle cx={p.x} cy={p.y} r={0.125 * R} fill={GOLD} fillOpacity={0.6} />
                    ) : (
                      <motion.circle
                        cx={p.x}
                        cy={p.y}
                        r={0.125 * R}
                        fill={GOLD}
                        fillOpacity={0.6}
                        style={{ transformBox: "fill-box", transformOrigin: "center" }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 14 }}
                      />
                    ))}
                  {glowNumbers?.includes(n) && <circle cx={p.x} cy={p.y} r={0.135 * R} fill="none" stroke={GOLD} strokeWidth={Math.max(3, 0.03 * R)} />}
                  <text
                    x={p.x}
                    y={p.y}
                    dy="0.36em"
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={800}
                    fill={BROWN}
                    stroke={FACE}
                    strokeWidth={Math.max(2, fs * 0.2)}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                  >
                    {n}
                  </text>
                </g>
              );
            })}

          {inner24 !== "off" &&
            ring === 60 &&
            tier === 2 &&
            Array.from({ length: 12 }, (_, i) => {
              const n = i + 13;
              const p = polar(cx, cy, 0.5 * R, (i + 1) * 30);
              const fs = Math.max(11, 0.09 * R);
              return (
                <text
                  key={n}
                  x={p.x}
                  y={p.y}
                  dy="0.36em"
                  textAnchor="middle"
                  fontSize={fs}
                  fontWeight={700}
                  fill="#7A5A48"
                  opacity={inner24 === "faded" ? 0.35 : 1}
                  stroke={FACE}
                  strokeWidth={fs * 0.2}
                  paintOrder="stroke"
                >
                  {n}
                </text>
              );
            })}

          {ghosts?.map((g) => (
            <ClockHand key={g.id} kind={g.hand} R={R} cx={cx} cy={cy} deg={angleAt(g.value, g.hand, ring)} ghost />
          ))}

          {shortOn && <ClockHand kind="short" R={R} cx={cx} cy={cy} deg={shortDeg} glow={glowHand === "short"} />}
          {longOn && <ClockHand kind="long" R={R} cx={cx} cy={cy} deg={longDeg} glow={glowHand === "long"} />}
          {seconds !== null && (
            <g style={{ transform: `rotate(${sec.deg}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: sec.smooth ? "transform 1s linear" : "none" }}>
              <ClockHand kind="second" R={R} cx={cx} cy={cy} deg={0} glow={glowHand === "second"} />
            </g>
          )}

          <circle cx={cx} cy={cy} r={Math.max(4, 0.07 * R)} fill={RIM} />
          <circle cx={cx} cy={cy} r={Math.max(1.5, 0.028 * R)} fill={GOLD} />

          {knobOn && (
            <g>
              {pulse && !t.touched && (
                <circle cx={knob.x} cy={knob.y} r={knobR + 7} fill="none" stroke={GOLD} strokeWidth={4} className={calm ? undefined : "pl-clock-pulse"} />
              )}
              <circle cx={knob.x} cy={knob.y + 2} r={knobR} fill="#00000026" />
              <circle cx={knob.x} cy={knob.y} r={knobR} fill={HAND_INK.long} stroke={HAND_INK.halo} strokeWidth={3} />
              <circle cx={knob.x} cy={knob.y} r={knobR * 0.45} fill="#ffffff" fillOpacity={0.35} />
            </g>
          )}

          {tier === 2 && <path d={wedgePath(cx, cy, 0.82 * R, 0.93 * R, 292, 338)} fill="#fff" fillOpacity={0.28} />}

          {arrow === "cw" && margin >= 28 && <RimArrow cx={cx} cy={cy} r={R + margin / 2} />}
        </svg>

        <div className="pl-clock-over">
          {guide?.face && <div className="pl-clock-face-guide" data-guide="tap" style={{ left: cx - R, top: cy - R, width: size, height: size }} />}

          {slices?.map((s) => {
            if (s.badge === undefined) return null;
            const toVal = s.to === "hand" ? shown : s.to;
            const sc = s.scale ?? "long";
            const mid = (spanDeg(s.from, sc, ring) + spanDeg(toVal, sc, ring)) / 2;
            const p = polar(cx, cy, 0.45 * R, mid);
            return (
              <div key={`b${s.id}`} className="pl-clock-badge" aria-hidden="true" style={{ left: p.x - 22, top: p.y - 22 }}>
                {s.badge}
              </div>
            );
          })}

          {ghosts?.map((g) => {
            if (g.chip === undefined) return null;
            const p = polar(cx, cy, aroundR * R, angleAt(g.value, g.hand, ring));
            return (
              <div key={`g${g.id}`} className="pl-clock-chip" aria-hidden="true" style={{ left: p.x, top: p.y }}>
                {g.chip}
              </div>
            );
          })}

          {tags &&
            (["short", "long", "second"] as const).map((h) => {
              const line = tags[h];
              if (!line) return null;
              const p = polar(cx, cy, tagAt[h] * R, handDeg[h]);
              return (
                <span key={`t${h}`} className="pl-clock-tag" aria-hidden="true" style={{ left: p.x, top: p.y, borderColor: HAND_INK[h] }}>
                  {line[lang]}
                </span>
              );
            })}

          {bands.map(([h, r0, r1, w, deg]) => {
            const both = chooser && h !== "second";
            return (
              <button
                key={`h${h}`}
                type="button"
                className="pl-clock-hand-hit"
                aria-label={both ? labels.face[lang] : labels[h]?.[lang]}
                aria-expanded={both ? open : undefined}
                aria-disabled={locked || disabled}
                data-guide={(guide?.hand === h || (both && guide?.hand === "short")) && !disabled ? "tap" : undefined}
                style={{ left: cx - w / 2, top: cy - r1, width: w, height: r1 - r0, transform: `rotate(${deg}deg)`, transformOrigin: `50% ${r1}px` }}
                onClick={(e) => handTapped(e, h)}
              />
            );
          })}
          {open && <HandChooser x={cx} y={cy + (chooserAbove(longDeg) ? -0.3 : 0.3) * R} hands={["short", "long"]} labels={labels} lang={lang} onPick={handPicked} />}

          {tapNumbers &&
            dialNums.map(({ n, deg }) => {
              const state = numberState?.(n) ?? "open";
              const p = numberAt(deg);
              if (state === "off") return null;
              // A covered number is inert; the button stays, so a focused number keeps its focus while the hand
              // walks over it. The long hand's band runs under it up to the knob: a tap there is the hand's.
              const covered = isCovered(p);
              const off = locked || disabled || state === "notYet" || covered;
              return (
                <button
                  key={`n${n}`}
                  type="button"
                  className="pl-clock-num"
                  aria-label={labels.number?.(n)[lang] ?? String(n)}
                  aria-disabled={off}
                  data-covered={covered || undefined}
                  data-guide={guide?.number?.n === n && !disabled && !covered && state === "open" ? guide.number.kind : undefined}
                  style={{ left: p.x - numPx / 2, top: p.y - numPx / 2, width: numPx, height: numPx }}
                  onClick={(e) => {
                    if (!covered) return numberTapped(n);
                    const pt = e.detail > 0 ? facePoint(e) : null;
                    const hand = pt && bandAt(pt.x, pt.y, cx, cy, bands);
                    if (hand) handTapped(e, hand);
                    else if (locked) nudgeWatch();
                  }}
                />
              );
            })}

          {around?.map((a) => (
            <AroundView key={a.id} a={a} p={point(a.at, a.scale ?? "long", a.r ?? aroundR)} calm={calm} lang={lang} locked={locked} guide={guide?.around === a.id} />
          ))}

          {knobOn && (
            <button
              type="button"
              role="slider"
              className="pl-clock-knob"
              aria-label={labels.knob?.[lang]}
              aria-valuenow={Math.round(value)}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuetext={labels.valueText?.(value)[lang]}
              aria-disabled={locked || disabled}
              data-pop=""
              data-guide={guide?.knob && !disabled ? guide.knob : undefined}
              data-guide-dir={guide?.knob === "from" ? "cw" : undefined}
              style={{ left: knob.x - KNOB_HIT / 2, top: knob.y - KNOB_HIT / 2, width: KNOB_HIT, height: KNOB_HIT, touchAction: "none" }}
              onPointerDown={(e) => {
                if (drive !== "long" || locked || disabled || e.button > 0) return;
                const el = root.current;
                if (!el) return;
                const r = el.getBoundingClientRect();
                t.begin(e, { x: r.left + cx, y: r.top + cy }, 0.15 * R);
              }}
              onPointerMove={t.move}
              onPointerUp={(e) => {
                if (t.end(e) && !inCoveredRing(e)) knobTap();
              }}
              onPointerCancel={(e) => void t.end(e)}
              onClick={(e) => {
                // A pointer tap was answered on pointer up; this is Enter, Space, or a locked knob.
                if (e.detail > 0 && drive === "long" && !locked && !disabled) return;
                if (!tapGate()) return;
                if (e.detail > 0 && inCoveredRing(e)) return;
                knobTap();
              }}
              onKeyDown={(e) => {
                if (!["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "PageUp", "PageDown", "Home"].includes(e.key)) return;
                if (drive !== "long") return;
                if (!tapGate()) {
                  e.preventDefault();
                  return;
                }
                t.keyDown(e);
              }}
            />
          )}

          {children}
        </div>
      </div>
    </ClockCtx>
  );
}

/** Two buttons over the face when the hands lie too close to tap apart: each names its hand with the story's line. */
function HandChooser(p: { x: number; y: number; hands: readonly ("short" | "long")[]; labels: ClockLabels; lang: Lang; onPick: (h: HandKind) => void }) {
  return (
    <div className="pl-clock-choose-box" style={{ left: p.x, top: p.y }}>
      {p.hands.map((h) => (
        <button key={h} type="button" className="pl-clock-choose" onClick={() => p.onPick(h)}>
          {p.labels[h]?.[p.lang]}
        </button>
      ))}
    </div>
  );
}

function Ticks({ cx, cy, R, ring, tier, lit }: { cx: number; cy: number; R: number; ring: Ring; tier: number; lit: ReadonlySet<number> }) {
  const major = ring === 100 ? 10 : 5;
  const out: ReactNode[] = [];
  for (let i = 0; i < ring; i++) {
    const isMajor = i % major === 0;
    const isQuarter = i % (ring / 4) === 0;
    if (tier === 0 && !isQuarter) continue;
    if (tier === 1 && !isMajor) continue;
    const deg = (i * 360) / ring;
    const r0 = isMajor ? 0.8 : 0.86;
    const a = polar(cx, cy, r0 * R, deg);
    const b = polar(cx, cy, 0.94 * R, deg);
    out.push(
      <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={isMajor ? BROWN : PALE} strokeWidth={isMajor ? (tier === 0 ? 2.5 : 4) : 2} strokeLinecap="round" />,
    );
  }
  for (const i of lit) {
    const deg = (i * 360) / ring;
    const a = polar(cx, cy, 0.83 * R, deg);
    const b = polar(cx, cy, 0.95 * R, deg);
    out.push(<line key={`l${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GOLD} strokeWidth={Math.max(4, 0.035 * R)} strokeLinecap="round" />);
  }
  return <g>{out}</g>;
}

function WatchStrap({ cx, cy, R }: { cx: number; cy: number; R: number }) {
  const w = 1.1 * R;
  const len = 0.75 * R;
  return (
    <g>
      <rect x={cx - w / 2} y={cy - R - len} width={w} height={2 * (R + len)} rx={0.18 * R} fill="#8A5A3C" />
      <rect x={cx - w / 2 + 0.08 * R} y={cy - R - len} width={w - 0.16 * R} height={2 * (R + len)} rx={0.12 * R} fill="none" stroke="#B98463" strokeWidth={2} strokeDasharray="5 4" />
      {[0.35, 0.55].map((f) => (
        <circle key={f} cx={cx} cy={cy + R + f * len} r={Math.max(2, 0.04 * R)} fill="#5B3A29" />
      ))}
      <rect x={cx + R * 0.96} y={cy - 0.11 * R} width={0.14 * R} height={0.22 * R} rx={0.04 * R} fill="#C9A227" />
    </g>
  );
}

function RimArrow({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const a = polar(cx, cy, r, 8);
  const b = polar(cx, cy, r, 52);
  const tip = polar(cx, cy, r, 60);
  const l = polar(cx, cy, r - 8, 50);
  const rr = polar(cx, cy, r + 8, 50);
  return (
    <g>
      <path d={`M${a.x} ${a.y}A${r} ${r} 0 0 1 ${b.x} ${b.y}`} fill="none" stroke={BROWN} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${l.x} ${l.y}L${tip.x} ${tip.y}L${rr.x} ${rr.y}Z`} fill={BROWN} stroke={BROWN} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function AroundView({ a, p, calm, lang, locked, guide }: { a: ClockAround; p: { x: number; y: number }; calm: boolean; lang: Lang; locked: boolean; guide: boolean }) {
  const px = a.tap ? Math.max(56, a.size ?? 40) : (a.size ?? 40);
  const style: CSSProperties = { left: p.x - px / 2, top: p.y - px / 2, width: px, height: px };
  const breathe = a.pulse && !calm ? { scale: [1, 1.1, 1] } : { scale: 1 };
  const loop = a.pulse && !calm ? { repeat: Infinity, duration: 1.6 } : undefined;
  if (!a.tap) {
    return (
      <motion.div className="pl-clock-around" data-pulse={(a.pulse && calm) || undefined} aria-hidden="true" style={style} animate={breathe} transition={loop}>
        {a.pic}
      </motion.div>
    );
  }
  const tap = a.tap;
  return (
    <motion.button
      type="button"
      className="pl-clock-around pl-clock-around-tap"
      data-pulse={(a.pulse && calm) || undefined}
      aria-label={tap.label[lang]}
      aria-disabled={locked || tap.disabled}
      data-guide={guide && !tap.disabled ? "tap" : undefined}
      style={style}
      animate={breathe}
      transition={loop}
      onClick={() => {
        if (locked) {
          nudgeWatch();
          return;
        }
        if (tap.disabled) {
          notYetHelp(lang);
          return;
        }
        sfx.tap();
        tap.onTap();
      }}
    >
      {a.pic}
    </motion.button>
  );
}

// ---------------------------------------------------------------------------------------------------
// TurnButton

export interface TurnButtonProps {
  /** aria-label */
  readonly label: Bi;
  /** Visible text under the icon: 'Eine Runde' / 'Bir tur', '+1 Std.', '+1'. */
  readonly caption?: Bi | string;
  /** Default 'round': a curved arrow once round a little 12. */
  readonly icon?: "round" | "plus" | "minus" | ReactNode;
  /** Start it with k.cut(); set value and a sweep in the same update. */
  readonly onPress: () => void;
  /** Diameter, default 88, at least 48. */
  readonly size?: number;
  /** Not yet: the help line and the hand. */
  readonly disabled?: boolean;
  /** data-pop: hers when her turn begins (never on the one right answer). */
  readonly pop?: boolean;
  readonly guide?: boolean;
}

function TurnIcon({ icon, px }: { icon: "round" | "plus" | "minus"; px: number }) {
  if (icon !== "round") {
    return (
      <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden="true">
        <rect x={10} y={20.5} width={28} height={7} rx={3.5} fill="#fff" />
        {icon === "plus" && <rect x={20.5} y={10} width={7} height={28} rx={3.5} fill="#fff" />}
      </svg>
    );
  }
  const a = polar(24, 24, 18, 25);
  const b = polar(24, 24, 18, 320);
  const tip = polar(24, 24, 18, 340);
  const l = polar(24, 24, 13, 318);
  const r = polar(24, 24, 23, 318);
  return (
    <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx={24} cy={24} r={11} fill={FACE} />
      <line x1={24} y1={14.5} x2={24} y2={17.5} stroke={BROWN} strokeWidth={2} strokeLinecap="round" />
      <line x1={24} y1={24} x2={24} y2={16.5} stroke={HAND_INK.long} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={24} y1={24} x2={28.5} y2={24} stroke={HAND_INK.short} strokeWidth={2.8} strokeLinecap="round" />
      <path d={`M${a.x} ${a.y}A18 18 0 1 1 ${b.x} ${b.y}`} fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M${l.x} ${l.y}L${tip.x} ${tip.y}L${r.x} ${r.y}Z`} fill="#fff" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

/** One round button for 'one whole round', '+1 hour' and the +1 and -1 nudges. It knows no clock: onPress is the story's. */
export function TurnButton({ label, caption, icon = "round", onPress, size = 88, disabled = false, pop = false, guide = false }: TurnButtonProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const px = Math.max(48, size);
  const cap = caption === undefined ? null : typeof caption === "string" ? caption : caption[lang];
  const off = watching || disabled;
  const builtIn = icon === "round" ? "round" : icon === "plus" ? "plus" : icon === "minus" ? "minus" : null;
  return (
    <motion.button
      type="button"
      className="pl-clock-turn"
      lang={HTML_LANG[lang]}
      aria-label={label[lang]}
      aria-disabled={off}
      data-pop={pop ? "" : undefined}
      data-guide={guide && !disabled ? "tap" : undefined}
      whileTap={calm || off ? undefined : { scale: 0.95 }}
      onClick={() => {
        if (watching) {
          nudgeWatch();
          return;
        }
        if (disabled) {
          notYetHelp(lang);
          return;
        }
        sfx.tap();
        onPress();
      }}
    >
      <span className="pl-clock-turn-disc" style={{ width: px, height: px }}>
        {builtIn ? <TurnIcon icon={builtIn} px={Math.round(px * 0.72)} /> : icon}
      </span>
      {cap !== null && <span className="pl-clock-turn-cap">{cap}</span>}
    </motion.button>
  );
}

// ---------------------------------------------------------------------------------------------------
// DigitalClock

export interface DigitalClockProps {
  /** Minutes; null shows '--:--'. */
  readonly value: number | null;
  /** What a screen reader hears; the story builds the time in words. */
  readonly label: Bi;
  /** Default true. */
  readonly h24?: boolean;
  /** A leading zero, default false: '9:35', '15:00'. */
  readonly pad?: boolean;
  /** Px, default 56; the width follows the digits. */
  readonly height?: number;
  /** Default true; false: a dark panel with dim digits. */
  readonly lit?: boolean;
}

const SEGS: Readonly<Record<string, string>> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
};

function segment(x0: number, y0: number, x1: number, y1: number, t: number): string {
  const h = t / 2;
  if (y0 === y1) return `${x0},${y0} ${x0 + h},${y0 - h} ${x1 - h},${y0 - h} ${x1},${y0} ${x1 - h},${y0 + h} ${x0 + h},${y0 + h}`;
  return `${x0},${y0} ${x0 + h},${y0 + h} ${x0 + h},${y1 - h} ${x0},${y1} ${x0 - h},${y1 - h} ${x0 - h},${y0 + h}`;
}

function Digit({ ch, x, dh, on, off }: { ch: string; x: number; dh: number; on: string; off: string }) {
  const dw = 0.54 * dh;
  const t = 0.13 * dh;
  const g = t * 0.2;
  const L = t / 2;
  const Rr = dw - t / 2;
  const m = dh / 2;
  const B = dh - t / 2;
  const seg: Record<string, string> = {
    a: segment(L + g, L, Rr - g, L, t),
    b: segment(Rr, L + g, Rr, m - g, t),
    c: segment(Rr, m + g, Rr, B - g, t),
    d: segment(L + g, B, Rr - g, B, t),
    e: segment(L, m + g, L, B - g, t),
    f: segment(L, L + g, L, m - g, t),
    g: segment(L + g, m, Rr - g, m, t),
  };
  const lit = SEGS[ch] ?? "";
  return (
    <g transform={`translate(${x} 0)`}>
      {Object.entries(seg).map(([k, pts]) => (
        <polygon key={k} points={pts} fill={lit.includes(k) ? on : off} />
      ))}
    </g>
  );
}

/** A dark panel with warm digits, a steady colon, no seconds. Not a target; the story wraps it in its picture. */
export function DigitalClock({ value, label, h24 = true, pad = false, height = 56, lit = true }: DigitalClockProps) {
  const { lang } = useKitty();
  const text = value === null ? "--:--" : clockDigits(value, { h24, pad });
  const H = height;
  const dh = 0.6 * H;
  const dw = 0.54 * dh;
  const gap = 0.16 * dh;
  const colon = 0.3 * dh;
  const padX = 0.26 * H;
  let x = padX;
  const parts: ReactNode[] = [];
  text.split("").forEach((ch, i) => {
    if (ch === ":") {
      const r = Math.max(1.5, 0.065 * dh);
      parts.push(
        <g key={i} fill={lit ? "#FFD27A" : "#ffffff26"}>
          <circle cx={x + colon / 2 - gap / 2} cy={0.3 * dh} r={r} />
          <circle cx={x + colon / 2 - gap / 2} cy={0.7 * dh} r={r} />
        </g>,
      );
      x += colon;
      return;
    }
    parts.push(<Digit key={i} ch={ch} x={x} dh={dh} on={lit ? "#FFD27A" : "#ffffff26"} off={lit ? "#ffffff12" : "#ffffff0a"} />);
    x += dw + gap;
  });
  const W = x - gap + padX;
  return (
    <span className="pl-clock-digital" data-lit={lit || undefined} role="img" aria-label={label[lang]} lang={HTML_LANG[lang]} style={{ height: H, width: W, borderRadius: 0.22 * H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <g transform={`translate(0 ${(H - dh) / 2}) skewX(-6)`}>{parts}</g>
      </svg>
    </span>
  );
}
