// Pictures of the backwards story. Badges are HTML over the pictures (parts.tsx), so the SVGs stay plain.
const INK = "#3b2f2f";

/** Omas round blue Guetzli tin. */
export function TinSvg({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90" aria-hidden="true">
      <rect x="8" y="24" width="84" height="60" rx="14" fill="#4F8FE0" stroke="#2f5fa8" strokeWidth="3" />
      <rect x="9.5" y="40" width="81" height="7" fill="#3d78c7" />
      <ellipse cx="50" cy="24" rx="46" ry="12" fill="#78AEF2" stroke="#2f5fa8" strokeWidth="3" />
      <ellipse cx="50" cy="17" rx="10" ry="4" fill="#2f5fa8" />
    </svg>
  );
}

/** One round Guetzli with chocolate dots. */
export function GuetzliSvg({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.6" fill="#E8B865" stroke="#b9823e" strokeWidth="1.4" />
      <circle cx="7" cy="8" r="1.4" fill="#6b3f1d" />
      <circle cx="12.5" cy="7" r="1.2" fill="#6b3f1d" />
      <circle cx="11" cy="12.5" r="1.4" fill="#6b3f1d" />
      <circle cx="6.5" cy="13" r="1" fill="#6b3f1d" />
    </svg>
  );
}

/** Omas baking tray with `n` Guetzli (at most ten), two rows of five. */
export function TraySvg({ width = 120, n = 10 }: { width?: number; n?: number }) {
  return (
    <svg width={width} height={width * 0.5} viewBox="0 0 120 60" aria-hidden="true">
      <rect x="3" y="6" width="114" height="50" rx="6" fill="#b8c0cc" stroke="#7d8796" strokeWidth="3" />
      <rect x="10" y="12" width="100" height="38" rx="3" fill="#d6dce4" />
      {Array.from({ length: Math.min(n, 10) }, (_, i) => (
        <g key={i} transform={`translate(${12 + (i % 5) * 19} ${13 + Math.floor(i / 5) * 18})`}>
          <circle cx="8" cy="8" r="7.5" fill="#E8B865" stroke="#b9823e" strokeWidth="1.2" />
          <circle cx="6" cy="7" r="1.2" fill="#6b3f1d" />
          <circle cx="10" cy="10" r="1.2" fill="#6b3f1d" />
        </g>
      ))}
    </svg>
  );
}

/** Papas Znünibox: a red lunchbox with a handle. */
export function LunchboxSvg({ width = 100 }: { width?: number }) {
  return (
    <svg width={width} height={width * 0.7} viewBox="0 0 100 70" aria-hidden="true">
      <path d="M36 16 V8 Q36 3 41 3 H59 Q64 3 64 8 V16" fill="none" stroke="#9c2f24" strokeWidth="5" />
      <rect x="5" y="16" width="90" height="50" rx="10" fill="#E5574A" stroke="#9c2f24" strokeWidth="3" />
      <rect x="5" y="30" width="90" height="5" fill="#c2443a" />
      <rect x="44" y="26" width="12" height="12" rx="3" fill="#ffd23f" stroke="#9c2f24" strokeWidth="2" />
    </svg>
  );
}

/** Mamas purse with a clasp. */
export function PurseSvg({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90" aria-hidden="true">
      <circle cx="40" cy="16" r="6" fill="#ffd23f" stroke="#a86f00" strokeWidth="2" />
      <circle cx="60" cy="16" r="6" fill="#ffd23f" stroke="#a86f00" strokeWidth="2" />
      <path d="M10 30 Q10 20 22 20 H78 Q90 20 90 30 V72 Q90 84 78 84 H22 Q10 84 10 72 Z" fill="#F27BA6" stroke="#b3446d" strokeWidth="3" />
      <path d="M10 34 H90" stroke="#b3446d" strokeWidth="3" />
    </svg>
  );
}

/** Opas marble sack with a drawstring. */
export function MarbleBagSvg({ size = 84 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90" aria-hidden="true">
      <path d="M34 22 Q20 40 14 62 Q10 84 50 85 Q90 84 86 62 Q80 40 66 22 Z" fill="#B98B5A" stroke="#7a5532" strokeWidth="3" />
      <path d="M32 18 Q50 26 68 18" fill="none" stroke="#7a5532" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 12 Q50 2 60 12 Q50 20 40 12 Z" fill="#B98B5A" stroke="#7a5532" strokeWidth="3" />
      <circle cx="28" cy="16" r="5" fill="#6C7BD9" />
    </svg>
  );
}

/** One glass marble. */
export function MarbleSvg({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#6C7BD9" stroke="#00000033" strokeWidth="1.2" />
      <ellipse cx="7" cy="6.3" rx="3" ry="2" fill="#fff" opacity="0.8" />
    </svg>
  );
}

/** A neutral table, where things go that leave the container. */
export function TableSvg({ width = 120 }: { width?: number }) {
  return (
    <svg width={width} height={width * 0.45} viewBox="0 0 120 54" aria-hidden="true">
      <rect x="4" y="8" width="112" height="12" rx="4" fill="#d99a55" stroke="#a8692e" strokeWidth="3" />
      <rect x="14" y="20" width="9" height="32" fill="#a8692e" />
      <rect x="97" y="20" width="9" height="32" fill="#a8692e" />
    </svg>
  );
}

export function SunSvg({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="12" y1="2" x2="12" y2="5.5" stroke="#f2a81d" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${i * 45} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="5.5" fill="#ffd23f" />
    </svg>
  );
}

export function MoonSvg({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 3 A9 9 0 1 0 21 16 A7 7 0 1 1 15 3 Z" fill="#8f9bd9" />
    </svg>
  );
}

export function BowlIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 18 H34 Q34 34 20 34 Q6 34 6 18 Z" fill="#ffd8a8" stroke="#c27c2e" strokeWidth="2.5" />
      <path d="M12 16 Q16 10 20 16 Q24 10 28 16" fill="none" stroke="#c9cde8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function ShoeIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 14 H16 Q18 22 26 22 Q36 23 36 30 V32 H6 Z" fill="#6C7BD9" stroke="#3d4aa8" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="6" y="30" width="30" height="4" fill="#3d4aa8" />
    </svg>
  );
}

/** The school house. */
export function SchoolSvg({ size = 90 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden="true">
      <path d="M8 34 L50 6 L92 34 Z" fill="#E5574A" stroke="#9c2f24" strokeWidth="3" strokeLinejoin="round" />
      <rect x="16" y="34" width="68" height="42" fill="#fff4d6" stroke="#c9a77a" strokeWidth="3" />
      <rect x="43" y="52" width="14" height="24" fill="#a8692e" />
      <rect x="23" y="44" width="12" height="12" fill="#9CC9E8" />
      <rect x="65" y="44" width="12" height="12" fill="#9CC9E8" />
      <circle cx="50" cy="24" r="6" fill="#fff" stroke="#9c2f24" strokeWidth="2" />
    </svg>
  );
}

/** Tile icon and title picture: the tin with a "?" badge and one thick back arrow over the lid. */
export function TileIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="25" y="52" width="60" height="46" rx="10" fill="#4F8FE0" stroke="#2f5fa8" strokeWidth="3" />
      <ellipse cx="55" cy="52" rx="32" ry="9" fill="#78AEF2" stroke="#2f5fa8" strokeWidth="3" />
      <circle cx="55" cy="76" r="14" fill={INK} />
      <text x="55" y="84" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#fff" fontFamily="inherit">
        ?
      </text>
      <path d="M94 66 C104 18 50 12 20 32" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M34 33 L20 32 L25 19" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
