// Pictures of the terrace story. All decorative: the words are in aria labels and KI-tty's lines.
const INK = "#2b2b3a";
const STONE = "#b9b4ab";
const STONE_LIGHT = "#d8d4cc";
const STONE_DARK = "#8f897f";

/** A square stone with a soft bevel. */
export function StoneSvg({ size = 36 }: { size?: number }) {
  const s = Math.max(2, size);
  if (s < 10) return <div style={{ width: s, height: s, background: STONE, borderRadius: 2 }} aria-hidden="true" />;
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="5" fill={STONE} stroke={STONE_DARK} strokeWidth="2" />
      <path d="M4 36 L4 6 Q4 4 6 4 L36 4" fill="none" stroke={STONE_LIGHT} strokeWidth="3" strokeLinecap="round" />
      <path d="M8 36 L34 36 Q36 36 36 34 L36 8" fill="none" stroke={STONE_DARK} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

/** The orange "Fertig" flag. */
export function FlagSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <line x1="10" y1="4" x2="10" y2="38" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M11 5 L34 11 L11 19 Z" fill="#ff9f1c" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** The "Reihe" sign: a small board with a row of three stones. */
export function MarkerSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 50 30" aria-hidden="true">
      <rect x="2" y="2" width="46" height="26" rx="6" fill="#6c7bd9" stroke={INK} strokeWidth="2" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={8 + i * 12} y="10" width="10" height="10" rx="2" fill={STONE_LIGHT} />
      ))}
    </svg>
  );
}

/** A mini rectangle of rows x cols in a box: the plan of a terrace. Grid lines only where a cell is 3 px or more. */
export function MiniRect({ rows, cols, w = 84, h = 44 }: { rows: number; cols: number; w?: number; h?: number }) {
  // A fractional pitch: the picture never grows past w x h (a floor of 1 px spilled 1 x 50 out of its card).
  const p = Math.min(14, w / cols, h / rows);
  const W = cols * p;
  const H = rows * p;
  return (
    <svg width={W + 2} height={H + 2} viewBox={`-1 -1 ${W + 2} ${H + 2}`} aria-hidden="true">
      <rect x="0" y="0" width={W} height={H} fill={STONE} stroke={INK} strokeWidth="1.5" />
      {p >= 3 &&
        Array.from({ length: cols - 1 }, (_, i) => <line key={`c${i}`} x1={(i + 1) * p} y1={0} x2={(i + 1) * p} y2={H} stroke={STONE_DARK} strokeWidth="0.8" />)}
      {p >= 3 &&
        Array.from({ length: rows - 1 }, (_, i) => <line key={`r${i}`} x1={0} y1={(i + 1) * p} x2={W} y2={(i + 1) * p} stroke={STONE_DARK} strokeWidth="0.8" />)}
    </svg>
  );
}

/** Two overlapping outlines: a turned copy landed here. */
export function TwinSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="6" width="11" height="7" rx="1.5" fill="none" stroke={INK} strokeWidth="1.8" />
      <rect x="9" y="2" width="7" height="11" rx="1.5" fill="none" stroke="#6c7bd9" strokeWidth="1.8" />
    </svg>
  );
}

/** One card outline: this length gave a new card. */
export function CardMarkSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="4" width="14" height="12" rx="2" fill="#fff" stroke={INK} strokeWidth="1.8" />
    </svg>
  );
}

/** A stone outside a frame: stones were left. */
export function LeftMarkSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="2" width="11" height="9" rx="1.5" fill="none" stroke={INK} strokeWidth="1.8" />
      <rect x="11" y="13" width="6" height="6" rx="1" fill={STONE} stroke="#ff9f1c" strokeWidth="1.5" />
    </svg>
  );
}

/** A sack of stones. */
export function SackSvg({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M16 10 Q24 14 32 10 L30 16 Q42 24 40 38 Q38 46 24 46 Q10 46 8 38 Q6 24 18 16 Z" fill="#d9b382" stroke={INK} strokeWidth="2" />
      <path d="M17 16 Q24 19 31 16" fill="none" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

export function GipfeliSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 64 44" aria-hidden="true">
      <path d="M4 34 Q8 10 32 8 Q56 10 60 34 Q52 26 46 30 Q40 18 32 18 Q24 18 18 30 Q12 26 4 34 Z" fill="#e9a94f" stroke={INK} strokeWidth="2" />
      <path d="M24 20 L26 30 M32 18 L32 30 M40 20 L38 30" stroke="#b9772c" strokeWidth="2" />
    </svg>
  );
}

export function ChairSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 48 60" aria-hidden="true">
      <rect x="10" y="4" width="28" height="26" rx="3" fill="#2ec4b6" stroke={INK} strokeWidth="2" />
      <rect x="6" y="30" width="36" height="8" rx="2" fill="#2ec4b6" stroke={INK} strokeWidth="2" />
      <line x1="10" y1="38" x2="10" y2="58" stroke={INK} strokeWidth="3" />
      <line x1="38" y1="38" x2="38" y2="58" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function PhotoSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 60 48" aria-hidden="true">
      <rect x="2" y="2" width="56" height="44" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
      <rect x="7" y="7" width="46" height="30" fill="#bfe3ff" />
      <circle cx="44" cy="15" r="4" fill="#ffd23f" />
      <path d="M7 37 L22 20 L32 30 L38 24 L53 37 Z" fill="#9ad66b" />
    </svg>
  );
}

/** The home tile: a 3 x 4 terrace on a lawn with a flag in the top right stone. */
export function RectanglesIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="4" y="20" width="102" height="86" rx="14" fill="#8fd18f" />
      {Array.from({ length: 12 }, (_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        return <rect key={i} x={11 + c * 22} y={36 + r * 22} width="20" height="20" rx="3" fill={STONE} stroke={STONE_DARK} strokeWidth="1.5" />;
      })}
      <g transform="translate(68 4)">
        <line x1="10" y1="2" x2="10" y2="40" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M11 3 L32 9 L11 17 Z" fill="#ff9f1c" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
