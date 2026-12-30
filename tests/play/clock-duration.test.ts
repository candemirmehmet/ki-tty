import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { SPEC, SUM_RIGHT, buildRound, sumOptions } from "../../src/play/stories/clock-duration/draws.ts";
import type { K } from "../../src/play/stories/clock-duration/draws.ts";
import type { Band, Draw } from "../../src/play/kit/practice.ts";
import { mulberry32 } from "./rng.ts";
import { sample } from "./sample.ts";

/** Every draw a band can make: the ranges are small, so walk them all. */
function everyDraw(band: Band): Draw<K>[] {
  const r = SPEC[band];
  const out: Draw<K>[] = [];
  for (let h = r.h[0]; h <= r.h[1]; h++)
    for (let m5 = r.m5[0]; m5 <= r.m5[1]; m5++)
      for (let d5 = r.d5[0]; d5 <= r.d5[1]; d5++)
        for (let ask = r.ask[0]; ask <= r.ask[1]; ask++) {
          const n = { h, m5, d5, ask };
          if (SPEC.where?.(n, band) ?? true) out.push(n);
        }
  return out;
}

const BANDS: readonly Band[] = ["normal", "steep"];
const META = { setting: "train", forceAsk0: false } as const;

describe("clock-duration", () => {
  it("every round's options: 3 distinct, positive, the answer among them", () => {
    const rand = mulberry32(7);
    for (const band of BANDS)
      for (const n of everyDraw(band)) {
        const r = buildRound(n, META, rand);
        expect(r.options).toHaveLength(3);
        expect(new Set(r.options).size).toBe(3);
        expect(r.options.every((o) => o > 0)).toBe(true);
        expect(r.options).toContain(r.right);
        expect([...r.options].sort((a, b) => a - b)).toEqual(r.options);
        // Every wrong card is one of her named slips, so it has its own miss line.
        for (const o of r.options) if (o !== r.right) expect(r.kinds[o]).toBeDefined();
      }
  });

  it("the answer's place moves for every round", () => {
    const rand = mulberry32(42);
    for (const band of BANDS)
      for (const n of everyDraw(band))
        for (const forceAsk0 of [false, true]) {
          const places = new Set<number>();
          for (let i = 0; i < 12; i++) {
            const r = buildRound(n, { setting: "bike", forceAsk0 }, rand);
            places.add(r.options.indexOf(r.right));
          }
          expect(places.size, JSON.stringify({ band, n, forceAsk0 })).toBeGreaterThanOrEqual(2);
        }
  });

  it("sum: two options, 95 among them, both places occur", () => {
    const rand = mulberry32(3);
    const places = new Set<number>();
    for (let i = 0; i < 12; i++) {
      const o = sumOptions(rand);
      expect(o).toHaveLength(2);
      expect(o).toContain(SUM_RIGHT);
      expect(o.every((x) => x === SUM_RIGHT || x === 75 || x === 120)).toBe(true);
      places.add(o.indexOf(SUM_RIGHT));
    }
    expect(places).toEqual(new Set([0, 1]));
  });

  it("pieces tile the span from start to end", () => {
    for (const band of BANDS)
      for (const n of everyDraw(band)) {
        const r = buildRound(n, META, mulberry32(1));
        const p = r.pieces;
        expect(p[0]?.from).toBe(r.s);
        expect(p[p.length - 1]?.to).toBe(r.e);
        for (let i = 1; i < p.length; i++) expect(p[i]?.from).toBe(p[i - 1]?.to);
        expect(p[0]?.kind).toBe("first");
        expect(at(p, 0).to % 60).toBe(0);
        expect(p[p.length - 1]?.kind).toBe("rest");
        const hours = p.filter((x) => x.kind === "hour");
        expect(hours).toHaveLength(r.hours);
        hours.forEach((x, i) => {
          expect(x.to - x.from).toBe(60);
          expect(x.i).toBe(i);
        });
        expect(r.d).toBe(r.first + 60 * r.hours + r.rest);
      }
  });

  it("draws stay in range", () => {
    for (const band of BANDS) {
      for (const n of sample(SPEC, band, 400)) {
        const s = 60 * n.h + 5 * n.m5;
        const d = 5 * n.d5;
        const e = s + d;
        expect(s % 60).not.toBe(0);
        expect(e % 60).not.toBe(0);
        if (band === "normal") {
          expect(s).toBeGreaterThanOrEqual(8 * 60 + 5);
          expect(s).toBeLessThanOrEqual(17 * 60 + 55);
          expect(d).toBeGreaterThanOrEqual(25);
          expect(d).toBeLessThanOrEqual(150);
          expect(d).toBeGreaterThan(60 - 5 * n.m5);
          expect(e).toBeLessThanOrEqual(19 * 60 + 55);
          expect(n.ask).toBe(0);
        } else {
          expect(s).toBeGreaterThanOrEqual(6 * 60 + 5);
          expect(s).toBeLessThanOrEqual(15 * 60 + 55);
          expect(d).toBeGreaterThanOrEqual(125);
          expect(d).toBeLessThanOrEqual(295);
          expect(e).toBeLessThanOrEqual(20 * 60 + 55);
          expect([0, 1]).toContain(n.ask);
        }
      }
    }
  });
});
