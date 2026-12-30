// Cells on a pitch, for every story that lays things out in rows and columns. The Grid is always scenery:
// it draws cells (they fly when they change place), ghost, glow, ring and badge states, outlines, bands,
// lines and bars. What she can take or tap sits in the Grid's overlay: GridPiece, GridSpot, GridTap,
// and GridAt for plain scenery placed at a cell rect. The overlay parts pad every target to 48 px.
import { LayoutGroup, motion } from "motion/react";
import { createContext, memo, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, ReactNode, Ref } from "react";
import { Piece, Spot } from "./drag.tsx";
import type { PieceProps, SpotProps } from "./drag.tsx";
import { useKitty } from "./kitty.tsx";
import { useTapGate } from "./targets.tsx";
import { useWatch, useWatching } from "./turn.tsx";
import { CountBadge } from "./ui.tsx";
import { sameProps } from "./same.ts";
import type { Bi } from "./types.ts";
import { FADE } from "../../ui/calm.tsx";
import { FLY, FLY_MS } from "./tuning.ts";
import { at } from "./at.ts";

/** Below this pitch a story switches to bars. */
export const BAR_PX = 14;

export interface Pitch {
  readonly x: number;
  readonly y: number;
}
/** A number is square cells; a Pitch may be non-integer and differ per axis. */
type PitchIn = number | Pitch;

/** Cell units from the frame's top-left. Fractions and values outside the frame are allowed; rows and cols default 1. */
export interface CellRect {
  readonly r: number;
  readonly c: number;
  readonly rows?: number;
  readonly cols?: number;
}

/** Px kept around the frame for things drawn outside it. */
export interface Reserve {
  readonly top?: number;
  readonly right?: number;
  readonly bottom?: number;
  readonly left?: number;
}

/** A shape that must fit. padW and padH: fixed px that must fit beside it (a slide gap, a leftover gap). */
export interface FitShape {
  readonly rows: number;
  readonly cols: number;
  readonly padW?: number;
  readonly padH?: number;
}

const pitchXY = (pitch: PitchIn): Pitch => (typeof pitch === "number" ? { x: pitch, y: pitch } : pitch);

/**
 * The largest whole pitch from `max` (default 48) down to `min` (default 1) at which every shape fits in `box`,
 * with `extra(p)` px added on each axis. If none fits it returns `min`. It never decides bars: the story does
 * (for example when the pitch is below BAR_PX).
 */
export function fitPitch(
  shapes: FitShape | readonly FitShape[],
  box: { readonly w: number; readonly h: number },
  opts: { readonly max?: number; readonly min?: number; readonly extra?: (p: number) => { readonly w: number; readonly h: number } } = {},
): number {
  const list: readonly FitShape[] = Array.isArray(shapes) ? shapes : [shapes as FitShape];
  const max = opts.max ?? 48;
  const min = opts.min ?? 1;
  for (let p = Math.floor(max); p >= min; p--) {
    const ex = opts.extra ? opts.extra(p) : { w: 0, h: 0 };
    if (list.every((s) => s.cols * p + (s.padW ?? 0) + ex.w <= box.w && s.rows * p + (s.padH ?? 0) + ex.h <= box.h)) return p;
  }
  return min;
}

/**
 * Frame-relative px of a cell rect: width = cols x px - gap, height = rows x py - gap. With `min` each side grows
 * to at least `min` px, centred on the rect (the 48 px hit pad of every target).
 */
export function cellBox(at: CellRect, pitch: PitchIn, gap = 0, min = 0): { left: number; top: number; width: number; height: number } {
  const p = pitchXY(pitch);
  let left = at.c * p.x;
  let top = at.r * p.y;
  let width = (at.cols ?? 1) * p.x - gap;
  let height = (at.rows ?? 1) * p.y - gap;
  if (width < min) {
    left -= (min - width) / 2;
    width = min;
  }
  if (height < min) {
    top -= (min - height) / 2;
    height = min;
  }
  return { left, top, width, height };
}

