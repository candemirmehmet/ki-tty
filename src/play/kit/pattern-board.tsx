// One engine for a pattern on a strip: a window of places on a one-row Grid between a lead and a cover (the far
// place hangs on the cover), the index under each place, frames over runs, arcs and gap spots in a band above,
// hidden places, taps on places, and a count strip below. The rule model is `ruleAt`. Pictures stay in the story:
// it draws each place, the lead and the cover.
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { motion } from "motion/react";
import { Grid, GridAt, GridGapTap, GridTap, fitPitch, useGrid } from "./grid.tsx";
import type { GridCell, GridFly, GridOutline } from "./grid.tsx";
import { Decision } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { useRoving } from "./targets.tsx";
import type { Bi } from "./types.ts";

export type PatternRule =
  | { readonly kind: "repeat"; readonly core: readonly string[] }
  | { readonly kind: "add"; readonly start: number; readonly jump: number };

/** The item at place n (1-based). Repeat wraps both ways, so place 0 is the core's last item. */
export function ruleAt<T extends string>(rule: { readonly kind: "repeat"; readonly core: readonly T[] }, n: number): T;
export function ruleAt(rule: { readonly kind: "add"; readonly start: number; readonly jump: number }, n: number): number;
export function ruleAt(rule: PatternRule, n: number): string | number;
export function ruleAt(rule: PatternRule, n: number): string | number {
  if (rule.kind === "add") return rule.start + (n - 1) * rule.jump;
  const L = rule.core.length;
  return rule.core[(((n - 1) % L) + L) % L];
}

/** Room kept free of the measured width (16 px of slack). */
export const PB_SLACK = 16;
export const PB_VIOLET = "#7b4fd6";
export const PB_GOLD = "#e0a100";
const INK = "#2b1d12";

