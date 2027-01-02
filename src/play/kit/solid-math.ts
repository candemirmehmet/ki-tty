// Solids, pure: the parts of each solid and its oblique picture (the school "Schrägbild": depth drawn up and to the
// right at 45 degrees, half length). SolidSvg (solid-svg.tsx) draws from `solidLayout`; a story's corner, edge and face
// targets take their points from the same layout. 3D axes: x right, y up, z into the page; the front sits at z = 0.
import type { Box, Pt } from "./shape-math.ts";

export type PolyKind = "cube" | "cuboid" | "prism" | "pyramid" | "tetra";
export type CurvedKind = "cylinder" | "cone" | "sphere";
export type SolidKind = PolyKind | CurvedKind;

/** Sizes in blocks: l along x (width on screen), w along z (depth), h up. */
export interface SolidDims {
  readonly l: number;
  readonly w: number;
  readonly h: number;
}

type V3 = readonly [number, number, number];

export interface SolidModel {
  readonly vertices: readonly V3[];
  /** Corner indices of each edge. */
  readonly edges: readonly (readonly [number, number])[];
  readonly faces: readonly { readonly id: string; readonly corners: readonly number[] }[];
}

const DEFAULT_DIMS: Readonly<Record<SolidKind, SolidDims>> = {
  cube: { l: 1, w: 1, h: 1 },
  cuboid: { l: 2, w: 1, h: 1 },
  prism: { l: 1.2, w: 1.6, h: 0.9 },
  pyramid: { l: 1, w: 1, h: 1 },
  tetra: { l: 1.2, w: 1.2, h: 1 },
  cylinder: { l: 1, w: 1, h: 1.3 },
  cone: { l: 1, w: 1, h: 1.3 },
  sphere: { l: 1, w: 1, h: 1 },
};

function edgesOf(faces: SolidModel["faces"]): [number, number][] {
  const seen = new Map<string, [number, number]>();
  for (const f of faces) {
    f.corners.forEach((a, i) => {
      const b = f.corners[(i + 1) % f.corners.length] as number;
      const e: [number, number] = a < b ? [a, b] : [b, a];
      seen.set(e.join(","), e);
    });
  }
  return [...seen.values()];
}

/** The corners and faces of a polyhedron; a cube ignores `dims`. */
export function solidModel(kind: PolyKind, dims?: SolidDims): SolidModel {
  const { l, w, h } = kind === "cube" ? DEFAULT_DIMS.cube : (dims ?? DEFAULT_DIMS[kind]);
  let vertices: V3[];
  let faces: { id: string; corners: number[] }[];
  if (kind === "cube" || kind === "cuboid") {
    // Corner i: bit 0 x, bit 1 y, bit 2 z.
    vertices = Array.from({ length: 8 }, (_, i) => [i & 1 ? l : 0, i & 2 ? h : 0, i & 4 ? w : 0] as V3);
    faces = [
      { id: "front", corners: [0, 1, 3, 2] },
      { id: "back", corners: [4, 6, 7, 5] },
      { id: "left", corners: [0, 2, 6, 4] },
      { id: "right", corners: [1, 5, 7, 3] },
      { id: "bottom", corners: [0, 4, 5, 1] },
      { id: "top", corners: [2, 3, 7, 6] },
    ];
  } else if (kind === "prism") {
    // A roof beam: the triangle faces front and back.
    vertices = [
      [0, 0, 0],
      [l, 0, 0],
      [l / 2, h, 0],
      [0, 0, w],
      [l, 0, w],
      [l / 2, h, w],
    ];
    faces = [
      { id: "front", corners: [0, 1, 2] },
      { id: "back", corners: [3, 5, 4] },
      { id: "bottom", corners: [0, 3, 4, 1] },
      { id: "left", corners: [0, 2, 5, 3] },
      { id: "right", corners: [1, 4, 5, 2] },
    ];
  } else if (kind === "pyramid") {
    vertices = [
      [0, 0, 0],
      [l, 0, 0],
      [l, 0, w],
      [0, 0, w],
      [l / 2, h, w / 2],
    ];
    faces = [
      { id: "bottom", corners: [0, 3, 2, 1] },
      { id: "front", corners: [0, 1, 4] },
      { id: "right", corners: [1, 2, 4] },
      { id: "back", corners: [2, 3, 4] },
      { id: "left", corners: [3, 0, 4] },
    ];
  } else {
    const d = (w * Math.sqrt(3)) / 2;
    vertices = [
      [0, 0, 0],
      [l, 0, 0],
      [l / 2, 0, d],
      [l / 2, h, d / 3],
    ];
    faces = [
      { id: "bottom", corners: [0, 2, 1] },
      { id: "front", corners: [0, 1, 3] },
      { id: "right", corners: [1, 2, 3] },
      { id: "left", corners: [2, 0, 3] },
    ];
  }
  return { vertices, edges: edgesOf(faces), faces };
}

