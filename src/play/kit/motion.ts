// The calm rule for motion (A6) and the motion values the stylesheet reads. Values live in tuning.ts.
import type { CSSProperties } from "react";
import { FADE, useCalmMode } from "../../ui/calm.tsx";
import { EMPH, GLOW } from "./tuning.ts";

/** The one calm form: in calm mode any transition becomes the short fade (transforms jump, opacity fades). */
export function calmMotion<T>(calm: boolean, t: T): T | typeof FADE {
  return calm ? FADE : t;
}

/** `calmMotion` bound to the current calm mode, for components that do not hold `k.calm`. */
export function useCalmMotion(): <T>(t: T) => T | typeof FADE {
  const { calm } = useCalmMode();
  return (t) => calmMotion(calm, t);
}

/** CSS variables the stage puts on `.pl-frame`, so play.css's glow and emphasis follow tuning.ts. */
export const MOTION_VARS = {
  "--pl-glow-period": `${GLOW.periodS}s`,
  "--pl-glow-gold": GLOW.gold,
  "--pl-glow-calm": GLOW.calm,
  "--pl-emph": String(EMPH.peak),
  "--pl-emph-soft": String(EMPH.soft),
  "--pl-emph-s": `${EMPH.durationS}s`,
} as CSSProperties;
