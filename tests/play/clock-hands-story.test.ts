import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import type { Draw } from "../../src/play/kit/practice.ts";
import { HOURS_MISTAKES, HOURS_RIGHT, SPEC, isRead, readMistakes, readOptions, repeatsRead, shownTime, turnsOptions } from "../../src/play/stories/clock-hands/draws.ts";
import type { K } from "../../src/play/stories/clock-hands/draws.ts";
import { sample } from "./sample.ts";

/** The rounds she sees: PracticeStep skips a draw that repeats the read time of the round before. */
function seen(band: "normal" | "steep", n: number): Draw<K>[] {
  const out: Draw<K>[] = [];
  for (const d of sample(SPEC, band, n)) if (!repeatsRead(out.at(-1) ?? null, d)) out.push(d);
  return out;
}

describe("clock-hands draws", () => {
  it("read rounds never repeat the same time back to back", () => {
    for (const band of ["normal", "steep"] as const) {
      const d = seen(band, 800);
      for (let i = 1; i < d.length; i++) {
        const [prev, cur] = [at(d, i - 1), at(d, i)];
        if (isRead(cur.mode) && isRead(prev.mode)) expect(shownTime(cur.a)).not.toBe(shownTime(prev.a));
      }
    }
  });
  it("read rounds keep their share of practice", () => {
    // Expected about 0.66 (normal) and 0.28 (steep); the bounds sit many standard deviations away.
    const share = (band: "normal" | "steep") => {
      const d = seen(band, 3000);
      return d.filter((x) => isRead(x.mode)).length / d.length;
    };
    expect(share("normal")).toBeGreaterThan(0.55);
    expect(share("steep")).toBeGreaterThan(0.18);
  });
  it("the long-hand misread comes only some of the time", () => {
    const r = shownTime(8);
    expect(readMistakes(r, "de", () => 0.1)).toContain(720);
    expect(readMistakes(r, "de", () => 0.9)).not.toContain(720);
  });
  it("read options: three distinct half-hour times with the right one", () => {
    for (let a = 2; a <= 21; a++)
      for (const lang of ["de", "tr"] as const) {
        const o = readOptions(shownTime(a), lang);
        expect(o).toHaveLength(3);
        expect(new Set(o).size).toBe(3);
        expect(o).toContain(shownTime(a));
        for (const x of o) {
          expect(x % 30).toBe(0);
          expect(x).toBeGreaterThanOrEqual(60);
          expect(x).toBeLessThanOrEqual(750);
        }
      }
  });
  it("turns options: three distinct positive counts with the right one", () => {
    const o = turnsOptions(3, 300, 480);
    expect(o).toHaveLength(3);
    expect(new Set(o).size).toBe(3);
    expect(o).toContain(3);
    expect(Math.min(...o)).toBeGreaterThan(0);
  });
  it("hours prediction keeps 3 as the answer", () => {
    expect(HOURS_RIGHT).toBe(3);
    expect(HOURS_MISTAKES).not.toContain(3);
  });
});
