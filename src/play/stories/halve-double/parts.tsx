import { useLayoutEffect, useRef } from "react";
import type { ReactNode, Ref } from "react";
import {
  BAR_PX,
  Decision,
  Grid,
  GridAt,
  GridPiece,
  GridSpot,
  MathCard,
  Txt,
  nudgeWatch,
  useGrid,
  useKitty,
  useWatching,
} from "../../kit/index.ts";
import type { Bi, CellRect, GridCell, GridFly, GridLine, GridOutline, Pitch, Reserve } from "../../kit/index.ts";
import { BrotliSvg, GuetzliSvg, HandleSvg, PotSvg } from "./art.tsx";
import type { Axis } from "./art.tsx";
import { T } from "./text.ts";
import type { Kind } from "./text.ts";
import type { Cell, Tray } from "./tray.ts";

/** Scraper mode: the tray is this wide, rows are 48 px so every gap Spot is 48 px and none overlaps the next. */
export const TRAY_W = 540;
export const ROW_PY = 48;
/** The left tool column (scraper, row handle) and the room for row-end numbers on the right. */
export const TOOL_W = 72;
export const SCRAPER_RESERVE: Reserve = { left: TOOL_W, right: 48 };
/** Px between the two halves while one waits to slide. */
const SLIDE_GAP = 16;

export function scraperPitch(t: Tray): Pitch {
  return { x: t.phase.kind === "whole" ? TRAY_W / t.L : TRAY_W / (2 * t.L), y: ROW_PY };
}
export const barsAt = (p: Pitch): boolean => p.x < BAR_PX;

const LOOK: Readonly<Record<Kind, { rim: string; bar: string }>> = {
  bread: { rim: "#8d96a1", bar: "#d9a24a" },
  guetzli: { rim: "#b7bec6", bar: "#c98d4e" },
  pot: { rim: "#4f7a3a", bar: "#cf6a3c" },
};

export function picOf(kind: Kind, size: number, split?: Axis, deep?: boolean): ReactNode {
  if (kind === "guetzli") return <GuetzliSvg size={size} split={split} />;
  if (kind === "pot") return <PotSvg size={size} split={split} />;
  return <BrotliSvg size={size} split={split} deep={deep} />;
}
const picSize = (p: Pitch): number => Math.max(4, Math.min(p.x, p.y, 44) - 2);

/** A cell where it is drawn now, and which part of the board it belongs to (for marks and row-end numbers). */
export interface Placed {
  readonly cell: Cell;
  readonly r: number;
  readonly c: number;
  readonly part: "a" | "b";
}

interface Layout {
  readonly rows: number;
  readonly cols: number;
  readonly board: readonly Placed[];
  readonly rims: readonly CellRect[];
  readonly piece: { readonly at: CellRect; readonly rows: number; readonly cols: number; readonly cells: readonly Placed[] } | null;
  readonly slot: CellRect | null;
  readonly chips: readonly { readonly at: CellRect; readonly n: number }[];
  readonly cut: GridLine | null;
  readonly split: ReadonlySet<string>;
}

function layoutOf(t: Tray, p: Pitch): Layout {
  const none = { piece: null, slot: null, chips: [], cut: null, split: new Set<string>() };
  const all = (dr = 0, dc = 0, part: "a" | "b" = "a") => (cell: Cell): Placed => ({ cell, r: cell.r + dr, c: cell.c + dc, part });
  const ph = t.phase;
  if (ph.kind === "ragged") {
    const { g } = ph;
    return {
      ...none,
      rows: Math.max(g, t.r - g) + 1,
      cols: 2 * t.L,
      board: t.cells.map((cell) => (cell.r < g ? all(1)(cell) : all(1 - g, t.L, "b")(cell))),
      rims: [
        { r: 1, c: 0, rows: g, cols: t.L },
        { r: 1, c: t.L, rows: t.r - g, cols: t.L },
      ],
      chips: [
        { at: { r: 0, c: 0, cols: t.L }, n: g },
        { at: { r: 0, c: t.L, cols: t.L }, n: t.r - g },
      ],
    };
  }
  if (ph.kind === "slide" && ph.axis === "rows") {
    const h = t.r / 2;
    const gy = SLIDE_GAP / p.y;
    return {
      ...none,
      rows: t.r + gy,
      cols: 2 * t.L,
      board: t.cells.filter((cell) => cell.r < h).map(all()),
      rims: [{ r: 0, c: 0, rows: h, cols: t.L }],
      piece: { at: { r: h + gy, c: 0, rows: h, cols: t.L }, rows: h, cols: t.L, cells: t.cells.filter((cell) => cell.r >= h).map(all(-h, 0, "b")) },
      slot: { r: 0, c: t.L, rows: h, cols: t.L },
    };
  }
  if (ph.kind === "slide") {
    const h = t.L / 2;
    const gx = SLIDE_GAP / p.x;
    const gy = SLIDE_GAP / p.y;
    return {
      ...none,
      rows: 2 * t.r + gy,
      cols: t.L + gx,
      board: t.cells.filter((cell) => cell.c < h).map(all()),
      rims: [{ r: 0, c: 0, rows: t.r, cols: h }],
      piece: { at: { r: 0, c: h + gx, rows: t.r, cols: h }, rows: t.r, cols: h, cells: t.cells.filter((cell) => cell.c >= h).map(all(0, -h, "b")) },
      slot: { r: t.r + gy, c: 0, rows: t.r, cols: h },
    };
  }
  const whole = { ...none, rows: t.r, cols: t.L, board: t.cells.map(all()), rims: [{ r: 0, c: 0, rows: t.r, cols: t.L }] };
  if (ph.kind !== "split") return whole;
  const rows = ph.axis === "rows";
  const mid = Math.floor((rows ? t.r : t.L) / 2);
  const odd = (rows ? t.r : t.L) % 2 === 1;
  return {
    ...whole,
    cut: rows
      ? { id: "cut", x1: -0.2, y1: t.r / 2, x2: t.L + 0.2, y2: t.r / 2, look: "string" }
      : { id: "cut", x1: t.L / 2, y1: -0.2, x2: t.L / 2, y2: t.r + 0.2, look: "string" },
    split: new Set(odd ? t.cells.filter((cell) => (rows ? cell.r : cell.c) === mid).map((cell) => cell.id) : []),
  };
}

