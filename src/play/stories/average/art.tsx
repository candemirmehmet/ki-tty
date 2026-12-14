// Pictures of the average story: chestnuts, a tens rod, Guetzli and their jar, a reading box, a tomato,
// the ribbon, the sack and the tile icon. No motion of their own.

const NUT = "#8B4A23";
const CAP = "#E8C9A0";
const BODY = "M10 2 C15 2 18.6 6.5 18 11 C17.5 15.5 14 18.4 10 18.4 C6 18.4 2.5 15.5 2 11 C1.4 6.5 5 2 10 2 Z";
const BASE = "M2.6 13.4 C6 16.2 14 16.2 17.4 13.4 C16.4 16.8 13.4 18.6 10 18.6 C6.6 18.6 3.6 16.8 2.6 13.4 Z";

/** The chestnut drawn in a 20 x 20 box at (x, y). */
function Nut({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={BODY} fill={NUT} stroke="#5a2e14" strokeWidth="0.8" />
      <path d={BASE} fill={CAP} />
      <path d="M10 2 L10 0.6" stroke="#5a2e14" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="6.8" cy="6.6" rx="2.2" ry="1.4" fill="#fff" opacity="0.75" />
    </g>
  );
}

export function ChestnutSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <Nut />
    </svg>
  );
}

/** A wooden stick carrying ten chestnuts: one ten. */
export function TensRodSvg({ width = 120 }: { width?: number }) {
  return (
    <svg width={width} height={width / 6} viewBox="0 0 120 20" aria-hidden="true">
      <rect x="0" y="8" width="120" height="4" rx="2" fill="#b07a45" />
      {Array.from({ length: 10 }, (_, i) => (
        <Nut key={i} x={1 + i * 11.8} y={1} s={0.9} />
      ))}
    </svg>
  );
}

export function GuetzliSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.6" fill="#e8b46a" stroke="#b9823f" strokeWidth="1" />
      <circle cx="7" cy="7.5" r="1.3" fill="#5b3418" />
      <circle cx="12.6" cy="8.4" r="1.1" fill="#5b3418" />
      <circle cx="9" cy="12.8" r="1.2" fill="#5b3418" />
      <circle cx="13.2" cy="13" r="0.9" fill="#5b3418" />
    </svg>
  );
}

/** A glass jar, drawn behind a column of Guetzli. */
export function JarSvg() {
  return (
    <svg className="average-jar" viewBox="0 0 72 100" preserveAspectRatio="none" aria-hidden="true">
      <rect x="6" y="3" width="60" height="96" rx="12" fill="#eaf6ffaa" stroke="#9fc3d9" strokeWidth="3" />
      <rect x="14" y="0" width="44" height="7" rx="3" fill="#c7a17a" />
    </svg>
  );
}

/** One box of reading time: an open book in a square (5 minutes). */
export function ReadBoxSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="1" width="18" height="18" rx="3" fill="#fff" stroke="#6c7bd9" strokeWidth="1.4" />
      <path d="M10 6 C8 5 5.5 5 4 5.6 V14.6 C5.5 14 8 14 10 15 C12 14 14.5 14 16 14.6 V5.6 C14.5 5 12 5 10 6 Z" fill="#ffe7a8" stroke="#c9881a" strokeWidth="0.9" />
      <path d="M10 6 V15" stroke="#c9881a" strokeWidth="0.9" />
    </svg>
  );
}

export function TomatoSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="11" r="8" fill="#e8483a" stroke="#b02e24" strokeWidth="0.9" />
      <path d="M10 4.4 L8 2.6 M10 4.4 L12.4 2.8 M10 4.4 L6.4 5 M10 4.4 L13.8 5.2" stroke="#3f9a3a" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="6.8" cy="8.6" rx="1.8" ry="1.2" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/** The red ribbon with a bow. */
export function RibbonSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 44 31" aria-hidden="true">
      <path d="M0 11 H44 L40 15.5 L44 20 H0 L4 15.5 Z" fill="#E63946" />
      <path d="M22 15.5 C14 6 8 6 9 13 C10 19 16 18 22 15.5 Z M22 15.5 C30 6 36 6 35 13 C34 19 28 18 22 15.5 Z" fill="#ff6b77" stroke="#b5202d" strokeWidth="1.2" />
      <path d="M21 16 L16 29 M23 16 L28 29" stroke="#b5202d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="22" cy="15.5" r="3.4" fill="#b5202d" />
    </svg>
  );
}

/** The sack that holds all the chestnuts together. */
export function SackSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M14 8 C10 14 4 20 5 29 C6 36 13 38 20 38 C27 38 34 36 35 29 C36 20 30 14 26 8 Z" fill="#d8b07a" stroke="#9c7340" strokeWidth="1.4" />
      <path d="M13 8 C16 5 24 5 27 8 C24 10 16 10 13 8 Z" fill="#b98a52" />
      <path d="M14 9 Q20 12 26 9" stroke="#7a5228" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

/** Tile icon: four short chestnut columns, a red ribbon straight across at 3, one glowing extra and one gap. */
export function AverageIcon({ size = 110 }: { size?: number }) {
  const heights = [4, 2, 3, 3];
  return (
    <svg width={size} height={(size * 100) / 120} viewBox="0 0 120 100" aria-hidden="true">
      <path d="M10 93 H110" stroke="#6cb35a" strokeWidth="4" strokeLinecap="round" />
      {heights.map((h, i) =>
        Array.from({ length: h }, (_, j) => <Nut key={`${i}-${j}`} x={18 + i * 22} y={72 - j * 20} />),
      )}
      <circle cx="28" cy="22" r="11.5" fill="none" stroke="#ff9f1c" strokeWidth="3" />
      <circle cx="50" cy="42" r="9" fill="none" stroke="#6c7bd9" strokeWidth="2.2" strokeDasharray="3 2.4" />
      <path d="M8 28 H112 L106 32 L112 36 H8 L14 32 Z" fill="#E63946" />
    </svg>
  );
}
