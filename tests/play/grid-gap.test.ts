import { describe, expect, it } from "vitest";
import { gapBox, gridGeometry } from "../../src/play/kit/grid.tsx";

const c0 = { r: 0, c: 0 };
const c1 = { r: 0, c: 1 };
const c2 = { r: 0, c: 2 };

describe("gapBox", () => {
  it("gap 0: centred on the shared edge of two cells in a row, padded to 48 px", () => {
    const g = gridGeometry({ rows: 1, cols: 6, pitch: 80 });
    const b = gapBox(g, [c0, c1]);
    expect(b.left + b.width / 2).toBe(80);
    expect(b.top + b.height / 2).toBe(40);
    expect(b.width).toBeGreaterThanOrEqual(48);
    expect(b.height).toBeGreaterThanOrEqual(48);
  });

  it("the pair may come in either order", () => {
    const g = gridGeometry({ rows: 1, cols: 6, pitch: 80 });
    expect(gapBox(g, [c1, c0])).toEqual(gapBox(g, [c0, c1]));
  });

  it("gap 8: the centre sits in the middle of the 8 px gap", () => {
    const g = gridGeometry({ rows: 1, cols: 6, pitch: 80, gap: 8 });
    const b = gapBox(g, [c0, c1]);
    // Cell 0 ends at 72 px, cell 1 starts at 80 px.
    expect(b.left + b.width / 2).toBe(76);
    expect(b.top + b.height / 2).toBe(36);
  });

  it("a row pair: along moves the box up (negative) along the shared edge", () => {
    const g = gridGeometry({ rows: 1, cols: 6, pitch: 80 });
    const a = gapBox(g, [c0, c1]);
    const b = gapBox(g, [c0, c1], 48, -60);
    expect(b.top).toBe(a.top - 60);
    expect(b.left).toBe(a.left);
  });

  it("a column pair: centred on the horizontal edge, along moves it left", () => {
    const g = gridGeometry({ rows: 2, cols: 6, pitch: 80 });
    const top = { r: 0, c: 2 };
    const below = { r: 1, c: 2 };
    const a = gapBox(g, [top, below]);
    expect(a.top + a.height / 2).toBe(80);
    expect(a.left + a.width / 2).toBe(200);
    const b = gapBox(g, [top, below], 48, -60);
    expect(b.left).toBe(a.left - 60);
    expect(b.top).toBe(a.top);
  });

  it("min grows the box; a gap wider than min sets the width across", () => {
    const g = gridGeometry({ rows: 1, cols: 6, pitch: 80, gap: 60 });
    const b = gapBox(g, [c0, c1], 56);
    expect(b.height).toBe(56);
    expect(b.width).toBe(60);
  });

  it("two cells that share no edge throw", () => {
    const g = gridGeometry({ rows: 2, cols: 6, pitch: 80 });
    expect(() => gapBox(g, [c0, c2])).toThrow();
    expect(() => gapBox(g, [c0, { r: 1, c: 1 }])).toThrow();
    expect(() => gapBox(g, [c0, c0])).toThrow();
  });
});