/** Bars: a thin mark every 10 cells of each row part, drawn on top of the bars (gap 0, boundary units). */
function marksOf(placed: readonly Placed[], py: number): GridLine[] {
  const thick = Math.min(16, Math.max(4, py - 6));
  const t = thick / 2 / py;
  const out: GridLine[] = [];
  for (const [key, g] of groups(placed)) {
    for (let k = 10; k < g.n; k += 10)
      out.push({ id: `m${key}-${k}`, x1: g.c0 + k, y1: g.r + 0.5 - t, x2: g.c0 + k, y2: g.r + 0.5 + t, look: "solid", color: "#00000059", width: 2 });
  }
  return out;
}

function groups(placed: readonly Placed[]): Map<string, { r: number; c0: number; n: number }> {
  const m = new Map<string, { r: number; c0: number; n: number }>();
  for (const p of placed) {
    const key = `${p.part}${p.r}`;
    const g = m.get(key);
    if (g) m.set(key, { r: g.r, c0: Math.min(g.c0, p.c), n: g.n + 1 });
    else m.set(key, { r: p.r, c0: p.c, n: 1 });
  }
  return m;
}

/** The row length at the right end of each bar. */
function RowEnds({ placed }: { placed: readonly Placed[] }) {
  const g = useGrid();
  return (
    <>
      {[...groups(placed)].map(([key, row]) => (
        <span key={key} className="hd-rowend" style={{ left: (row.c0 + row.n) * g.px + 4, top: row.r * g.py + g.py / 2 }}>
          {row.n}
        </span>
      ))}
    </>
  );
}

export interface Deco {
  readonly glow?: boolean;
  readonly ghost?: boolean;
  readonly deep?: boolean;
}

export interface TrayGridProps {
  readonly tray: Tray;
  readonly pitch: Pitch;
  readonly kind: Kind;
  readonly label: Bi;
  readonly bars: boolean;
  readonly scope?: string;
  readonly fly?: GridFly | null;
  readonly reserve?: Reserve;
  readonly decorate?: (p: Placed) => Deco;
  /** The half that slides and its slot, both guided: the slot is the only open Spot, so a click on the half places it. */
  readonly halfLabel?: Bi;
  readonly slotId?: string;
  readonly slotLabel?: Bi;
  readonly children?: ReactNode;
}

/** How long a cell takes to fade to a ghost (0 in calm mode, by the kit). */
export const GHOST_MS = 1200;

