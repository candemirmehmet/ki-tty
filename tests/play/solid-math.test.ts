// solid-math: the solids' parts, the oblique picture, hidden parts and the quarter turn.
import { describe, expect, it } from "vitest";
import { SOLID_COUNTS, solidLayout, solidModel } from "../../src/play/kit/solid-math.ts";
import type { PolyKind } from "../../src/play/kit/solid-math.ts";

const POLY: readonly PolyKind[] = ["cube", "cuboid", "prism", "pyramid", "tetra"];

describe("solid-math parts", () => {
  it("each polyhedron's corners, edges and faces come from its model and keep Euler's rule", () => {
    expect(SOLID_COUNTS.cube).toEqual({ corners: 8, edges: 12, faces: 6 });
    expect(SOLID_COUNTS.pyramid).toEqual({ corners: 5, edges: 8, faces: 5 });
    expect(SOLID_COUNTS.prism).toEqual({ corners: 6, edges: 9, faces: 5 });
    expect(SOLID_COUNTS.tetra).toEqual({ corners: 4, edges: 6, faces: 4 });
    for (const k of POLY) {
      const m = solidModel(k);
      const c = SOLID_COUNTS[k];
      expect([m.vertices.length, m.edges.length, m.faces.length]).toEqual([c.corners, c.edges, c.faces]);
      expect(c.corners - c.edges + c.faces).toBe(2);
    }
  });

  it("a cuboid of 1 x 1 x 3 blocks has the cube's counts", () => {
    const m = solidModel("cuboid", { l: 3, w: 1, h: 1 });
    expect([m.vertices.length, m.edges.length, m.faces.length]).toEqual([8, 12, 6]);
  });
});

describe("solid-math oblique picture", () => {
  const count = (kind: PolyKind, turn: number) => {
    const v = solidLayout(kind, { box: 360, turn });
    return {
      corners: v.vertices.filter((p) => !p.hidden).length,
      edges: v.edges.filter((e) => !e.hidden).length,
      faces: v.faces.filter((f) => !f.hidden).length,
    };
  };

  it("a cube shows 7 corners, 9 edges and 3 faces at every quarter turn (her visible-only slip)", () => {
    for (const t of [0, 1, 2, 3]) expect(count("cube", t)).toEqual({ corners: 7, edges: 9, faces: 3 });
    expect(count("cuboid", 0)).toEqual({ corners: 7, edges: 9, faces: 3 });
  });

  it("front, top and right show first; a quarter turn brings the right face to the front and the back into view", () => {
    const shown = (turn: number) =>
      solidLayout("cube", { box: 360, turn })
        .faces.filter((f) => !f.hidden)
        .map((f) => f.id)
        .sort();
    expect(shown(0)).toEqual(["front", "right", "top"]);
    expect(shown(1)).toEqual(["back", "right", "top"]);
    expect(shown(2)).toEqual(["back", "left", "top"]);
    expect(shown(3)).toEqual(["front", "left", "top"]);
  });

  it("each corner says where it sits; at turn 0 the hidden one is back, bottom, left", () => {
    const v = solidLayout("cube", { box: 360 });
    const hidden = v.vertices.filter((p) => p.hidden);
    expect(hidden).toHaveLength(1);
    expect(hidden[0]?.place).toEqual({ depth: "back", level: "bottom", side: "left" });
    const apex = solidLayout("pyramid", { box: 360 }).vertices.find((p) => p.place.level === "top");
    expect(apex?.place).toEqual({ depth: "middle", level: "top", side: "middle" });
  });

  it("the picture fits the box with the padding kept, and the scale holds through a turn", () => {
    for (const k of POLY) {
      for (const turn of [0, 0.5, 1, 2.25, 3]) {
        const v = solidLayout(k, { box: { w: 400, h: 360 }, turn });
        for (const p of v.vertices) {
          expect(p.x).toBeGreaterThanOrEqual(28 - 1e-9);
          expect(p.x).toBeLessThanOrEqual(400 - 28 + 1e-9);
          expect(p.y).toBeGreaterThanOrEqual(28 - 1e-9);
          expect(p.y).toBeLessThanOrEqual(360 - 28 + 1e-9);
        }
      }
      expect(solidLayout(k, { box: 360, turn: 0 }).scale).toBeCloseTo(solidLayout(k, { box: 360, turn: 0.5 }).scale);
    }
  });

  it("a still picture fits its own turn and draws bigger", () => {
    expect(solidLayout("cube", { box: 360, still: true }).scale).toBeGreaterThan(solidLayout("cube", { box: 360 }).scale);
  });

  it("a long cuboid's front face is three times as wide as high", () => {
    const v = solidLayout("cuboid", { box: 400, dims: { l: 3, w: 1, h: 1 } });
    const front = v.faces.find((f) => f.id === "front");
    const xs = front?.points.map((p) => p.x) ?? [];
    const ys = front?.points.map((p) => p.y) ?? [];
    expect((Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys))).toBeCloseTo(3);
  });

  it("blocks draw seams on the faces she sees: a 3 x 1 x 1 cuboid gets two on the front and two on top", () => {
    const v = solidLayout("cuboid", { box: 400, dims: { l: 3, w: 1, h: 1 }, blocks: true });
    expect(v.seams).toHaveLength(4);
    expect(solidLayout("cuboid", { box: 400, dims: { l: 3, w: 1, h: 1 } }).seams).toHaveLength(0);
  });

  it("curved solids have no corners and draw their back rim dashed", () => {
    for (const k of ["cylinder", "cone", "sphere"] as const) {
      const v = solidLayout(k, { box: 360 });
      expect(v.vertices).toHaveLength(0);
      expect(v.arcs.some((a) => a.half === "back" && a.hidden)).toBe(true);
      expect(v.arcs.some((a) => a.half !== "back" && !a.hidden)).toBe(true);
    }
    expect(solidLayout("cone", { box: 360 }).apex).toBeDefined();
    expect(solidLayout("cylinder", { box: 360 }).faces.map((f) => f.id).sort()).toEqual(["bottom", "side", "top"]);
  });
});
