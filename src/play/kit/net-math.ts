// Nets, pure: rectangles laid flat in grid units, hinged along the sides they share, every flap folding up toward the
// viewer by a quarter turn. Says whether the net closes into a box, lands two faces on one place, or stays open.
// NetFold (net-fold.tsx) animates the same tree of hinges.

/** One face of a net, in grid units; y grows downward. */
export interface NetFace {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The side of the flap that is its hinge. */
export type HingeSide = "top" | "bottom" | "left" | "right";

export interface NetTree {
  readonly root: string;
  /** Every face but the root: its parent and the side it hinges on. In the order the faces were reached. */
  readonly links: ReadonlyMap<string, { readonly parent: string; readonly hinge: HingeSide }>;
}

const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0) > 0;

/** The side of `f` that it shares with `p`, or null. */
function sharedSide(f: NetFace, p: NetFace): HingeSide | null {
  if (overlap(f.x, f.x + f.w, p.x, p.x + p.w)) {
    if (f.y === p.y + p.h) return "top";
    if (f.y + f.h === p.y) return "bottom";
  }
  if (overlap(f.y, f.y + f.h, p.y, p.y + p.h)) {
    if (f.x === p.x + p.w) return "left";
    if (f.x + f.w === p.x) return "right";
  }
  return null;
}

/** Hinges found breadth first from `root` (default the first face); null when some face touches none of the others. */
export function netTree(faces: readonly NetFace[], root?: string): NetTree | null {
  const first = root ?? faces[0]?.id;
  if (first === undefined || !faces.some((f) => f.id === first)) return null;
  const links = new Map<string, { parent: string; hinge: HingeSide }>();
  const reached = new Set([first]);
  const queue = [first];
  while (queue.length > 0) {
    const pid = queue.shift() as string;
    const p = faces.find((f) => f.id === pid) as NetFace;
    for (const f of faces) {
      if (reached.has(f.id)) continue;
      const hinge = sharedSide(f, p);
      if (hinge === null) continue;
      reached.add(f.id);
      links.set(f.id, { parent: pid, hinge });
      queue.push(f.id);
    }
  }
  return reached.size === faces.length ? { root: first, links } : null;
}

export type V3 = readonly [number, number, number];

/** The quarter turn of a flap about its hinge line, lifting the flap toward the viewer (+z). */
function lift(f: NetFace, hinge: HingeSide): (p: V3) => V3 {
  switch (hinge) {
    case "top":
      return ([x, y, z]) => [x, f.y - z, y - f.y];
    case "bottom":
      return ([x, y, z]) => [x, f.y + f.h + z, f.y + f.h - y];
    case "left":
      return ([x, y, z]) => [f.x - z, y, x - f.x];
    case "right":
      return ([x, y, z]) => [f.x + f.w + z, y, f.x + f.w - x];
  }
}

export interface FoldedFace {
  readonly id: string;
  readonly corners: readonly V3[];
}

/** Each face's corners in 3D once the flaps in `folded` (default all) are folded up; the others lie flat on their parent. */
export function foldNet(faces: readonly NetFace[], folded?: readonly string[], root?: string): FoldedFace[] {
  const tree = netTree(faces, root);
  const up = (id: string) => (folded ? folded.includes(id) : true);
  return faces.map((f) => {
    let corners: V3[] = [
      [f.x, f.y, 0],
      [f.x + f.w, f.y, 0],
      [f.x + f.w, f.y + f.h, 0],
      [f.x, f.y + f.h, 0],
    ];
    // Own hinge first, then each parent's, up to the root: the whole subtree turns with its flap.
    let id: string | undefined = f.id;
    while (tree && id !== undefined) {
      const link = tree.links.get(id);
      if (!link) break;
      const me = faces.find((q) => q.id === id) as NetFace;
      if (up(id)) corners = corners.map(lift(me, link.hinge));
      id = link.parent;
    }
    return { id: f.id, corners };
  });
}

