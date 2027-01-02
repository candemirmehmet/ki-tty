import { describe, expect, it } from "vitest";
import { NL_BAND, gaugeLayout, nlHeight, nlLayout, nlRulerTicks, nlSnap, nlZoomInto } from "../../src/play/kit/number-line-math.ts";

describe("tick scale: the ruler look", () => {
  it("a cm ruler in mm with sub 10: every cm long, the half cm mid, the mm short", () => {
    const t = nlRulerTicks({ from: 0, to: 30, step: 10 }, 10);
    expect(t).toHaveLength(31);
    expect(t.filter((x) => x.tick).map((x) => x.v)).toEqual([0, 10, 20, 30]);
    const at = (v: number) => t.find((x) => Math.abs(x.v - v) < 1e-9);
    expect(at(10)?.size).toBe("long");
    expect(at(5)?.size).toBe("mid");
    expect(at(7)?.size).toBe("short");
    expect(at(7)?.tick).toBe(false);
  });
  it("the zoomed mm view without sub: the cm ends long, the 5 mid, the rest short, all ticks", () => {
    const t = nlRulerTicks({ from: 30, to: 40, step: 1 }, 1);
    expect(t.every((x) => x.tick)).toBe(true);
    expect(t.map((x) => x.size)).toEqual(["long", "short", "short", "short", "short", "mid", "short", "short", "short", "short", "long"]);
  });
  it("a given long rule wins for the view's ticks", () => {
    const t = nlRulerTicks({ from: 0, to: 4, step: 1 }, 1, (v) => v === 2);
    expect(t.map((x) => x.size)).toEqual(["mid", "short", "long", "short", "short"]);
  });
  it("nlZoomInto: one step of the coarse view in tenths", () => {
    expect(nlZoomInto({ from: 0, to: 150, step: 10 }, 30)).toEqual({ from: 30, to: 40, step: 1 });
    expect(() => nlZoomInto({ from: 0, to: 150, step: 10 }, 35)).toThrow(RangeError);
    expect(() => nlZoomInto({ from: 0, to: 150, step: 10 }, 150)).toThrow(RangeError);
    expect(() => nlZoomInto({ from: 0, to: 15, step: 1 }, 3)).toThrow(RangeError);
  });
  it("a ruler band is 110 px whatever the stagger; the line look keeps its heights", () => {
    expect(nlHeight({ stagger: true, arcsAbove: false, arcsBelow: false, marks: false, trail: false, look: "ruler" })).toBe(NL_BAND.ruler);
    expect(nlHeight({ stagger: false, arcsAbove: false, arcsBelow: false, marks: false, trail: false, look: "ruler" })).toBe(NL_BAND.ruler);
    expect(nlHeight({ stagger: false, arcsAbove: false, arcsBelow: false, marks: false, trail: false })).toBe(80);
    expect(nlHeight({ stagger: true, arcsAbove: true, arcsBelow: false, marks: true, trail: false })).toBe(230);
  });
  it("a 0 to 20 cm ruler in mm fits 660 px, staggered", () => {
    const l = nlLayout({ from: 0, to: 200, step: 10 }, 660);
    expect(l.stagger).toBe(true);
    expect(l.x(0)).toBe(24);
    expect(l.x(200)).toBe(636);
  });
});

describe("tick scale: snap", () => {
  it("rounds to the nearest tick and keeps inside the range", () => {
    const v = { from: 0, to: 200, step: 10 };
    expect(nlSnap(v, 24)).toBe(20);
    expect(nlSnap(v, 26)).toBe(30);
    expect(nlSnap(v, -40)).toBe(0);
    expect(nlSnap(v, 500)).toBe(200);
    expect(nlSnap(v, 190, 0, 80)).toBe(80);
    expect(nlSnap({ from: 3, to: 13, step: 2 }, 6.2)).toBe(7);
  });
});

describe("tick scale: the measuring jug (gaugeLayout)", () => {
  it("the same tick logic upright: from at the bottom, to at the top, a margin each end", () => {
    const g = gaugeLayout({ from: 0, to: 10, step: 1 }, 320);
    expect(g.y(0)).toBe(320 - 24);
    expect(g.y(10)).toBe(24);
    expect(g.pitch).toBeCloseTo((320 - 48) / 10);
    expect(g.y(5)).toBeCloseTo(160);
  });
  it("a level between ticks sits between their lines", () => {
    const g = gaugeLayout({ from: 0, to: 1000, step: 100 }, 300);
    expect(g.y(250)).toBeLessThan(g.y(200));
    expect(g.y(250)).toBeGreaterThan(g.y(300));
  });
});
