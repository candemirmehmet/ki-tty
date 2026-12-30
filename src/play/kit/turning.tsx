// Turning a clock face or a dial: the controlled value, KI-tty's sweeps, her drags, taps and keys (split from clock.tsx).
import { useMotionValue } from "motion/react";
import type { MotionValue } from "motion/react";
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { crossings, mod, pointerDeg, snapValue, unwrapDelta } from "./clock-math.ts";
import { helpNow, showMe } from "./guide.tsx";
import { sfx } from "./sound.ts";
import { speakLine } from "./speech.ts";
import { useWatch } from "./turn.tsx";
import type { Lang } from "./types.ts";

/** For kit parts: a tap on a not-yet control says what comes first and shows the hand, as a locked piece does. */
export function notYetHelp(lang: Lang): void {
  sfx.lookAgain();
  const { help, hint } = helpNow();
  const line = help ?? hint;
  if (line) speakLine(line, lang, { aside: true });
  showMe();
}

// Shared by ClockFace and Dial.

const NO_SUB = () => () => {};

/**
 * The drawn value frame by frame, for the few parts that move with a hand (P8): only the component that calls this
 * re-renders on each frame of a sweep or drag. With null it returns `rest` and never re-renders.
 */
export function useLiveValue(live: MotionValue<number> | null, rest = 0): number {
  // Stable subscribe: an inline one would unsubscribe and resubscribe on every frame of a sweep.
  const subscribe = useCallback((fn: () => void) => (live ? live.on("change", fn) : NO_SUB()), [live]);
  return useSyncExternalStore(subscribe, live ? () => live.get() : () => rest);
}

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

interface TurningOpts {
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
  // `shown` is React state and changes only when a way ends (a sweep, a glide, her release); `live` follows every
  // frame. The face draws its hands from `live` and everything else (tap bands, covered numbers) from `shown`.
  const [shown, setShownState] = useState(o.value);
  const live = useMotionValue(o.value);
  const [moving, setMoving] = useState(false);
  const setShown = (v: number) => {
    live.set(v);
    setShownState(v);
  };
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
    setMoving(false);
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
    live.set(from);
    setMoving(true);
    const t0 = performance.now();
    const dir = to > from ? 1 : -1;
    const tick = (now: number) => {
      if (cur.current !== entry) return;
      const t = Math.min(1, (now - t0) / ms);
      const p = from + (to - from) * EASE[ease](t);
      live.set(p);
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
  }, [o.value, sweepKey]); // eslint-disable-line react-hooks/exhaustive-deps -- follows the value and a new sweep, not her gesture state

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
      setMoving(true);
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
    live.set(next);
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
    // Her release: the value she let go at becomes state; run() glides it to the snap from here.
    setShownState(g.raw);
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

  return { shown, live, moving, touched, walk, nudge, keyDown, begin, move, end, dragging: () => gesture.current !== null };
}