interface GridGeometry {
  readonly px: number;
  readonly py: number;
  readonly gap: number;
  readonly rows: number;
  readonly cols: number;
  /** The frame: cols x px - gap by rows x py - gap. */
  readonly w: number;
  readonly h: number;
  /** The frame plus the reserve. */
  readonly outerW: number;
  readonly outerH: number;
  /** Where the frame starts inside the outer box (the reserve's left and top). */
  readonly left: number;
  readonly top: number;
  /** Frame-relative px of a column or row boundary. */
  x(c: number): number;
  y(r: number): number;
  box(at: CellRect, min?: number): { left: number; top: number; width: number; height: number };
}

/** The px layout of a grid, for things drawn outside a Grid (handles in a tool column, parts side by side, a chip row). */
export function gridGeometry(o: { readonly rows: number; readonly cols: number; readonly pitch: PitchIn; readonly gap?: number; readonly reserve?: Reserve }): GridGeometry {
  const p = pitchXY(o.pitch);
  const gap = o.gap ?? 0;
  const rs = o.reserve ?? {};
  const w = o.cols * p.x - gap;
  const h = o.rows * p.y - gap;
  const left = rs.left ?? 0;
  const top = rs.top ?? 0;
  return {
    px: p.x,
    py: p.y,
    gap,
    rows: o.rows,
    cols: o.cols,
    w,
    h,
    outerW: w + left + (rs.right ?? 0),
    outerH: h + top + (rs.bottom ?? 0),
    left,
    top,
    x: (c) => c * p.x,
    y: (r) => r * p.y,
    box: (at, min) => cellBox(at, p, gap, min),
  };
}

const GridCtx = createContext<GridGeometry | undefined>(undefined);

/** The geometry of the Grid around: frame-relative px for your own SVG in the overlay. Only inside a Grid's children. */
export function useGrid(): GridGeometry {
  const g = useContext(GridCtx);
  if (g === undefined) throw new Error("useGrid, GridAt, GridPiece, GridSpot and GridTap need a Grid around them");
  return g;
}

export interface GridCell {
  /** Stable per item; with the Grid's scope it becomes the layoutId `${scope}:${id}`. */
  readonly id: string;
  /** Cell units; fractions and positions outside the frame are allowed. */
  readonly r: number;
  readonly c: number;
  /** Drawn centred in the cell box. Default: the Grid's pic. */
  readonly pic?: ReactNode;
  /** Pale (opacity 0.25) with a grey dashed outline; it stays in place. */
  readonly ghost?: boolean;
  /** The kit glow (`pl-glow`, GLOW in tuning.ts). */
  readonly glow?: boolean;
  /** A violet ring, 3 px or 6 px. */
  readonly ring?: "on" | "strong";
  /** A CountBadge at the cell's top right. */
  readonly badge?: number;
  /** Bar mode only: cells of one row with the same run form one bar (default: the row). One run key belongs to one row. */
  readonly run?: string;
}

export interface GridOutline {
  readonly id: string;
  readonly at: CellRect;
  readonly look?: "solid" | "dashed";
  readonly color?: string;
  /** Stroke width, default 3. */
  readonly width?: number;
  /** Grown outward by this many px, default 0. */
  readonly pad?: number;
  /** Corner radius, default 6. */
  readonly radius?: number;
  /** Drawn on top of the cells: give a soft colour with low alpha, for an overlap tint. */
  readonly fill?: string;
  readonly glow?: boolean;
}

interface GridBand {
  readonly id: string;
  readonly from: readonly [r: number, c: number];
  readonly to: readonly [r: number, c: number];
  /** Gold; wins over color. */
  readonly lit?: boolean;
  readonly color?: string;
}

/** In boundary units: x is a column boundary 0..cols, y a row boundary 0..rows. The gap is ignored: use lines with gap 0. */
export interface GridLine {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly look?: "dashed" | "faint" | "solid" | "string";
  readonly color?: string;
  readonly width?: number;
}

