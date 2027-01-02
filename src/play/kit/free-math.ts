// Where a free target sits: a point or a line on a picture, turned into a px box at least 48 px across.
// Pure, so the boxes are tested without a page.

/** A point in the picture's own units (its viewBox, or px). */
export interface FreePoint {
  readonly x: number;
  readonly y: number;
}

/** A line from one point to another, in the picture's units. */
export interface FreeLine {
  readonly from: FreePoint;
  readonly to: FreePoint;
}

export type FreePlace = FreePoint | FreeLine;

/** Px per unit on each axis. */
export interface FreeScaleXY {
  readonly x: number;
  readonly y: number;
}

/** A frame-relative px box, turned `rotate` degrees about its centre. */
export interface FreeBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly rotate: number;
}

export function isFreeLine(p: FreePlace): p is FreeLine {
  return "from" in p;
}

/** Px per unit of a picture drawn at `size` px whose units are `view` (no view: the units are px). */
export function freeScale(size: { readonly w: number; readonly h: number }, view?: { readonly w: number; readonly h: number }): FreeScaleXY {
  if (!view) return { x: 1, y: 1 };
  return { x: size.w / view.w, y: size.h / view.h };
}

/**
 * The px box of a place. A point: min x min, centred on it. A line: along it its px length (at least min),
 * across it min, centred on its middle and turned to its angle. `inset` takes min/2 off each end of a line (never
 * below min), so lines that meet at a corner, and a corner target there, do not overlap.
 */
export function freeBox(place: FreePlace, scale: number | FreeScaleXY, min = 48, o?: { readonly inset?: boolean }): FreeBox {
  const s = typeof scale === "number" ? { x: scale, y: scale } : scale;
  if (!isFreeLine(place)) {
    return { left: place.x * s.x - min / 2, top: place.y * s.y - min / 2, width: min, height: min, rotate: 0 };
  }
  const dx = (place.to.x - place.from.x) * s.x;
  const dy = (place.to.y - place.from.y) * s.y;
  const cx = ((place.from.x + place.to.x) / 2) * s.x;
  const cy = ((place.from.y + place.to.y) / 2) * s.y;
  const width = Math.max(Math.hypot(dx, dy) - (o?.inset ? min : 0), min);
  const rotate = dx === 0 && dy === 0 ? 0 : (Math.atan2(dy, dx) * 180) / Math.PI;
  return { left: cx - width / 2, top: cy - min / 2, width, height: min, rotate };
}

/** An upright box moved inside a picture of `size` px (a point target at its edge); a turned box stays as it is. */
export function freeClamp(b: FreeBox, size: { readonly w: number; readonly h: number }): FreeBox {
  if (b.rotate !== 0) return b;
  const left = Math.min(Math.max(b.left, 0), Math.max(size.w - b.width, 0));
  const top = Math.min(Math.max(b.top, 0), Math.max(size.h - b.height, 0));
  return { ...b, left, top };
}

export type EdgeSide = "top" | "right" | "bottom" | "left";

/** One side of cell r, c as a line in cell units, `len` cells long (default 1): right along top and bottom, down along left and right. */
export function gridEdge(e: { readonly r: number; readonly c: number; readonly side: EdgeSide; readonly len?: number }): FreeLine {
  const len = e.len ?? 1;
  switch (e.side) {
    case "top":
      return { from: { x: e.c, y: e.r }, to: { x: e.c + len, y: e.r } };
    case "bottom":
      return { from: { x: e.c, y: e.r + 1 }, to: { x: e.c + len, y: e.r + 1 } };
    case "left":
      return { from: { x: e.c, y: e.r }, to: { x: e.c, y: e.r + len } };
    case "right":
      return { from: { x: e.c + 1, y: e.r }, to: { x: e.c + 1, y: e.r + len } };
  }
}
