// Pictures, the shelf and the shared look for the sorting story.
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { KIT, sfx, useKitty } from "../../kit/index.ts";
import type { Kind } from "./text.ts";
import { T } from "./text.ts";

export interface Item {
  readonly id: string;
  readonly v: number;
}
export const toItems = (vals: readonly number[], prefix: string): Item[] => vals.map((v, i) => ({ id: `${prefix}${i}`, v }));
export const isSorted = (row: readonly Item[]): boolean => row.every((it, i) => i === 0 || (row[i - 1]?.v ?? 0) < it.v);

const COLORS = ["#FF7A6B", "#F4B942", "#7BC86C", "#2EC4B6", "#4FA3E0", "#6C7BD9", "#C77DDB", "#E36FA6"] as const;
const colorOf = (v: number): string => COLORS[(v * 3) % COLORS.length] ?? "#FF7A6B";

const potH = (v: number) => 30 + v * 12;
const bookW = (v: number) => 12 + v * 7;

/** The tallest picture of a kind at scale 1, so every cell on a shelf has the same height. */
export const maxH = (kind: Kind): number => (kind === "pot" ? potH(8) : kind === "card" ? 72 : 96);
/** Cell width at scale 1. */
export const CELL_W = 72;

/** A pot painted like a matryoshka (`v` 1 to 8 is its height), a number card, or a book (`v` is its thickness). */
export function ThingSvg({ kind, v, scale = 1 }: { kind: Kind; v: number; scale?: number }) {
  const col = colorOf(v);
  if (kind === "card") {
    return (
      <svg width={54 * scale} height={72 * scale} viewBox="0 0 54 72" aria-hidden="true">
        <rect x="2" y="2" width="50" height="68" rx="8" fill="#fffdf7" stroke={col} strokeWidth="4" />
        <text x="27" y="46" textAnchor="middle" fontSize={v > 9 ? 26 : 30} fontWeight="700" fill="#3b3346" fontFamily="inherit">
          {v}
        </text>
      </svg>
    );
  }
  if (kind === "book") {
    const w = bookW(v);
    return (
      <svg width={w * scale} height={96 * scale} viewBox={`0 0 ${w} 96`} aria-hidden="true">
        <rect x="1" y="1" width={w - 2} height="94" rx="3" fill={col} stroke="#00000033" strokeWidth="2" />
        <rect x="1" y="14" width={w - 2} height="5" fill="#ffffff88" />
        <rect x="1" y="76" width={w - 2} height="5" fill="#ffffff88" />
        <rect x={w / 2 - Math.min(5, w / 4)} y="34" width={Math.min(10, w / 2)} height="28" rx="2" fill="#ffffffaa" />
      </svg>
    );
  }
  const h = potH(v);
  const mid = 18 + (h - 18) / 2;
  const r = Math.min(9, 4 + v * 0.8);
  return (
    <svg width={52 * scale} height={h * scale} viewBox={`0 0 52 ${h}`} aria-hidden="true">
      <ellipse cx="19" cy="7" rx="6" ry="4" fill="#5BAA4A" transform="rotate(-30 19 7)" />
      <ellipse cx="33" cy="7" rx="6" ry="4" fill="#6CC05A" transform="rotate(30 33 7)" />
      <path d={`M7 18 L45 18 L40 ${h - 3} Q40 ${h} 37 ${h} L15 ${h} Q12 ${h} 12 ${h - 3} Z`} fill="#D9774A" stroke="#A65430" strokeWidth="2" />
      <rect x="3" y="11" width="46" height="9" rx="3" fill="#E58C5E" stroke="#A65430" strokeWidth="2" />
      <ellipse cx="26" cy={mid} rx={r + 6} ry={r + 7} fill="#FFF4DC" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={26 + Math.cos((a * Math.PI) / 180) * r * 0.7} cy={mid + Math.sin((a * Math.PI) / 180) * r * 0.7} r={r * 0.45} fill={col} />
      ))}
      <circle cx="26" cy={mid} r={r * 0.35} fill="#F4B942" />
    </svg>
  );
}

/** A magnifier, the sign on the pair buttons. */
export function LookIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M18 18 L25 25" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Items standing on a plank. `cell` replaces an item's plain picture (a Piece or a Spot); `under(i)` sits
 * below the gap between items i and i + 1 (pair buttons, markers). `on` frames, `done` tints settled items.
 */
