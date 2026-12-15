import type { ReactNode } from "react";
import { BigButton, Grid, GridAt, KIT, Person, Txt, useGrid } from "../../kit/index.ts";
import type { Bi, GridCell, GridFly, GridLine, GridOutline, Reserve, Who } from "../../kit/index.ts";
import { BED_LINE, CellPic, Fence, Grass } from "./art.tsx";
import type { Look } from "./art.tsx";
import { bbox, cellParts, parallelogram, rect } from "./geom.ts";
import type { CutLine, Poly, Pt } from "./geom.ts";

// The story's own beds.
export const STRAIGHT = rect(0, 5, 3);
export const SLANT = parallelogram(5, 3, 2);
export const LEAN = parallelogram(5, 3, 4);
/** The main grid: 13 columns at 48 px. */
export const COLS = 13;
export const PITCH = 48;

let boards = 0;
/** A layout scope of its own for every mounted board, so a fresh board never flies out of the last one's cells. */
export const freshScope = (base: string): string => `${base}-${++boards}`;

/** A polygon drawn as cells, shifted right by `dx` columns. */
export interface Shape {
  readonly id: string;
  readonly poly: Poly;
  readonly dx?: number;
  readonly look?: Look;
  /** Extra state per cell (row r from the top), for glow and badges. */
  readonly mark?: (c: number, r: number, whole: boolean) => Partial<GridCell> | undefined;
}

export function shapeCells(s: Shape, rows: number, px: number): GridCell[] {
  const cols = Math.ceil(bbox(s.poly).x1);
  const dx = s.dx ?? 0;
  return cellParts(s.poly, cols, rows).map((p) => {
    const r = rows - 1 - p.j;
    const c = p.i + dx;
    return {
      id: `${s.id}:${p.i}:${p.j}`,
      r,
      c,
      pic: <CellPic local={p.local} w={px} h={px} look={s.look ?? "soil"} />,
      ...s.mark?.(c, r, p.a === 1),
    };
  });
}

/** The edges of a polygon as Grid lines (boundary units, y from the top). */
export function polyLines(id: string, poly: Poly, rows: number, color = BED_LINE, width = 3, dx = 0): GridLine[] {
  return poly.map((a, i) => {
    const b = poly[(i + 1) % poly.length];
    return { id: `${id}-${i}`, x1: a[0] + dx, y1: rows - a[1], x2: b[0] + dx, y2: rows - b[1], look: "solid" as const, color, width };
  });
}

/** A fence segment in grid units, to px (y down). */
export const fencePx = (segs: readonly (readonly [Pt, Pt])[], rows: number, px: number): (readonly [Pt, Pt])[] =>
  segs.map(([a, b]) => [[a[0] * px, (rows - a[1]) * px] as Pt, [b[0] * px, (rows - b[1]) * px] as Pt] as const);

function FenceIn({ segs, rows }: { segs: readonly (readonly [Pt, Pt])[]; rows: number }) {
  const g = useGrid();
  return <Fence segs={fencePx(segs, rows, g.px)} />;
}

export interface BedGridProps {
  readonly cols: number;
  readonly rows: number;
  readonly pitch: number;
  readonly shapes: readonly Shape[];
  /** Bed outlines (solid brown). */
  readonly outlines?: readonly Poly[];
  readonly lines?: readonly GridLine[];
  readonly rects?: readonly GridOutline[];
  readonly fence?: readonly (readonly [Pt, Pt])[];
  readonly scope?: string;
  readonly fly?: GridFly | null;
  readonly label?: Bi;
  readonly reserve?: Reserve;
  readonly ground?: boolean;
  readonly className?: string;
  readonly children?: ReactNode;
}

