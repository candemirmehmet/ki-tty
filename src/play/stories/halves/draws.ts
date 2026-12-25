// Pure draws and sizes for the halves story: the practice bands, the hiding shed, the guess knob, the row fit.
// No React and no text here, so the test loads in node.
import type { Band, PracticeSpec } from "../../kit/practice.ts";

export type K = "size" | "at";

/**
 * How many sheds or numbers a round has. Normal: size 0 is 16 sheds, size 1 is 32. Steep: always 1 to 100
 * (size only chooses the kind of round, see `steepKind`).
 */
export function sizeOf(band: Band, size: number): number {
  if (band === "steep") return 100;
  return size === 1 ? 32 : 16;
}

/**
 * Normal: KI-tty hides in one of 16 or 32 sheds. Steep: a number from 1 to 100, never 50 (the knob's start, so
 * the first guess always teaches something); size 0 and 1 are her guess rounds, size 2 the role swap.
 */
export const PRACTICE: PracticeSpec<K> = {
  normal: { size: [0, 1], at: [1, 32] },
  steep: { size: [0, 2], at: [1, 100] },
  where: (n, band) => n.at <= sizeOf(band, n.size) && (band === "normal" || n.at !== 50),
};

/** Two steep rounds in three she finds KI-tty's number; one in three the roles turn. */
export function steepKind(size: number): "guess" | "swap" {
  return size === 2 ? "swap" : "guess";
}

/**
 * Where KI-tty hides in the story's fence game (16 sheds): never 1 to 4 (she opened those by hand on the slow
 * way) and never 8 or 9 (next to the middle cut, so every cut matters).
 */
export const HIDE_SPOTS: readonly number[] = [5, 6, 7, 10, 11, 12, 13, 14, 15, 16];

/** One hiding shed from `HIDE_SPOTS`. */
export function drawHide(rand: () => number = Math.random): number {
  return HIDE_SPOTS[Math.floor(rand() * HIDE_SPOTS.length)] ?? 11;
}

/** Where the guess knob goes after a wrong guess: the middle of what is left, or next to her last guess. */
export type Knob = "middle" | "stay";

export function nextKnob(next: { readonly lo: number; readonly hi: number }, g: number, knob: Knob): number {
  if (knob === "middle") return Math.floor((next.lo + next.hi) / 2);
  return Math.min(next.hi, Math.max(next.lo, g));
}

/** Room per shed: 16 sheds get 40 px, 32 get 20 px, so the row is at most 640 px wide. */
export function pitchFor(n: number): number {
  return Math.min(56, Math.floor(640 / n));
}

/** How many tracks the 48 px gap targets need so that two on one track never overlap. */
export function gapTracks(p: number): number {
  return Math.ceil(48 / p);
}

/** The shed to open: at least 48 px wide, centred over its narrow shed by a negative margin on each side. */
export function shedButton(p: number): { width: number; margin: number } {
  const width = Math.max(48, p);
  return { width, margin: -(width - p) / 2 };
}
