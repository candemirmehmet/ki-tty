import { describe, expect, it } from "vitest";
import { freeBox, freeClamp, freeScale, gridEdge } from "../../src/play/kit/free-math.ts";
import type { FreePoint } from "../../src/play/kit/free-math.ts";

describe("kit free-math freeBox", () => {
  it("a point is a min x min box centred on it", () => {
    expect(freeBox({ x: 100, y: 50 }, 1)).toEqual({ left: 76, top: 26, width: 48, height: 48, rotate: 0 });
    expect(freeBox({ x: 10, y: 10 }, 2, 60)).toEqual({ left: -10, top: -10, width: 60, height: 60, rotate: 0 });
  });

  it("a horizontal line runs its px length, min thick, centred on its middle", () => {
    expect(freeBox({ from: { x: 0, y: 20 }, to: { x: 200, y: 20 } }, 1)).toEqual({ left: 0, top: -4, width: 200, height: 48, rotate: 0 });
  });

  it("a vertical line turns 90 degrees about its middle", () => {
    const b = freeBox({ from: { x: 50, y: 0 }, to: { x: 50, y: 100 } }, 1);
    expect(b.rotate).toBeCloseTo(90);
    expect(b.width).toBeCloseTo(100);
    expect(b.left + b.width / 2).toBeCloseTo(50);
    expect(b.top + b.height / 2).toBeCloseTo(50);
  });

  it("a diagonal takes its true length and angle in px, also with a different scale per axis", () => {
    const d = freeBox({ from: { x: 0, y: 0 }, to: { x: 100, y: 100 } }, 1);
    expect(d.rotate).toBeCloseTo(45);
    expect(d.width).toBeCloseTo(Math.hypot(100, 100));
    const s = freeBox({ from: { x: 0, y: 0 }, to: { x: 1, y: 1 } }, { x: 300, y: 100 });
    expect(s.width).toBeCloseTo(Math.hypot(300, 100));
    expect(s.rotate).toBeCloseTo((Math.atan2(100, 300) * 180) / Math.PI);
  });

  it("a line shorter than min still gets min along it", () => {
    expect(freeBox({ from: { x: 0, y: 0 }, to: { x: 10, y: 0 } }, 1).width).toBe(48);
  });
});

describe("kit free-math inset and clamp", () => {
  const overlaps = (a: { left: number; top: number; width: number; height: number }, b: typeof a) =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

  it("inset shortens a line by min/2 at each end, never below min", () => {
    expect(freeBox({ from: { x: 0, y: 20 }, to: { x: 200, y: 20 } }, 1, 48, { inset: true })).toEqual({ left: 24, top: -4, width: 152, height: 48, rotate: 0 });
    expect(freeBox({ from: { x: 0, y: 0 }, to: { x: 60, y: 0 } }, 1, 48, { inset: true }).width).toBe(48);
    expect(freeBox({ x: 5, y: 5 }, 1, 48, { inset: true }).width).toBe(48);
  });

  it("the edges of a 360 px cube face with insets leave its corner boxes free", () => {
    const c: readonly FreePoint[] = [{ x: 0, y: 0 }, { x: 360, y: 0 }, { x: 360, y: 360 }, { x: 0, y: 360 }];
    const at = (i: number) => c[i % 4] as FreePoint;
    const corners = c.map((p) => freeBox(p, 1));
    const edges = c.map((p, i) => freeBox({ from: p, to: at(i + 1) }, 1, 48, { inset: true }));
    // Axis-aligned hull of each edge box (vertical ones are turned 90 degrees about their centre).
    const hull = (b: (typeof edges)[number]) => {
      const turned = Math.abs(Math.round(b.rotate) % 180) === 90;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const w = turned ? b.height : b.width, h = turned ? b.width : b.height;
      return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
    };
    for (const e of edges) for (const k of corners) expect(overlaps(hull(e), k)).toBe(false);
    const plain = freeBox({ from: at(0), to: at(1) }, 1);
    expect(overlaps(plain, freeBox(at(0), 1))).toBe(true);
  });

  it("clamp keeps an upright box inside the picture", () => {
    expect(freeClamp(freeBox({ x: 0, y: 100 }, 1), { w: 400, h: 200 })).toEqual({ left: 0, top: 76, width: 48, height: 48, rotate: 0 });
    expect(freeClamp(freeBox({ x: 400, y: 200 }, 1), { w: 400, h: 200 })).toEqual({ left: 352, top: 152, width: 48, height: 48, rotate: 0 });
  });
});

describe("kit free-math freeScale and gridEdge", () => {
  it("scale is px per view unit; no view means px", () => {
    expect(freeScale({ w: 400, h: 300 })).toEqual({ x: 1, y: 1 });
    expect(freeScale({ w: 400, h: 300 }, { w: 8, h: 6 })).toEqual({ x: 50, y: 50 });
  });

  it("an edge of cell r, c is a line in cell units, len cells long", () => {
    expect(gridEdge({ r: 1, c: 2, side: "top" })).toEqual({ from: { x: 2, y: 1 }, to: { x: 3, y: 1 } });
    expect(gridEdge({ r: 1, c: 2, side: "bottom", len: 3 })).toEqual({ from: { x: 2, y: 2 }, to: { x: 5, y: 2 } });
    expect(gridEdge({ r: 1, c: 2, side: "left", len: 2 })).toEqual({ from: { x: 2, y: 1 }, to: { x: 2, y: 3 } });
    expect(gridEdge({ r: 1, c: 2, side: "right" })).toEqual({ from: { x: 3, y: 1 }, to: { x: 3, y: 2 } });
  });
});
