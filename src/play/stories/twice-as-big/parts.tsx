import type { ReactNode } from "react";
import { BigButton, CountBadge, Grid, GridAt, GridPiece, GridSpot, KIT, Txt, shuffle } from "../../kit/index.ts";
import type { Bi, CellRect, GridCell, GridLine, GridOutline } from "../../kit/index.ts";
import { CakePieceSvg, NailSvg, SpoolSvg } from "./art.tsx";
import { T } from "./text.ts";

/** Px around a tray's cells for its 8 px metal rim. */
export const RIM: { top: number; right: number; bottom: number; left: number } = { top: 8, right: 8, bottom: 8, left: 8 };
/** A nail sits this far outside the cells, on the rim; its 48 px Spot needs a reserve of 48 on that side. */
const NAIL_OFF = 22;
export const NAIL_RESERVE = 48;

export function rimOutline(rows: number, cols: number): GridOutline {
  return { id: "rim", at: { r: 0, c: 0, rows, cols }, color: "#9AA3AD", width: 8, pad: 4, radius: 8 };
}

/** Cake cells of one r x c cake: ids `${prefix}-${y}-${x}`, placed with its top left at (r0, c0). */
export function cakeCells(prefix: string, r: number, c: number, r0 = 0, c0 = 0, ghost = false): GridCell[] {
  const out: GridCell[] = [];
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) out.push({ id: `${prefix}-${y}-${x}`, r: r0 + y, c: c0 + x, ghost: ghost || undefined });
  return out;
}

/** The copy slots of a big tray in reading order: `along` copies per row, `down` rows of copies. */
export function slotsOf(r: number, c: number, along: number, down: number): CellRect[] {
  const out: CellRect[] = [];
  for (let k = 0; k < down; k++) for (let j = 0; j < along; j++) out.push({ r: k * r, c: j * c, rows: r, cols: c });
  return out;
}

/** String i in laying order: the vertical ones first (left to right), then the horizontal ones (top to bottom). */
export function stringAt(i: number, r: number, c: number, along: number): { axis: "col" | "row"; at: number } {
  return i < along - 1 ? { axis: "col", at: c * (i + 1) } : { axis: "row", at: r * (i - (along - 1) + 1) };
}

/** Laid strings as red lines across the tray, each from its nail to the opposite rim. */
export function stringLines(laid: number, r: number, c: number, along: number, rows: number, cols: number, p: number): GridLine[] {
  const off = NAIL_OFF / p;
  return Array.from({ length: laid }, (_, i) => {
    const s = stringAt(i, r, c, along);
    return s.axis === "col"
      ? { id: `str${i}`, x1: s.at, y1: -off, x2: s.at, y2: rows + 0.15, look: "string" as const }
      : { id: `str${i}`, x1: -0.15, y1: s.at, x2: cols + off, y2: s.at, look: "string" as const };
  });
}

/** The cell rect of the nail for string i: centred on its line, NAIL_OFF px outside the top or right rim. */
export function nailRect(i: number, r: number, c: number, along: number, cols: number, p: number): CellRect {
  const s = stringAt(i, r, c, along);
  const off = NAIL_OFF / p;
  return s.axis === "col" ? { r: -off - 0.5, c: s.at - 0.5 } : { r: s.at - 0.5, c: cols + off - 0.5 };
}

/** A small text chip: a side length, a price, a label in a row. */
export function Chip({ line }: { line: Bi }) {
  return (
    <span className="twice-chip">
      <Txt line={line} />
    </span>
  );
}

export function Label({ line }: { line: Bi }) {
  return (
    <span className="twice-label">
      <Txt line={line} />
    </span>
  );
}

/** "Weiter", hers to press when a step is done (s.go plays the page sound). */
export function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <BigButton tone="go" quiet pop guide onClick={onClick}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );
}

/** A CountBadge in the middle of a slot. */
export function SlotBadge({ at, n }: { at: CellRect; n: number }) {
  return (
    <GridAt at={at}>
      <span className="twice-mid">
        <CountBadge n={n} />
      </span>
    </GridAt>
  );
}

/** Mama's tray: a full r x c cake on a rim. Still scenery; the small step puts its tap targets in `children`. */
export function MamaTray({ r, c, p, cells, children }: { r: number; c: number; p: number; cells?: GridCell[]; children?: ReactNode }) {
  return (
    <Grid
      rows={r}
      cols={c}
      pitch={p}
      cells={cells ?? cakeCells("m", r, c)}
      pic={<CakePieceSvg size={p - 2} />}
      label={T.labelMama}
      outlines={[rimOutline(r, c)]}
      reserve={RIM}
      className="twice-tray"
    >
      {children}
    </Grid>
  );
}

