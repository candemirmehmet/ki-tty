// Pure measures for the automated screen walk (`npm run walk`). No DOM and no Playwright here: the walk specs
// read boxes from the page and hand plain numbers in, and tests/play/walk-measure.test.ts pins the rules.

/** A box on the page, in CSS pixels (from `getBoundingClientRect` or Playwright's `boundingBox`). */
export interface Box { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
/** The scroll and client sizes of one element, to see whether it scrolls. */
export interface ScrollView { readonly scrollW: number; readonly scrollH: number; readonly clientW: number; readonly clientH: number }

/** Every target she uses is at least this wide and high. */
export const TARGET_MIN_PX = 48;
export { MAX_STEPS } from "../../src/play/kit/limits.ts";
/** The smallest story area the layout is built for. */
export const STORY_MIN = { width: 660, height: 640 } as const;

function overlap(p: Box, q: Box): boolean {
  return p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;
}

function holdsCentre(ring: Box, o: Box): boolean {
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
  return cx >= ring.x && cx <= ring.x + ring.w && cy >= ring.y && cy <= ring.y + ring.h;
}

/** True when the ring marks one option: it overlaps at least one option and holds the centres of fewer than two.
 * A ring round the whole group, or one that touches no option, marks none. */
export function ringMarksOneOption(ring: Box, options: readonly Box[]): boolean {
  if (!options.some((o) => overlap(ring, o))) return false;
  return options.filter((o) => holdsCentre(ring, o)).length < 2;
}

/** True when at least two of the seen button orders differ. */
export function hasOrderVariation(orders: readonly (readonly string[])[]): boolean {
  return new Set(orders.map((o) => o.join("\u0000"))).size >= 2;
}

/** The names of the targets narrower or lower than `min`, with half a pixel allowed for rounding. */
export function undersized(targets: readonly { name: string; box: Box }[], min: number = TARGET_MIN_PX): string[] {
  return targets.filter((t) => Math.min(t.box.w, t.box.h) < min - 0.5).map((t) => t.name);
}

/** True when the view scrolls by more than `slack` pixels either way. */
export function overflows(v: ScrollView, slack = 1): boolean {
  return v.scrollW > v.clientW + slack || v.scrollH > v.clientH + slack;
}
