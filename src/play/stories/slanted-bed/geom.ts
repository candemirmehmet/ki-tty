// Pure geometry of the beds: polygons in grid units (x = columns from the left, y = rows up from the bed's
// bottom edge), the part of every cell a polygon covers, cuts, whole-square counts and the option builder.
// No React here, so the numbers can be checked in Node.

export type Pt = readonly [x: number, y: number];
export type Poly = readonly Pt[];

const EPS = 1e-9;

/** Signed area (positive when counter-clockwise). */
function signed(p: Poly): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

export const area = (p: Poly): number => Math.abs(signed(p));

/** The same polygon, counter-clockwise. */
export const ccw = (p: Poly): Poly => (signed(p) < 0 ? [...p].reverse() : p);

/** Keep the part of `p` left of the directed line a to b. */
export function clipHalf(p: Poly, a: Pt, b: Pt): Pt[] {
  const side = (q: Pt) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  const out: Pt[] = [];
  for (let i = 0; i < p.length; i++) {
    const cur = p[i];
    const nxt = p[(i + 1) % p.length];
    const sc = side(cur);
    const sn = side(nxt);
    if (sc >= -EPS) out.push(cur);
    if ((sc > EPS && sn < -EPS) || (sc < -EPS && sn > EPS)) {
      const t = sc / (sc - sn);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
    }
  }
  return out;
}

/** `subject` cut down to the convex polygon `clip`. */
export function clipConvex(subject: Poly, clip: Poly): Pt[] {
  const c = ccw(clip);
  let out: Pt[] = [...subject];
  for (let i = 0; i < c.length && out.length > 0; i++) out = clipHalf(out, c[i], c[(i + 1) % c.length]);
  return out;
}

export interface CellPart {
  /** Column and row (row 0 is the bottom row). */
  readonly i: number;
  readonly j: number;
  /** 1 for a whole square. */
  readonly a: number;
  /** The covered part in cell units, y up, 0..1. */
  readonly local: Poly;
}

/** Every cell of a cols x rows grid the convex polygon covers, with how much of it. */
export function cellParts(poly: Poly, cols: number, rows: number): CellPart[] {
  const out: CellPart[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const sq: Poly = [
        [i, j],
        [i + 1, j],
        [i + 1, j + 1],
        [i, j + 1],
      ];
      const part = clipConvex(sq, poly);
      if (part.length < 3) continue;
      const a = area(part);
      if (a < 1e-6) continue;
      out.push({ i, j, a: a > 1 - 1e-6 ? 1 : a, local: part.map(([x, y]) => [x - i, y - j] as Pt) });
    }
  return out;
}

export const wholeCount = (poly: Poly, cols: number, rows: number): number => cellParts(poly, cols, rows).filter((c) => c.a === 1).length;

export const shift = (p: Poly, dx: number): Poly => p.map(([x, y]) => [x + dx, y] as Pt);