export function Shelf({
  items,
  kind,
  scale = 1,
  cell,
  under,
  on,
  done,
}: {
  items: readonly Item[];
  kind: Kind;
  scale?: number;
  cell?: (it: Item, i: number, pic: ReactNode) => ReactNode;
  under?: (i: number) => ReactNode;
  on?: (i: number) => boolean;
  done?: (i: number) => boolean;
}) {
  const k = useKitty();
  const w = Math.max(56, Math.round(CELL_W * scale));
  const h = Math.round(maxH(kind) * scale) + 8;
  return (
    <div className="so-shelf" style={{ gridTemplateColumns: `repeat(${items.length}, ${w}px)` }}>
      {items.map((it, i) => {
        const pic = <ThingSvg kind={kind} v={it.v} scale={scale} />;
        return (
          <motion.div
            key={it.id}
            layout={!k.calm}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="so-cell"
            data-on={on?.(i) ?? false}
            data-done={done?.(i) ?? false}
            style={{ gridColumn: i + 1, gridRow: 1, height: h }}
          >
            {cell ? (
              cell(it, i, pic)
            ) : (
              <span role="img" aria-label={k.t(T.thing(kind, it.v))} className="so-pic">
                {pic}
              </span>
            )}
          </motion.div>
        );
      })}
      <div className="so-plank" style={{ gridColumn: `1 / ${items.length + 1}`, gridRow: 2 }} />
      {under &&
        items.slice(0, -1).map((it, i) => (
          <div key={`u${it.id}`} className="so-under" style={{ gridColumn: `${i + 1} / span 2`, gridRow: 3, width: w - 6 }}>
            {under(i)}
          </div>
        ))}
    </div>
  );
}

/** The way back inside an extra example or a practice round. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="so-back"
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

export const LOOK = `
.so-board { display: flex; align-items: flex-end; justify-content: center; gap: 24px; }
.so-who { display: flex; flex-direction: column; align-items: center; font-size: 15px; }
.so-shelf { display: grid; justify-content: center; column-gap: 0; row-gap: 4px; }
.so-cell { display: flex; align-items: flex-end; justify-content: center; border-radius: 14px; }
.so-cell[data-on="true"] { background: #fff3c4; box-shadow: 0 0 0 3px #f4b942; }
.so-cell[data-done="true"] { background: #e3f4dc; }
.so-pic { display: flex; align-items: flex-end; }
.so-cellbtn { display: flex; align-items: flex-end; justify-content: center; min-width: 48px; min-height: 48px; padding: 0 2px; background: none; border: 0; border-radius: 12px; cursor: pointer; }
.so-cellbtn:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.so-plank { height: 12px; background: linear-gradient(#b67c4a, #8a5730); border-radius: 4px; box-shadow: 0 3px 0 #6b4224; }
.so-under { justify-self: center; display: grid; place-items: center; min-height: 48px; }
.so-pair { display: grid; place-items: center; width: 100%; min-width: 48px; min-height: 48px; color: #6c7bd9; background: #fff; border: 3px solid #e2ddf3; border-radius: 16px; cursor: pointer; }
.so-pair[data-next="false"] { color: #cfc9dd; background: #faf8f3; border-color: #efebe4; cursor: default; }
.so-tapwrap { display: inline-flex; border-radius: 999px; }
.so-pair[data-next="true"] { color: #fff; background: #f4b942; border-color: #e0a52e; }
.so-pair[data-next="true"][data-calm="false"] { animation: so-glow 1.4s ease-in-out infinite; }
.so-pair:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
@keyframes so-glow { 50% { box-shadow: 0 0 0 6px #f4b94255; } }
.so-mark { display: grid; place-items: center; min-width: 48px; min-height: 40px; padding: 0 6px; font-size: 15px; border-radius: 14px; background: #f3ede3; }
.so-mark[data-on="true"] { background: #fff3c4; box-shadow: 0 0 0 3px #f4b942; }
.so-groups { display: flex; justify-content: center; align-items: flex-end; gap: 14px; flex-wrap: nowrap; }
.so-group { padding: 4px 4px 0; border: 3px dashed transparent; border-radius: 16px; }
.so-group[data-on="true"] { border-color: #f4b942; background: #fffaf0; }
.so-out { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 10px; }
.so-out h3 { margin: 0; font-size: 17px; }
.so-slot { display: flex; align-items: flex-end; justify-content: center; min-width: 48px; min-height: 48px; padding: 0; background: #f3ede3; border: 3px dashed #d8ccb8; border-radius: 12px; }
.so-strip { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap; margin-top: 8px; font-size: 15px; }
.so-glyph { display: inline-flex; align-items: flex-end; gap: 2px; height: 22px; padding: 2px 4px; background: #f3ede3; border-radius: 6px; }
.so-glyph i { display: block; width: 6px; background: #6c7bd9; border-radius: 2px; }
.so-glyph i + i { background: #2ec4b6; }
.so-idea { display: flex; justify-content: center; align-items: flex-end; gap: 40px; }
.so-ideabox { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 16px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.so-ideabox h3 { margin: 0; font-size: 18px; text-align: center; }
.so-arrow { font-size: 26px; color: #6c7bd9; }
.so-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.so-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
`;
