import { describe, expect, it } from "vitest";
import { handAct, handMiss, handStart, handTick } from "../../src/play/kit/hand.ts";
import type { HandClock } from "../../src/play/kit/hand.ts";
import { HAND_TIMING } from "../../src/play/kit/tuning.ts";
import type { HandTiming } from "../../src/play/kit/tuning.ts";

// A local fixture, not the live constant: the playtest may change HAND_TIMING without a test edit (R-A2, R-9).
const T: HandTiming = { idleMs: 9000, capMs: 20000, showMs: 5200, tickMs: 250, oncePerStep: true, afterSpeech: true };

const quiet = { speaking: false, watching: false };
const talking = { speaking: true, watching: false };
function firstShow(c: HandClock, from: number, to: number, at: (t: number) => { speaking: boolean; watching: boolean }, t = T) {
  for (let now = from; now <= to; now += 250) {
    const r = handTick(c, now, at(now), t);
    c = r.clock;
    if (r.show) return { now, clock: c };
  }
  return null;
}

describe("hand timing (D7 a)", () => {
  it("waits 9 s after the speech queue ends", () => {
    expect(firstShow(handStart(0), 0, 30000, (t) => (t < 5000 ? talking : quiet))?.now).toBe(14000);
  });
  it("comes by the 20 s cap when the end of a line is lost", () => {
    expect(firstShow(handStart(0), 0, 30000, () => talking)?.now).toBe(20000);
  });
  it("comes at most once per step", () => {
    const first = firstShow(handStart(0), 0, 30000, () => quiet)!;
    expect(firstShow(first.clock, first.now + 250, 120000, () => quiet)).toBeNull();
  });
  it("is armed again by a step change or showMe", () => {
    const first = firstShow(handStart(0), 0, 30000, () => quiet)!;
    expect(firstShow(handStart(40000), 40000, 70000, () => quiet)?.now).toBe(49000);
    expect(first.now).toBe(9000);
  });
  it("restarts the quiet count on her action", () => {
    let c = handTick(handStart(0), 3000, quiet, T).clock;
    c = handAct(c, 10000);
    expect(firstShow(c, 10000, 40000, () => quiet)?.now).toBe(19000);
  });
  it("waits while KI-tty shows something", () => {
    expect(firstShow(handStart(0), 0, 30000, (t) => ({ speaking: true, watching: t < 21000 }))?.now).toBe(21000);
  });
  it("a show that finds nothing on screen is not spent", () => {
    let c = handStart(0);
    let missedAt = -1;
    for (let now = 0; now <= 30000; now += 250) {
      const r = handTick(c, now, quiet, T);
      if (r.show && missedAt < 0) {
        missedAt = now;
        c = handMiss(c, r.clock);
        continue;
      }
      c = r.clock;
      if (r.show) {
        expect([missedAt, now]).toEqual([9000, 9250]);
        expect(firstShow(c, now + 250, 120000, () => quiet)).toBeNull();
        return;
      }
    }
    throw new Error("no second try");
  });
  it("after a miss, her action restarts the quiet count", () => {
    const before = handTick(handStart(0), 0, quiet, T).clock;
    const r = handTick(before, 9000, quiet, T);
    expect(r.show).toBe(true);
    const c = handAct(handMiss(before, r.clock), 12000);
    expect(firstShow(c, 12000, 40000, () => quiet)?.now).toBe(21000);
  });
  it("D7 (b) in one line: the old 9 s, then every 14.2 s", () => {
    const old = { ...T, capMs: Infinity, oncePerStep: false, afterSpeech: false };
    const a = firstShow(handStart(0), 0, 60000, () => talking, old)!;
    expect(a.now).toBe(9000);
    expect(firstShow(a.clock, a.now + 250, 60000, () => talking, old)?.now).toBe(23250);
  });
  it("uses HAND_TIMING when t is left out", () => {
    let a = handStart(0);
    let b = handStart(0);
    for (let now = 0; now <= 60000; now += 250) {
      const s = { speaking: now < 4000, watching: now >= 30000 && now < 31000 };
      const ra = handTick(a, now, s);
      const rb = handTick(b, now, s, HAND_TIMING);
      expect(ra).toEqual(rb);
      a = ra.clock;
      b = rb.clock;
    }
  });
});
