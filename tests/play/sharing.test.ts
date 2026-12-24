import { describe, expect, it } from "vitest";
import { answerOptions } from "../../src/play/kit/practice.ts";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import { ONES_COL, PLATE_GAP, PLATE_INSET, PRACTICE, TEN_PACK, afterGuess, guessMistakes, onesCols, plateWidth, resultLead } from "../../src/play/stories/sharing/draws.ts";
import type { Keys } from "../../src/play/stories/sharing/draws.ts";
import { T } from "../../src/play/stories/sharing/text.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

const BANDS: readonly Band[] = ["normal", "steep"];
const KEY = "sharing-guess";
const options = (d: Draw<Keys>, rand: () => number): number[] => answerOptions(d.q, guessMistakes(d.g, d.q, d.r), { count: 3, key: KEY, min: 1, rand });

/** Every draw the band can make (the ranges are small). */
function every(band: Band): Draw<Keys>[] {
  const s = PRACTICE[band];
  const out: Draw<Keys>[] = [];
  for (let g = s.g[0]; g <= s.g[1]; g++)
    for (let q = s.q[0]; q <= s.q[1]; q++)
      for (let r = s.r[0]; r <= s.r[1]; r++) if (PRACTICE.where?.({ g, q, r }, band) ?? true) out.push({ g, q, r });
  return out;
}

describe("sharing", () => {
  it("draws as before: normal up to 30, steep 20 to 100 on 2 to 9 plates, the rest below the plates", () => {
    expect(PRACTICE.normal).toEqual({ g: [2, 5], q: [2, 6], r: [0, 4] });
    expect(PRACTICE.steep).toEqual({ g: [2, 9], q: [3, 12], r: [0, 8] });
    for (const d of sample(PRACTICE, "normal", 400)) {
      expect(d.g * d.q + d.r).toBeLessThanOrEqual(30);
      expect(d.r).toBeLessThan(d.g);
    }
    const plates = new Set<number>();
    for (const d of sample(PRACTICE, "steep", 600)) {
      const t = d.g * d.q + d.r;
      expect(t).toBeGreaterThanOrEqual(20);
      expect(t).toBeLessThanOrEqual(100);
      expect(d.r).toBeLessThan(d.g);
      plates.add(d.g);
    }
    expect([...plates].sort((a, b) => a - b)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("her slips come first: one more with a rest, the plates, double, total minus plates", () => {
    // A share of 2 adds 1 last, so its place can move (draws.ts).
    expect(guessMistakes(3, 5, 2)).toEqual([6, 3, 10, 14]);
    expect(guessMistakes(4, 3, 0)).toEqual([4, 6, 8]);
    expect(guessMistakes(4, 3, 1)).toEqual([4, 6, 9]);
    expect(guessMistakes(2, 2, 0)).toEqual([4, 1]);
    expect(guessMistakes(2, 2, 1)).toEqual([3, 4, 1]);
    expect(guessMistakes(5, 2, 3)).toEqual([3, 5, 4, 8, 1]);
    for (const band of BANDS) {
      for (const { g, q, r } of every(band)) {
        const m = guessMistakes(g, q, r);
        expect(new Set(m).size).toBe(m.length);
        expect(m).not.toContain(q);
        for (const n of m) expect(n).toBeGreaterThanOrEqual(1);
        if (r > 0) expect(m[0]).toBe(q + 1);
      }
    }
  });

  it("the share is among three options and not always in the middle: each place at least 60 of 600 times", () => {
    for (const band of BANDS) {
      const rand = mulberry32(band === "normal" ? 38 : 83);
      const at = [0, 0, 0];
      for (const d of sample(PRACTICE, band, 600)) {
        const o = options(d, rand);
        expect(o).toHaveLength(3);
        expect(o).toEqual([...o].sort((a, b) => a - b));
        expect(Math.min(...o)).toBeGreaterThanOrEqual(1);
        const i = o.indexOf(d.q);
        expect(i).toBeGreaterThanOrEqual(0);
        at[i] = (at[i] ?? 0) + 1;
      }
      for (const n of at) expect(n).toBeGreaterThanOrEqual(60);
      // The place moves for every draw the band can make (B8 rule: place tests sweep).
      const sweep = mulberry32(band === "normal" ? 7 : 11);
      for (const d of every(band)) {
        const places = new Set<number>();
        for (let i = 0; i < 12; i++) places.add(options(d, sweep).indexOf(d.q));
        expect(places.size, `${band} ${d.g} ${d.q} ${d.r}`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("every wrong guess option has a fitting line", () => {
    const digit = /\d/;
    const rand = mulberry32(5);
    for (const band of BANDS) {
      const steep = band === "steep";
      // The line right after her pick is the same for every option and names no number.
      const after = T[afterGuess(steep)];
      expect(digit.test(after.de) || digit.test(after.tr)).toBe(false);
      for (const d of every(band)) {
        const slips = guessMistakes(d.g, d.q, d.r);
        for (const n of options(d, rand)) {
          const lead = resultLead(n, d.q).map((key) => T[key]);
          if (n === d.q) {
            expect(lead).toEqual([T.pHit, T.pEach]);
            continue;
          }
          // A wrong option, slip or filler: no "Genau wie du gedacht hast!", and the lead names no number;
          // the number after it is the share the plates show, never her option.
          expect(lead).toEqual([T.pEach]);
          for (const line of [after, ...lead]) expect(digit.test(line.de) || digit.test(line.tr)).toBe(false);
          if (!slips.includes(n)) expect(Math.abs(n - d.q)).toBeLessThanOrEqual(2);
        }
      }
    }
  });

  it("steep plates fit 640 px: floor(640 / g) - 8, at most 104", () => {
    for (let g = 2; g <= 9; g++) {
      const w = plateWidth(g);
      expect(w).toBe(Math.min(104, Math.floor(640 / g) - 8));
      // The width is the whole plate (border-box), so the row with its gaps stays within 640 px.
      expect(g * w + (g - 1) * PLATE_GAP).toBeLessThanOrEqual(640);
      const cols = onesCols(w);
      expect(cols * ONES_COL.size + (cols - 1) * ONES_COL.gap).toBeLessThanOrEqual(w - PLATE_INSET);
      if (cols === 3) expect(4 * ONES_COL.size + 3 * ONES_COL.gap).toBeGreaterThan(w - PLATE_INSET);
    }
    expect([2, 3, 4, 5, 6, 7, 8, 9].map(plateWidth)).toEqual([104, 104, 104, 104, 98, 83, 72, 63]);
    expect([2, 3, 4, 5, 6, 7, 8, 9].map((g) => onesCols(plateWidth(g)))).toEqual([4, 4, 4, 4, 4, 4, 3, 3]);
    // The ten packs a plate gets in a steep round fit across it.
    for (const { g, q, r } of every("steep")) {
      const per = Math.floor(Math.floor((g * q + r) / 10) / g);
      expect(per * TEN_PACK.width + Math.max(0, per - 1) * TEN_PACK.gap).toBeLessThanOrEqual(plateWidth(g) - PLATE_INSET);
    }
  });
});
