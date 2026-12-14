// The tray as data: cells with stable ids, the cut, and the slide that halves one number and doubles the other.
import type { Axis } from "./art.tsx";

/**
 * `run` is the bar segment a cell belongs to. It stays with the cell through every slide, so a moved half-row
 * keeps its bar (and its layoutId) and flies as one piece. One run key always lies in one row.
 */
export interface Cell {
  readonly id: string;
  readonly r: number;
  readonly c: number;
  readonly run: string;
}

export type Phase =
  | { readonly kind: "whole" }
  /** Scraper put off the middle: two parts of g and r - g rows side by side. */
  | { readonly kind: "ragged"; readonly g: number }
  /** A handle on an odd number: the cut line goes through a row or a column of things. */
  | { readonly kind: "split"; readonly axis: Axis }
  /** Cut in the middle: one half is a Piece that slides next to (rows) or under (len) the other. */
  | { readonly kind: "slide"; readonly axis: Axis };

export interface Tray {
  readonly r: number;
  readonly L: number;
  readonly cells: readonly Cell[];
  readonly phase: Phase;
}

export function freshTray(r: number, L: number): Tray {
  const cells: Cell[] = [];
  for (let i = 0; i < r; i++) for (let j = 0; j < L; j++) cells.push({ id: `${i}-${j}`, r: i, c: j, run: `r${i}` });
  return { r, L, cells, phase: { kind: "whole" } };
}

export const WHOLE: Phase = { kind: "whole" };

/** The cell goes with the half that moves: the lower rows, or the right half of every row. */
export function moves(t: Tray, cell: Cell, axis: Axis): boolean {
  return axis === "rows" ? cell.r >= t.r / 2 : cell.c >= t.L / 2;
}

/** Cut in the middle. A length cut splits every bar, so the right half gets runs of its own. */
export function cutTray(t: Tray, axis: Axis): Tray {
  const cells = axis === "rows" ? t.cells : t.cells.map((cell) => (moves(t, cell, axis) ? { ...cell, run: `${cell.run}|${t.L}` } : cell));
  return { ...t, cells, phase: { kind: "slide", axis } };
}

/** The slide: rows halve and every row doubles, or the other way round. `moved` in the order they land. */
export function mergeTray(t: Tray): { tray: Tray; moved: string[] } {
  if (t.phase.kind !== "slide") return { tray: t, moved: [] };
  const axis = t.phase.axis;
  const half = axis === "rows" ? t.r / 2 : t.L / 2;
  const cells = t.cells.map((cell) => {
    if (!moves(t, cell, axis)) return cell;
    return axis === "rows" ? { ...cell, r: cell.r - half, c: cell.c + t.L } : { ...cell, r: cell.r + t.r, c: cell.c - half };
  });
  const moved = cells
    .filter((cell, i) => cell !== t.cells[i])
    .sort((a, b) => a.r - b.r || a.c - b.c)
    .map((cell) => cell.id);
  const r = axis === "rows" ? t.r / 2 : t.r * 2;
  const L = axis === "rows" ? t.L * 2 : t.L / 2;
  return { tray: { r, L, cells, phase: WHOLE }, moved };
}

/** Stagger per cell, so a whole flight stays under about one second. */
export const staggerFor = (n: number): number => Math.min(40, Math.floor(500 / Math.max(1, n)));

/** "8 × 15 = 4 × 30", with "= total" once the total is known. */
export function chainText(chain: readonly (readonly [number, number])[], total?: number): string {
  const parts = chain.map(([a, b]) => `${a} × ${b}`);
  if (total !== undefined) parts.push(String(total));
  return parts.join(" = ");
}
