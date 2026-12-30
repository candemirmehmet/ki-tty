// The one time model of the clock stories. Pure: no React, no DOM, so a story's text.ts or a practice
// generator imports it directly ("../../kit/clock-math.ts"), not through the kit index.
// A value is a whole number of minutes since a story's midnight, unwrapped: it may pass 720 and 1440,
// and 12:00 and 24:00 draw the same but stay apart in state. With ring 100 a value counts marks.

export type HandKind = "short" | "long" | "second";
/** 'long': the long hand's angle, (value mod ring) * 360 / ring. 'short': the short hand's, (value mod 720) / 2. */
export type Scale = "long" | "short";
export type Ring = 60 | 100;

/** The one hand look of the wave, never per story. A hand colour is a name and a picture, never an answer cue. */
export const HAND_INK = { short: "#B5452F", long: "#2459A6", second: "#2E9E6A", halo: "#FFF8EC" } as const;
/** Passed time, one colour per round, in this order. None equals a hand ink. */
export const TURN_COLORS: readonly [string, string, string, string, string, string] = ["#8EC5F5", "#FFD866", "#9BDEAC", "#FFB38A", "#C9B6F0", "#F7A8C4"];
export const PASSED_COLOR: string = "#8EC5F5";
/** Lit marks, glow rings, counting lights. */
export const GOLD: string = "#F5C542";

/** Always 0..m-1 (or a fraction in [0, m)), also for a negative n. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** The angle between two hands in degrees, 0..180, across 12 as well (350 and 10 are 20 apart). */
export function handGap(aDeg: number, bDeg: number): number {
  return Math.abs(mod(aDeg - bDeg + 180, 360) - 180);
}

/**
 * True while the short and the long hand stand 20 degrees or more apart at value v (minutes, any whole number,
 * also past 720 and below 0). Closer together (12:00, about 1:05, 3:16, 6:33) a ClockFace with onHandTap opens
 * the hand chooser, or splits the hand buttons along the hand.
 */
export function handsApart(v: number): boolean {
  return handGap(angleAt(v, "short"), angleAt(v, "long")) >= 20;
}

/** Degrees from 12, clockwise, in [0, 360). */
export function angleAt(value: number, scale: Scale, ring: Ring = 60): number {
  return scale === "short" ? mod(value, 720) / 2 : (mod(value, ring) * 360) / ring;
}

/** Unwrapped degrees from 12: a span of more than a round keeps its size (slices). */
export function spanDeg(value: number, scale: Scale, ring: Ring = 60): number {
  return scale === "short" ? value / 2 : (value * 360) / ring;
}

/** Dial: pos * 360 / n, pos 0 at the top. Not wrapped, so a slice from -0.5 keeps its sign. */
export function posAngle(pos: number, n: number): number {
  return (pos * 360) / n;
}

export function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const a = (deg * Math.PI) / 180;
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
}

/**
 * The covered number's ring: true where a tap at p lies inside the number's circle (numPx wide, centre num) and
 * outside the knob's core, 0.45 of its hit radius (knobHit / 2) round the knob's centre: about the drawn knob.
 * There a ClockFace's knob tap without moving leaves the hands where they are (she tapped where the hand already
 * points, which is not wrong); the core still takes the knob tap.
 */
export function numberUnderKnob(
  p: { readonly x: number; readonly y: number },
  num: { readonly x: number; readonly y: number },
  knob: { readonly x: number; readonly y: number },
  numPx: number,
  knobHit: number,
): boolean {
  return Math.hypot(p.x - num.x, p.y - num.y) <= numPx / 2 && Math.hypot(p.x - knob.x, p.y - knob.y) > (0.45 * knobHit) / 2;
}

/** A hand's tap band on a ClockFace: [hand, r0, r1, width, angle], r0 and r1 along the hand from the centre. */
export type HandBand = readonly [HandKind, number, number, number, number];

/** The hand whose band holds (px, py), the one nearest its middle line when bands overlap; null for none. */
export function bandAt(px: number, py: number, cx: number, cy: number, bands: readonly HandBand[]): HandKind | null {
  let best = Infinity;
  let pick: HandKind | null = null;
  for (const [h, r0, r1, w, deg] of bands) {
    const a = (deg * Math.PI) / 180;
    const ux = Math.sin(a);
    const uy = -Math.cos(a);
    const along = (px - cx) * ux + (py - cy) * uy;
    const across = Math.abs((px - cx) * uy - (py - cy) * ux);
    if (along >= r0 && along <= r1 && across <= w / 2 && across < best) {
      best = across;
      pick = h;
    }
  }
  return pick;
}

/**
 * The hand chooser sits 0.3 R above the centre while the long hand points into the lower half (strictly between
 * 3 and 9, so 6:30 has it clear of both hands), else 0.3 R below. A plain compare, no cosine, so 3 and 9 stay below.
 */
export function chooserAbove(longDeg: number): boolean {
  const d = mod(longDeg, 360);
  return d > 90 && d < 270;
}

/** The pointer's angle round (cx, cy): 0..360 from 12, clockwise. */
export function pointerDeg(cx: number, cy: number, x: number, y: number): number {
  return mod((Math.atan2(x - cx, cy - y) * 180) / Math.PI, 360);
}

