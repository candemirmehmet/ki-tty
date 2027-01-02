// Flat shapes, pure: polygons, their corners and sides, the right-angle, rectangle and square tests, and where the
// corners land at a render size. ShapeSvg (shape-svg.tsx) draws from these; stories place their targets from the same
// `shapeLayout`, so a 48 px corner target sits exactly on the drawn corner. Screen coordinates: y grows downward.

export interface Pt {
  readonly x: number;
  readonly y: number;
}

const RAD = Math.PI / 180;

function wholeCount(n: number): void {
  if (!Number.isInteger(n) || n < 3 || n > 24) throw new RangeError(`shape-math: no polygon with ${n} corners`);
}

const turnPt = (p: Pt, deg: number): Pt => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};

const wrap = <T>(xs: readonly T[], i: number): T => xs[((i % xs.length) + xs.length) % xs.length] as T;

/** n corners on a circle of radius 1 around 0, 0: the first at the top, then clockwise on screen, turned by `rotDeg`. */
export function regularPolygon(n: number, rotDeg = 0): Pt[] {
  wholeCount(n);
  return Array.from({ length: n }, (_, i) => {
    const a = (-90 + (i * 360) / n + rotDeg) * RAD;
    return { x: Math.cos(a), y: Math.sin(a) };
  });
}

/** A w x h rectangle centred on 0, 0, corners from the top left clockwise, turned by `rotDeg`. */
export function rectangle(w: number, h: number, rotDeg = 0): Pt[] {
  return [
    { x: -w / 2, y: -h / 2 },
    { x: w / 2, y: -h / 2 },
    { x: w / 2, y: h / 2 },
    { x: -w / 2, y: h / 2 },
  ].map((p) => turnPt(p, rotDeg));
}

/** A parallelogram: the top side shifted right by `slant` against the bottom one (0 gives the rectangle). */
export function parallelogram(w: number, h: number, slant: number, rotDeg = 0): Pt[] {
  return [
    { x: -w / 2 + slant / 2, y: -h / 2 },
    { x: w / 2 + slant / 2, y: -h / 2 },
    { x: w / 2 - slant / 2, y: h / 2 },
    { x: -w / 2 - slant / 2, y: h / 2 },
  ].map((p) => turnPt(p, rotDeg));
}

/** Twice the signed area; its sign says which way round the corners run. */
function area2(p: readonly Pt[]): number {
  let a = 0;
  p.forEach((q, i) => {
    const r = wrap(p, i + 1);
    a += q.x * r.y - r.x * q.y;
  });
  return a;
}

/** The inside angle at every corner, in degrees; an inward corner reads above 180. Either corner order works. */
export function interiorAngles(p: readonly Pt[]): number[] {
  const s = area2(p) >= 0 ? 1 : -1;
  return p.map((b, i) => {
    const a = wrap(p, i - 1);
    const c = wrap(p, i + 1);
    const d1 = { x: b.x - a.x, y: b.y - a.y };
    const d2 = { x: c.x - b.x, y: c.y - b.y };
    const turn = Math.atan2(d1.x * d2.y - d1.y * d2.x, d1.x * d2.x + d1.y * d2.y) / RAD;
    return 180 - s * turn;
  });
}

/** Side i runs from corner i to corner i + 1. */
export function sideLengths(p: readonly Pt[]): number[] {
  return p.map((q, i) => {
    const r = wrap(p, i + 1);
    return Math.hypot(r.x - q.x, r.y - q.y);
  });
}

export function sideMidpoints(p: readonly Pt[]): Pt[] {
  return p.map((q, i) => {
    const r = wrap(p, i + 1);
    return { x: (q.x + r.x) / 2, y: (q.y + r.y) / 2 };
  });
}

/** A point `d` beyond the middle of side i, away from the shape: where a side label goes. */
export function outsidePoint(p: readonly Pt[], side: number, d: number): Pt {
  const q = wrap(p, side);
  const r = wrap(p, side + 1);
  const len = Math.hypot(r.x - q.x, r.y - q.y) || 1;
  const s = area2(p) >= 0 ? 1 : -1;
  const nx = (s * (r.y - q.y)) / len;
  const ny = (s * -(r.x - q.x)) / len;
  return { x: (q.x + r.x) / 2 + nx * d, y: (q.y + r.y) / 2 + ny * d };
}

/** The paper-corner rule: within `tol` degrees of 90 fits (85 to 95 by default, shapes plan). */
export function isRightAngle(deg: number, tol = 5): boolean {
  return Math.abs(deg - 90) <= tol;
}

/** Indices of the corners that fit the paper corner. */
export function rightCorners(p: readonly Pt[], tol = 5): number[] {
  return interiorAngles(p).flatMap((d, i) => (isRightAngle(d, tol) ? [i] : []));
}

/** Four corners, each right. */
export function isRectangle(p: readonly Pt[], tol = 5): boolean {
  return p.length === 4 && rightCorners(p, tol).length === 4;
}

/** A rectangle whose shortest side is within `sideTol` (a share) of its longest. */
export function isSquare(p: readonly Pt[], tol = 5, sideTol = 0.05): boolean {
  if (!isRectangle(p, tol)) return false;
  const s = sideLengths(p);
  return Math.min(...s) / Math.max(...s) >= 1 - sideTol;
}

