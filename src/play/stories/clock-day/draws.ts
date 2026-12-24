// The practice draws and the options with a right answer: the read round's band hours and the fold's gap.
// No React and no text.ts here, so the test loads in node.
import { answerOptions } from "../../kit/practice.ts";
import type { Band, Draw, PracticeSpec } from "../../kit/practice.ts";

// h: the number on the dial (1..11). pm (normal): 0 first round, 1 and 2 second round, so h24 is 1..11 or 13..23
// and 12 and 0 never come. part (steep): 0 first round, 1 and 2 second round, 3 noon twist, 4 midnight twist
// (twists only as read rounds). m: minutes m * 5, 5..55. kind: 0 read, 1 set.
export type K = "h" | "pm" | "part" | "m" | "kind";
export const SPEC: PracticeSpec<K> = {
  normal: { h: [1, 11], pm: [0, 2], part: [0, 0], m: [0, 0], kind: [0, 1] },
  steep: { h: [1, 11], pm: [0, 0], part: [0, 4], m: [1, 11], kind: [0, 1] },
  where: (n, band) => band === "normal" || n.part <= 2 || n.kind === 0,
};

export type Kind = "read" | "set" | "noon" | "mid";
export interface Plan {
  readonly kind: Kind;
  readonly steep: boolean;
  /** The number on the dial, 1..11 (12 for the twists). */
  readonly h: number;
  readonly h24: number;
  readonly mm: number;
  /** Second round (13..23). */
  readonly pm: boolean;
  /** The time in minutes, 0..1439. */
  readonly target: number;
}

export function planOf(d: Draw<K>, band: Band): Plan {
  const steep = band === "steep";
  const mm = steep ? d.m * 5 : 0;
  const kind: Kind = steep && d.part === 3 ? "noon" : steep && d.part === 4 ? "mid" : d.kind === 0 ? "read" : "set";
  const pm = steep ? d.part === 1 || d.part === 2 : d.pm > 0;
  const h24 = kind === "noon" ? 12 : kind === "mid" ? 0 : pm ? d.h + 12 : d.h;
  return { kind, steep, h: kind === "noon" || kind === "mid" ? 12 : d.h, h24, mm, pm, target: h24 * 60 + mm };
}

/**
 * The tempting band hours of a read round, below and above the right one (h24), in the order they are taken.
 * Second round: the dial number (forgot plus 12), plus 10, one short; then one and two over. First round: one and
 * two short; then plus 12 and plus 10. A side the band cannot fill gets the slip one step further: 0 at 1 o'clock
 * and 24 at 23 o'clock, so the right hour still moves (KI-tty's line for them names no number).
 */
export function readPool(p: Plan): { below: number[]; above: number[] } {
  const { h } = p;
  if (p.pm) {
    const above = [h + 13, h + 14].filter((x) => x <= 23);
    return { below: [h, h + 10, h + 11], above: above.length > 0 ? above : [24] };
  }
  const below = [h - 1, h - 2].filter((x) => x >= 1);
  return { below: below.length > 0 ? below : [0], above: [h + 12, h + 10] };
}

/**
 * Options in the pool's rank space: fillers are pool members only, and the place rule under `key` holds.
 * The pool's order is the order the slips are taken in.
 */
export function poolOptions(right: number, pool: readonly number[], o: { count: 2 | 3; key: string; rand?: () => number }): number[] {
  const ranked = [...new Set([right, ...pool])].sort((a, b) => a - b);
  const at = answerOptions(
    ranked.indexOf(right),
    pool.map((v) => ranked.indexOf(v)),
    { count: o.count, key: o.key, min: 0, max: ranked.length - 1, rand: o.rand },
  );
  return at.map((i) => ranked[i]);
}

/** Three band hours for a read round (not the twists): the right one and two from the pool, smallest first. */
export function readHours(p: Plan, rand?: () => number): number[] {
  const { below, above } = readPool(p);
  return poolOptions(p.h24, [...below, ...above], { count: 3, key: "clock-day:read", rand });
}

/** The fold's question: how much bigger is the lower number? 18 (the number itself) and 2 (along the row) are her slips. */
export const GAP_RIGHT = 12;
export const GAP_MISTAKES: readonly number[] = [18, 2];

/** Two options for the gap, 12 among them; the slips lie on both sides, so 12 sits first or last. */
export function gapOptions(rand?: () => number): number[] {
  return poolOptions(GAP_RIGHT, GAP_MISTAKES, { count: 2, key: "clock-day:gap", rand });
}
