import type { Poly, Pt } from "./geom.ts";

export const SOIL = "#8b5a2f";
export const SOIL_EDGE = "#6b4222";
export const BED_LINE = "#5a3518";
export const PAPER = "#f8edd0";
export const PAPER_EDGE = "#c4ad7c";
export const GRASS = "#e3f1cf";

export type Look = "soil" | "paper";

/** An SVG path through `poly`, with `x` and `y` mapping grid units to px. */
export function pathOf(poly: Poly, x: (v: number) => number, y: (v: number) => number): string {
  return poly.map((p, i) => `${i === 0 ? "M" : "L"}${x(p[0]).toFixed(2)} ${y(p[1]).toFixed(2)}`).join(" ") + " Z";
}

/** The covered part of one cell (cell units, y up), drawn at the cell's px size. */
export function CellPic({ local, w, h, look }: { local: Poly; w: number; h: number; look: Look }) {
  return (
    <svg width={w} height={h} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block" }}>
      <path
        d={pathOf(local, (v) => v, (v) => 1 - v)}
        fill={look === "soil" ? SOIL : PAPER}
        stroke={look === "soil" ? SOIL_EDGE : PAPER_EDGE}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Pale grass under every free cell. */
export function Grass() {
  return <div className="slanted-bed-grass" />;
}

/** Wooden pickets along segments (px, y down), on the left of each segment's direction. */
export function Fence({ segs }: { segs: readonly (readonly [Pt, Pt])[] }) {
  const pickets: { x: number; y: number }[] = [];
  const rails: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (const [a, b] of segs) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len === 0) continue;
    const nx = dy / len;
    const ny = -dx / len;
    const off = 9;
    rails.push({ x1: a[0] + nx * off, y1: a[1] + ny * off, x2: b[0] + nx * off, y2: b[1] + ny * off });
    const n = Math.max(2, Math.round(len / 16));
    for (let i = 0; i <= n; i++) pickets.push({ x: a[0] + (dx * i) / n + nx * off, y: a[1] + (dy * i) / n + ny * off });
  }
  return (
    <svg className="slanted-bed-fence" aria-hidden="true">
      {rails.map((r, i) => (
        <line key={i} {...r} stroke="#a77a45" strokeWidth={3} strokeLinecap="round" />
      ))}
      {pickets.map((p, i) => (
        <rect key={i} x={p.x - 3} y={p.y - 9} width={6} height={16} rx={2} fill="#dcb47c" stroke="#8a6233" strokeWidth={1.2} />
      ))}
    </svg>
  );
}

export function ScissorsSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M30 34 L54 8" stroke="#9aa3ad" strokeWidth="6" strokeLinecap="round" />
      <path d="M34 34 L10 8" stroke="#c3cad1" strokeWidth="6" strokeLinecap="round" />
      <circle cx="32" cy="33" r="3" fill="#5b6570" />
      <circle cx="20" cy="48" r="9" fill="none" stroke="#e0463a" strokeWidth="6" />
      <circle cx="44" cy="48" r="9" fill="none" stroke="#e0463a" strokeWidth="6" />
    </svg>
  );
}

/** The round knob under a cut line: a small notch and blade. */
export function ChipIcon() {
  return (
    <svg width={30} height={30} viewBox="0 0 30 30" aria-hidden="true">
      <path d="M15 3 L15 27" stroke="#555" strokeWidth="2.5" strokeDasharray="4 3" />
      <path d="M8 10 L22 20 M22 10 L8 20" stroke="#e0463a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** A small polygon picture: a copy in Mama's tray, with faint squares. */
export function PolyPic({ poly, cols, rows, pitch, look }: { poly: Poly; cols: number; rows: number; pitch: number; look: Look }) {
  const w = cols * pitch;
  const h = rows * pitch;
  const lines = [
    ...Array.from({ length: cols - 1 }, (_, i) => <line key={`c${i}`} x1={(i + 1) * pitch} y1={0} x2={(i + 1) * pitch} y2={h} />),
    ...Array.from({ length: rows - 1 }, (_, i) => <line key={`r${i}`} x1={0} y1={(i + 1) * pitch} x2={w} y2={(i + 1) * pitch} />),
  ];
  const id = `sb-clip-${poly.map((p) => p.join("_")).join("-")}-${pitch}`;
  const d = pathOf(poly, (v) => v * pitch, (v) => h - v * pitch);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={look === "soil" ? SOIL : PAPER} />
      <g clipPath={`url(#${id})`} stroke={look === "soil" ? SOIL_EDGE : PAPER_EDGE} strokeWidth={1}>
        {lines}
      </g>
      <path d={d} fill="none" stroke={look === "soil" ? BED_LINE : "#9c8455"} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  );
}

/** The tile: a slanted bed on grass, a dashed cut through its top-left corner, Opa's scissors at the left. */
export function SlantedBedIcon({ size = 110 }: { size?: number }) {
  const p = 12;
  const x0 = 22;
  const y0 = 32;
  const bed: Poly = [
    [0, 0],
    [5, 0],
    [7, 3],
    [2, 3],
  ];
  const d = pathOf(bed, (v) => x0 + v * p, (v) => y0 + 3 * p - v * p);
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="4" y="18" width="102" height="72" rx="10" fill={GRASS} />
      <defs>
        <clipPath id="sb-icon-clip">
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={SOIL} />
      <g clipPath="url(#sb-icon-clip)" stroke={SOIL_EDGE} strokeWidth="1">
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`c${i}`} x1={x0 + (i + 1) * p} y1={y0} x2={x0 + (i + 1) * p} y2={y0 + 3 * p} />
        ))}
        {[1, 2].map((i) => (
          <line key={`r${i}`} x1={x0} y1={y0 + i * p} x2={x0 + 7 * p} y2={y0 + i * p} />
        ))}
      </g>
      <path d={d} fill="none" stroke={BED_LINE} strokeWidth="2.5" strokeLinejoin="round" />
      <line x1={x0 + 2 * p} y1={y0 - 6} x2={x0 + 2 * p} y2={y0 + 3 * p + 6} stroke="#444" strokeWidth="2.5" strokeDasharray="5 4" />
      <g transform="translate(2 62) scale(0.5)">
        <path d="M30 34 L54 8" stroke="#9aa3ad" strokeWidth="6" strokeLinecap="round" />
        <path d="M34 34 L10 8" stroke="#c3cad1" strokeWidth="6" strokeLinecap="round" />
        <circle cx="20" cy="48" r="9" fill="none" stroke="#e0463a" strokeWidth="6" />
        <circle cx="44" cy="48" r="9" fill="none" stroke="#e0463a" strokeWidth="6" />
      </g>
    </svg>
  );
}
