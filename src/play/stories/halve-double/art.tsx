import { useId } from "react";
import type { ReactNode } from "react";

/** Which cut: "rows" halves the rows (a horizontal cut), "len" halves each row (a vertical cut). */
export type Axis = "rows" | "len";

/**
 * A 40 x 40 picture, or the same picture cut in two along `split` with a 6 px gap between the halves.
 * The halves may reach outside the cell: the svg does not clip.
 */
function Halves({ size, split, children }: { size: number; split?: Axis; children: ReactNode }) {
  const id = useId().replace(/:/g, "");
  if (!split)
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        {children}
      </svg>
    );
  const gap = (6 * 40) / Math.max(size, 8) / 2;
  const a = split === "rows" ? { x: 0, y: 0, width: 40, height: 20 } : { x: 0, y: 0, width: 20, height: 40 };
  const b = split === "rows" ? { x: 0, y: 20, width: 40, height: 20 } : { x: 20, y: 0, width: 20, height: 40 };
  const [ax, ay, bx, by] = split === "rows" ? [0, -gap, 0, gap] : [-gap, 0, gap, 0];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ overflow: "visible" }} aria-hidden="true">
      <defs>
        <clipPath id={`${id}a`}>
          <rect {...a} />
        </clipPath>
        <clipPath id={`${id}b`}>
          <rect {...b} />
        </clipPath>
      </defs>
      <g transform={`translate(${ax} ${ay})`} clipPath={`url(#${id}a)`}>
        {children}
      </g>
      <g transform={`translate(${bx} ${by})`} clipPath={`url(#${id}b)`}>
        {children}
      </g>
    </svg>
  );
}

/** A golden bread roll; `deep` is the darker gold of a counted roll. */
export function BrotliSvg({ size = 36, split, deep = false }: { size?: number; split?: Axis; deep?: boolean }) {
  return (
    <Halves size={size} split={split}>
      <ellipse cx="20" cy="22" rx="17" ry="13" fill={deep ? "#d08a2c" : "#f1c271"} stroke="#9a6220" strokeWidth="2" />
      <path d="M11 20 Q20 12 29 20" fill="none" stroke="#9a6220" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="14" cy="16" rx="4" ry="2" fill="#fff" opacity="0.4" />
    </Halves>
  );
}

/** A round biscuit with chocolate dots. */
export function GuetzliSvg({ size = 22, split }: { size?: number; split?: Axis }) {
  return (
    <Halves size={size} split={split}>
      <circle cx="20" cy="20" r="17" fill="#e6b47c" stroke="#a5672f" strokeWidth="2.5" />
      <circle cx="14" cy="14" r="2.6" fill="#6b3d1e" />
      <circle cx="26" cy="16" r="2.6" fill="#6b3d1e" />
      <circle cx="17" cy="26" r="2.6" fill="#6b3d1e" />
      <circle cx="27" cy="27" r="2.2" fill="#6b3d1e" />
    </Halves>
  );
}

/** A small terracotta pot with a seedling. */
export function PotSvg({ size = 28, split }: { size?: number; split?: Axis }) {
  return (
    <Halves size={size} split={split}>
      <path d="M20 22 C20 15 20 12 20 9" stroke="#3f8f3a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M20 14 C14 9 10 11 9 14 C13 16 17 16 20 14 Z" fill="#6cc04a" />
      <path d="M20 11 C25 6 30 7 31 10 C28 13 23 13 20 11 Z" fill="#6cc04a" />
      <path d="M8 21 L32 21 L29 37 L11 37 Z" fill="#cf6a3c" stroke="#8f4120" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="19" width="28" height="5" rx="2" fill="#e07c4c" stroke="#8f4120" strokeWidth="2" />
    </Halves>
  );
}

/** The dough scraper: a steel blade with a wooden grip. */
export function ScraperSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <rect x="10" y="8" width="36" height="12" rx="6" fill="#c98d4e" stroke="#7a4f22" strokeWidth="2.5" />
      <path d="M8 20 L48 20 L48 44 Q28 50 8 44 Z" fill="#d5dce4" stroke="#5f6b78" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M12 40 Q28 45 44 40" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.8" />
    </svg>
  );
}

/** The knife on a cut handle: it points right for the row handle and down for the length handle. */
export function HandleSvg({ dir, size = 34 }: { dir: Axis; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g transform={dir === "len" ? "rotate(90 20 20)" : undefined}>
        <rect x="3" y="16" width="13" height="8" rx="3" fill="#c98d4e" stroke="#7a4f22" strokeWidth="2" />
        <path d="M16 15 L36 18 Q38 20 36 22 L16 25 Z" fill="#d5dce4" stroke="#5f6b78" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A ticket with a price tag. The story names the currency in `label`. */
export function TicketSvg({ label, width = 56 }: { label: string; width?: number }) {
  return (
    <svg width={width} height={(width * 36) / 56} viewBox="0 0 56 36" aria-hidden="true">
      <path
        d="M4 2 H52 Q54 2 54 4 V13 A5 5 0 0 0 54 23 V32 Q54 34 52 34 H4 Q2 34 2 32 V23 A5 5 0 0 0 2 13 V4 Q2 2 4 2 Z"
        fill="#ffe08a"
        stroke="#b8860b"
        strokeWidth="2"
      />
      <line x1="14" y1="5" x2="14" y2="31" stroke="#b8860b" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="34" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5a3d00">
        {label}
      </text>
    </svg>
  );
}

/** The home tile: a tray with two short rows of rolls, the same rows sliding in from below, a scraper. */
export function HalveDoubleIcon({ size = 110 }: { size?: number }) {
  const roll = (x: number, y: number, key: string) => (
    <g key={key}>
      <ellipse cx={x} cy={y} rx="7" ry="5.5" fill="#f1c271" stroke="#9a6220" strokeWidth="1.5" />
      <path d={`M${x - 4} ${y - 1} Q${x} ${y - 5} ${x + 4} ${y - 1}`} fill="none" stroke="#9a6220" strokeWidth="1.2" />
    </g>
  );
  const row = (x0: number, y: number, n: number, p: string) => Array.from({ length: n }, (_, i) => roll(x0 + i * 15, y, `${p}${i}`));
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="5" y="20" width="100" height="44" rx="6" fill="#9aa3ad" stroke="#6d7784" strokeWidth="3" />
      {row(16, 33, 3, "a")}
      {row(16, 51, 3, "b")}
      <g opacity="0.95">
        <rect x="56" y="70" width="46" height="36" rx="5" fill="#9aa3ad" stroke="#6d7784" strokeWidth="2.5" />
        {row(66, 80, 3, "c")}
        {row(66, 96, 3, "d")}
      </g>
      <path d="M78 66 Q80 58 80 50" fill="none" stroke="#6c7bd9" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M74 54 L80 46 L86 54" fill="none" stroke="#6c7bd9" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(8 70) rotate(-20 20 18)">
        <rect x="6" y="2" width="26" height="9" rx="4" fill="#c98d4e" stroke="#7a4f22" strokeWidth="2" />
        <path d="M4 11 L34 11 L34 28 Q19 32 4 28 Z" fill="#d5dce4" stroke="#5f6b78" strokeWidth="2" />
      </g>
    </svg>
  );
}