/**
 * A Piece that carries a little grid of cells (the copy stack, a small pizza). The cells share `scope` with the
 * tray they go to, so a placed copy flies there; `cells` are the ids of the copy on top now.
 */
export function GridCarry({
  id,
  label,
  rows,
  cols,
  p,
  scope,
  cells,
  pic,
  disabled,
  guide,
  stack = false,
}: {
  id: string;
  label: Bi;
  rows: number;
  cols: number;
  p: number;
  scope: string;
  cells: GridCell[];
  pic: ReactNode;
  disabled?: boolean;
  guide?: boolean;
  stack?: boolean;
}) {
  const shadow = 6 / p;
  const shadows: GridOutline[] = stack
    ? [
        { id: "sh2", at: { r: 2 * shadow, c: 2 * shadow, rows, cols }, color: "#B9874A", width: 2, fill: "#E3B866" },
        { id: "sh1", at: { r: shadow, c: shadow, rows, cols }, color: "#B9874A", width: 2, fill: "#EBC27A" },
      ]
    : [];
  return (
    <Grid rows={rows} cols={cols} pitch={p} cells={[]} outlines={shadows} reserve={stack ? { right: 12, bottom: 12 } : undefined}>
      <GridPiece at={{ r: 0, c: 0, rows, cols }} id={id} label={label} disabled={disabled} guide={guide}>
        <Grid rows={rows} cols={cols} pitch={p} scope={scope} cells={cells} pic={pic} />
      </GridPiece>
    </Grid>
  );
}

/** Oma's spool: the Piece that lays a string. */
export function Spool({ guide, showLabel = true }: { guide?: boolean; showLabel?: boolean }) {
  return (
    <div className="twice-tool">
      <GridSpoolPiece guide={guide} />
      {showLabel && <Label line={T.labelSpool} />}
    </div>
  );
}

function GridSpoolPiece({ guide }: { guide?: boolean }) {
  return (
    <Grid rows={1} cols={1} pitch={64} cells={[]}>
      <GridPiece at={{ r: 0, c: 0 }} id="spool" label={T.labelSpool} guide={guide}>
        <SpoolSvg size={60} />
      </GridPiece>
    </Grid>
  );
}

/** The next nail: the one accepting Spot for a string, glowing. Inside the big tray's Grid. `unmarked` while a cake is in hand. */
export function NailSpot({ at, guide, unmarked }: { at: CellRect; guide?: boolean; unmarked?: boolean }) {
  return (
    <GridSpot at={at} id="nail" label={T.ariaNail} guide={guide} unmarked={unmarked} className="twice-nail">
      <NailSvg />
    </GridSpot>
  );
}

/** The tray body: a drop there gets its own line (a string belongs on a nail), but it is never a marked target. */
export function TrayBodySpot({ rows, cols }: { rows: number; cols: number }) {
  return <GridSpot at={{ r: 0, c: 0, rows, cols }} id="tray" label={T.labelOma} unmarked className="twice-body" />;
}

/** Where the right answer sits among three options: 0 smallest, 1 middle, 2 largest. */
export type Slot = 0 | 1 | 2;

/** The slot each kind of choice used last, kept across visits and rounds so the right one never stays put. */
export const lastSlot: { claim: Slot | -1; three: Slot | -1; copies: Slot | -1; pieces: Slot | -1 } = { claim: -1, three: -1, copies: -1, pieces: -1 };

function drawSlot(feasible: readonly Slot[], last: Slot | -1): Slot {
  const others = feasible.filter((s) => s !== last);
  return shuffle(others.length > 0 ? others : feasible)[0];
}

/** Claim: 4 and two numbers from {2, 3, 4, 6, 8}, the slot drawn per visit. */
export function claimOptions(): number[] {
  const slot = drawSlot([0, 1, 2], lastSlot.claim);
  lastSlot.claim = slot;
  if (slot === 0) return [4, 6, 8];
  if (slot === 2) return [2, 3, 4];
  return shuffle([[2, 4, 6], [2, 4, 8], [3, 4, 6]])[0];
}

/** Three times: 9 with numbers from {3, 6, 12, 18}; 18 (three times Mama's 6 pieces) makes 9 the smallest. */
export function threeOptions(): number[] {
  const slot = drawSlot([0, 1, 2], lastSlot.three);
  lastSlot.three = slot;
  if (slot === 0) return [9, 12, 18];
  if (slot === 2) return [3, 6, 9];
  return shuffle([[6, 9, 12], [3, 9, 12]])[0];
}

