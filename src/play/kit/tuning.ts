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
/** Two clicks this close are one double tap: the second lands on whatever took the first one's place. */
export const SECOND_TAP_MS = 400;

export const HAND_TIMING: HandTiming = { idleMs: 9000, capMs: 20000, showMs: 5200, tickMs: 250, oncePerStep: true, afterSpeech: true };

/** A knob marked `data-guide-dir` with no target number: the show-me hand turns it this far along the rim (K4). */
export const FROM_ONLY_SWEEP_DEG = 90;

/** D6 (b): the step bar dims the dots she has not reached. (a) "keep", (c) "hideOnDecide" (see `StepBarMode`). */
export const STEP_BAR: StepBarMode = "dim";

/**
 * D23: her wrong pick (`k.react("wrongPick")`, a refused drop) sets this mood; `sound` plays `lookAgain` with it.
 * Owner decision O1: no sound. `tumble` stays for KI-tty's own mistake.
 */
export const WRONG_PICK: { readonly mood: Mood; readonly sound: boolean } = { mood: "thinking", sound: false };

/** After this many misses in one question the story's stronger help takes over (`afterMisses`, B12). */
export const MISS_HELP_AT = 2;

// Motion (A1): one value per kind of moment, used by the kit and every story, so a verdict on "feel" is one line.
// Calm mode swaps each for the short fade: `calmMotion(calm, X)` in kit/motion.ts.

/** Something that pops in (a button, a badge, a card, a bubble). */
export const POP = { type: "spring", stiffness: 320, damping: 14 } as const;

/** A thing flying to its new place: layoutId moves, a piece settling, coins into the tray. */
export const FLY = { type: "spring", visualDuration: 0.45, bounce: 0.2 } as const;
/** FLY's length, for timers that wait for a flight to land. */
export const FLY_MS = FLY.visualDuration * 1000;

/** One emphasis bump, scale 1 to `peak` and back; `soft` where a row is compact or a picture is large. */
export const EMPH = { peak: 1.22, soft: 1.08, durationS: 0.6 } as const;

/** The one "look here" glow (class `pl-glow`): one period, a gold pulse; calm mode shows a still glow in `calm`. */
export const GLOW = { periodS: 1.6, gold: "#ffd23f", calm: "#ff9f1c" } as const;

/** Named pauses for a story's show (`k.later`), in ms: a short gap, one beat, a long beat. */
export const SHOW_BEAT = { short: 300, beat: 600, long: 900 } as const;

/** The show-me hand's move (A8): played `plays` times with `restS` between, ending `tailS` before showMs hides it. */
const HAND_PLAYS = 2;
const HAND_REST_S = 0.3;
const HAND_TAIL_S = 0.1;
export const HAND_MOVE = {
  plays: HAND_PLAYS,
  restS: HAND_REST_S,
  durationS: (HAND_TIMING.showMs / 1000 - HAND_REST_S * (HAND_PLAYS - 1) - HAND_TAIL_S) / HAND_PLAYS,
  /** The rings' and the tapping hand's pulse. */
  ringS: 1.1,
  tapS: 0.9,
} as const;
