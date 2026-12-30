// One real month on the kit Grid: a title band with binder rings, the weekday row, then the weeks,
// Monday first. Day cells are scenery; what she taps goes in the children at dayAt(...).
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { MONTHS, WEEKDAYS, monthLayout } from "./calendar-math.ts";
import { GOLD } from "./clock-math.ts";
import { Grid, GridAt } from "./grid.tsx";
import type { CellRect, GridCell, GridFly, GridOutline } from "./grid.tsx";
import { useKitty } from "./kitty.tsx";
import { useWatch } from "./turn.tsx";
import type { Bi } from "./types.ts";

export interface DayLook {
  /** Time passed (week colours, gold for the rest). */
  readonly tint?: string;
  /** The sun on today, a Person head, the grass pot. */
  readonly sticker?: ReactNode;
  /** A small badge (1..7 on hopped cells). */
  readonly badge?: number | string;
  /** '?' instead of the number. */
  readonly hidden?: boolean;
  /** picked: the neutral outline, never right or wrong. */
  readonly mark?: "picked" | "circled" | "star" | "ghost" | null;
  /** Gold, for counting help. */
  readonly lit?: boolean;
}

interface MonthSheetProps {
  readonly year: number;
  /** 1..12 */
  readonly month: number;
  /** Cell px; numbers from 20 px up, 12 px minis show only the grid and marks. */
  readonly pitch: number;
  readonly label: Bi;
  /** Default true: the band with binder rings, month name and year. */
  readonly title?: boolean;
  /** Default true: the Mo..So row. */
  readonly weekdays?: boolean;
  /** A warm tint on Sa and So, decoration only. */
  readonly weekend?: boolean;
  readonly look?: (d: number) => DayLook | undefined;
  /** 0..6: a gold outline round that weekday column; calm: steady. */
  readonly columnGlow?: number | null;
  /** Rows fade in 60 ms apart under the watch; calm: at once, no watch. */
  readonly reveal?: { readonly key: string | number; readonly onDone?: () => void } | null;
  readonly scope?: string;
  /** Extra cells (a paw token), drawn after the days. */
  readonly cells?: readonly GridCell[];
  readonly fly?: GridFly | null;
  readonly outlines?: readonly GridOutline[];
  /** Overlay: GridTap, GridPiece, GridSpot, GridAt at dayAt(...). */
  readonly children?: ReactNode;
}

const top = (opts: { readonly title?: boolean; readonly weekdays?: boolean } = {}) => (opts.title !== false ? 1 : 0) + (opts.weekdays !== false ? 1 : 0);

/** The rect of a day inside the sheet's Grid, for GridTap targets and the paw. */
export function dayAt(year: number, month: number, d: number, opts?: { readonly title?: boolean; readonly weekdays?: boolean }): CellRect {
  const cell = monthLayout(year, month).cells[d - 1];
  if (!cell) throw new Error(`dayAt: ${year}-${month} has no day ${d}`);
  return { r: top(opts) + cell.r, c: cell.c };
}

export function sheetSize(year: number, month: number, pitch: number, opts?: { readonly title?: boolean; readonly weekdays?: boolean }): { readonly w: number; readonly h: number; readonly rows: number } {
  const rows = top(opts) + monthLayout(year, month).weeks;
  return { w: 7 * pitch, h: rows * pitch, rows };
}

function DayPic({ d, pitch, look }: { d: number; pitch: number; look: DayLook | undefined }) {
  const words = pitch >= 20;
  const sticker = look?.sticker;
  const fs = Math.round(pitch * (sticker ? 0.3 : 0.44));
  return (
    <div className="pl-sheet-day" data-lit={look?.lit || undefined} style={{ background: look?.lit ? `${GOLD}aa` : (look?.tint ?? "#fff"), borderRadius: Math.max(2, pitch * 0.14) }}>
      {words && (
        <span className="pl-sheet-num" data-corner={sticker ? "" : undefined} style={{ fontSize: fs }}>
          {look?.hidden ? "?" : d}
        </span>
      )}
      {sticker && <span className="pl-sheet-sticker">{sticker}</span>}
      {look?.mark === "circled" && (
        <svg className="pl-sheet-circle" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 4C9 4 4 12 4.5 21c.5 9 7.5 15 16 15s15.5-6.5 15-15.5C35 11 28 5 18 6.5" fill="none" stroke="#E0503F" strokeWidth={3} strokeLinecap="round" />
        </svg>
      )}
      {look?.mark === "star" && (
        <svg className="pl-sheet-star" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill={GOLD} stroke="#B8860B" strokeWidth={1.2} strokeLinejoin="round" />
        </svg>
      )}
      {typeof look?.badge === "string" && <span className="pl-badge pl-sheet-badge">{look.badge}</span>}
    </div>
  );
}

