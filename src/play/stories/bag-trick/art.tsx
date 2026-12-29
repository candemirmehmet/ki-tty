// Pictures of the bag-trick story: a walnut, the cloth bag, the Fuenferpaeckli, Opa's purse, KI-tty's top hat and the tile icon.
const INK = "#3b2a1a";

/** One walnut. */
export function WalnutSvg({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <ellipse cx="10" cy="10.4" rx="8.2" ry="8.8" fill="#b07a45" stroke="#5c3a1e" strokeWidth="1.3" />
      <path d="M10 2 V19" stroke="#6e4625" strokeWidth="1.2" />
      <path d="M5 6 q2 2 0 4 q-2 2 0 4 M15 6 q-2 2 0 4 q2 2 0 4" stroke="#7d5230" strokeWidth="1" fill="none" />
      <ellipse cx="7" cy="5.6" rx="1.8" ry="1.1" fill="#d9a878" opacity="0.8" />
    </svg>
  );
}

/**
 * The cloth bag. Closed, every bag looks the same (it shows no count). Open, it bulges a little with
 * `fill` nuts, still without a number.
 */
export function ClothBagSvg({ size = 64, open = false, fill = 0 }: { size?: number; open?: boolean; fill?: number }) {
  const bulge = 1 + Math.min(fill, 10) * 0.035;
  if (open) {
    return (
      <svg width={size} height={size * 1.07} viewBox="0 0 60 64" aria-hidden="true">
        <g transform={`translate(30 62) scale(${bulge} 1) translate(-30 -62)`}>
          <path d="M14 18 C6 30 6 50 14 58 Q30 64 46 58 C54 50 54 30 46 18 Z" fill="#e8d5b0" stroke={INK} strokeWidth="2" />
          <path d="M20 40 q10 6 20 0" stroke="#cbb48a" strokeWidth="2" fill="none" />
        </g>
        <ellipse cx="30" cy="18" rx="17" ry="6" fill="#5a4630" stroke={INK} strokeWidth="2" />
        <path d="M13 18 q-6 -8 -2 -12 M47 18 q6 -8 2 -12" stroke="#c0392b" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size * 1.07} viewBox="0 0 60 64" aria-hidden="true">
      <path d="M24 14 C14 22 8 40 12 54 Q30 64 48 54 C52 40 46 22 36 14 Z" fill="#e8d5b0" stroke={INK} strokeWidth="2" />
      <path d="M22 8 Q30 4 38 8 L36 14 H24 Z" fill="#e8d5b0" stroke={INK} strokeWidth="2" />
      <path d="M23 14 H37" stroke="#c0392b" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M30 14 q-9 -6 -9 1 q0 5 9 -1 q9 -6 9 1 q0 5 -9 -1" fill="#e74c3c" stroke="#a93226" strokeWidth="1.2" />
      <path d="M30 31 l2.4 5 5.4 0.6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -0.6 Z" fill="#f4c430" stroke="#b8860b" strokeWidth="1" />
    </svg>
  );
}

/** Five walnuts in a little net: a Fuenferpaeckli. */
export function FivePackSvg({ width = 80, height = 48 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 80 48" aria-hidden="true">
      <rect x="2" y="8" width="76" height="34" rx="14" fill="#fff4dc" stroke="#c98b3a" strokeWidth="2.4" />
      {[12, 26, 40, 54, 68].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="25" rx="6.4" ry="7" fill="#b07a45" stroke="#5c3a1e" strokeWidth="1.1" />
          <path d={`M${x} 18.5 V31.5`} stroke="#6e4625" strokeWidth="1" />
        </g>
      ))}
      <path d="M8 12 L30 40 M24 10 L48 40 M42 10 L66 40 M58 10 L74 30 M72 12 L50 40 M56 10 L32 40 M38 10 L14 40 M22 10 L6 30" stroke="#c98b3a" strokeWidth="1" opacity="0.55" />
      <path d="M36 8 q4 -8 8 0" stroke="#c0392b" strokeWidth="2.4" fill="none" />
    </svg>
  );
}

/** Opa's purse; open, a few coins show. */
export function PurseSvg({ size = 64, open = false }: { size?: number; open?: boolean }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 60 54" aria-hidden="true">
      {open && (
        <g>
          <circle cx="22" cy="16" r="7" fill="#ffd23f" stroke="#d9a400" strokeWidth="1.5" />
          <circle cx="36" cy="13" r="7" fill="#ffd23f" stroke="#d9a400" strokeWidth="1.5" />
        </g>
      )}
      <path d="M6 22 Q6 50 30 50 Q54 50 54 22 Z" fill="#8e44ad" stroke={INK} strokeWidth="2" />
      <path d="M10 22 H50" stroke="#c9a227" strokeWidth="4" strokeLinecap="round" />
      {open ? (
        <g fill="#c9a227" stroke={INK} strokeWidth="1">
          <circle cx="12" cy="14" r="3.4" />
          <circle cx="48" cy="14" r="3.4" />
        </g>
      ) : (
        <g fill="#c9a227" stroke={INK} strokeWidth="1">
          <circle cx="27" cy="17" r="3.4" />
          <circle cx="33" cy="17" r="3.4" />
        </g>
      )}
    </svg>
  );
}

/** KI-tty's top hat, for the magic. */
export function TopHatSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 40 30" aria-hidden="true">
      <ellipse cx="20" cy="26" rx="19" ry="3.6" fill="#222" />
      <rect x="9" y="3" width="22" height="23" rx="2" fill="#2b2b2b" />
      <rect x="9" y="18" width="22" height="4" fill="#c0392b" />
      <path d="M26 6 l1 2 2.2 0.3 -1.6 1.5 0.4 2.2 -2 -1.1 -2 1.1 0.4 -2.2 -1.6 -1.5 2.2 -0.3 Z" fill="#f4c430" />
    </svg>
  );
}

/** Tile icon: the tied bag with its star, two walnuts at its foot. */
export function BagIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <g transform="translate(27 6) scale(1.2)">
        <path d="M24 14 C14 22 8 40 12 54 Q30 64 48 54 C52 40 46 22 36 14 Z" fill="#e8d5b0" stroke={INK} strokeWidth="2" />
        <path d="M22 8 Q30 4 38 8 L36 14 H24 Z" fill="#e8d5b0" stroke={INK} strokeWidth="2" />
        <path d="M23 14 H37" stroke="#c0392b" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M30 14 q-9 -6 -9 1 q0 5 9 -1 q9 -6 9 1 q0 5 -9 -1" fill="#e74c3c" stroke="#a93226" strokeWidth="1.2" />
        <path d="M30 31 l2.4 5 5.4 0.6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -0.6 Z" fill="#f4c430" stroke="#b8860b" strokeWidth="1" />
      </g>
      {[
        [30, 84] as const,
        [44, 90] as const,
      ].map(([cx, cy]) => (
        <g key={cx}>
          <ellipse cx={cx} cy={cy} rx="10" ry="10.6" fill="#b07a45" stroke="#5c3a1e" strokeWidth="2" />
          <path d={`M${cx} ${cy - 10} V${cy + 10}`} stroke="#6e4625" strokeWidth="1.6" />
        </g>
      ))}
    </svg>
  );
}
