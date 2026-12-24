// The number line's geometry, pure: which ticks a view has, where they sit at a width, and how tall the line is.
// Values are whole numbers in the story's unit (Rappen, kuruş, ones), so 13.60 to 14.00 Franken is 1360 to 1400 step 10.
// NumberLine (number-line.tsx) draws from these; tests check them without a browser.

export interface NlView {
  readonly from: number;
  readonly to: number;
  readonly step: number;
}

export interface NlLayout {
  /** Px between two ticks. */
  readonly pitch: number;
  /** Under 48 px the targets alternate: even ticks above the line, odd below. */
  readonly stagger: boolean;
  /** Px from the box's left edge; values outside the view extend the line. */
  x(v: number): number;
}

/** Half a 48 px target: the first and last tick sit this far in, so their targets stay inside the box. */
export const NL_MARGIN = 24;
/** Under this pitch even staggered 48 px targets overlap (each row has one every 2 pitches). */
export const NL_MIN_PITCH = 24;
const STAGGER_UNDER = 48;
const MAX_TICKS = 1000;

const whole = (n: number) => Number.isSafeInteger(n);

/** Every tick of the view, ends included. Throws RangeError for a view that is no whole-number line. */
export function nlTicks(v: NlView): readonly number[] {
  if (!whole(v.from) || !whole(v.to) || !whole(v.step) || v.step <= 0 || v.to <= v.from || (v.to - v.from) % v.step !== 0) {
    throw new RangeError(`NumberLine: no whole-number view ${v.from} to ${v.to} step ${v.step}`);
  }
  const n = (v.to - v.from) / v.step + 1;
  if (n > MAX_TICKS) throw new RangeError(`NumberLine: ${n} ticks`);
  return Array.from({ length: n }, (_, i) => v.from + i * v.step);
}

/** The layout without the refusal: the kit uses it to keep drawing (wider than its box) when a box is too narrow. */
export function nlLayoutLoose(v: NlView, width: number): NlLayout & { readonly tooNarrow: boolean } {
  const gaps = nlTicks(v).length - 1;
  const fit = (width - 2 * NL_MARGIN) / gaps;
  const pitch = Math.max(fit, NL_MIN_PITCH);
  return {
    pitch,
    stagger: pitch < STAGGER_UNDER,
    tooNarrow: !(fit >= NL_MIN_PITCH),
    x: (value: number) => NL_MARGIN + ((value - v.from) / v.step) * pitch,
  };
}

/** Positions at a width: the line runs from 24 px to width - 24 px. Throws RangeError when the pitch is under 24 px
 *  (more than 26 ticks at 660). */
export function nlLayout(v: NlView, width: number): NlLayout {
  const l = nlLayoutLoose(v, width);
  if (l.tooNarrow) throw new RangeError(`NumberLine: ${nlTicks(v).length} ticks do not fit in ${width} px`);
  return { pitch: l.pitch, stagger: l.stagger, x: l.x };
}

/** Default long ticks: every 10 steps, counted from 0 (30, 40, 50; 1400 at step 10). */
export function nlLong(v: NlView, value: number): boolean {
  return value % (10 * v.step) === 0;
}

/** For a zoom: where the new view's span lies on the old line, so the old line can grow it to full width. */
export function nlZoomSpan(old: NlView, next: NlView, width: number): { readonly x0: number; readonly x1: number } {
  const l = nlLayoutLoose(old, width);
  return { x0: l.x(next.from), x1: l.x(next.to) };
}

/** Tick label baselines from the line: the upper row above it, the lower row (odd ticks, staggered) under it. */
export const NL_LABEL = { above: -22, below: 36 } as const;
/** Under the lower row's 18 px text, descenders included. */
const LABEL_BELOW_BOTTOM = 42;

/** Where a mark's stem leaves the line: under its tick's label when that label sits in the lower row, so the stem
 *  never strikes through the number (37 in step 4 of the change story). */
export function nlStemFrom(lineY: number, labelBelow: boolean): number {
  return labelBelow ? lineY + LABEL_BELOW_BOTTOM : lineY;
}

/** Px of each band, top to bottom: trail, arcs above, the line with its targets, arcs below, marks. */
export const NL_BAND = { trail: 40, arcs: 56, staggered: 110, plain: 80, marks: 64 } as const;

/** The height the line takes, for a step's height budget (like useClock().boxH). */
export function nlHeight(o: { stagger: boolean; arcsAbove: boolean; arcsBelow: boolean; marks: boolean; trail: boolean }): number {
  return (
    (o.stagger ? NL_BAND.staggered : NL_BAND.plain) +
    (o.arcsAbove ? NL_BAND.arcs : 0) +
    (o.arcsBelow ? NL_BAND.arcs : 0) +
    (o.marks ? NL_BAND.marks : 0) +
    (o.trail ? NL_BAND.trail : 0)
  );
}
