// NEW: pictures for the two extra worked examples (staircase and pocket money).

/** KI-tty's little head as a token she can move down the stairs. */
export function KittyTokenSvg({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M10 26 L12 6 L26 18 Z" fill="#F6A04D" />
      <path d="M50 26 L48 6 L34 18 Z" fill="#F6A04D" />
      <path d="M14 22 L15 11 L23 18 Z" fill="#FFC9C2" />
      <path d="M46 22 L45 11 L37 18 Z" fill="#FFC9C2" />
      <ellipse cx="30" cy="34" rx="22" ry="20" fill="#F6A04D" />
      <circle cx="22" cy="32" r="3.4" fill="#3B2A20" />
      <circle cx="38" cy="32" r="3.4" fill="#3B2A20" />
      <path d="M27 39 L33 39 L30 42 Z" fill="#E86A5B" />
      <path d="M30 42 Q26 46 23 43 M30 42 Q34 46 37 43" stroke="#3B2A20" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M6 36 L17 38 M6 42 L17 41 M54 36 L43 38 M54 42 L43 41" stroke="#3B2A20" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/** A red and white ball from the toy shop. */
export function BallSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="31" r="24" fill="#D9473B" />
      <circle cx="30" cy="30" r="24" fill="#FF6B5B" />
      <path d="M8 24 Q30 34 52 24 L53 32 Q30 43 7 32 Z" fill="#fff" />
      <ellipse cx="21" cy="17" rx="6" ry="3.5" fill="#fff" opacity="0.6" transform="rotate(-25 21 17)" />
    </svg>
  );
}

/** A kite with a tail and bows. */
export function KiteSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M30 3 L50 24 L30 44 L10 24 Z" fill="#6C7BD9" />
      <path d="M30 3 L50 24 L30 24 Z M30 24 L30 44 L10 24 Z" fill="#9AA5F0" />
      <path d="M30 3 L30 44 M10 24 L50 24" stroke="#3E4AA3" strokeWidth="1.6" />
      <path d="M30 44 Q24 50 30 54 Q36 57 31 60" stroke="#3E4AA3" strokeWidth="1.6" fill="none" />
      <path d="M26 49 L30 51 L26 53 Z M34 54 L30 56 L34 58 Z" fill="#FFD23F" />
    </svg>
  );
}

/** A purse for the pocket money. */
export function PurseSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M20 16 Q30 2 40 16" stroke="#8A4FB8" strokeWidth="4" fill="none" />
      <rect x="6" y="16" width="48" height="36" rx="12" fill="#B27BDB" />
      <rect x="6" y="16" width="48" height="10" rx="5" fill="#8A4FB8" />
      <circle cx="30" cy="21" r="4" fill="#FFD23F" />
    </svg>
  );
}

/** NEW: a bundle of 10 fish tied with a ribbon, for the big-number practice. */
export function BundleSvg({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      {[12, 26, 40].map((y) => (
        <g key={y}>
          <path d={`M8 ${y} Q24 ${y - 9} 42 ${y} Q24 ${y + 9} 8 ${y} Z`} fill="#5BA8E0" />
          <path d={`M42 ${y} L54 ${y - 7} L54 ${y + 7} Z`} fill="#3D86C4" />
          <circle cx="15" cy={y - 1} r="1.8" fill="#1F3550" />
        </g>
      ))}
      <rect x="26" y="2" width="7" height="46" rx="2" fill="#E8574A" />
      <circle cx="30" cy="51" r="8" fill="#fff" stroke="#E8574A" strokeWidth="2" />
      <text x="30" y="54.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B23A2F">
        10
      </text>
    </svg>
  );
}

/** NEW: a box of 100 fish (ten bundles), tails peeking out. */
export function CrateSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M14 14 L10 4 L20 6 Z M30 13 L27 3 L36 5 Z M44 14 L42 4 L51 7 Z" fill="#3D86C4" />
      <rect x="4" y="12" width="52" height="44" rx="5" fill="#C98B4E" />
      <path d="M4 26 H56 M4 42 H56" stroke="#9C6532" strokeWidth="2.5" />
      <rect x="14" y="23" width="32" height="17" rx="5" fill="#FFF7E6" />
      <text x="30" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7A4A1E">
        100
      </text>
    </svg>
  );
}

/** The till of the toy shop. */
export function TillSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <rect x="14" y="6" width="32" height="14" rx="3" fill="#4C8F6B" />
      <rect x="18" y="9" width="24" height="8" rx="2" fill="#C8F2D8" />
      <path d="M8 24 H52 L56 52 H4 Z" fill="#5FB386" />
      <rect x="4" y="44" width="52" height="10" rx="3" fill="#3F7D5C" />
      <g fill="#fff" opacity="0.85">
        <rect x="14" y="28" width="7" height="5" rx="1" />
        <rect x="26" y="28" width="7" height="5" rx="1" />
        <rect x="38" y="28" width="7" height="5" rx="1" />
        <rect x="14" y="36" width="7" height="5" rx="1" />
        <rect x="26" y="36" width="7" height="5" rx="1" />
        <rect x="38" y="36" width="7" height="5" rx="1" />
      </g>
    </svg>
  );
}
