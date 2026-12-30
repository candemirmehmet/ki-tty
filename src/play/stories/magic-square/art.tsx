import { at } from "../../kit/at.ts";
// NEW: pictures for Omas Tulpenbeet. Flat shapes in the ink of the other tiles. Nothing here moves by
// itself, so calm mode needs no variant.
const INK = "#3b2f2f";
const SOIL = "#8a5a3b";
const SOIL_DARK = "#6e4329";
const BURLAP = "#d9b77e";
const BURLAP_DARK = "#b8915a";
const LEAF = "#5fae5a";
const TULIP = ["#e63946", "#ffd23f", "#ff8fab"] as const;

/** A burlap Säckli with its number large on a round tag. */
export function TulipBagSvg({ n, size = 56 }: { n: number; size?: number }) {
  const font = n >= 10 ? 17 : 21;
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M24 8 L22 2 M30 7 L30 0 M36 8 L38 2" stroke={LEAF} strokeWidth="3" strokeLinecap="round" />
      <path d="M17 16 Q12 30 12 42 Q12 56 30 56 Q48 56 48 42 Q48 30 43 16 Z" fill={BURLAP} stroke={INK} strokeWidth="2" />
      <path d="M18 20 L42 20" stroke={BURLAP_DARK} strokeWidth="2" />
      <path d="M20 9 Q30 15 40 9 L43 16 Q30 21 17 16 Z" fill={BURLAP_DARK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="30" cy="38" r="14" fill="#fff" stroke={INK} strokeWidth="2" />
      <text x="30" y="38" textAnchor="middle" dominantBaseline="central" fontSize={font} fontWeight="700" fill={INK}>
        {n}
      </text>
    </svg>
  );
}

/** One tulip bulb. */
export function BulbSvg({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 Q14 6 18 11 Q21 16 17 20 Q12 23 7 20 Q3 16 6 11 Q10 6 12 2 Z" fill="#c98b4f" stroke={INK} strokeWidth="1.4" />
      <path d="M12 6 Q11 13 12 21" stroke="#a46a35" strokeWidth="1.2" fill="none" />
      <path d="M8 21 L7 23 M12 22 L12 24 M16 21 L17 23" stroke={INK} strokeWidth="1" />
    </svg>
  );
}

/** A square of soil for one patch of the bed; it fills the box it is drawn in. */
export function PatchSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 90 90" preserveAspectRatio="none" aria-hidden="true">
      <rect x="1" y="1" width="88" height="88" rx="10" fill={SOIL} stroke={SOIL_DARK} strokeWidth="2" />
      <circle cx="20" cy="22" r="2" fill={SOIL_DARK} />
      <circle cx="66" cy="30" r="2.4" fill={SOIL_DARK} />
      <circle cx="40" cy="64" r="2" fill={SOIL_DARK} />
      <circle cx="72" cy="72" r="1.8" fill={SOIL_DARK} />
      <circle cx="18" cy="70" r="1.6" fill={SOIL_DARK} />
    </svg>
  );
}

/** The heap: a low soil mound that fills the box. */
export function HeapSvg() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 300 276" preserveAspectRatio="none" aria-hidden="true">
      <path d="M6 270 Q20 40 150 22 Q280 40 294 270 Z" fill="#b98a5e" stroke={SOIL_DARK} strokeWidth="3" />
      <path d="M40 240 Q60 90 150 60" stroke="#a37549" strokeWidth="3" fill="none" />
    </svg>
  );
}

/** A tray for one row of the bed: on top a mini bed with that row lit. */
export function TrayBedSvg({ row, size = 24 }: { row: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="0.5" y="0.5" width="23" height="23" rx="3" fill={SOIL} stroke={INK} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={2 + c * 7} y={2 + r * 7} width="6" height="6" rx="1" fill={r === row ? "#ffd23f" : SOIL_DARK} />),
      )}
    </svg>
  );
}

/** A mini bed with a dot in the centre: the header of the Mitte-Liste. */
export function CentreMarkSvg({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="0.5" y="0.5" width="23" height="23" rx="3" fill={SOIL} stroke={INK} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={2 + c * 7} y={2 + r * 7} width="6" height="6" rx="1" fill={SOIL_DARK} />))}
      <circle cx="12" cy="12" r="3" fill="#ffd23f" stroke={INK} strokeWidth="0.8" />
    </svg>
  );
}

/** One card of the Mitte-Liste: a mini bed with the centre number and its 4 lines, the lit ones gold. */
export function CentreCardSvg({ c, lit, size = 44 }: { c: number; lit: number; size?: number }) {
  // Middle row, middle column, both diagonals: the order the lines light up.
  const lines = [
    [3, 12, 21, 12],
    [12, 3, 12, 21],
    [4, 4, 20, 20],
    [20, 4, 4, 20],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="#f4ead9" stroke={INK} strokeWidth="0.8" />
      {lines.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i < lit ? "#f2b705" : "#c9c4bc"} strokeWidth="2.2" strokeLinecap="round" />
      ))}
      <circle cx="12" cy="12" r="5.4" fill="#fff" stroke={INK} strokeWidth="0.8" />
      <text x="12" y="12.4" textAnchor="middle" dominantBaseline="central" fontSize="7" fontWeight="700" fill={INK}>
        {c}
      </text>
    </svg>
  );
}