/** Grass, soil cells clipped to the beds, outlines and the fence; the overlay goes in children. */
export function BedGrid({ cols, rows, pitch, shapes, outlines = [], lines = [], rects, fence, scope, fly = null, label, reserve, ground = true, className, children }: BedGridProps) {
  const cells = shapes.flatMap((s) => shapeCells(s, rows, pitch));
  const all = [...outlines.flatMap((p, i) => polyLines(`o${i}`, p, rows)), ...lines];
  return (
    <Grid
      rows={rows}
      cols={cols}
      pitch={pitch}
      cells={cells}
      scope={scope}
      fly={fly}
      label={label}
      ground={ground ? <Grass /> : "none"}
      outlines={rects}
      lines={all}
      reserve={reserve}
      className={className}
    >
      {fence && <FenceIn segs={fence} rows={rows} />}
      {children}
    </Grid>
  );
}

/** A round pill with a number (a row total, the 15 under a bed). */
export function Pill({ children }: { children: ReactNode }) {
  return <span className="slanted-bed-pill">{children}</span>;
}

/** A pill at the right end of row r, just outside column c. */
export function RowPill({ r, c, n }: { r: number; c: number; n: number }) {
  return (
    <GridAt at={{ r, c, cols: 1.2 }}>
      <Pill>{n}</Pill>
    </GridAt>
  );
}

/** A still picture of beds: thumbnails, the reference bed, the intro. */
export function BedPic({
  cols,
  rows,
  pitch,
  shapes,
  outlines,
  rects,
  fence,
  pills,
}: {
  cols: number;
  rows: number;
  pitch: number;
  shapes: readonly Shape[];
  outlines?: readonly Poly[];
  rects?: readonly GridOutline[];
  fence?: readonly (readonly [Pt, Pt])[];
  /** Row pills: [row from the top, column, number]. */
  pills?: readonly (readonly [number, number, number])[];
}) {
  return (
    <BedGrid cols={cols} rows={rows} pitch={pitch} shapes={shapes} outlines={outlines} rects={rects} fence={fence} reserve={{ right: pills ? 40 : 0 }}>
      {pills?.map(([r, c, n]) => (
        <GridAt key={r} at={{ r, c, cols: 2 }}>
          <Pill>{n}</Pill>
        </GridAt>
      ))}
    </BedGrid>
  );
}

/** The straight 5 x 3 bed at pitch 20 with its 15, top left in the claim, cut and lean steps. */
export function RefBed() {
  return (
    <div className="slanted-bed-ref" aria-hidden="true">
      <BedPic cols={5} rows={3} pitch={20} shapes={[{ id: "ref", poly: STRAIGHT }]} outlines={[STRAIGHT]} />
      <Pill>15</Pill>
    </div>
  );
}

/** The strip at the top: something on the left, the scissors slot and the family on the right. */
export function Top({ left, tool, people }: { left?: ReactNode; tool?: ReactNode; people: readonly Who[] }) {
  return (
    <div className="slanted-bed-top">
      <div className="slanted-bed-top-left">{left}</div>
      <div className="slanted-bed-top-right">
        {tool && <div className="slanted-bed-tool">{tool}</div>}
        {people.map((w) => (
          <Person key={w} who={w} size={w === "dede" ? 72 : 64} />
        ))}
      </div>
    </div>
  );
}

/** "Weiter ▶": the one way on once a step is done. */
export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton pop guide onClick={onClick}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** The scene's column: top strip, board, the band below it and the hint. */
export function Column({ top, board, below, hint }: { top: ReactNode; board: ReactNode; below?: ReactNode; hint?: ReactNode }) {
  return (
    <div className="slanted-bed-col">
      {top}
      <div className="slanted-bed-board">{board}</div>
      <div className="slanted-bed-below">{below}</div>
      <div className="slanted-bed-hint">{hint}</div>
    </div>
  );
}

// Cut-line chips: a row under the frame, ordered by the line's bottom end, at least 64 px apart.
export const CHIP_GAP = 12;
export const CHIP = 48;
export const CHIP_RESERVE = CHIP_GAP + CHIP + 4;