export interface SolidCounts {
  readonly corners: number;
  readonly edges: number;
  readonly faces: number;
}

const countsOf = (k: PolyKind): SolidCounts => {
  const m = solidModel(k);
  return { corners: m.vertices.length, edges: m.edges.length, faces: m.faces.length };
};

/** Ecken, Kanten, Flächen per polyhedron, read from the models. */
export const SOLID_COUNTS: Readonly<Record<PolyKind, SolidCounts>> = {
  cube: countsOf("cube"),
  cuboid: countsOf("cuboid"),
  prism: countsOf("prism"),
  pyramid: countsOf("pyramid"),
  tetra: countsOf("tetra"),
};

/** Where a corner sits after the turn, for its spoken name ("Ecke hinten unten links"); words are the story's. */
export interface Place {
  readonly depth: "front" | "middle" | "back";
  readonly level: "top" | "bottom";
  readonly side: "left" | "middle" | "right";
}

export interface SolidVertex extends Pt {
  readonly hidden: boolean;
  readonly place: Place;
}
export interface SolidEdge {
  readonly a: number;
  readonly b: number;
  readonly from: Pt;
  readonly to: Pt;
  readonly hidden: boolean;
}
export interface SolidFace {
  readonly id: string;
  /** Px outline; empty for a curved face. */
  readonly points: readonly Pt[];
  /** Where a face target or a paper square goes. */
  readonly centre: Pt;
  readonly hidden: boolean;
  readonly curved: boolean;
}
/** Half an ellipse (or the whole one) of a curved solid's rim. `front` is the lower half on screen. */
export interface SolidArc {
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly half: "front" | "back" | "full";
  readonly hidden: boolean;
}
export interface SolidLine {
  readonly from: Pt;
  readonly to: Pt;
  readonly hidden: boolean;
}

export interface SolidLayout {
  readonly w: number;
  readonly h: number;
  /** Px per block, the same at every turn, so a turn never makes the solid grow or shrink. */
  readonly scale: number;
  readonly vertices: readonly SolidVertex[];
  readonly edges: readonly SolidEdge[];
  readonly faces: readonly SolidFace[];
  /** Block seams on the faces she sees (`blocks`). */
  readonly seams: readonly SolidLine[];
  /** Curved solids: rims and outline lines. */
  readonly arcs: readonly SolidArc[];
  readonly lines: readonly SolidLine[];
  /** The cone's tip (a Spitze, no Ecke). */
  readonly apex?: Pt;
}

export interface SolidLayoutOpts {
  readonly box: Box;
  readonly dims?: SolidDims;
  /** Quarter turns about the upright axis; each brings the face on the right to the front. Fractions draw a turn
   *  under way. Curved solids look the same at every turn. */
  readonly turn?: number;
  readonly pad?: number;
  readonly blocks?: boolean;
  /** Fit this turn alone (a picture that never turns draws bigger). By default the fit holds for every turn. */
  readonly still?: boolean;
}

/** Depth share and angle of the oblique picture. */
const K = 0.5 * Math.SQRT1_2;
/** The rim ellipse of a curved solid: its height as a share of its width (the school drawing, not strict oblique). */
const RIM = 0.32;
const EPS = 1e-6;

const project = (p: V3): Pt => ({ x: p[0] + K * p[2], y: p[1] + K * p[2] });