/** The tray in every phase as one Grid, so the cells keep their layoutIds and fly between phases. */
export function TrayGrid({ tray, pitch, kind, label, bars, scope, fly = null, reserve, decorate, halfLabel, slotId, slotLabel, children }: TrayGridProps) {
  const lay = layoutOf(tray, pitch);
  const size = picSize(pitch);
  const look = LOOK[kind];
  const cellOf = (p: Placed): GridCell => {
    const d = decorate ? decorate(p) : {};
    const split = lay.split.has(p.cell.id) ? (tray.phase.kind === "split" ? tray.phase.axis : undefined) : undefined;
    return {
      id: p.cell.id,
      r: p.r,
      c: p.c,
      run: bars ? p.cell.run : undefined,
      glow: d.glow || undefined,
      ghost: d.ghost || undefined,
      pic: split || d.deep ? picOf(kind, size, split, d.deep) : undefined,
    };
  };
  const rim = (at: CellRect, id: string): GridOutline => ({ id, at, color: look.rim, width: 4, pad: 3, radius: 6 });
  const outlines: GridOutline[] = lay.rims.map((at, i) => rim(at, `rim${i}`));
  if (lay.slot) outlines.push({ id: "slot", at: lay.slot, look: "dashed", color: "#6c7bd9", width: 3, pad: 3 });
  const lines: GridLine[] = bars ? marksOf(lay.board, pitch.y) : [];
  if (lay.cut) lines.push(lay.cut);
  const barOpts = bars ? { markEvery: 10000, color: look.bar } : undefined;
  const pic = picOf(kind, size);
  return (
    <Grid
      rows={lay.rows}
      cols={lay.cols}
      pitch={pitch}
      cells={lay.board.map(cellOf)}
      pic={pic}
      label={label}
      scope={scope}
      bars={barOpts}
      outlines={outlines}
      lines={lines}
      fly={fly}
      ghostMs={GHOST_MS}
      reserve={reserve}
      className="hd-tray"
    >
      {bars && <RowEnds placed={lay.board} />}
      {lay.chips.map((chip) => (
        <GridAt key={`${chip.at.c}`} at={chip.at}>
          <span className="hd-rowchip">
            <Txt line={T.rowsChip(chip.n)} />
          </span>
        </GridAt>
      ))}
      {lay.slot && slotId && slotLabel && <GridSpot at={lay.slot} id={slotId} label={slotLabel} guide />}
      {lay.piece && halfLabel && (
        <GridPiece at={lay.piece.at} id="half" label={halfLabel} guide>
          <Grid
            rows={lay.piece.rows}
            cols={lay.piece.cols}
            pitch={pitch}
            scope={scope}
            cells={lay.piece.cells.map(cellOf)}
            pic={pic}
            bars={barOpts}
            lines={bars ? marksOf(lay.piece.cells, pitch.y) : undefined}
            outlines={[rim({ r: 0, c: 0, rows: lay.piece.rows, cols: lay.piece.cols }, "rim")]}
            className="hd-tray"
          >
            {bars && <RowEnds placed={lay.piece.cells} />}
          </Grid>
        </GridPiece>
      )}
      {children}
    </Grid>
  );
}

/** A round knife handle: story-made, so it locks itself while KI-tty shows something and pops on her turn. */
function Handle({ axis, x, y, guide, btnRef, onTap }: { axis: Axis; x: number; y: number; guide: boolean; btnRef: Ref<HTMLButtonElement>; onTap: () => void }) {
  const { lang } = useKitty();
  const watching = useWatching();
  return (
    <button
      ref={btnRef}
      type="button"
      className="hd-handle"
      style={{ left: x - 26, top: y - 26 }}
      aria-label={(axis === "rows" ? T.handleRows : T.handleLen)[lang]}
      aria-disabled={watching}
      data-pop=""
      data-guide={guide ? "tap" : undefined}
      onClick={() => {
        if (watching) {
          nudgeWatch();
          return;
        }
        onTap();
      }}
    >
      <HandleSvg dir={axis} />
    </button>
  );
}

/** The two handles, placed from the Grid around: the row handle in the tool column, the length handle above. */
export function Handles({ rows, len, guide, onTap }: { rows: boolean; len: boolean; guide: Axis | null; onTap: (axis: Axis) => void }) {
  const g = useGrid();
  const btns = useRef<Partial<Record<Axis, HTMLButtonElement | null>>>({});
  const had = useRef<Axis | null>(null);
  // Two handles and no hand: which one cuts in the middle is hers to find, so the pair is a Decision. After an odd
  // try the hand may point at the other handle, so the pair leaves it; that remounts the buttons, and the handle
  // she pressed by keyboard gets its focus back.
  const decide = rows && len && guide === null;
  useLayoutEffect(() => {
    const a = had.current;
    had.current = null;
    if (a && document.activeElement !== btns.current[a]) btns.current[a]?.focus();
  });
  const tap = (axis: Axis) => {
    had.current = document.activeElement === btns.current[axis] ? axis : null;
    onTap(axis);
  };
  const pair = (
    <>
      {rows && (
        <Handle key="rows" axis="rows" x={-TOOL_W / 2} y={g.h / 2} guide={guide === "rows"} btnRef={(el) => { btns.current.rows = el; }} onTap={() => tap("rows")} />
      )}
      {len && <Handle key="len" axis="len" x={g.w / 2} y={-30} guide={guide === "len"} btnRef={(el) => { btns.current.len = el; }} onTap={() => tap("len")} />}
    </>
  );
  return decide ? <Decision className="hd-handles">{pair}</Decision> : <div className="hd-handles">{pair}</div>;
}

