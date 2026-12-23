// The show-me hand's clock (D7), pure so node tests drive it. GuideLayer ticks it every HAND_TIMING.tickMs.
import { HAND_TIMING } from "./tuning.ts";
import type { HandTiming } from "./tuning.ts";

export interface HandClock {
  /** The step start, her last action, or (D7 b) the end of the last show. The cap counts from here. */
  readonly since: number;
  /** When the speech queue last became empty; null while KI-tty talks. */
  readonly quietSince: number | null;
  readonly shown: boolean;
}

/** A step change, or showMe(): the hand is armed again. */
export function handStart(now: number): HandClock {
  return { since: now, quietSince: null, shown: false };
}

/** Her pointerdown or key, a change of watching, a resize. */
export function handAct(c: HandClock, now: number): HandClock {
  return { ...c, since: now };
}

export function handTick(
  c: HandClock,
  now: number,
  s: { readonly speaking: boolean; readonly watching: boolean },
  t: HandTiming = HAND_TIMING,
): { readonly clock: HandClock; readonly show: boolean } {
  const speaking = t.afterSpeech && s.speaking;
  const quietSince = speaking ? null : (c.quietSince ?? now);
  const show =
    (!c.shown || !t.oncePerStep) &&
    !s.watching &&
    ((quietSince !== null && now - Math.max(quietSince, c.since) >= t.idleMs) || now - c.since >= t.capMs);
  if (!show) return { clock: { ...c, quietSince }, show };
  return { clock: { since: t.oncePerStep ? c.since : now + t.showMs, quietSince, shown: true }, show };
}

/**
 * The tick said show, but nothing on screen could be pointed at (a decision, a scene still coming in): the show
 * is not spent. `before` is the clock the tick started from, `after` the one it returned; the next tick tries again.
 */
export function handMiss(before: HandClock, after: HandClock): HandClock {
  return { ...after, since: before.since, shown: before.shown };
}
