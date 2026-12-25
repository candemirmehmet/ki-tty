// Pictures and the chair grid for the rows story.
import { CountBadge, KIT, sfx, useKitty } from "../../kit/index.ts";
import type { Counting } from "../../kit/index.ts";
import { T } from "./text.ts";

/** NEW: the way back inside an extra example or a practice round, to where she came from. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="rw-back"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      <span aria-hidden="true">◀ </span>
      {k.t(KIT.back)}
    </button>
  );
}

/** "Noch ein Beispiel": a real button look, but its own class, so the show-me hand never picks it alone. */
export function MoreButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="rw-back rw-more"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {k.t(T.moreBtn)}
    </button>
  );
}

/** NEW: counting row by row; the row totals light up and KI-tty says each running total aloud. */
export function countRows(count: Counting, key: string, rows: number, per: number, step: number, then?: () => void): void {
  count.run(key, rows, { step, say: (i) => String(i * per), then });
}

export const ROW_COLORS = ["#FF7A6B", "#2EC4B6", "#6C7BD9", "#F4B942", "#C77DDB", "#7BC86C", "#FF9F43", "#4FA3E0", "#E36FA6"] as const;
export const rowColor = (i: number): string => ROW_COLORS[i % ROW_COLORS.length] ?? "#FF7A6B";

/** A small wooden chair seen from the front; `seat` colours the cushion. */
export function ChairSvg({ size = 48, seat = "#FF7A6B", ghost = false }: { size?: number; seat?: string; ghost?: boolean }) {
  const wood = ghost ? "#d9d4cc" : "#A86B3C";
  const dark = ghost ? "#cfc8be" : "#7A4A24";
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true" opacity={ghost ? 0.7 : 1}>
      <rect x="7" y="2" width="26" height="18" rx="5" fill={wood} stroke={dark} strokeWidth="2" strokeDasharray={ghost ? "3 3" : undefined} />
      <rect x="11" y="6" width="18" height="4" rx="2" fill={ghost ? "none" : "#C98A55"} />
      <rect x="9" y="36" width="4" height="8" rx="1.5" fill={dark} />
      <rect x="27" y="36" width="4" height="8" rx="1.5" fill={dark} />
      <rect x="4" y="22" width="32" height="14" rx="6" fill={ghost ? "#eee9e2" : seat} stroke={dark} strokeWidth="2" strokeDasharray={ghost ? "3 3" : undefined} />
      {!ghost && <ellipse cx="15" cy="26" rx="6" ry="2" fill="#fff" opacity="0.45" />}
    </svg>
  );
}

/** An egg box with `rows` x `cols` cups, an egg in each. */
export function EggBoxSvg({ rows = 2, cols = 3, size = 1 }: { rows?: number; cols?: number; size?: number }) {
  const step = 66;
  const w = cols * step + 24;
  const h = rows * step + 24;
  return (
    <svg width={w * size} height={h * size} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect x="2" y="2" width={w - 4} height={h - 4} rx="18" fill="#C9A77C" stroke="#8C6A45" strokeWidth="3" />
      {Array.from({ length: rows * cols }, (_, i) => {
        const cx = 12 + step / 2 + (i % cols) * step;
        const cy = 12 + step / 2 + Math.floor(i / cols) * step;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="29" fill="#B48D60" />
            <ellipse cx={cx} cy={cy} rx="22" ry="26" fill="#FFF4DC" stroke="#D9C29B" strokeWidth="2" />
            <ellipse cx={cx - 7} cy={cy - 9} rx="6" ry="8" fill="#fff" opacity="0.8" />
          </g>
        );
      })}
    </svg>
  );
}

/** A quarter-turn arrow for the turn buttons. */
export function TurnIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M26 16a10 10 0 1 1 -4 -8" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M17 4 L24 7 L20 13" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Rows of chairs. `seat(row, col)` colours each cushion. `shown` puts count badges on the first chairs
 * (reading order); `rowsShown` shows the running total at the end of the first rows.
 */