interface GridBars {
  /** A thin mark at every markEvery-th cell boundary. Default 1, or 5 below a 4 px pitch. */
  readonly markEvery?: number;
  /** The bar's cell count at its right end. */
  readonly lengthBadge?: boolean;
  /** A small badge at the frame's top right, for example "4 × 30". */
  readonly shape?: string;
  readonly color?: string;
}

export interface GridFly {
  /** A new key starts a flight. */
  readonly key: string | number;
  /** The cells (ids) in the order they go; each waits index x stagger ms. Cells not named move at once. */
  readonly order: readonly string[];
  readonly stagger: number;
  /** Fires once when the flight is over, also after k.cut. A new key fires the old onDone at once first. */
  readonly onDone?: () => void;
  /** False: KI-tty's watch is not started for this flight. */
  readonly watch?: boolean;
}

interface GridProps {
  readonly rows: number;
  readonly cols: number;
  readonly pitch: PitchIn;
  /** Px between cells. */
  readonly gap?: number;
  readonly cells: readonly GridCell[];
  /** The picture of a cell without its own pic. */
  readonly pic?: ReactNode;
  /** The cells as one picture for screen readers; omitted: hidden from them (a Grid inside a Piece, a thumbnail). */
  readonly label?: Bi;
  /** layoutId prefix. Omit for still pictures (thumbnails, plan cards, copies that must not fly). */
  readonly scope?: string;
  /** Under every frame cell: nothing (default), faint 1 px outlines, or a picture. */
  readonly ground?: "none" | "lines" | ReactNode;
  readonly outlines?: readonly GridOutline[];
  readonly bands?: readonly GridBand[];
  readonly lines?: readonly GridLine[];
  readonly bars?: boolean | GridBars;
  readonly fly?: GridFly | null;
  /** Ghost fade time in ms, default 600. */
  readonly ghostMs?: number;
  readonly reserve?: Reserve;
  readonly className?: string;
  /** The overlay: GridAt, GridPiece, GridSpot, GridTap, your own SVG; frame-relative px from useGrid(). */
  readonly children?: ReactNode;
}

const INK = "var(--ink, #2b2b3a)";

// Which layoutIds are on screen now (and which left a moment ago), so a newly mounted cell knows whether it
// flies in from somewhere or fades in.
const mounted = new Map<string, number>();
const gone = new Map<string, number>();
const RECENT_MS = 500;

function hasSource(id: string | undefined): boolean {
  if (!id) return false;
  if ((mounted.get(id) ?? 0) > 0) return true;
  const t = gone.get(id);
  return t !== undefined && performance.now() - t < RECENT_MS;
}

function useLayoutKey(id: string | undefined): void {
  useLayoutEffect(() => {
    if (!id) return;
    mounted.set(id, (mounted.get(id) ?? 0) + 1);
    return () => {
      const n = (mounted.get(id) ?? 1) - 1;
      if (n > 0) mounted.set(id, n);
      else mounted.delete(id);
      gone.set(id, performance.now());
      if (gone.size > 2000) gone.clear();
    };
  }, [id]);
}

interface Look {
  readonly calm: boolean;
  readonly ghostMs: number;
  /** A cell mounted after the Grid (or with a fly on first mount) fades in when nothing flies it in. */
  readonly fadeNew: boolean;
}

