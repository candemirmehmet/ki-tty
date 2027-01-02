// Folds, pure: the hinge line across a picture, the flap and the half that stays, where a point lands once folded,
// and which way the hinge axis points so the flap lifts toward her. FoldView and NetFold (fold.tsx, net-fold.tsx) use it.
import type { Pt } from "./shape-math.ts";

/** Where the fold runs: a vertical or horizontal line at a share of the width or height (default the middle), or a
 *  diagonal from the top-left or the top-right corner. */
export type FoldLine =
  | { readonly axis: "vertical"; readonly at?: number }
  | { readonly axis: "horizontal"; readonly at?: number }
  | { readonly axis: "diagonal"; readonly from: "tl" | "tr" };

/** Which side moves. `start` is the left for a vertical line, the top for a horizontal one and, for a diagonal, the
 *  side that holds the left edge. */
export type FoldFlap = "start" | "end";

export interface FoldGeometry {
  readonly p1: Pt;
  readonly p2: Pt;
  /** Px outlines (clip polygons) of the moving and the staying part. */
  readonly flap: readonly Pt[];
  readonly stay: readonly Pt[];
  /** Unit hinge axis in the page, turned so a positive turn lifts the flap toward her (`liftZ` > 0). */
  readonly axis: Pt;
  /** A point on the hinge line: the turn's origin. */
  readonly origin: Pt;
  /** Where a point of the picture lands once folded over. */
  mirror(p: Pt): Pt;
}

/** The reflection of `p` in the line through a and b. */
export function mirrorAcross(p: Pt, a: Pt, b: Pt): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
  const fx = a.x + t * dx;
  const fy = a.y + t * dy;
  return { x: 2 * fx - p.x, y: 2 * fy - p.y };
}

/** Height above the page after a small positive turn about `u`, for a point `r` from the origin (CSS rotate3d, z toward her). */
export function liftZ(u: Pt, r: Pt): number {
  return u.x * r.y - u.y * r.x;
}

/** The unit axis along the hinge from p1 to p2, flipped when needed so `flapPoint` lifts toward her. */
export function hingeAxis(p1: Pt, p2: Pt, flapPoint: Pt): Pt {
  const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
  const u = { x: (p2.x - p1.x) / len, y: (p2.y - p1.y) / len };
  return liftZ(u, { x: flapPoint.x - p1.x, y: flapPoint.y - p1.y }) >= 0 ? u : { x: -u.x, y: -u.y };
}

const centre = (ps: readonly Pt[]): Pt => ({
  x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
  y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
});

/** The fold across a w x h picture. */
export function foldGeometry(line: FoldLine, w: number, h: number, flap: FoldFlap = "start"): FoldGeometry {
  let p1: Pt;
  let p2: Pt;
  let start: Pt[];
  let end: Pt[];
  if (line.axis === "vertical") {
    const x = (line.at ?? 0.5) * w;
    [p1, p2] = [
      { x, y: 0 },
      { x, y: h },
    ];
    start = [{ x: 0, y: 0 }, p1, p2, { x: 0, y: h }];
    end = [p1, { x: w, y: 0 }, { x: w, y: h }, p2];
  } else if (line.axis === "horizontal") {
    const y = (line.at ?? 0.5) * h;
    [p1, p2] = [
      { x: 0, y },
      { x: w, y },
    ];
    start = [{ x: 0, y: 0 }, { x: w, y: 0 }, p2, p1];
    end = [p1, p2, { x: w, y: h }, { x: 0, y: h }];
  } else if (line.from === "tl") {
    [p1, p2] = [
      { x: 0, y: 0 },
      { x: w, y: h },
    ];
    start = [p1, p2, { x: 0, y: h }];
    end = [p1, { x: w, y: 0 }, p2];
  } else {
    [p1, p2] = [
      { x: w, y: 0 },
      { x: 0, y: h },
    ];
    start = [{ x: 0, y: 0 }, p1, p2];
    end = [p1, { x: w, y: h }, p2];
  }
  const moving = flap === "start" ? start : end;
  return {
    p1,
    p2,
    flap: moving,
    stay: flap === "start" ? end : start,
    axis: hingeAxis(p1, p2, centre(moving)),
    origin: p1,
    mirror: (p) => mirrorAcross(p, p1, p2),
  };
}

/** A px outline as a CSS clip-path. */
export function clipPolygon(ps: readonly Pt[]): string {
  return `polygon(${ps.map((p) => `${p.x}px ${p.y}px`).join(", ")})`;
}