/** The MathCard band at the top; a long chain gets a smaller font so it stays on one line. */
export function Top({ text, children }: { text: string; children?: ReactNode }) {
  const fs = text.length <= 16 ? 34 : text.length <= 26 ? 28 : text.length <= 34 ? 24 : 20;
  return (
    <div className="hd-top" style={{ ["--hd-fs" as string]: `${fs}px` }}>
      <MathCard key={text}>{text}</MathCard>
      {children}
    </div>
  );
}

/** Counted rows in the slow step: a check at the right end, the arrow at the left of the next one. */
export function RowMark({ r, c, mark }: { r: number; c: number; mark: "arrow" | "check" }) {
  return (
    <GridAt at={{ r, c }} min={36}>
      <span className={mark === "arrow" ? "hd-arrow" : "hd-check"} aria-hidden="true">
        {mark === "arrow" ? "➜" : "✔"}
      </span>
    </GridAt>
  );
}

const CSS = `
/* gap 4 and a 50 px top band: with a two-line hint the column fits 1024 x 768 without a page scroll (walk). */
.hd-col { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 660px; max-width: 100%; margin: 0 auto; }
.hd-top { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; height: 50px; }
.hd-top .pl-math { font-size: var(--hd-fs, 32px); padding: 2px 18px; white-space: nowrap; }
.hd-counter { position: absolute; right: 4px; top: 1px; display: flex; align-items: center; gap: 8px; height: 48px; padding: 0 14px;
  font-size: 22px; font-weight: 700; background: #fff; border: 3px solid var(--violet, #6c7bd9); border-radius: 999px; }
.hd-board { position: relative; display: flex; align-items: flex-start; justify-content: flex-start; width: 660px; max-width: 100%; height: 400px; }
.hd-board[data-size="practice"] { height: 352px; }
.hd-board[data-center] { justify-content: center; }
.hd-tray .pl-grid-bar-body { border-radius: 4px; }
.hd-rowend { position: absolute; translate: 0 -50%; font-size: 14px; font-weight: 700; line-height: 1; color: #5a4630; white-space: nowrap; pointer-events: none; }
.hd-rowchip { padding: 2px 12px; font-size: 18px; font-weight: 700; white-space: nowrap; background: #fff; border: 2px solid #c9cde8; border-radius: 999px; }
.hd-arrow { font-size: 26px; color: var(--violet, #6c7bd9); }
.hd-check { font-size: 24px; color: #2e9e5b; }
.hd-handle { position: absolute; display: grid; place-items: center; width: 52px; height: 52px; padding: 0;
  background: #fff; border: 3px solid #6d7784; border-radius: 50%; box-shadow: 0 3px 0 #0000001a; }
/* Ready look without hover: the white disc, its 3 px border and its drop shadow. */
@media (hover: hover) { .hd-handle:hover { background: #fff7d1; } }
.pl-frame .pl-story .hd-handle:focus-visible { outline: 4px solid var(--violet); outline-offset: 3px; }
/* No box of its own: the handles keep their place in the Grid overlay, Decision or not. */
.hd-handles { display: contents; }
.hd-handle[aria-disabled="true"] { opacity: 0.55; cursor: default; }
.hd-hint { display: flex; align-items: center; justify-content: center; min-height: 48px; }
.hd-choices { display: flex; align-items: center; justify-content: center; height: 64px; }
.hd-second { margin-top: 16px; }
.hd-claim { display: flex; flex-direction: column; align-items: center; width: 100%; padding-top: 12px; }
.hd-why { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 660px; max-width: 100%; margin: 0 auto; }
.hd-why .pl-card { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 18px; }
.hd-why .pl-math { font-size: 24px; padding: 2px 16px; }
.hd-why .pl-why-card { min-height: 0; padding: 12px 14px; font-size: 19px; }
.hd-intro { display: flex; align-items: flex-end; gap: 18px; }
.hd-idea { display: flex; align-items: flex-start; gap: 16px; }
.hd-chain { display: flex; flex-direction: column; align-items: stretch; gap: 8px; width: 312px; }
.hd-chain .pl-math { justify-content: center; font-size: 20px; padding: 6px 12px; border-radius: 16px; }
.hd-tickets { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px; background: var(--card, #fff); border-radius: 18px; }
.hd-tickets-row { display: flex; gap: 8px; }
.hd-tickets .pl-math { font-size: 16px; padding: 4px 10px; white-space: nowrap; }
`;

export function HdLook() {
  return (
    <style href="ki-tty-halve-double" precedence="default">
      {CSS}
    </style>
  );
}