export type NetVerdict = "closes" | "overlaps" | "open";

interface Plane {
  readonly axis: 0 | 1 | 2;
  readonly at: number;
  readonly lo: readonly [number, number];
  readonly hi: readonly [number, number];
}

function planeOf(c: readonly V3[]): Plane {
  const axis = ([0, 1, 2] as const).find((a) => c.every((p) => p[a] === (c[0] as V3)[a])) ?? 2;
  const [u, v] = ([0, 1, 2] as const).filter((a) => a !== axis) as [0 | 1 | 2, 0 | 1 | 2];
  const us = c.map((p) => p[u]);
  const vs = c.map((p) => p[v]);
  return { axis, at: (c[0] as V3)[axis], lo: [Math.min(...us), Math.min(...vs)], hi: [Math.max(...us), Math.max(...vs)] };
}

/** All flaps folded: a closed box, two faces on one place, or neither. */
export function netVerdict(faces: readonly NetFace[]): NetVerdict {
  if (!netTree(faces)) return "open";
  const planes = foldNet(faces).map((f) => planeOf(f.corners.map((p) => p.map((q) => Math.round(q * 1e6) / 1e6) as unknown as V3)));
  for (let i = 0; i < planes.length; i++) {
    for (let j = i + 1; j < planes.length; j++) {
      const a = planes[i] as Plane;
      const b = planes[j] as Plane;
      if (a.axis === b.axis && a.at === b.at && overlap(a.lo[0], a.hi[0], b.lo[0], b.hi[0]) && overlap(a.lo[1], a.hi[1], b.lo[1], b.hi[1])) {
        return "overlaps";
      }
    }
  }
  if (planes.length !== 6) return "open";
  // Six faces, none on another: closed when each covers one whole side of their common bounding box.
  const all = foldNet(faces).flatMap((f) => f.corners);
  const min = [0, 1, 2].map((a) => Math.min(...all.map((p) => p[a as 0])));
  const max = [0, 1, 2].map((a) => Math.max(...all.map((p) => p[a as 0])));
  const covers = (p: Plane) => {
    if (p.at !== min[p.axis] && p.at !== max[p.axis]) return false;
    const [u, v] = [0, 1, 2].filter((a) => a !== p.axis) as [number, number];
    return p.lo[0] === min[u] && p.hi[0] === max[u] && p.lo[1] === min[v] && p.hi[1] === max[v];
  };
  return planes.every(covers) ? "closes" : "open";
}

/** Unit squares at the given cells, ids f0, f1, ... in cell order (the first is the root). */
export function cubeNet(cells: readonly (readonly [number, number])[]): NetFace[] {
  return cells.map(([x, y], i) => ({ id: `f${i}`, x, y, w: 1, h: 1 }));
}

/** The 11 nets of a cube, as cells. */
export const CUBE_NETS: readonly (readonly (readonly [number, number])[])[] = [
  // A row of four with one square above and one below.
  ...(
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 1],
      [1, 2],
    ] as const
  ).map(([a, b]) => [[a, 0], [0, 1], [1, 1], [2, 1], [3, 1], [b, 2]] as const),
  // Two, three, one.
  ...([1, 2, 3] as const).map((b) => [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [b, 2]] as const),
  // The staircase.
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
    [2, 2],
    [3, 2],
  ],
  // Three and three.
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
    [3, 1],
    [4, 1],
  ],
];

/** The cross net of an l x w x h box: bottom first (the root), then back, front, left, right and the lid on the front. */
export function cuboidNet(l: number, w: number, h: number): NetFace[] {
  return [
    { id: "bottom", x: h, y: h, w: l, h: w },
    { id: "back", x: h, y: 0, w: l, h },
    { id: "front", x: h, y: h + w, w: l, h },
    { id: "left", x: 0, y: h, w: h, h: w },
    { id: "right", x: h + l, y: h, w: h, h: w },
    { id: "top", x: h, y: h + w + h, w: l, h: w },
  ];
}