/** The right-angle mark at corner i: three points of a small square of side `s` inside the corner (a path M 0 L 1 L 2). */
export function cornerMark(p: readonly Pt[], i: number, s: number): [Pt, Pt, Pt] {
  const c = wrap(p, i);
  const unit = (q: Pt) => {
    const l = Math.hypot(q.x - c.x, q.y - c.y) || 1;
    return { x: (q.x - c.x) / l, y: (q.y - c.y) / l };
  };
  const u = unit(wrap(p, i - 1));
  const v = unit(wrap(p, i + 1));
  return [
    { x: c.x + u.x * s, y: c.y + u.y * s },
    { x: c.x + (u.x + v.x) * s, y: c.y + (u.y + v.y) * s },
    { x: c.x + v.x * s, y: c.y + v.y * s },
  ];
}

const orient = (a: Pt, b: Pt, c: Pt) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));

/** Two sides that are not neighbours cross (a bow tie). */
export function selfCrossing(p: readonly Pt[]): boolean {
  const n = p.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const a = wrap(p, i);
      const b = wrap(p, i + 1);
      const c = wrap(p, j);
      const d = wrap(p, j + 1);
      if (orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0) return true;
    }
  }
  return false;
}

export type Box = number | { readonly w: number; readonly h: number };

export interface ShapeLayout {
  /** The corners in px inside the box. */
  readonly points: readonly Pt[];
  /** Px per unit of the given outline. */
  readonly scale: number;
  readonly w: number;
  readonly h: number;
  /** Any point of the outline's units in px (for marks and labels computed on the unit outline). */
  px(q: Pt): Pt;
}

/** Default room around the outline: half a 48 px target plus a little, so corner targets stay inside the box. */
export const SHAPE_PAD = 28;

/** Fits the outline into the box, keeping its aspect, centred, `pad` px clear on the tight side. */
export function shapeLayout(p: readonly Pt[], box: Box, pad = SHAPE_PAD): ShapeLayout {
  const w = typeof box === "number" ? box : box.w;
  const h = typeof box === "number" ? box : box.h;
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const px = (q: Pt): Pt => ({ x: w / 2 + (q.x - cx) * scale, y: h / 2 + (q.y - cy) * scale });
  return { points: p.map(px), scale, w, h, px };
}

/** The closest two corners, in px at the render size. */
export function minCornerGap(p: readonly Pt[], box: Box, pad = SHAPE_PAD): number {
  const q = shapeLayout(p, box, pad).points;
  let best = Infinity;
  for (let i = 0; i < q.length; i++) {
    for (let j = i + 1; j < q.length; j++) {
      const a = q[i] as Pt;
      const b = q[j] as Pt;
      best = Math.min(best, Math.hypot(a.x - b.x, a.y - b.y));
    }
  }
  return best;
}

export interface PolygonRules {
  /** One inward corner may appear (angles up to 220 degrees). */
  readonly inward?: boolean;
  readonly minAngle?: number;
  /** Shortest side at least this share of the longest. */
  readonly sideRatio?: number;
  /** A corner that is not right stays this far from 90, so it never looks right and fails the paper corner. */
  readonly clearOfRight?: number;
  readonly tol?: number;
  /** Corners at least `gap` px apart when drawn in `box`. */
  readonly box?: Box;
  readonly gap?: number;
  readonly pad?: number;
}

const RULES = { minAngle: 35, sideRatio: 0.35, clearOfRight: 15, tol: 5, box: 320, gap: 56, pad: SHAPE_PAD } as const;

/** The shapes plan's rules for a drawn Förmli. */
export function polygonOk(p: readonly Pt[], rules: PolygonRules = {}): boolean {
  const r = { ...RULES, ...rules };
  const maxAngle = r.inward ? 220 : 180;
  for (const d of interiorAngles(p)) {
    if (d < r.minAngle || d > maxAngle) return false;
    if (!isRightAngle(d, r.tol) && Math.abs(d - 90) < r.clearOfRight) return false;
  }
  const s = sideLengths(p);
  if (Math.min(...s) / Math.max(...s) < r.sideRatio) return false;
  if (selfCrossing(p)) return false;
  return minCornerGap(p, r.box, r.pad) >= r.gap;
}

const TRIES = 2000;

/**
 * n corners with jitter `jit` (0 regular, 3 strong) in angle and radius, turned by `rotDeg`, kept to `rules`.
 * With `rules.inward` one corner is pulled in, so an inward corner is likely, never promised.
 * When no draw passes in 2000 tries the regular polygon comes back (it passes every default rule for 3 to 8 corners).
 */
export function drawPolygon(n: number, jit: number, rotDeg: number, rand: () => number, rules: PolygonRules = {}): Pt[] {
  wholeCount(n);
  const regular = regularPolygon(n, rotDeg);
  if (jit <= 0) return regular;
  const step = 360 / n;
  for (let t = 0; t < TRIES; t++) {
    const dip = rules.inward ? Math.floor(rand() * n) : -1;
    const p = Array.from({ length: n }, (_, i) => {
      const a = (-90 + i * step + rotDeg + (rand() * 2 - 1) * jit * 0.09 * step) * RAD;
      const r = i === dip ? 0.5 + rand() * 0.2 : 1 + (rand() * 2 - 1) * jit * 0.1;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    });
    if (polygonOk(p, rules)) return p;
  }
  return regular;
}