export function ChairGrid({
  rows,
  cols,
  cell,
  seat,
  shown = 0,
  rowsShown = 0,
}: {
  rows: number;
  cols: number;
  cell: number;
  seat: (row: number, col: number) => string;
  shown?: number;
  rowsShown?: number;
}) {
  return (
    <div className="rw-grid">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="rw-row">
          {Array.from({ length: cols }, (_, c) => {
            const i = r * cols + c;
            return (
              <span key={c} className="rw-chair" style={{ width: cell }}>
                <ChairSvg size={cell} seat={seat(r, c)} />
                {shown > i && <CountBadge n={i + 1} />}
              </span>
            );
          })}
          {/* No taller than a chair: at 30 px each of the 9 steep rows grew to 30 px and practice scrolled at 1024 x 768. */}
          <span className="rw-total" data-on={rowsShown > r} style={{ height: Math.min(30, Math.round(cell * 1.1)), fontSize: Math.max(13, Math.min(18, cell * 0.5)), lineHeight: 1 }}>
            {(r + 1) * cols}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Cushion colours: the original picture by row; the turned one keeps each chair's colour, so columns match. */
export const seatsOriginal = (row: number): string => rowColor(row);
/** After a clockwise quarter turn of a picture with `origRows` rows, new column b held original row origRows - 1 - b. */
export const seatsTurned =
  (origRows: number) =>
  (_row: number, col: number): string =>
    rowColor(origRows - 1 - col);

/** Fits a grid into a box: the biggest chair cell, at most `max`. Leaves room for the row totals. */
export function fitCell(rows: number, cols: number, w: number, h: number, max: number): number {
  return Math.max(14, Math.min(max, Math.floor((w - 40) / cols), Math.floor(h / (rows * 1.1 + 0.2))));
}

export const LOOK = `
.rw-build { display: flex; align-items: center; justify-content: center; gap: 28px; }
.rw-family { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; justify-items: center; }
.rw-family small { grid-column: 1 / -1; font-size: 14px; max-width: 130px; text-align: center; }
.rw-who { display: flex; flex-direction: column; align-items: center; font-size: 14px; }
.rw-pic { display: grid; gap: 10px; padding: 14px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.rw-pic-row { display: flex; gap: 10px; padding: 4px 8px; border-radius: 16px; }
.rw-slot { display: grid; place-items: center; width: 72px; height: 76px; padding: 0; border-radius: 16px; }
.rw-pile { display: grid; grid-template-columns: repeat(2, 68px); gap: 8px; min-width: 144px; min-height: 160px; align-content: center; justify-content: center; padding: 10px; background: #f3ede3; border-radius: 22px; }
.rw-piece { display: grid; place-items: center; width: 64px; height: 68px; }
.rw-compare { display: flex; align-items: flex-start; justify-content: center; gap: 28px; }
.rw-frame { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.rw-frame h3 { margin: 0; font-size: 20px; }
.rw-gridbtn { display: grid; place-items: center; min-width: 48px; min-height: 48px; padding: 12px; font: inherit; color: var(--ink); background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; cursor: pointer; }
.rw-gridbtn:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.rw-gridbtn:disabled { cursor: default; }
.rw-grid { display: grid; gap: 4px; }
.rw-row { display: flex; align-items: center; gap: 3px; }
.rw-chair { position: relative; display: inline-flex; justify-content: center; }
.rw-total { display: grid; place-items: center; min-width: 30px; height: 30px; margin-left: 6px; padding: 0 4px; color: #fff; background: #4b58b8; border-radius: 15px; opacity: 0; transition: opacity 0.3s; }
.rw-total[data-on="true"] { opacity: 1; }
.rw-egg { display: flex; align-items: center; justify-content: center; gap: 26px; }
.rw-eggbox { display: grid; place-items: center; width: 240px; height: 240px; }
.rw-cards { flex-basis: 100%; display: flex; justify-content: center; align-items: center; gap: 12px; flex-wrap: wrap; }
.rw-cards .pl-math { padding: 2px 16px; font-size: 28px; border-radius: 16px; }
.rw-eqs { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; }
.rw-controls { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 10px; }
.rw-controls p { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.rw-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.rw-turnlabel { display: inline-flex; align-items: center; gap: 10px; }
.rw-pbox { display: grid; place-items: center; }
.rw-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; color: var(--ink); background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.rw-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.rw-more { font-weight: 700; border-color: #6c7bd9; box-shadow: 0 4px 0 #d9dcf5; }
@media (hover: hover) { .rw-more:hover, .rw-back:hover { background: #f4f5ff; } }
.rw-pic-row[data-now="true"] { box-shadow: 0 0 0 3px #6c7bd9; }
.rw-slot.rw-later { cursor: default; opacity: 0.5; }
@media (hover: hover) { .rw-slot.rw-later:hover { background: transparent; } }
.rw-turnwrap { display: inline-flex; border-radius: 999px; }
/* Practice at 1024 x 768 (walk): the two long predictions share one row and may wrap inside, the controls and the
   wrapped action rows sit closer, so the steep grid, the cards and the action rows fit without a page scroll. */
.rw-controls:has(> .rw-cards) { gap: 10px; margin-top: 4px; }
.rw-controls > p + .pl-decision { flex-basis: 100%; flex-wrap: nowrap; gap: 12px; }
.rw-controls > p + .pl-decision .pl-big { flex: 1 1 0; min-width: 0; justify-content: center; padding: 10px 18px; font-size: 22px; line-height: 1.2; text-align: center; }
.pl-story:has(.rw-controls > .rw-cards) .pl-actions { row-gap: 8px; }
`;