function turnModel(m: SolidModel, quarters: number): V3[] {
  const xs = m.vertices.map((v) => v[0]);
  const zs = m.vertices.map((v) => v[2]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const t = (quarters * Math.PI) / 2;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return m.vertices.map(([x, y, z]) => {
    const dx = x - cx;
    const dz = z - cz;
    return [cx + dx * c + dz * s, y, cz - dx * s + dz * c] as V3;
  });
}

/** A face shows when its outward normal points against the viewing direction (-K, -K, 1). */
function faceShows(v: readonly V3[], corners: readonly number[], centre: V3): boolean {
  const [a, b, c] = corners.map((i) => v[i] as V3) as [V3, V3, V3];
  const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const w: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const outward = n[0] * (a[0] - centre[0]) + n[1] * (a[1] - centre[1]) + n[2] * (a[2] - centre[2]) >= 0 ? 1 : -1;
  return outward * (-K * n[0] - K * n[1] + n[2]) < -EPS;
}

const mean = (ps: readonly V3[]): V3 => {
  const s = ps.reduce<[number, number, number]>((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]);
  return [s[0] / ps.length, s[1] / ps.length, s[2] / ps.length];
};

function placeOf(p: V3, centre: V3, top: number): Place {
  const rel = (d: number) => (Math.abs(d) < EPS ? "middle" : d);
  const dz = rel(p[2] - centre[2]);
  const dx = rel(p[0] - centre[0]);
  return {
    depth: dz === "middle" ? "middle" : dz < 0 ? "front" : "back",
    level: p[1] > top - EPS && p[1] > centre[1] ? "top" : "bottom",
    side: dx === "middle" ? "middle" : dx < 0 ? "left" : "right",
  };
}

interface Raw {
  vertices: { p: Pt; hidden: boolean; place: Place }[];
  edges: { a: number; b: number; hidden: boolean }[];
  faces: { id: string; points: Pt[]; centre: Pt; hidden: boolean; curved: boolean }[];
  seams: { from: Pt; to: Pt; hidden: boolean }[];
  arcs: { cx: number; cy: number; rx: number; ry: number; half: SolidArc["half"]; hidden: boolean }[];
  lines: { from: Pt; to: Pt; hidden: boolean }[];
  apex?: Pt;
  /** Every point the picture reaches, for the fit. */
  reach: Pt[];
}

function rawPoly(kind: PolyKind, dims: SolidDims, turn: number, blocks: boolean): Raw {
  const m = solidModel(kind, dims);
  const v = turnModel(m, turn);
  const centre = mean(v);
  const top = Math.max(...v.map((p) => p[1]));
  const shows = m.faces.map((f) => faceShows(v, f.corners, centre));
  const faces = m.faces.map((f, i) => {
    const pts = f.corners.map((c) => v[c] as V3);
    return { id: f.id, points: pts.map(project), centre: project(mean(pts)), hidden: !shows[i], curved: false };
  });
  const touches = (c: number) => m.faces.flatMap((f, i) => (f.corners.includes(c) ? [i] : []));
  const seen = (fs: number[]) => fs.some((i) => shows[i]);
  const vertices = v.map((p, i) => ({ p: project(p), hidden: !seen(touches(i)), place: placeOf(p, centre, top) }));
  const edges = m.edges.map(([a, b]) => ({ a, b, hidden: !seen(touches(a).filter((i) => touches(b).includes(i))) }));
  const seams: Raw["seams"] = [];
  if (blocks && (kind === "cube" || kind === "cuboid")) {
    m.faces.forEach((f, i) => {
      if (!shows[i]) return;
      const [p0, p1, , p3] = f.corners.map((c) => v[c] as V3) as [V3, V3, V3, V3];
      // Two sides of the face from its first corner; a seam at every whole block along each.
      const sides: [V3, V3][] = [
        [p1, p3],
        [p3, p1],
      ];
      for (const [along, across] of sides) {
        const len = Math.round(Math.hypot(along[0] - p0[0], along[1] - p0[1], along[2] - p0[2]));
        for (let k = 1; k < len; k++) {
          const at = (q: V3): V3 => [q[0] + ((along[0] - p0[0]) * k) / len, q[1] + ((along[1] - p0[1]) * k) / len, q[2] + ((along[2] - p0[2]) * k) / len];
          seams.push({ from: project(at(p0)), to: project(at(across)), hidden: false });
        }
      }
    });
  }
  return { vertices, edges, faces, seams, arcs: [], lines: [], reach: v.map(project) };
}

function rawCurved(kind: CurvedKind, dims: SolidDims): Raw {
  const r = dims.l / 2;
  const ry = r * RIM;
  const h = kind === "sphere" ? dims.l : dims.h;
  const base = kind === "sphere" ? h / 2 : 0;
  const arcs: Raw["arcs"] = [
    { cx: 0, cy: base, rx: r, ry, half: "front", hidden: false },
    { cx: 0, cy: base, rx: r, ry, half: "back", hidden: true },
  ];
  const lines: Raw["lines"] = [];
  const faces: Raw["faces"] = [];
  let apex: Pt | undefined;
  if (kind === "cylinder") {
    arcs.push({ cx: 0, cy: h, rx: r, ry, half: "full", hidden: false });
    lines.push({ from: { x: -r, y: 0 }, to: { x: -r, y: h }, hidden: false }, { from: { x: r, y: 0 }, to: { x: r, y: h }, hidden: false });
    faces.push(
      { id: "top", points: [], centre: { x: 0, y: h }, hidden: false, curved: false },
      { id: "bottom", points: [], centre: { x: 0, y: -ry * 0.5 }, hidden: true, curved: false },
      { id: "side", points: [], centre: { x: 0, y: h / 2 }, hidden: false, curved: true },
    );
  } else if (kind === "cone") {
    apex = { x: 0, y: h };
    lines.push({ from: { x: -r, y: 0 }, to: apex, hidden: false }, { from: { x: r, y: 0 }, to: apex, hidden: false });
    faces.push(
      { id: "bottom", points: [], centre: { x: 0, y: -ry * 0.5 }, hidden: true, curved: false },
      { id: "side", points: [], centre: { x: 0, y: h * 0.4 }, hidden: false, curved: true },
    );
  } else {
    arcs.push({ cx: 0, cy: base, rx: r, ry: r, half: "full", hidden: false });
    faces.push({ id: "surface", points: [], centre: { x: 0, y: base + r * 0.45 }, hidden: false, curved: true });
  }
  const reach = [
    { x: -r, y: Math.min(0, base - r) - ry },
    { x: r, y: Math.max(h, base + r) + (kind === "cylinder" ? ry : 0) },
  ];
  return { vertices: [], edges: [], faces, seams: [], arcs, lines, ...(apex ? { apex } : {}), reach };
}

const isPoly = (k: SolidKind): k is PolyKind => k === "cube" || k === "cuboid" || k === "prism" || k === "pyramid" || k === "tetra";

/** The box every turn stays inside: each corner circles the upright axis, so its picture's extremes are known. */
function turnReach(m: SolidModel): Pt[] {
  const xs = m.vertices.map((v) => v[0]);
  const zs = m.vertices.map((v) => v[2]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const wide = Math.sqrt(1 + K * K);
  return m.vertices.flatMap(([x, y, z]) => {
    const rho = Math.hypot(x - cx, z - cz);
    return [
      { x: cx + K * cz - rho * wide, y: y + K * cz - K * rho },
      { x: cx + K * cz + rho * wide, y: y + K * cz + K * rho },
    ];
  });
}

/** The solid drawn into the box, in px (y down), `pad` px clear on the tight side. */
export function solidLayout(kind: SolidKind, o: SolidLayoutOpts): SolidLayout {
  const bw = typeof o.box === "number" ? o.box : o.box.w;
  const bh = typeof o.box === "number" ? o.box : o.box.h;
  const pad = o.pad ?? 28;
  const dims = kind === "cube" ? DEFAULT_DIMS.cube : (o.dims ?? DEFAULT_DIMS[kind]);
  const turn = o.turn ?? 0;
  const raw = isPoly(kind) ? rawPoly(kind, dims, turn, o.blocks ?? false) : rawCurved(kind, dims);
  const reach = isPoly(kind) && !o.still ? turnReach(solidModel(kind, dims)) : raw.reach;
  const xs = reach.map((p) => p.x);
  const ys = reach.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((bw - 2 * pad) / (x1 - x0), (bh - 2 * pad) / (y1 - y0));
  const px = (p: Pt): Pt => ({ x: bw / 2 + (p.x - (x0 + x1) / 2) * scale, y: bh / 2 - (p.y - (y0 + y1) / 2) * scale });
  const vertices = raw.vertices.map((q) => ({ ...px(q.p), hidden: q.hidden, place: q.place }));
  const at = (i: number) => vertices[i] as SolidVertex;
  const line = (l: { from: Pt; to: Pt; hidden: boolean }): SolidLine => ({ from: px(l.from), to: px(l.to), hidden: l.hidden });
  return {
    w: bw,
    h: bh,
    scale,
    vertices,
    edges: raw.edges.map((e) => ({ ...e, from: { x: at(e.a).x, y: at(e.a).y }, to: { x: at(e.b).x, y: at(e.b).y } })),
    faces: raw.faces.map((f) => ({ ...f, points: f.points.map(px), centre: px(f.centre) })),
    seams: raw.seams.map(line),
    arcs: raw.arcs.map((a) => {
      const c = px({ x: a.cx, y: a.cy });
      return { cx: c.x, cy: c.y, rx: a.rx * scale, ry: a.ry * scale, half: a.half, hidden: a.hidden };
    }),
    lines: raw.lines.map(line),
    ...(raw.apex ? { apex: px(raw.apex) } : {}),
  };
}