// Memoised with `sameProps` (P6): a Grid render that leaves a cell as it was skips it, so its layout node is not
// measured. The Grid's LayoutGroup still measures every cell of the board when one of them moves.
const CellView = memo(function CellView({ cell, g, pic, layoutId, delay, look }: { cell: GridCell; g: GridGeometry; pic: ReactNode; layoutId?: string; delay: number; look: Look }) {
  useLayoutKey(layoutId);
  const [fade] = useState(() => look.fadeNew && !hasSource(layoutId));
  const b = g.box({ r: cell.r, c: cell.c });
  return (
    <motion.div
      className="pl-grid-cell"
      layoutId={layoutId}
      style={{ left: b.left, top: b.top, width: b.width, height: b.height }}
      initial={fade ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ layout: { ...FLY, delay }, opacity: { duration: FADE.duration, delay: look.calm ? 0 : delay } }}
    >
      <div
        className={`pl-grid-cell-body${cell.glow ? " pl-glow" : ""}`}
        data-ghost={cell.ghost || undefined}
        data-glow={cell.glow || undefined}
        data-ring={cell.ring}
        style={{ transitionDuration: look.calm ? "0ms" : `${look.ghostMs}ms` }}
      >
        {cell.pic ?? pic}
      </div>
      {cell.badge !== undefined && <CountBadge n={cell.badge} />}
    </motion.div>
  );
}, sameProps);

interface Bar {
  readonly key: string;
  readonly r: number;
  readonly c0: number;
  readonly c1: number;
  readonly n: number;
  readonly ghost: boolean;
  readonly glow: boolean;
  readonly first: number;
}

function barsOf(cells: readonly GridCell[], order: ReadonlyMap<string, number>): Bar[] {
  const groups = new Map<string, GridCell[]>();
  for (const cell of cells) {
    const key = cell.run ?? `r${cell.r}`;
    const list = groups.get(key);
    if (list) list.push(cell);
    else groups.set(key, [cell]);
  }
  return [...groups].map(([key, list]) => {
    let c0 = Infinity;
    let c1 = -Infinity;
    let first = Infinity;
    for (const cell of list) {
      c0 = Math.min(c0, cell.c);
      c1 = Math.max(c1, cell.c + 1);
      const i = order.get(cell.id);
      if (i !== undefined) first = Math.min(first, i);
    }
    return {
      key,
      r: at(list, 0, "grid outline group").r,
      c0,
      c1,
      n: list.length,
      ghost: list.every((cell) => cell.ghost),
      glow: list.some((cell) => cell.glow),
      first: first === Infinity ? -1 : first,
    };
  });
}

const BarView = memo(function BarView({ bar, g, opts, layoutId, delay, look }: { bar: Bar; g: GridGeometry; opts: GridBars; layoutId?: string; delay: number; look: Look }) {
  useLayoutKey(layoutId);
  const [grow] = useState(() => look.fadeNew && !hasSource(layoutId));
  const thick = Math.min(16, Math.max(4, g.py - 6));
  const left = bar.c0 * g.px;
  const width = (bar.c1 - bar.c0) * g.px - g.gap;
  const top = bar.r * g.py + (g.py - g.gap) / 2 - thick / 2;
  const every = opts.markEvery ?? (g.px >= 4 ? 1 : 5);
  const step = every * g.px;
  const marks = step >= 2 ? `repeating-linear-gradient(to right, transparent 0 ${step - 1}px, #0000003a ${step - 1}px ${step}px)` : undefined;
  const from = grow ? (look.calm ? { opacity: 0 } : { opacity: 0, scaleX: 0 }) : false;
  return (
    <motion.div
      className="pl-grid-bar"
      layoutId={layoutId}
      style={{ left, top, width, height: thick, originX: 0 }}
      initial={from}
      animate={look.calm ? { opacity: 1 } : { opacity: 1, scaleX: 1 }}
      transition={{ layout: { ...FLY, delay }, default: { duration: FADE.duration, delay: look.calm ? 0 : delay } }}
    >
      <div
        className={`pl-grid-bar-body${bar.glow ? " pl-glow" : ""}`}
        data-ghost={bar.ghost || undefined}
        data-glow={bar.glow || undefined}
        style={{ background: opts.color ?? "#c9a56b", backgroundImage: marks, transitionDuration: look.calm ? "0ms" : `${look.ghostMs}ms` }}
      />
      {opts.lengthBadge && (
        <motion.span className="pl-grid-bar-n" layout={layoutId && !look.calm ? "position" : undefined}>
          {bar.n}
        </motion.span>
      )}
    </motion.div>
  );
}, sameProps);