/** Signed change from one pointer angle to the next, in (-150, 150]; null for a jump that cannot be read. */
export function unwrapDelta(prevDeg: number, nextDeg: number): number | null {
  let d = mod(nextDeg - prevDeg, 360);
  if (d > 180) d -= 360;
  return Math.abs(d) > 150 ? null : d;
}

/** The nearest multiple of step. */
export function snapValue(value: number, step: number): number {
  return step > 0 ? Math.round(value / step) * step : value;
}

export function clampValue(value: number, min = -Infinity, max = Infinity): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Where a forward tap on dial number n ends, strictly after value.
 * 'long': the long hand points at n (minute (n mod 12) * ring / 12; with ring 100, n is the printed number 10..100).
 * 'hour': whole rounds until the short hand points at n (on a full hour when value is on one).
 */
export function forwardTo(value: number, n: number, mode: "long" | "hour", ring: Ring = 60): number {
  if (mode === "hour") {
    const want = mod(n, 12);
    let t = value + 60;
    for (let i = 0; i < 12 && Math.floor(mod(t, 720) / 60) !== want; i++) t += 60;
    return t;
  }
  const mark = ring === 100 ? mod(n, 100) : mod(n, 12) * (ring / 12);
  let t = value - mod(value, ring) + mark;
  if (t <= value) t += ring;
  return t;
}

/** Dial: the first unwrapped position strictly ahead of `at` that shows `pos` mod n (a full round for the same place). */
export function forwardPos(at: number, pos: number, n: number): number {
  let t = at - mod(at, n) + mod(pos, n);
  if (t <= at) t += n;
  return t;
}

/** An SVG path for a ring sector between radii r0 and r1, from fromDeg to toDeg clockwise; a full ring when the span is 360 or more. */
export function wedgePath(cx: number, cy: number, r0: number, r1: number, fromDeg: number, toDeg: number): string {
  const span = toDeg - fromDeg;
  if (span <= 0 || r1 <= 0) return "";
  const f = (n: number) => Math.round(n * 100) / 100;
  if (span >= 360) {
    const outer = `M${f(cx - r1)} ${f(cy)}a${f(r1)} ${f(r1)} 0 1 0 ${f(2 * r1)} 0a${f(r1)} ${f(r1)} 0 1 0 ${f(-2 * r1)} 0Z`;
    if (r0 <= 0) return outer;
    return `${outer}M${f(cx - r0)} ${f(cy)}a${f(r0)} ${f(r0)} 0 1 1 ${f(2 * r0)} 0a${f(r0)} ${f(r0)} 0 1 1 ${f(-2 * r0)} 0Z`;
  }
  const large = span > 180 ? 1 : 0;
  const a = polar(cx, cy, r1, fromDeg);
  const b = polar(cx, cy, r1, toDeg);
  if (r0 <= 0) return `M${f(cx)} ${f(cy)}L${f(a.x)} ${f(a.y)}A${f(r1)} ${f(r1)} 0 ${large} 1 ${f(b.x)} ${f(b.y)}Z`;
  const c = polar(cx, cy, r0, toDeg);
  const d = polar(cx, cy, r0, fromDeg);
  return `M${f(a.x)} ${f(a.y)}A${f(r1)} ${f(r1)} 0 ${large} 1 ${f(b.x)} ${f(b.y)}L${f(c.x)} ${f(c.y)}A${f(r0)} ${f(r0)} 0 ${large} 0 ${f(d.x)} ${f(d.y)}Z`;
}

/** h 0..23 and m 0..59 of value mod 1440. */
export function hm(value: number): { readonly h: number; readonly m: number } {
  const v = mod(Math.round(value), 1440);
  return { h: Math.floor(v / 60), m: v % 60 };
}

/**
 * Digits only, the same in both languages: (930) gives '15:30'; { h24: false } gives '3:30'; { pad: true } gives '07:00'.
 * Words about a time (halb vier, üç buçuk, '14.40 Uhr') are built in the story's text.ts.
 */
export function clockDigits(value: number, opts: { readonly h24?: boolean; readonly pad?: boolean } = {}): string {
  const { h, m } = hm(value);
  const hour = opts.h24 === false ? h % 12 || 12 : h;
  const hs = opts.pad ? String(hour).padStart(2, "0") : String(hour);
  return `${hs}:${String(m).padStart(2, "0")}`;
}

/**
 * Every multiple of unit crossed going from a to b, in the order they are met: going forward the ones reached
 * (a < v <= b), going back the ones left (b < v <= a). So a hand on a multiple counts it once: 0 to 62 to 60
 * nets +1 at 60, and 65 to 60 to 65 nets 0.
 */
export function crossings(a: number, b: number, unit: number): number[] {
  const out: number[] = [];
  if (unit <= 0 || a === b) return out;
  const e = 1e-7;
  if (b > a) {
    for (let k = Math.floor(a / unit + e) + 1; k * unit <= b + e; k++) out.push(k * unit);
  } else {
    for (let k = Math.floor(a / unit + e); k * unit > b + e; k--) out.push(k * unit);
  }
  return out;
}
