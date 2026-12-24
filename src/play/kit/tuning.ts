// The one place for playtest-pending values (design 5.1). Each is one constant here, so a playtest verdict
// is a one-line change. Here: K1, the claim-round chance, D7 hand timing, D6 step bar and D23 wrong-pick reaction.
// Nothing here imports React, the DOM or import.meta at runtime: node tests read it.
// Type-only imports are allowed. Tests never assert these values; they assert behaviour.

import type { StepBarMode } from "./limits.ts";
import type { Mood } from "./types.ts";

/** How often KI-tty's claim is right, where a story lets her judge it (K1). */
export const KITTY_RIGHT_P = 1 / 3;

/** How often a practice round carries KI-tty's claim for her to judge (O-A4), one value for every story that has claim rounds. */
export const KITTY_CLAIM_P = 1 / 3;

/** When the show-me hand comes by itself (D7). */
export interface HandTiming {
  /** Quiet time after KI-tty's speech queue has ended (or after her last action). */
  readonly idleMs: number;
  /** At the latest this long after the step start or her last action, even if the end of a line is lost. */
  readonly capMs: number;
  /** How long one show stays on screen. */
  readonly showMs: number;
  readonly tickMs: number;
  readonly oncePerStep: boolean;
  /** Speech holds the quiet count back. */
  readonly afterSpeech: boolean;
}

/** D7 (a). D7 (b), the old 9 s then every 14.2 s: `{ ...HAND_TIMING, capMs: Infinity, oncePerStep: false, afterSpeech: false }`. */
export const HAND_TIMING: HandTiming = { idleMs: 9000, capMs: 20000, showMs: 5200, tickMs: 250, oncePerStep: true, afterSpeech: true };

/** A knob marked `data-guide-dir` with no target number: the show-me hand turns it this far along the rim (K4). */
export const FROM_ONLY_SWEEP_DEG = 90;

/** D6 (b): the step bar dims the dots she has not reached. (a) "keep", (c) "hideOnDecide" (see `StepBarMode`). */
export const STEP_BAR: StepBarMode = "dim";

/** D23: her wrong pick sets this mood and nothing else (no sound, no tumble). `tumble` stays for KI-tty's own mistake. */
export const WRONG_PICK: { readonly mood: Mood } = { mood: "thinking" };