/** A basket full of Säckli, for the practice rounds. */
export function BagBasketSvg({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden="true">
      <path d="M28 30 Q24 10 34 12 Q40 14 38 30 Z" fill={BURLAP} stroke={INK} strokeWidth="1.6" />
      <path d="M44 28 Q44 6 54 8 Q62 10 58 28 Z" fill={BURLAP} stroke={INK} strokeWidth="1.6" />
      <path d="M62 30 Q66 12 74 16 Q78 20 72 32 Z" fill={BURLAP} stroke={INK} strokeWidth="1.6" />
      <path d="M8 30 L92 30 L82 76 L18 76 Z" fill="#c68a4a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 44 L88 44 M15 58 L85 58" stroke="#9c6630" strokeWidth="2" />
      <path d="M30 30 L26 76 M50 30 L50 76 M70 30 L74 76" stroke="#9c6630" strokeWidth="2" />
    </svg>
  );
}

/** One tulip on its stem. */
function Tulip({ x, y, h, color }: { x: number; y: number; h: number; color: string }) {
  return (
    <g>
      <path d={`M${x} ${y} L${x} ${y - h}`} stroke={LEAF} strokeWidth="2" />
      <path d={`M${x} ${y - h * 0.3} Q${x - 6} ${y - h * 0.6} ${x - 2} ${y - h * 0.8}`} stroke={LEAF} strokeWidth="2" fill="none" />
      <path d={`M${x - 5} ${y - h} Q${x - 6} ${y - h - 9} ${x - 3} ${y - h - 11} L${x} ${y - h - 6} L${x + 3} ${y - h - 11} Q${x + 6} ${y - h - 9} ${x + 5} ${y - h} Z`} fill={color} stroke={INK} strokeWidth="1" />
    </g>
  );
}

/** The story tile: a square bed of 3 x 3 patches with tulips, a Säckli and a glowing 15 chip. */
export function TulipBedIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <path d="M14 46 L84 46 L94 96 L4 96 Z" fill={SOIL} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const y = 52 + r * 15;
          const w = 70 + r * 6.6;
          const x0 = 14 - r * 3.3;
          const x = x0 + (c + 0.5) * (w / 3);
          return <Tulip key={`${r}${c}`} x={x} y={y + 8} h={10 + ((r * 3 + c) % 3) * 4} color={at(TULIP, (r + c) % 3)} />;
        }),
      )}
      <circle cx="98" cy="68" r="12" fill="#ffd23f" stroke="#f2a20c" strokeWidth="3" />
      <text x="98" y="68.5" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="700" fill={INK}>
        15
      </text>
      <g transform="translate(30 76) scale(0.42)">
        <path d="M17 16 Q12 30 12 42 Q12 56 30 56 Q48 56 48 42 Q48 30 43 16 Z" fill={BURLAP} stroke={INK} strokeWidth="3" />
        <circle cx="30" cy="38" r="12" fill="#fff" stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}

/** The old turtle with the square on its shell. */
export function TurtleSvg({ size = 120 }: { size?: number }) {
  const sq = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" aria-hidden="true">
      <ellipse cx="18" cy="50" rx="13" ry="10" fill="#8cc084" stroke={INK} strokeWidth="2" />
      <circle cx="13" cy="47" r="2" fill={INK} />
      <ellipse cx="36" cy="74" rx="8" ry="6" fill="#8cc084" stroke={INK} strokeWidth="2" />
      <ellipse cx="92" cy="74" rx="8" ry="6" fill="#8cc084" stroke={INK} strokeWidth="2" />
      <path d="M108 56 L118 60 L108 62 Z" fill="#8cc084" stroke={INK} strokeWidth="1.5" />
      <path d="M26 64 Q30 8 64 8 Q100 8 108 64 Z" fill="#6aa36a" stroke={INK} strokeWidth="2.5" />
      <rect x="45" y="22" width="38" height="38" rx="3" fill="#e9f3e3" stroke={INK} strokeWidth="1.5" />
      {sq.map((v, i) => (
        <text key={i} x={51 + (i % 3) * 13} y={29 + Math.floor(i / 3) * 13} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill={INK}>
          {v}
        </text>
      ))}
    </svg>
  );
}

/** Mama's Guetzli tin with its number on the lid. */
export function TinSvg({ n, size = 56 }: { n: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <rect x="8" y="22" width="44" height="32" rx="6" fill="#6cb4ee" stroke={INK} strokeWidth="2" />
      <rect x="6" y="14" width="48" height="10" rx="4" fill="#4a90d9" stroke={INK} strokeWidth="2" />
      <circle cx="16" cy="44" r="3" fill="#e0a96d" />
      <circle cx="44" cy="46" r="3" fill="#e0a96d" />
      <rect x="15" y="28" width="30" height="16" rx="4" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <text x="30" y="36.5" textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill={INK}>
        {n}
      </text>
    </svg>
  );
}

/** Papa's cress pot with its number. */
export function PotSvg({ n, size = 56 }: { n: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M22 16 Q20 6 24 4 M30 15 Q30 4 34 3 M38 16 Q40 7 44 6" stroke={LEAF} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M10 16 L50 16 L44 56 L16 56 Z" fill="#d9774b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="8" y="14" width="44" height="7" rx="2" fill="#c45f33" stroke={INK} strokeWidth="2" />
      <circle cx="30" cy="38" r="11" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <text x="30" y="38.5" textAnchor="middle" dominantBaseline="central" fontSize={n >= 10 ? 12 : 14} fontWeight="700" fill={INK}>
        {n}
      </text>
    </svg>
  );
}