export function chipXs(lines: readonly CutLine[], px: number, frameW: number): number[] {
  const want = lines.map((l) => l.bx * px);
  const out: number[] = [];
  want.forEach((x, i) => out.push(i === 0 ? x : Math.max(x, out[i - 1] + 64)));
  const shiftBy = (want.reduce((s, x) => s + x, 0) - out.reduce((s, x) => s + x, 0)) / Math.max(1, out.length);
  let xs = out.map((x) => x + shiftBy);
  const lo = CHIP / 2 - 6;
  const hi = frameW - CHIP / 2 + 6;
  if (xs[0] < lo) xs = xs.map((x) => x + (lo - xs[0]));
  const last = xs[xs.length - 1];
  if (last > hi) xs = xs.map((x) => x - (last - hi));
  return xs;
}

/** Leaders from each line's bottom end to its chip. */
export function leaderLines(lines: readonly CutLine[], xs: readonly number[], rows: number, px: number): GridLine[] {
  return lines.map((l, i) => ({ id: `lead-${l.id}`, x1: l.bx, y1: rows, x2: xs[i] / px, y2: rows + CHIP_GAP / px, look: "solid" as const, color: "#777", width: 2 }));
}

export function SlantedBedLook() {
  return (
    <style href="ki-tty-slanted-bed" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.slanted-bed-col { display: flex; flex-direction: column; gap: 8px; width: 100%; max-width: 660px; margin: 0 auto; }
.slanted-bed-top { height: 84px; display: flex; align-items: center; justify-content: space-between; padding: 0 8px; }
.slanted-bed-top-left { display: flex; align-items: center; gap: 10px; }
.slanted-bed-top-right { display: flex; align-items: flex-end; gap: 8px; }
.slanted-bed-tool { width: 80px; height: 80px; display: grid; place-items: center; }
.slanted-bed-tool-hand { display: grid; place-items: center; border-radius: 18px; }
.slanted-bed-board { height: 328px; display: flex; align-items: center; justify-content: center; gap: 22px; }
.slanted-bed-below { height: 72px; display: flex; align-items: center; justify-content: center; gap: 14px; }
.slanted-bed-hint { min-height: 48px; display: flex; justify-content: center; }
.slanted-bed-ref { display: flex; align-items: center; gap: 8px; }
.slanted-bed-grass { width: 100%; height: 100%; background: #e3f1cf; box-shadow: inset 0 0 0 1px #c5dcae; }
.slanted-bed-fence { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; }
.slanted-bed-pill {
  display: inline-grid; place-items: center; min-width: 40px; height: 28px; padding: 0 8px; box-sizing: border-box;
  font-weight: 700; font-size: 18px; color: #3a2412; background: #fff; border: 3px solid #8b5a2f; border-radius: 999px;
}
.pl-spot.pl-grid-spot.slanted-bed-chip { border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 3px #555; }
.pl-spot.pl-grid-spot.slanted-bed-chip.is-tried { opacity: 0.45; }
.pl-spot.pl-grid-spot.slanted-bed-chip.is-cut { background: #ffe3a3; }
.slanted-bed-morph { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; }
.slanted-bed-hide .pl-grid-cells { opacity: 0; }
.slanted-bed-piece { filter: drop-shadow(0 0 6px #ffd23f); }
.slanted-bed-tray {
  position: relative; width: 260px; height: 264px; box-sizing: border-box; padding: 8px; flex: none;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
  background: #fffaf0; border: 3px solid #e6d3a8; border-radius: 16px;
}
.slanted-bed-tray .pl-piece { min-width: 48px; min-height: 48px; }
.slanted-bed-overlay { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; }
.slanted-bed-thumbs { display: flex; align-items: flex-end; justify-content: center; gap: 26px; }
.slanted-bed-thumb { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.slanted-bed-judge { display: flex; gap: 18px; justify-content: center; }
.slanted-bed-why { display: flex; flex-direction: column; gap: 14px; align-items: center; width: 100%; max-width: 660px; margin: 0 auto; }
.slanted-bed-title { margin: 0; font-size: 30px; text-align: center; }
`;
