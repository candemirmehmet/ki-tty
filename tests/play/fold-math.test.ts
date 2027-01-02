// fold-math: the hinge line of a fold, the two halves it cuts, the mirror image and the way the flap lifts.
import { describe, expect, it } from "vitest";
import { foldGeometry, hingeAxis, liftZ, mirrorAcross } from "../../src/play/kit/fold-math.ts";

const close = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x);
  expect(a.y).toBeCloseTo(b.y);
};

describe("fold-math", () => {
  it("a vertical fold in the middle: the left half is the flap and lands mirrored on the right", () => {
    const g = foldGeometry({ axis: "vertical" }, 400, 300);
    close(g.p1, { x: 200, y: 0 });
    close(g.p2, { x: 200, y: 300 });
    expect(g.flap.map((p) => p.x).every((x) => x <= 200)).toBe(true);
    expect(g.stay.map((p) => p.x).every((x) => x >= 200)).toBe(true);
    close(g.mirror({ x: 50, y: 80 }), { x: 350, y: 80 });
    const right = foldGeometry({ axis: "vertical", at: 0.25 }, 400, 300, "end");
    expect(right.flap.map((p) => p.x).every((x) => x >= 100)).toBe(true);
  });

  it("a horizontal fold takes the top half by default", () => {
    const g = foldGeometry({ axis: "horizontal" }, 400, 300);
    expect(g.flap.map((p) => p.y).every((y) => y <= 150)).toBe(true);
    close(g.mirror({ x: 10, y: 0 }), { x: 10, y: 300 });
  });

  it("a diagonal fold of a rectangle lands its corners outside the paper (Mama's claim)", () => {
    const g = foldGeometry({ axis: "diagonal", from: "tl" }, 400, 200);
    expect(g.flap).toHaveLength(3);
    const landed = g.flap.map(g.mirror);
    expect(landed.some((p) => p.x < -1 || p.x > 401 || p.y < -1 || p.y > 201)).toBe(true);
    const sq = foldGeometry({ axis: "diagonal", from: "tr" }, 300, 300);
    for (const p of sq.flap.map(sq.mirror)) {
      expect(p.x).toBeGreaterThanOrEqual(-1e-9);
      expect(p.x).toBeLessThanOrEqual(300 + 1e-9);
    }
  });

  it("mirrorAcross keeps points on the line and is its own undo", () => {
    const a = { x: 0, y: 0 };
    const b = { x: 2, y: 1 };
    close(mirrorAcross({ x: 4, y: 2 }, a, b), { x: 4, y: 2 });
    const p = { x: 1, y: 3 };
    close(mirrorAcross(mirrorAcross(p, a, b), a, b), p);
  });

  it("the hinge axis is turned so the flap lifts toward her, whichever side it is on", () => {
    const p1 = { x: 100, y: 0 };
    const p2 = { x: 100, y: 200 };
    for (const flapAt of [
      { x: 20, y: 50 },
      { x: 180, y: 50 },
    ]) {
      const u = hingeAxis(p1, p2, flapAt);
      expect(Math.hypot(u.x, u.y)).toBeCloseTo(1);
      expect(liftZ(u, { x: flapAt.x - p1.x, y: flapAt.y - p1.y })).toBeGreaterThan(0);
    }
    const g = foldGeometry({ axis: "diagonal", from: "tl" }, 400, 200);
    const inFlap = { x: 20, y: 150 };
    expect(liftZ(g.axis, { x: inFlap.x - g.origin.x, y: inFlap.y - g.origin.y })).toBeGreaterThan(0);
  });
});