/**
 * The right number and two others from `pool`, placed so the right one is the smallest, the middle or the
 * largest, avoiding the last slot of this kind. Tempting numbers are preferred for the two others.
 */
export function slotOptions(right: number, pool: readonly number[], tempting: readonly number[], kind: "copies" | "pieces"): number[] {
  const vals = [...new Set(pool)].filter((x) => x > 0 && x !== right);
  const below = vals.filter((x) => x < right);
  const above = vals.filter((x) => x > right);
  const feasible: Slot[] = [];
  if (above.length >= 2) feasible.push(0);
  if (below.length >= 1 && above.length >= 1) feasible.push(1);
  if (below.length >= 2) feasible.push(2);
  if (feasible.length === 0) return [right, ...vals.slice(0, 2)];
  const slot = drawSlot(feasible, lastSlot[kind]);
  lastSlot[kind] = slot;
  const prefer = (xs: readonly number[], n: number) => [...shuffle(xs.filter((x) => tempting.includes(x))), ...shuffle(xs.filter((x) => !tempting.includes(x)))].slice(0, n);
  const others = slot === 0 ? prefer(above, 2) : slot === 2 ? prefer(below, 2) : [...prefer(below, 1), ...prefer(above, 1)];
  return [right, ...others];
}

/** How many small cakes: along x down, with along plus down and one side as the tempting wrong ones. */
export function copyOptions(a: number, d: number): number[] {
  const n = a * d;
  return slotOptions(n, [a + d, a, d, n - 1, n + 1, 2 * n, n + a], [a + d, a, d], "copies");
}

/** How many pieces: copies x Mama's pieces, with along plus down, one side and twice Mama's cake as the tempting ones. */
export function pieceOptions(rc: number, a: number, d: number): number[] {
  const p = rc * a * d;
  const tempting = [rc * (a + d), rc * a, rc * d, 2 * rc];
  return slotOptions(p, [...tempting, p - rc, p + rc, 2 * p], tempting, "pieces");
}

const LOOK = `
.twice-board { display: flex; justify-content: center; align-items: flex-start; gap: 16px; width: 100%; }
.twice-col { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; flex: none; }
.twice-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.twice-label { font-size: 20px; font-weight: 700; line-height: 24px; white-space: nowrap; }
.twice-chip {
  display: inline-block; padding: 0 10px; font-size: 15px; line-height: 22px; white-space: nowrap;
  background: #fff; border: 2px solid #C9A56B; border-radius: 999px;
}
.twice-chips { display: flex; flex-wrap: wrap; gap: 4px 6px; }
.twice-tray .pl-grid-ground { background: #F6EFE2; }
.twice-tool { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.twice-tool .twice-label { font-size: 15px; line-height: 18px; white-space: normal; text-align: center; max-width: 150px; }
.twice-side { display: flex; flex-direction: column; align-items: center; gap: 18px; flex: none; min-width: 96px; padding-top: 24px; }
.twice-cube { display: flex; justify-content: center; }
.twice-tools { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px 12px; }
.twice-bowl { display: flex; align-items: center; gap: 6px; font-size: 15px; }
.twice-mid { position: relative; display: block; width: 28px; height: 28px; }
.twice-mid .pl-badge { top: 0; right: 0; }
.twice-nail svg { filter: drop-shadow(0 0 6px #FFD23F); animation: twice-nail 1.4s ease-in-out infinite; }
.pl-grid[data-calm] .twice-nail svg { animation: none; }
@keyframes twice-nail { 0%, 100% { filter: drop-shadow(0 0 2px #FFD23F); } 50% { filter: drop-shadow(0 0 9px #FFB000); } }
.twice-body.pl-spot.pl-grid-spot, .twice-body.pl-spot.pl-grid-spot:hover { background: transparent; outline: none; }
.twice-why .pl-why { width: 100%; gap: 10px; }
.twice-why .pl-why-card { min-height: 0; padding: 12px 14px; font-size: 18px; }
.twice-pizzas { display: flex; gap: 16px; align-items: flex-start; }
.twice-ex { display: flex; align-items: center; gap: 14px; width: 100%; max-width: 620px; font-size: 19px; line-height: 1.3; }
.twice-scene { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
`;

export function TwiceLook() {
  return (
    <style href="ki-tty-twice-as-big" precedence="default">
      {LOOK}
    </style>
  );
}