/** One real month on the kit Grid. */
export function MonthSheet({ year, month, pitch, label, title = true, weekdays = true, weekend = false, look, columnGlow = null, reveal = null, scope, cells, fly = null, outlines, children }: MonthSheetProps) {
  const { lang, calm } = useKitty();
  const lay = monthLayout(year, month);
  const t0 = top({ title, weekdays });
  const rows = t0 + lay.weeks;

  // The reveal: one week row after the other. null: every row (also after another month comes in).
  const [revealed, setRevealed] = useState<number | null>(null);
  const [revealing, setRevealing] = useState(false);
  useWatch(revealing);
  const done = useRef(reveal?.onDone);
  done.current = reveal?.onDone;
  // A reveal cut short by a new key (or by reveal null) still calls its own onDone, as a new fly key does.
  // The same key again is StrictMode's rehearsal: it restarts without a call.
  const cut = useRef<{ readonly key: string | number; readonly fin: (() => void) | undefined } | null>(null);
  const revealKey = reveal?.key;
  useLayoutEffect(() => {
    const before = cut.current;
    cut.current = null;
    if (before && before.key !== revealKey) before.fin?.();
    if (revealKey === undefined) {
      setRevealed(null);
      return;
    }
    const fin = done.current;
    let over = false;
    const end = () => {
      over = true;
      setRevealed(null);
      setRevealing(false);
      fin?.();
    };
    if (calm) {
      setRevealed(null);
      const t = window.setTimeout(end, 0);
      return () => {
        window.clearTimeout(t);
        if (!over) cut.current = { key: revealKey, fin };
      };
    }
    let i = 0;
    const weeks = lay.weeks;
    setRevealed(0);
    setRevealing(true);
    const timer = window.setInterval(() => {
      i += 1;
      if (i >= weeks) {
        window.clearInterval(timer);
        end();
      } else setRevealed(i);
    }, 60);
    return () => {
      window.clearInterval(timer);
      setRevealing(false);
      if (!over) {
        setRevealed(null);
        cut.current = { key: revealKey, fin };
      }
    };
  }, [revealKey]); // eslint-disable-line react-hooks/exhaustive-deps -- a reveal starts only on a new revealKey

  const days: GridCell[] = lay.cells
    .filter((cell) => revealed === null || cell.r < revealed)
    .map((cell) => {
      const l = look?.(cell.d);
      return {
        id: `d${cell.d}`,
        r: t0 + cell.r,
        c: cell.c,
        pic: <DayPic d={cell.d} pitch={pitch} look={l} />,
        ghost: l?.mark === "ghost" || undefined,
        badge: typeof l?.badge === "number" ? l.badge : undefined,
      };
    });

  const lines: GridOutline[] = [];
  if (weekend) {
    for (const c of [5, 6]) lines.push({ id: `we${c}`, at: { r: t0 - (weekdays ? 1 : 0), c, rows: lay.weeks + (weekdays ? 1 : 0) }, color: "transparent", width: 0, fill: "#FFB38A30", radius: 8 });
  }
  for (const cell of lay.cells) {
    if (look?.(cell.d)?.mark === "picked") lines.push({ id: `pk${cell.d}`, at: { r: t0 + cell.r, c: cell.c }, color: "#6c7bd9", width: 4, pad: 1 });
  }
  if (columnGlow !== null) {
    lines.push({ id: "colglow", at: { r: t0 - (weekdays ? 1 : 0), c: columnGlow, rows: lay.weeks + (weekdays ? 1 : 0) }, color: GOLD, width: 4, pad: 2, radius: 10, glow: !calm });
  }
  if (outlines) lines.push(...outlines);

  const words = pitch >= 20;
  const m = MONTHS[month - 1];
  return (
    <Grid rows={rows} cols={7} pitch={pitch} cells={cells ? [...days, ...cells] : days} label={label} scope={scope} outlines={lines} fly={fly} className="pl-sheet">
      {title && (
        <GridAt at={{ r: 0, c: 0, cols: 7 }}>
          <div className="pl-sheet-title" style={{ fontSize: Math.round(pitch * 0.48), borderRadius: Math.max(3, pitch * 0.2) }}>
            <span className="pl-sheet-ring" style={{ left: "22%" }} />
            <span className="pl-sheet-ring" style={{ right: "22%" }} />
            {words && m && (
              <span>
                {m.long[lang]} {year}
              </span>
            )}
          </div>
        </GridAt>
      )}
      {weekdays &&
        WEEKDAYS.map((w, c) => (
          <GridAt key={c} at={{ r: title ? 1 : 0, c }}>
            {words && (
              <span className="pl-sheet-wd" data-weekend={c >= 5 || undefined} style={{ fontSize: Math.round(pitch * 0.36) }}>
                {w.short[lang]}
              </span>
            )}
          </GridAt>
        ))}
      {children}
    </Grid>
  );
}