const LINE_LOOK = {
  dashed: { color: "#555", width: 3, dash: "8 6", opacity: 1 },
  faint: { color: "#555", width: 3, dash: "8 6", opacity: 0.4 },
  solid: { color: INK, width: 3, dash: undefined, opacity: 1 },
  string: { color: "#d8342c", width: 4, dash: undefined, opacity: 1 },
} as const;

function LineView({ line, g, calm }: { line: GridLine; g: GridGeometry; calm: boolean }) {
  const look = LINE_LOOK[line.look ?? "solid"];
  const common = {
    x1: line.x1 * g.px,
    y1: line.y1 * g.py,
    x2: line.x2 * g.px,
    y2: line.y2 * g.py,
    stroke: line.color ?? look.color,
    strokeWidth: line.width ?? look.width,
    strokeDasharray: look.dash,
    strokeOpacity: look.opacity,
    strokeLinecap: "round" as const,
  };
  if (line.look === "string" && !calm) {
    return <motion.line {...common} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease: "easeOut" }} />;
  }
  return <line {...common} />;
}

/** Cells on a pitch: scenery that flies, fades and glows. What she takes or taps goes in its children (the overlay). */
export function Grid({
  rows,
  cols,
  pitch,
  gap = 0,
  cells,
  pic,
  label,
  scope,
  ground = "none",
  outlines,
  bands,
  lines,
  bars,
  fly = null,
  ghostMs = 600,
  reserve,
  className,
  children,
}: GridProps) {
  const { lang, calm } = useKitty();
  // The same geometry object while its inputs draw the same: the cells' memo and useGrid() readers depend on it.
  const geoIn = { rows, cols, pitch, gap, reserve };
  const geo = useRef<{ readonly at: typeof geoIn; readonly g: GridGeometry } | null>(null);
  if (geo.current === null || !sameProps(geo.current.at, geoIn)) geo.current = { at: geoIn, g: gridGeometry(geoIn) };
  const g = geo.current.g;

  // Flights: a new key starts one; its onDone comes from a window timer that only unmount clears.
  const pending = useRef<{ timer: number; done?: () => void } | null>(null);
  const [flying, setFlying] = useState(false);
  useWatch(flying);
  const flyKey = fly?.key;
  useEffect(() => {
    if (!fly) return;
    const prev = pending.current;
    if (prev) {
      window.clearTimeout(prev.timer);
      pending.current = null;
      prev.done?.();
    }
    const ms = calm ? FADE.duration * 1000 : Math.max(0, fly.order.length - 1) * fly.stagger + FLY_MS;
    const entry: { timer: number; done?: () => void } = { timer: 0, done: fly.onDone };
    entry.timer = window.setTimeout(() => {
      if (pending.current === entry) pending.current = null;
      setFlying(false);
      entry.done?.();
    }, ms);
    pending.current = entry;
    setFlying(fly.watch !== false);
  }, [flyKey]); // eslint-disable-line react-hooks/exhaustive-deps -- a flight starts only on a new flyKey
  useEffect(
    () => () => {
      if (pending.current) window.clearTimeout(pending.current.timer);
      pending.current = null;
    },
    [],
  );

  // Still pictures appear at once; cells that arrive later (or with a fly on first mount) fade in.
  const ready = useRef(false);
  useEffect(() => {
    ready.current = true;
  }, []);
  const fadeNew = ready.current || fly !== null;
  const look = useMemo<Look>(() => ({ calm, ghostMs, fadeNew }), [calm, ghostMs, fadeNew]);

  const order = new Map<string, number>();
  if (fly && !calm) fly.order.forEach((id, i) => order.set(id, i));
  const delayOf = (i: number | undefined) => (fly && i !== undefined && i >= 0 ? (i * fly.stagger) / 1000 : 0);
  const idOf = (id: string) => (scope && !calm ? `${scope}:${id}` : undefined);

  const barOpts: GridBars | null = bars ? (bars === true ? {} : bars) : null;
  const frame: CSSProperties = { left: g.left, top: g.top, width: g.w, height: g.h };
  const center = (r: number, c: number) => ({ x: c * g.px + (g.px - g.gap) / 2, y: r * g.py + (g.py - g.gap) / 2 });

  // One LayoutGroup per board (P6): a moving cell measures its own board, not every layout node on the stage.
  return (
    <LayoutGroup>
      <GridCtx value={g}>
        <div className={`pl-grid${className ? ` ${className}` : ""}`} data-calm={calm || undefined} style={{ width: g.outerW, height: g.outerH }}>
          {ground === "lines" ? (
            <svg className="pl-grid-ground" style={frame} aria-hidden="true">
              <defs>
                <pattern id={`pl-grid-lines-${g.px}-${g.py}-${gap}`} width={g.px} height={g.py} patternUnits="userSpaceOnUse">
                  <rect x={0.5} y={0.5} width={Math.max(0, g.px - gap - 1)} height={Math.max(0, g.py - gap - 1)} fill="none" stroke="#00000026" strokeWidth={1} />
                </pattern>
              </defs>
              <rect width={g.w} height={g.h} fill={`url(#pl-grid-lines-${g.px}-${g.py}-${gap})`} />
            </svg>
          ) : ground !== "none" && ground !== null && ground !== undefined && ground !== false ? (
            <div className="pl-grid-ground" style={frame} aria-hidden="true">
              {Array.from({ length: rows * cols }, (_, i) => {
                const b = g.box({ r: Math.floor(i / cols), c: i % cols });
                return (
                  <div key={i} className="pl-grid-ground-cell" style={b}>
                    {ground}
                  </div>
                );
              })}
            </div>
          ) : null}

          {bands && bands.length > 0 && (
            <svg className="pl-grid-svg" style={frame} aria-hidden="true">
              {bands.map((band) => {
                const a = center(band.from[0], band.from[1]);
                const z = center(band.to[0], band.to[1]);
                return (
                  <line
                    key={band.id}
                    x1={a.x}
                    y1={a.y}
                    x2={z.x}
                    y2={z.y}
                    stroke={band.lit ? "#ffd23f" : (band.color ?? "#6c7bd940")}
                    strokeWidth={0.6 * Math.min(g.px, g.py)}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          )}

          <div
            className="pl-grid-cells"
            style={frame}
            role={label ? "img" : undefined}
            aria-label={label?.[lang]}
            aria-hidden={label ? undefined : true}
          >
            {barOpts
              ? barsOf(cells, order).map((bar) => (
                  <BarView
                    key={calm ? `${bar.key}@${bar.r},${bar.c0},${bar.c1}` : bar.key}
                    bar={bar}
                    g={g}
                    opts={barOpts}
                    layoutId={scope && !calm ? `${scope}:bar:${bar.key}` : undefined}
                    delay={delayOf(bar.first)}
                    look={look}
                  />
                ))
              : cells.map((cell) => (
                  <CellView
                    // Calm: a cell that changed place is remounted there and fades in.
                    key={calm ? `${cell.id}@${cell.r},${cell.c}` : cell.id}
                    cell={cell}
                    g={g}
                    pic={pic}
                    layoutId={idOf(cell.id)}
                    delay={delayOf(order.get(cell.id))}
                    look={look}
                  />
                ))}
          </div>

          {((outlines && outlines.length > 0) || (lines && lines.length > 0)) && (
            <svg className="pl-grid-svg" style={frame} aria-hidden="true">
              {outlines?.map((o) => {
                const b = g.box(o.at);
                const pad = o.pad ?? 0;
                return (
                  <rect
                    key={o.id}
                    className={o.glow ? "pl-glow" : undefined}
                    x={b.left - pad}
                    y={b.top - pad}
                    width={b.width + 2 * pad}
                    height={b.height + 2 * pad}
                    rx={o.radius ?? 6}
                    fill={o.fill ?? "none"}
                    stroke={o.color ?? INK}
                    strokeWidth={o.width ?? 3}
                    strokeDasharray={o.look === "dashed" ? "8 6" : undefined}
                  />
                );
              })}
              {lines?.map((line) => <LineView key={line.id} line={line} g={g} calm={calm} />)}
            </svg>
          )}

          {barOpts?.shape && (
            <span className="pl-grid-shape" aria-hidden="true" style={{ left: g.left + g.w, top: g.top }}>
              {barOpts.shape}
            </span>
          )}

          <div className="pl-grid-over" style={frame}>
            {children}
          </div>
        </div>
      </GridCtx>
    </LayoutGroup>
  );
}

/** Scenery at a cell rect in a Grid's overlay (chips, badges, marks). Clicks pass through, except on buttons inside. */
export function GridAt({ at, min = 0, className, style, children }: { readonly at: CellRect; readonly min?: number; readonly className?: string; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const g = useGrid();
  return (
    <div className={`pl-grid-at${className ? ` ${className}` : ""}`} style={{ ...g.box(at, min), ...style }}>
      {children}
    </div>
  );
}

type GridPieceProps = PieceProps & { readonly at: CellRect; readonly min?: number };

/** A kit Piece at a cell rect, padded to 48 px. Put the cells that move with it in a nested Grid as its children. */
export function GridPiece({ at, min = 48, className, style, ...rest }: GridPieceProps) {
  const g = useGrid();
  const drawn = g.box(at);
  return (
    <Piece
      {...rest}
      subtle={drawn.width > 96 || drawn.height > 96}
      className={`pl-grid-piece${className ? ` ${className}` : ""}`}
      style={{ position: "absolute", zIndex: 2, ...g.box(at, min), ...style }}
    />
  );
}

type GridSpotProps = SpotProps & { readonly at: CellRect; readonly min?: number };

/** A kit Spot at a cell rect, padded to 48 px. Its children are scenery drawn inside. */
export function GridSpot({ at, min = 48, className, style, ...rest }: GridSpotProps) {
  const g = useGrid();
  return <Spot {...rest} className={`pl-grid-spot${className ? ` ${className}` : ""}`} style={{ position: "absolute", zIndex: 1, ...g.box(at, min), ...style }} />;
}

interface GridTapProps {
  readonly at: CellRect;
  readonly label: Bi;
  /** Start the handler with k.cut(). */
  readonly onTap: () => void;
  /** The show-me hand points here. Never on the one right answer of a decision. */
  readonly guide?: boolean;
  /** Hers to press when her turn begins: it pops with the pieces. */
  readonly pop?: boolean;
  /** Not yet: a tap reads the help and shows the hand, like a locked piece. */
  readonly disabled?: boolean;
  /** Given: the tap is a switch (aria-pressed). */
  readonly pressed?: boolean;
  readonly min?: number;
  readonly className?: string;
  readonly children?: ReactNode;
  /** For one tab stop over many targets: pass useRoving's tabIndexOf(i), onKeyDown and refOf(i). */
  readonly tabIndex?: number;
  readonly onKeyDown?: (e: KeyboardEvent<HTMLButtonElement>) => void;
  readonly ref?: Ref<HTMLButtonElement>;
  readonly onFocus?: (e: FocusEvent<HTMLButtonElement>) => void;
}

/** A tap target at a cell rect (a cell, a row band, a sack), padded to 48 px. Locked while KI-tty shows something. */
export function GridTap({ at, min = 48, ...rest }: GridTapProps) {
  const g = useGrid();
  return <TapAt box={g.box(at, min)} {...rest} />;
}

function TapAt({ box, label, onTap, guide = false, pop = false, disabled = false, pressed, className, children, tabIndex, onKeyDown, ref, onFocus }: Omit<GridTapProps, "at" | "min"> & { readonly box: CSSProperties }) {
  const { lang } = useKitty();
  const watching = useWatching();
  const gate = useTapGate();
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      className={`pl-grid-tap${className ? ` ${className}` : ""}`}
      style={box}
      aria-label={label[lang]}
      aria-pressed={pressed}
      aria-disabled={watching || disabled}
      data-guide={guide && !disabled ? "tap" : undefined}
      data-pop={pop ? "" : undefined}
      onClick={() => gate(onTap, { disabled })}
    >
      {children}
    </button>
  );
}

/** Two cells that share an edge: same row and columns c, c + 1, or same column and rows r, r + 1 (either order). */
type GapBetween = readonly [CellRect, CellRect];

/**
 * Frame-relative px box centred on the edge two cells share (in the middle of the gap when gap > 0), `min` px
 * along the edge and max(min, gap) across it, shifted `along` px along the edge (negative is up or left).
 * Throws in DEV when the cells share no edge.
 */
export function gapBox(g: GridGeometry, between: GapBetween, min = 48, along = 0): { left: number; top: number; width: number; height: number } {
  const [a, b] = between;
  const [ac, ar, bc, br] = [a.cols ?? 1, a.rows ?? 1, b.cols ?? 1, b.rows ?? 1];
  const across = Math.max(min, g.gap);
  if (a.r === b.r && ar === br && (a.c + ac === b.c || b.c + bc === a.c)) {
    const first = a.c < b.c ? a : b;
    const x = (first.c + (first.cols ?? 1)) * g.px - g.gap / 2;
    const y = a.r * g.py + (ar * g.py - g.gap) / 2 + along;
    return { left: x - across / 2, top: y - min / 2, width: across, height: min };
  }
  if (a.c === b.c && ac === bc && (a.r + ar === b.r || b.r + br === a.r)) {
    const first = a.r < b.r ? a : b;
    const y = (first.r + (first.rows ?? 1)) * g.py - g.gap / 2;
    const x = a.c * g.px + (ac * g.px - g.gap) / 2 + along;
    return { left: x - min / 2, top: y - across / 2, width: min, height: across };
  }
  if (import.meta.env.DEV) throw new Error(`gapBox: ${JSON.stringify(a)} and ${JSON.stringify(b)} share no edge`);
  // A build without DEV still draws something: the box between the two centres.
  const ca = g.box(a);
  const cb = g.box(b);
  return { left: (ca.left + cb.left + ca.width) / 2 - min / 2, top: (ca.top + cb.top + ca.height) / 2 - min / 2, width: min, height: min };
}

/** What a gap part takes in place of `at`. A step makes the gaps or the cells live, never both: the boxes overlap. */
interface GapAt {
  readonly between: GapBetween;
  /** Default 48. */
  readonly min?: number;
  /** Px along the shared edge, negative is up or left. Default 0. */
  readonly along?: number;
}

/** Scenery at a gap between two cells (a coupling, a mark). Clicks pass through, except on buttons inside. */
export function GridGapAt({ between, min, along, className, style, children }: GapAt & { readonly className?: string; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const g = useGrid();
  return (
    <div className={`pl-grid-at${className ? ` ${className}` : ""}`} style={{ ...gapBox(g, between, min, along), ...style }}>
      {children}
    </div>
  );
}

/** A kit Spot at the gap between two cells, at least 48 px. */
export function GridGapSpot({ between, min, along, className, style, ...rest }: Omit<GridSpotProps, "at" | "min"> & GapAt) {
  const g = useGrid();
  return <Spot {...rest} className={`pl-grid-spot${className ? ` ${className}` : ""}`} style={{ position: "absolute", zIndex: 1, ...gapBox(g, between, min, along), ...style }} />;
}

/** A tap target at the gap between two cells, at least 48 px. Locked while KI-tty shows something. */
export function GridGapTap({ between, min, along, ...rest }: Omit<GridTapProps, "at" | "min"> & GapAt) {
  const g = useGrid();
  return <TapAt box={gapBox(g, between, min, along)} {...rest} />;
}
