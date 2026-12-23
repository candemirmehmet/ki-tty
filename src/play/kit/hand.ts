// The show-me hand's clock (D7) and its knob arcs (K4), pure so node tests drive them. GuideLayer ticks the clock
// every HAND_TIMING.tickMs and draws a knob move along `arcPoints`.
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

/** A point on screen, in px. */
export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The way a knob turns. Angles are `atan2(y - cy, x - cx)` with y down, so on screen "cw" adds degrees. */
export type GuideDir = "cw" | "ccw";

function angleDeg(centre: Pt, p: Pt): number {
  return (Math.atan2(p.y - centre.y, p.x - centre.x) * 180) / Math.PI;
}

/** The turn from `from` to `to` around `centre` going `dir`, in degrees in [0, 360). The radius does not count. */
export function sweepTo(centre: Pt, from: Pt, to: Pt, dir: GuideDir): number {
  const d = angleDeg(centre, to) - angleDeg(centre, from);
  const s = (((dir === "cw" ? d : -d) % 360) + 360) % 360;
  return s >= 360 ? 0 : s;
}

/** `n` points along the rim from `from`, turning `sweepDeg` going `dir`, all at `from`'s radius; the first is `from`. */
export function arcPoints(centre: Pt, from: Pt, dir: GuideDir, sweepDeg: number, n = 12): Pt[] {
  const r = Math.hypot(from.x - centre.x, from.y - centre.y);
  const a0 = angleDeg(centre, from);
  const sign = dir === "cw" ? 1 : -1;
  const out: Pt[] = [from];
  for (let i = 1; i < n; i++) {
    const a = ((a0 + (sign * sweepDeg * i) / (n - 1)) * Math.PI) / 180;
    out.push({ x: centre.x + r * Math.cos(a), y: centre.y + r * Math.sin(a) });
  }
  return out;
}
