import { describe, expect, it } from "vitest";
import { NL_LABEL, nlHeight, nlLayout, nlLong, nlStemFrom, nlTicks, nlZoomSpan } from "../../src/play/kit/number-line-math.ts";
import type { NlView } from "../../src/play/kit/number-line-math.ts";

describe("number line math", () => {
  it("nlTicks: every step from one end to the other, ends included", () => {
    expect(nlTicks({ from: 30, to: 70, step: 1 })).toHaveLength(41);
    expect(nlTicks({ from: 1360, to: 1400, step: 10 })).toEqual([1360, 1370, 1380, 1390, 1400]);
    expect(nlTicks({ from: 13000, to: 20000, step: 1000 })).toHaveLength(8);
    expect(nlTicks({ from: 130, to: 200, step: 10 })).toHaveLength(8);
  });
  it("nlTicks: a view that is no whole-number line throws", () => {
    expect(() => nlTicks({ from: 30, to: 30, step: 1 })).toThrow(RangeError);
    expect(() => nlTicks({ from: 30, to: 50, step: 0 })).toThrow(RangeError);
    expect(() => nlTicks({ from: 30, to: 55, step: 10 })).toThrow(RangeError);
    expect(() => nlTicks({ from: 0.5, to: 10, step: 1 })).toThrow(RangeError);
  });
  it("nlLayout: staggers under 48 px, refuses under 24 px", () => {
    const a = nlLayout({ from: 30, to: 50, step: 1 }, 660);
    expect(a.stagger).toBe(true);
    expect(a.pitch).toBeLessThan(48);
    expect(a.x(50) - a.x(30)).toBeLessThanOrEqual(660);
    expect(nlLayout({ from: 1300, to: 2000, step: 100 }, 660).stagger).toBe(false);
    expect(() => nlLayout({ from: 0, to: 40, step: 1 }, 660)).toThrow();
  });
  it("nlLong: every 10 steps", () => {
    expect(nlLong({ from: 0, to: 100, step: 1 }, 40)).toBe(true);
    expect(nlLong({ from: 0, to: 100, step: 1 }, 37)).toBe(false);
  });
  it("nlZoomSpan: the finer view lies inside the coarser one", () => {
    const z = nlZoomSpan({ from: 1300, to: 2000, step: 100 }, { from: 1360, to: 1400, step: 10 }, 660);
    expect(0 < z.x0 && z.x0 < z.x1 && z.x1 < 660).toBe(true);
  });
  it("nlHeight: base, arc bands, marks and trail", () => {
    expect(nlHeight({ stagger: true, arcsAbove: true, arcsBelow: false, marks: true, trail: false })).toBe(230);
    expect(nlHeight({ stagger: false, arcsAbove: false, arcsBelow: false, marks: false, trail: true })).toBe(120);
  });
  it("nlLayout at a wider box (the tablet turned): a bigger pitch, the line inside the box", () => {
    const views: readonly NlView[] = [
      { from: 30, to: 70, step: 1 },
      { from: 30, to: 50, step: 1 },
      { from: 1360, to: 1400, step: 10 },
      { from: 1300, to: 2000, step: 100 },
      { from: 13000, to: 20000, step: 1000 },
      { from: 130, to: 200, step: 10 },
      { from: 0, to: 40, step: 1 },
    ];
    const fits = (v: NlView, w: number) => {
      try {
        nlLayout(v, w);
        return true;
      } catch {
        return false;
      }
    };
    const at660 = views.filter((v) => fits(v, 660));
    expect(at660.length).toBeGreaterThanOrEqual(5);
    for (const v of at660) {
      const narrow = nlLayout(v, 660);
      const wide = nlLayout(v, 800);
      expect(wide.pitch).toBeGreaterThan(narrow.pitch);
      expect(wide.x(v.to)).toBeLessThanOrEqual(800);
      expect(wide.x(v.from)).toBeGreaterThanOrEqual(0);
      expect(narrow.x(v.to)).toBeLessThanOrEqual(660);
    }
  });
  it("nlStemFrom: a mark's stem starts under a lower-row label, on the line otherwise", () => {
    expect(nlStemFrom(100, false)).toBe(100);
    // Past the lower label's baseline and its descenders (18 px text).
    expect(nlStemFrom(100, true)).toBeGreaterThan(100 + NL_LABEL.below + 4);
  });
});
