// The spool under a finger: on a small pitch one row per FINGER_STEP_PX, so a finger can stop on every gap.
import { clampValue } from "../../kit/clock-math.ts";

export const FINGER_STEP_PX = 22;

/** The gap after the finger moved from `startPx` to `nowPx` along the spool's axis, kept between 1 and `lim - 1`. */
export function fingerGap(startGap: number, startPx: number, nowPx: number, pitch: number, lim: number): number {
  return clampValue(startGap + Math.round((nowPx - startPx) / Math.max(pitch, FINGER_STEP_PX)), 1, lim - 1);
}
