// shape-math: polygons, angles, the right-angle, square and rectangle tests, spacing at a render size.
import { describe, expect, it } from "vitest";
import {
  cornerMark,
  drawPolygon,
  interiorAngles,
  isRectangle,
  isRightAngle,
  isSquare,
  minCornerGap,
  outsidePoint,
  parallelogram,
  polygonOk,
  rectangle,
  regularPolygon,
  rightCorners,
  selfCrossing,
  shapeLayout,
  sideLengths,
  sideMidpoints,
} from "../../src/play/kit/shape-math.ts";

/** A seeded generator, so a failing draw can be replayed. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

describe("shape-math polygons", () => {
  it("a regular polygon has n corners, the first at the top, and equal angles that add up to (n - 2) x 180", () => {
    for (let n = 3; n <= 8; n++) {
      const p = regularPolygon(n);
      expect(p).toHaveLength(n);
      expect(p[0]?.x).toBeCloseTo(0);
      expect(p[0]?.y).toBeCloseTo(-1);
      const a = interiorAngles(p);
      expect(sum(a)).toBeCloseTo((n - 2) * 180, 6);
      for (const d of a) expect(d).toBeCloseTo(((n - 2) * 180) / n, 6);
    }
  });

  it("corners run clockwise on screen (y down), whatever the rotation", () => {
    const p = regularPolygon(4, 30);
    const [a, b] = [p[0], p[1]];
    // Clockwise on screen: from the top corner the next one lies to the right.
    expect(b && a && b.x > a.x).toBe(true);
    // The angles do not depend on the order the corners were given in.
    expect(interiorAngles([...p].reverse()).map(Math.round)).toEqual([90, 90, 90, 90]);
  });

  it("an inward corner reads as more than 180 degrees", () => {
    // An L: six corners, one of them inward.
    const l = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ];
    const a = interiorAngles(l).map(Math.round);
    expect(a).toEqual([90, 90, 90, 270, 90, 90]);
    expect(sum(a)).toBe(720);
  });

  it("side lengths and side midpoints follow the corner order", () => {
    const r = rectangle(2, 1);
    expect(sideLengths(r).map((s) => Math.round(s * 1000) / 1000)).toEqual([2, 1, 2, 1]);
    const m = sideMidpoints(r);
    expect(m).toHaveLength(4);
    expect(m[0]?.y).toBeCloseTo(-0.5);
    expect(m[0]?.x).toBeCloseTo(0);
  });
});

describe("shape-math right angles, rectangles and squares", () => {
  it("a right angle fits within the tolerance (85 to 95 by default)", () => {
    expect(isRightAngle(90)).toBe(true);
    expect(isRightAngle(85)).toBe(true);
    expect(isRightAngle(95)).toBe(true);
    expect(isRightAngle(84)).toBe(false);
    expect(isRightAngle(96)).toBe(false);
    expect(isRightAngle(88, 1)).toBe(false);
  });

  it("a Rechteck and a Quadrat pass for every rotation; a parallelogram and an irregular Viereck do not", () => {
    for (let rot = 0; rot < 360; rot += 15) {
      expect(isRectangle(rectangle(2, 1, rot))).toBe(true);
      expect(isRectangle(regularPolygon(4, rot))).toBe(true);
      expect(isSquare(regularPolygon(4, rot))).toBe(true);
      expect(isSquare(rectangle(2, 1, rot))).toBe(false);
      expect(isRectangle(parallelogram(2, 1, 0.6, rot))).toBe(false);
    }
    const odd = [
      { x: 0, y: 0 },
      { x: 3, y: 0.4 },
      { x: 2.6, y: 2 },
      { x: 0.3, y: 1.7 },
    ];
    expect(isRectangle(odd)).toBe(false);
    expect(isRectangle(regularPolygon(5))).toBe(false);
    expect(rightCorners(rectangle(3, 1))).toEqual([0, 1, 2, 3]);
    expect(rightCorners(regularPolygon(3))).toEqual([]);
  });

  it("the right-angle mark is a small square inside the corner", () => {
    const r = rectangle(2, 2);
    const m = cornerMark(r, 0, 0.2);
    expect(m).toHaveLength(3);
    const c = r[0];
    // Every mark point lies inside the rectangle, 0.2 from the corner along each side.
    for (const p of m) {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(1 + 1e-9);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(Math.hypot((m[0]?.x ?? 0) - (c?.x ?? 0), (m[0]?.y ?? 0) - (c?.y ?? 0))).toBeCloseTo(0.2);
    expect(Math.hypot((m[1]?.x ?? 0) - (c?.x ?? 0), (m[1]?.y ?? 0) - (c?.y ?? 0))).toBeCloseTo(0.2 * Math.SQRT2);
  });
});

describe("shape-math crossing, layout and spacing", () => {
  it("finds a self-crossing outline (a bow tie) and passes a plain one", () => {
    const bow = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];
    expect(selfCrossing(bow)).toBe(true);
    expect(selfCrossing(rectangle(2, 1))).toBe(false);
    expect(selfCrossing(regularPolygon(7))).toBe(false);
  });

  it("shapeLayout fits the outline into the box with the padding kept, centred, aspect kept", () => {
    const l = shapeLayout(rectangle(2, 1), 320, 28);
    const xs = l.points.map((p) => p.x);
    const ys = l.points.map((p) => p.y);
    expect(Math.min(...xs)).toBeCloseTo(28);
    expect(Math.max(...xs)).toBeCloseTo(292);
    expect(Math.min(...ys)).toBeCloseTo(160 - 66);
    expect(Math.max(...ys)).toBeCloseTo(160 + 66);
    expect(l.scale).toBeCloseTo(132);
  });

  it("minCornerGap measures the closest two corners at the render size", () => {
    expect(minCornerGap(rectangle(2, 1), 320, 28)).toBeCloseTo(132);
    expect(minCornerGap(regularPolygon(8), 320, 28)).toBeGreaterThan(56);
  });

  it("outsidePoint sits beyond a side's middle, away from the shape", () => {
    const r = rectangle(2, 1);
    const p = outsidePoint(r, 0, 0.3);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(-0.8);
  });
});

describe("shape-math drawPolygon", () => {
  it("2000 seeded draws keep every rule: n corners, angles in range, sides, 56 px apart at 320 px, no crossing", () => {
    const rand = mulberry32(7);
    for (let i = 0; i < 2000; i++) {
      const n = 3 + (i % 6);
      const jit = i % 4;
      const inward = n >= 6 && jit === 3;
      const p = drawPolygon(n, jit, (i % 12) * 30, rand, { inward });
      expect(p).toHaveLength(n);
      expect(polygonOk(p, { inward })).toBe(true);
      const a = interiorAngles(p);
      for (const d of a) {
        expect(d).toBeGreaterThanOrEqual(35);
        expect(d).toBeLessThanOrEqual(inward ? 220 : 180);
        // A corner that is not right stays clearly away from right, so it never "looks right" (shapes plan risk).
        if (!isRightAngle(d)) expect(Math.abs(d - 90)).toBeGreaterThanOrEqual(15);
      }
      const s = sideLengths(p);
      expect(Math.min(...s) / Math.max(...s)).toBeGreaterThanOrEqual(0.35);
      expect(minCornerGap(p, 320)).toBeGreaterThanOrEqual(56);
      expect(selfCrossing(p)).toBe(false);
    }
  });

  it("with inward allowed, an inward corner does appear", () => {
    const rand = mulberry32(11);
    let inwardSeen = 0;
    for (let i = 0; i < 200; i++) {
      const p = drawPolygon(6 + (i % 3), 3, 0, rand, { inward: true });
      if (interiorAngles(p).some((d) => d > 180)) inwardSeen++;
    }
    expect(inwardSeen).toBeGreaterThan(20);
  });

  it("jit 0 is the regular polygon, turned by rot", () => {
    const p = drawPolygon(5, 0, 30, mulberry32(1));
    const r = regularPolygon(5, 30);
    p.forEach((q, i) => {
      expect(q.x).toBeCloseTo(r[i]?.x ?? NaN);
      expect(q.y).toBeCloseTo(r[i]?.y ?? NaN);
    });
  });

  it("refuses a corner count it cannot draw", () => {
    expect(() => drawPolygon(2, 0, 0, Math.random)).toThrow(RangeError);
    expect(() => regularPolygon(2.5)).toThrow(RangeError);
  });
});
