import { at } from "../../src/play/kit/at.ts";
import { describe, expect, it } from "vitest";
import { arcPoints, sweepTo } from "../../src/play/kit/hand.ts";

const c = { x: 0, y: 0 };
describe("knob arcs", () => {
  it("measures the sweep in the given direction, by angle only", () => {
    expect(sweepTo(c, { x: 10, y: 0 }, { x: 0, y: -10 }, "cw")).toBeCloseTo(270);
    expect(sweepTo(c, { x: 10, y: 0 }, { x: 0, y: -10 }, "ccw")).toBeCloseTo(90);
    expect(sweepTo(c, { x: 10, y: 0 }, { x: 0, y: -50 }, "cw")).toBeCloseTo(270);
  });
  it("draws along the rim, never a chord", () => {
    const p = arcPoints(c, { x: 10, y: 0 }, "cw", 90, 5);
    expect(p).toHaveLength(5);
    expect(at(p, 0).x).toBeCloseTo(10);
    expect(at(p, 0).y).toBeCloseTo(0);
    expect(at(p, 4).x).toBeCloseTo(0);
    expect(at(p, 4).y).toBeCloseTo(10);
    for (const q of p) expect(Math.hypot(q.x, q.y)).toBeCloseTo(10);
  });
  it("turns the other way for ccw", () => {
    const p = arcPoints(c, { x: 10, y: 0 }, "ccw", 90, 5);
    expect(at(p, 4).y).toBeCloseTo(-10);
  });
});