/** The width of a box, measured before the first paint; null until laid out. */
export function useMeasuredWidth(): [RefObject<HTMLDivElement | null>, number | null] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setW(el.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

type Width = number | ((boxW: number) => number);
const widthOf = (x: Width | undefined, boxW: number): number => (x === undefined ? 0 : typeof x === "number" ? x : x(boxW));

/** Pitch for `count` places in a box `boxW` wide, after slack, lead and cover. */
export function patternFit(
  boxW: number,
  count: number,
  o: { readonly max: number; readonly min: number; readonly lead?: Width; readonly cover?: Width },
): { pitch: number; leadW: number; coverW: number } {
  const leadW = widthOf(o.lead, boxW);
  const coverW = widthOf(o.cover, boxW);
  const pitch = fitPitch({ rows: 1, cols: count }, { w: Math.max(0, boxW - PB_SLACK) - leadW - coverW, h: o.max }, { max: o.max, min: o.min });
  return { pitch, leadW, coverW };
}

/** A picture left or right of the places, in a box `width` px wide, `top` px below the board's top (default: the band). */
export interface PatternEnd {
  readonly width: Width;
  readonly top?: number;
  readonly className?: string;
  readonly art: (width: number) => ReactNode;
}

/** The cover also carries the far place: a tag hung on it, placed by its class. */
export interface PatternCover extends PatternEnd {
  readonly far?: ReactNode;
  readonly farClassName?: string;
}

/** Scenery between place i and i + 1, drawn in the band. */
export interface PatternArc {
  readonly label?: string;
  readonly lit?: boolean;
  readonly dashed?: boolean;
  readonly badge?: number;
}

/** Where things sit, for the row above the board. */
export interface PatternGeometry {
  readonly pitch: number;
  readonly leadW: number;
  readonly coverW: number;
  /** Lead plus places plus cover. */
  readonly width: number;
  /** The centre of place n, from the board's left edge. */
  readonly x: (n: number) => number;
}

export interface PatternBoardProps {
  /** Places from, from + 1, ... from + count - 1 are on screen. */
  readonly window: { readonly from: number; readonly count: number };
  /** Cell width bounds; `rowH` makes cells that high (default: square). */
  readonly fit: { readonly max: number; readonly min: number; readonly rowH?: number };
  /** The picture at place n, drawn `pitch` wide; null draws an empty place (a dashed ring). */
  readonly renderItem: (n: number, pitch: number) => ReactNode | null;
  readonly lead?: PatternEnd;
  readonly cover?: PatternCover;
  /** The empty place that glows (the next one to fill). */
  readonly glow?: number | null;
  readonly rings?: ReadonlyMap<number, "on" | "strong">;
  /** Dashed outlines over runs of places (core frames), cut to the window. */
  readonly frames?: readonly { readonly from: number; readonly len: number }[];
  readonly frameColor?: string;
  /** The line the places sit on: a thread through the middle (0.5) or a rail at the bottom (1). */
  readonly line?: { readonly y: number; readonly color: string; readonly width: number };
  /** Px under the places for their numbers; 0 hides them. Default 22. */
  readonly numH?: number;
  /** Pictures over places (a magnifier), scenery. */
  readonly marks?: { readonly at: readonly number[]; readonly render: (pitch: number) => ReactNode };
  /** Px above the places for arcs and gap spots. Default 0. */
  readonly band?: number;
  readonly arcs?: ReadonlyMap<number, PatternArc>;
  /** Live gap spots (gap i lies between place i and i + 1), one tab stop; they sit in the band when there is one. */
  readonly gaps?: {
    readonly live: readonly number[];
    readonly onTap: (i: number) => void;
    readonly label: (i: number) => Bi;
    readonly className?: string;
    readonly guide?: boolean;
  };
  /** Taps on places, one tab stop; places outside `live` answer as disabled. `decision` wraps them in a Decision. */
  readonly taps?: {
    readonly places: readonly number[];
    readonly onTap: (n: number) => void;
    readonly label: (n: number) => Bi;
    readonly live?: ReadonlySet<number>;
    readonly guide?: number | null;
    readonly className?: string;
    readonly decision?: string;
  };
  /** A row above the board (signs, check cards). */
  readonly above?: { readonly height: number; readonly className?: string; readonly render: (g: PatternGeometry) => ReactNode };
  readonly label: Bi;
  readonly scope: string;
  readonly fly?: GridFly | null;
  readonly boxClassName?: string;
  readonly className?: string;
  readonly gridClassName?: string;
  /** More layers on the Grid (anything that needs its geometry). */
  readonly children?: ReactNode;
}

export function PatternBoard(p: PatternBoardProps) {
  const [ref, w] = useMeasuredWidth();
  return (
    <div ref={ref} className={p.boxClassName} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
      {w !== null && <BoardAt {...p} {...patternFit(w, p.window.count, { ...p.fit, lead: p.lead?.width, cover: p.cover?.width })} />}
    </div>
  );
}

const NUM_STYLE = { display: "flex", justifyContent: "center", alignItems: "flex-start", fontSize: 14, color: "#5d5249", pointerEvents: "none" } as const;
const MARK_STYLE = { display: "flex", justifyContent: "center", alignItems: "center", pointerEvents: "none", zIndex: 3 } as const;

function BoardAt(p: PatternBoardProps & { pitch: number; leadW: number; coverW: number }) {
  const { lang } = useKitty();
  const { pitch, leadW, coverW } = p;
  const { from, count } = p.window;
  const to = from + count - 1;
  const rowH = p.fit.rowH ?? pitch;
  const band = p.band ?? 0;
  const numH = p.numH ?? 22;
  const cells: GridCell[] = [];
  const outlines: GridOutline[] = [];
  for (let n = from; n <= to; n++) {
    const pic = p.renderItem(n, pitch);
    const c = n - from;
    if (pic !== null) cells.push({ id: `p${n}`, r: 0, c, pic, ring: p.rings?.get(n) });
    else outlines.push({ id: `e${n}`, at: { r: 0, c }, look: "dashed", color: "#9a8f86", width: 2, pad: -6, radius: pitch / 2, glow: p.glow === n });
  }
  (p.frames ?? []).forEach((f, k) => {
    const a = Math.max(f.from, from);
    const z = Math.min(f.from + f.len - 1, to);
    if (a <= z) outlines.push({ id: `f${k + 1}`, at: { r: 0, c: a - from, cols: z - a + 1 }, look: "dashed", color: p.frameColor ?? PB_VIOLET, width: 3, pad: -1, radius: 10 });
  });
  const width = leadW + count * pitch + coverW;
  const geo: PatternGeometry = { pitch, leadW, coverW, width, x: (n) => leadW + (n - from + 0.5) * pitch };
  const end = (e: PatternEnd, ew: number, extra?: ReactNode) => (
    <div className={e.className} style={{ position: "relative", flex: "none", width: ew, marginTop: e.top ?? band }}>
      {e.art(ew)}
      {extra}
    </div>
  );
  return (
    <div className={p.className} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      {p.above && (
        <div className={p.above.className} style={{ position: "relative", height: p.above.height, width }}>
          {p.above.render(geo)}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "flex-start", height: band + rowH + numH }}>
        {p.lead && leadW > 0 && end(p.lead, leadW)}
        <Grid
          rows={1}
          cols={count}
          pitch={{ x: pitch, y: rowH }}
          cells={cells}
          outlines={outlines}
          lines={p.line ? [{ id: "line", x1: 0, y1: p.line.y, x2: count, y2: p.line.y, look: "solid", color: p.line.color, width: p.line.width }] : []}
          label={p.label}
          scope={p.scope}
          fly={p.fly ?? null}
          reserve={{ top: band, bottom: numH }}
          className={p.gridClassName}
        >
          {band > 0 && <Arcs from={from} to={to} band={band} arcs={p.arcs} />}
          {numH > 0 &&
            Array.from({ length: count }, (_, i) => (
              <GridAt key={`n${from + i}`} at={{ r: 1, c: i }} style={{ ...NUM_STYLE, height: numH, top: rowH }}>
                <span lang={lang === "de" ? "de-CH" : "tr"}>{from + i}</span>
              </GridAt>
            ))}
          {p.marks?.at
            .filter((n) => n >= from && n <= to)
            .map((n) => (
              <GridAt key={`m${n}`} at={{ r: 0, c: n - from }} style={MARK_STYLE}>
                {p.marks?.render(pitch)}
              </GridAt>
            ))}
          {p.gaps && <GapTaps from={from} to={to} along={band > 0 ? -(rowH / 2 + band / 2) : 0} {...p.gaps} />}
          {p.taps && <PlaceTaps from={from} to={to} {...p.taps} />}
          {p.children}
        </Grid>
        {p.cover && coverW > 0 && end(p.cover, coverW, p.cover.far != null && <span className={p.cover.farClassName}>{p.cover.far}</span>)}
      </div>
    </div>
  );
}

/** Arcs from place centre to place centre in the band above the places (scenery). */
function Arcs({ from, to, band, arcs }: { from: number; to: number; band: number; arcs?: ReadonlyMap<number, PatternArc> }) {
  const g = useGrid();
  const { calm } = useKitty();
  if (!arcs || arcs.size === 0) return null;
  const items = [...arcs.entries()].filter(([i]) => i >= from && i + 1 <= to);
  return (
    <svg width={g.w} height={band} style={{ position: "absolute", left: 0, top: -band, overflow: "visible", pointerEvents: "none" }} aria-hidden="true">
      {items.map(([i, a]) => {
        const x1 = (i - from + 0.5) * g.px + 6;
        const x2 = x1 + g.px - 12;
        const mid = (x1 + x2) / 2;
        return (
          <g key={i}>
            <motion.path
              d={`M${x1} ${band - 2}Q${mid} 18 ${x2} ${band - 2}`}
              fill="none"
              stroke={a.lit ? PB_GOLD : PB_VIOLET}
              strokeWidth={a.lit ? 5 : 3}
              strokeDasharray={a.dashed ? "6 5" : undefined}
              strokeLinecap="round"
              initial={calm || a.dashed ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35 }}
            />
            {a.label && (
              <text x={mid} y={22} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>
                {a.label}
              </text>
            )}
            {a.badge !== undefined && (
              <g>
                <circle cx={mid} cy={36} r={11} fill={PB_VIOLET} />
                <text x={mid} y={41} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">
                  {a.badge}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** A tapped gap leaves the screen; once she used the gaps, focus goes to the next open one, never to the page. */
function GapTaps(p: NonNullable<PatternBoardProps["gaps"]> & { from: number; to: number; along: number }) {
  const shown = p.live.filter((i) => i >= p.from && i + 1 <= p.to);
  const r = useRoving({ count: shown.length });
  const had = useRef(false);
  useLayoutEffect(() => {
    const a = document.activeElement;
    const lost = !a || a === document.body || !a.isConnected;
    if (had.current && lost && shown.length > 0) r.focus(Math.min(r.index, shown.length - 1));
  }, [shown.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {shown.map((i, j) => (
        <GridGapTap
          key={`g${i}`}
          between={[{ r: 0, c: i - p.from }, { r: 0, c: i - p.from + 1 }]}
          along={p.along}
          className={p.className}
          label={p.label(i)}
          guide={(p.guide ?? false) && j === 0}
          tabIndex={r.tabIndexOf(j)}
          onKeyDown={r.onKeyDown}
          ref={r.refOf(j)}
          onFocus={() => {
            had.current = true;
            r.focus(j);
          }}
          onTap={() => p.onTap(i)}
        />
      ))}
    </>
  );
}

function PlaceTaps(p: NonNullable<PatternBoardProps["taps"]> & { from: number; to: number }) {
  const shown = p.places.filter((n) => n >= p.from && n <= p.to);
  const r = useRoving({ count: shown.length, initial: Math.max(0, shown.findIndex((n) => p.live?.has(n) ?? true)) });
  const taps = shown.map((n, j) => (
    <GridTap
      key={`t${n}`}
      at={{ r: 0, c: n - p.from }}
      className={p.className}
      label={p.label(n)}
      disabled={!(p.live?.has(n) ?? true)}
      guide={p.guide === n}
      tabIndex={r.tabIndexOf(j)}
      onKeyDown={r.onKeyDown}
      ref={r.refOf(j)}
      onFocus={() => r.focus(j)}
      onTap={() => p.onTap(n)}
    />
  ));
  return p.decision !== undefined ? <Decision className={p.decision}>{taps}</Decision> : <>{taps}</>;
}

/** Block width and item size of a count strip in blocks: up to 30 px an item in a block, items 5 to 18 px. */
export function countBlockFit(boxW: number, len: number, blocks: number): { block: number; unit: number } {
  const avail = Math.max(0, boxW - PB_SLACK);
  const block = Math.max(16, Math.min(len * 30, Math.floor(avail / Math.max(1, blocks)) - 2));
  return { block, unit: Math.max(5, Math.min(18, Math.floor((block - 8) / len))) };
}

/** Unit width of a count strip of `n` small boxes: 30 px below 800 px of width, else up to 39. */
export const countUnitFit = (boxW: number, n: number): number => Math.max(16, Math.min(boxW < 800 ? 30 : 39, Math.floor((boxW - PB_SLACK) / n)));

export type CountStripProps =
  | {
      /** One dashed block per run of `len` places, the block's last place number under it. */
      readonly kind: "blocks";
      readonly len: number;
      readonly blocks: number;
      /** The item at place n, `size` px; `dim` past the far place. */
      readonly renderUnit: (n: number, size: number, dim: boolean) => ReactNode;
      /** Items past this place are dim. */
      readonly dimAfter?: number | null;
      readonly ring?: readonly number[];
      readonly color?: string;
      /** Below the blocks, given the strip's usable width. */
      readonly after?: (avail: number) => ReactNode;
    }
  | {
      /** `n` small boxes with an arc per jump. */
      readonly kind: "units";
      readonly n: number;
      readonly numbers?: ReadonlyMap<number, number>;
      /** Boxes strictly between these two are dots. */
      readonly dots?: readonly [number, number];
      /** Arcs drawn left to right as the strip appears (calm: at once). */
      readonly draw?: boolean;
      /** Arcs 1 to `lit` are gold. */
      readonly lit?: number;
      readonly rings?: ReadonlySet<number>;
    };

/** The whole pattern small, under the board. Scenery only (aria-hidden): nothing on it is a target. */
export function CountStrip(p: CountStripProps) {
  const [ref, w] = useMeasuredWidth();
  const boxW = w ?? 644;
  return (
    <div ref={ref} aria-hidden="true" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      {p.kind === "blocks" ? <Blocks {...p} boxW={boxW} /> : <Units {...p} boxW={boxW} />}
    </div>
  );
}

function Blocks(p: Extract<CountStripProps, { kind: "blocks" }> & { boxW: number }) {
  const { block, unit } = countBlockFit(p.boxW, p.len, p.blocks);
  const color = p.color ?? PB_VIOLET;
  const ring = p.ring ?? [];
  return (
    <>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 2, minHeight: 52 }}>
        {Array.from({ length: p.blocks }, (_, k) => (
          <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: block }}>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", border: `2px dashed ${color}`, borderRadius: 8, padding: 2, height: 24, width: "100%", boxSizing: "border-box", overflow: "hidden" }}>
              {Array.from({ length: p.len }, (_, i) => {
                const n = k * p.len + i + 1;
                const on = ring.includes(n);
                return (
                  <span key={i} data-ring={on || undefined} style={{ borderRadius: "50%", outline: on ? `3px solid ${color}` : undefined, outlineOffset: on ? 1 : undefined }}>
                    {p.renderUnit(n, unit, p.dimAfter != null && n > p.dimAfter)}
                  </span>
                );
              })}
            </div>
            <span style={{ fontSize: 13, color: "#5d5249", lineHeight: "18px" }}>{(k + 1) * p.len}</span>
          </div>
        ))}
      </div>
      {p.after?.(Math.max(0, p.boxW - PB_SLACK))}
    </>
  );
}

function Units(p: Extract<CountStripProps, { kind: "units" }> & { boxW: number }) {
  const { calm } = useKitty();
  const unit = countUnitFit(p.boxW, p.n);
  const dotted = (k: number) => p.dots !== undefined && k > p.dots[0] && k < p.dots[1];
  return (
    <svg width={unit * p.n} height={64} aria-hidden="true">
      {Array.from({ length: p.n - 1 }, (_, j) => {
        const i = j + 1;
        if (dotted(i) || dotted(i + 1)) return null;
        const x1 = (i - 0.5) * unit + 2;
        const x2 = x1 + unit - 4;
        const lit = i <= (p.lit ?? 0);
        return (
          <motion.path
            key={i}
            d={`M${x1} 20Q${(x1 + x2) / 2} 2 ${x2} 20`}
            fill="none"
            stroke={lit ? PB_GOLD : PB_VIOLET}
            strokeWidth={lit ? 3 : 2}
            initial={p.draw && !calm ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.12, delay: p.draw && !calm ? j * 0.06 : 0 }}
          />
        );
      })}
      {Array.from({ length: p.n }, (_, j) => {
        const k = j + 1;
        const x = j * unit;
        if (dotted(k)) return <circle key={k} cx={x + unit / 2} cy={32} r={2.5} fill={INK} />;
        const ring = p.rings?.has(k);
        const num = p.numbers?.get(k);
        return (
          <g key={k}>
            <rect x={x + 2} y={22} width={unit - 4} height={20} rx={4} fill="#fff4dc" stroke={ring ? PB_VIOLET : INK} strokeWidth={ring ? 4 : 1.5} />
            {num !== undefined && (
              <text x={x + unit / 2} y={37} textAnchor="middle" fontSize={unit < 34 ? 11 : 13} fontWeight="700" fill={INK}>
                {num}
              </text>
            )}
            {(k === 1 || k === p.n || num !== undefined) && (
              <text x={x + unit / 2} y={58} textAnchor="middle" fontSize="11" fill="#5d5249">
                {k}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
