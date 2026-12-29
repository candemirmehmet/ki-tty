import { describe, expect, it } from "vitest";
import { FADE } from "../../src/ui/calm.tsx";
import { calmMotion } from "../../src/play/kit/motion.ts";
import { HAND_MOVE, HAND_TIMING, POP } from "../../src/play/kit/tuning.ts";

describe("kit motion", () => {
  it("calm mode turns any transition into the one short fade", () => {
    expect(calmMotion(true, POP)).toBe(FADE);
    expect(calmMotion(false, POP)).toBe(POP);
  });

  it("the show-me hand finishes its moves before the show is hidden (A8)", () => {
    const s = HAND_MOVE.durationS * HAND_MOVE.plays + HAND_MOVE.restS * (HAND_MOVE.plays - 1);
    expect(s).toBeLessThanOrEqual(HAND_TIMING.showMs / 1000);
    expect(s).toBeGreaterThan(HAND_TIMING.showMs / 1000 - 0.5);
  });
});