export function bbox(p: Poly): { x0: number; x1: number; y0: number; y1: number } {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// The shapes.
export const parallelogram = (b: number, h: number, o: number): Poly => [
  [0, 0],
  [b, 0],
  [b + o, h],
  [o, h],
];
export const rect = (x0: number, x1: number, h: number): Poly => [
  [x0, 0],
  [x1, 0],
  [x1, h],
  [x0, h],
];
/** A right triangle `a` along and `d` deep, the right angle bottom left ("bl") or bottom right ("br"). */
export const rightTri = (a: number, d: number, orient: Orient): Poly =>
  orient === "bl"
    ? [
        [0, 0],
        [a, 0],
        [0, d],
      ]
    : [
        [0, 0],
        [a, 0],
        [a, d],
      ];
export type Orient = "bl" | "br";
/** The copy that completes the rectangle (the triangle turned half way round). */
export const turnedCopy = (a: number, d: number, orient: Orient): Poly =>
  orient === "bl"
    ? [
        [a, 0],
        [a, d],
        [0, d],
      ]
    : [
        [0, 0],
        [a, d],
        [0, d],
      ];
/** The mirrored copy: it overlaps the bed and leaves a gap. */
export const mirrorCopy = (a: number, d: number, orient: Orient): Poly => rightTri(a, d, orient === "bl" ? "br" : "bl");

export const apexTri = (base: number, h: number, p: number): Poly => [
  [0, 0],
  [base, 0],
  [p, h],
];
export const rightTrap = (t: number, w: number, h: number): Poly => [
  [0, 0],
  [t + w, 0],
  [t, h],
  [0, h],
];

/** For a right triangle: the triangle that fills its bounding rectangle with it. Null for anything else. */
export function complement(tri: Poly): Pt[] | null {
  if (tri.length !== 3) return null;
  const { x0, x1, y0, y1 } = bbox(tri);
  const corners: Pt[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  const same = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
  const free = corners.filter((c) => !tri.some((v) => same(v, c)));
  if (free.length !== 1) return null;
  const x = free[0];
  const opp: Pt = [x0 + x1 - x[0], y0 + y1 - x[1]];
  return [x, ...tri.filter((v) => !same(v, opp))];
}

/** A cut from (bx, 0) to (tx, h): what lies left of it and what stays right. */
export function cutApart(bed: Poly, bx: number, tx: number, h: number): { left: Pt[]; right: Pt[] } {
  const a: Pt = [bx, 0];
  const b: Pt = [tx, h];
  return { left: clipHalf(ccw(bed), a, b), right: clipHalf(ccw(bed), b, a) };
}

/** A corner other than 90 degrees at every vertex. */
export function allSlanted(p: Poly): boolean {
  return p.every((v, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const b = p[(i + 1) % p.length];
    const dot = (a[0] - v[0]) * (b[0] - v[0]) + (a[1] - v[1]) * (b[1] - v[1]);
    return Math.abs(dot) > 1e-6;
  });
}

// Whole squares, as the script counts them.
export const wTri = (a: number, d: number): number => {
  let s = 0;
  for (let j = 0; j < d; j++) s += Math.floor((a * (d - j - 1)) / d);
  return s;
};
export const wPar = (b: number, h: number, o: number): number => {
  let s = 0;
  for (let j = 0; j < h; j++) s += Math.max(0, Math.floor((b * h + o * j) / h) - Math.ceil((o * (j + 1)) / h));
  return s;
};

// Cut lines.
export interface CutLine {
  readonly id: string;
  /** x on the bottom edge and on the top edge. */
  readonly bx: number;
  readonly tx: number;
  /** Straight up: the cut that works. */
  readonly straight: boolean;
}

/** A number from 0 to n - 1, picked by a seed in [0, 1). */
const at = (seed: number, n: number): number => Math.min(n - 1, Math.floor(seed * n));

/**
 * Cut lines for a parallelogram (base b, height h, offset o) on a grid `cols` wide: the straight cut and one
 * or two slanted ones, none crossing another. `slot` is where the straight one should sit (0 left, 1 middle,
 * 2 right); `seed` picks among the sets that fit. One slanted line runs parallel to the sides when it can.
 */
export function parLines(b: number, o: number, cols: number, slot: number, seed: number): CutLine[] {
  const wrong: CutLine[] = [];
  for (let bx = 0; bx <= b; bx++)
    for (let tx = o; tx <= o + b; tx++) {
      if (bx === tx) continue;
      if ((bx === 0 && tx === o) || (bx === b && tx === o + b)) continue;
      if (Math.max(bx, tx) + b > cols) continue;
      wrong.push({ id: `w${bx}-${tx}`, bx, tx, straight: false });
    }
  const vs: CutLine[] = [];
  for (let c = o; c <= Math.min(b, cols - b); c++) vs.push({ id: `v${c}`, bx: c, tx: c, straight: true });
  const ok = (ls: readonly CutLine[]) => {
    const s = [...ls].sort((p, q) => p.bx - q.bx);
    return s.every((l, i) => i === 0 || (l.bx > s[i - 1].bx && l.tx > s[i - 1].tx));
  };
  type Set = { ls: CutLine[]; score: number };
  const sets: Set[] = [];
  for (const v of vs) {
    for (let i = 0; i < wrong.length; i++)
      for (let j = i + 1; j < wrong.length; j++) {
        const ls = [v, wrong[i], wrong[j]];
        if (!ok(ls)) continue;
        const pos = [...ls].sort((p, q) => p.bx - q.bx).indexOf(v);
        const par = ls.some((l) => !l.straight && l.tx - l.bx === o);
        sets.push({ ls, score: 100 + (pos === slot ? 10 : 0) + (par ? 5 : 0) });
      }
    for (const w of wrong) {
      const ls = [v, w];
      if (!ok(ls)) continue;
      const pos = [...ls].sort((p, q) => p.bx - q.bx).indexOf(v);
      const want = slot === 0 ? 0 : slot === 2 ? 1 : -1;
      const par = w.tx - w.bx === o;
      sets.push({ ls, score: (pos === want ? 10 : 0) + (par ? 5 : 0) });
    }
  }
  if (sets.length === 0) throw new Error(`parLines: no cut lines fit base ${b}, offset ${o}`);
  const best = Math.max(...sets.map((s) => s.score));
  const top = sets.filter((s) => s.score === best);
  return [...top[at(seed, top.length)].ls].sort((p, q) => p.bx - q.bx);
}

/** False where no wrong line fits beside the straight one (base 7 offset 6, base 8 offset 5): practice skips those. */
export function parFits(b: number, o: number, cols: number): boolean {
  try {
    parLines(b, o, cols, 1, 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Cut lines from one top point (top, h) down to the bottom edge 0..base: the straight one at `top` and one or
 * two slanted ones, the straight one at `slot` where it can be. `keep` drops a slanted foot `q`.
 */
export function fanLines(base: number, top: number, slot: number, seed: number, keep: (q: number) => boolean = () => true): CutLine[] {
  const left = Array.from({ length: Math.max(0, top - 1) }, (_, i) => i + 1).filter(keep);
  const right = Array.from({ length: Math.max(0, base - 1 - top) }, (_, i) => top + 1 + i).filter(keep);
  const pick = (from: number[], n: number, s: number): number[] => {
    const pool = [...from];
    const out: number[] = [];
    let k = s;
    for (let i = 0; i < n && pool.length > 0; i++) {
      const idx = at(k, pool.length);
      out.push(pool.splice(idx, 1)[0]);
      k = (k * 7.31) % 1;
    }
    return out;
  };
  // How many slanted lines go left and right of the straight one, for each slot, best first.
  const plans: Record<number, [number, number][]> = {
    0: [
      [0, 2],
      [1, 1],
      [0, 1],
      [2, 0],
      [1, 0],
    ],
    1: [
      [1, 1],
      [0, 2],
      [2, 0],
      [0, 1],
      [1, 0],
    ],
    2: [
      [2, 0],
      [1, 1],
      [1, 0],
      [0, 2],
      [0, 1],
    ],
  };
  const [nl, nr] = plans[slot].find(([l, r]) => l <= left.length && r <= right.length) ?? [0, 0];
  const qs = [...pick(left, nl, seed), ...pick(right, nr, (seed * 3.7) % 1)];
  const lines: CutLine[] = [{ id: `v${top}`, bx: top, tx: top, straight: true }, ...qs.map((q) => ({ id: `s${q}`, bx: q, tx: top, straight: false }))];
  return lines.sort((p, q) => p.bx - q.bx);
}

// Options: the right number and two tempting ones, the right one smallest, middle or largest by turns.
export type Slot = "smallest" | "middle" | "largest";
export interface Tempting<L> {
  readonly n: number;
  readonly why: L;
}

/** Drops values equal to `right`, at most 0, and repeats (the first one stays). */
function clean<L>(pool: readonly Tempting<L>[], right: number): Tempting<L>[] {
  const seen = new Set<number>();
  return pool.filter((t) => {
    if (t.n === right || t.n <= 0 || seen.has(t.n)) return false;
    seen.add(t.n);
    return true;
  });
}

/** Two of a pool, picked by a seed. */
function two<L>(pool: readonly Tempting<L>[], seed: number): Tempting<L>[] {
  if (pool.length <= 2) return [...pool];
  const i = at(seed, pool.length);
  const rest = pool.filter((_, k) => k !== i);
  return [pool[i], rest[at((seed * 5.3) % 1, rest.length)]];
}

export function buildOptions<L>(right: number, pool: readonly Tempting<L>[], slot: Slot, seed: number): { options: number[]; why: Map<number, L> } {
  const all = clean(pool, right);
  const smaller = all.filter((t) => t.n < right);
  const larger = all.filter((t) => t.n > right);
  // The other end before the middle: a middle-first fallback put the right number in the middle in over half the rounds.
  const tries: Slot[] = slot === "smallest" ? ["smallest", "largest", "middle"] : slot === "largest" ? ["largest", "smallest", "middle"] : ["middle", "smallest", "largest"];
  let chosen: Tempting<L>[] = [];
  for (const s of tries) {
    if (s === "smallest" && larger.length >= 2) chosen = two(larger, seed);
    else if (s === "largest" && smaller.length >= 2) chosen = two(smaller, seed);
    else if (s === "middle" && smaller.length >= 1 && larger.length >= 1)
      chosen = [smaller[at(seed, smaller.length)], larger[at((seed * 3.1) % 1, larger.length)]];
    if (chosen.length === 2) break;
  }
  const why = new Map<number, L>(chosen.map((t) => [t.n, t.why]));
  return { options: [right, ...chosen.map((t) => t.n)].sort((p, q) => p - q), why };
}
