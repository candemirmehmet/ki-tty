import { describe, expect, it } from "vitest";
import { DRAG_TAIL_MS, clickIsDragTail, dropPoint } from "../../src/play/kit/pointer.ts";
describe("clickIsDragTail", () => {
  it("no drag, no swallow", () => expect(clickIsDragTail(null, 1000)).toBe(false));
  it("the click that ends a mouse drag is swallowed", () => expect(clickIsDragTail(1000, 1050)).toBe(true));
  it("a later tap is not", () => expect(clickIsDragTail(1000, 1000 + DRAG_TAIL_MS + 1)).toBe(false));
});
describe("dropPoint", () => {
  it("uses client coordinates of a pointer event", () =>
    expect(dropPoint({ clientX: 10, clientY: 20 }, { x: 500, y: 900 }, { x: 0, y: 300 })).toEqual({ x: 10, y: 20 }));
  it("uses the changed touch of a touch end", () =>
    expect(dropPoint({ changedTouches: [{ clientX: 7, clientY: 8 }] }, { x: 1, y: 1 }, { x: 0, y: 0 })).toEqual({ x: 7, y: 8 }));
  it("falls back to the page point minus scroll", () =>
    expect(dropPoint({}, { x: 500, y: 900 }, { x: 0, y: 300 })).toEqual({ x: 500, y: 600 }));
});
