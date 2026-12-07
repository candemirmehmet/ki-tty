// Pictures for the two extra worked examples: walnuts in a bowl, strawberries on a plate.

export function WalnutSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="21" rx="16" ry="15" fill="#C8955A" />
      <path d="M20 6 C17 14 23 28 20 36" stroke="#8E5E2E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M9 14 C13 17 11 22 14 25" stroke="#A8743E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M31 14 C27 17 29 22 26 25" stroke="#A8743E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M11 28 C14 30 15 32 17 33" stroke="#A8743E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="13" cy="15" rx="3" ry="4.5" fill="#fff" opacity="0.35" transform="rotate(25 13 15)" />
    </svg>
  );
}

export function StrawberrySvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <path d="M20 42 C10 36 3 26 5 17 C7 11 14 10 20 12 C26 10 33 11 35 17 C37 26 30 36 20 42 Z" fill="#F0414B" />
      {[
        [13, 19],
        [20, 18],
        [27, 19],
        [16, 26],
        [24, 26],
        [20, 33],
        [11, 25],
        [29, 25],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.1" ry="1.6" fill="#FFE27A" />
      ))}
      <path d="M20 13 L12 7 L16 12 L9 12 L17 15 L20 13 L23 15 L31 12 L24 12 L28 7 Z" fill="#4FAE3A" />
      <rect x="19" y="3" width="2.6" height="9" rx="1.3" fill="#3E8C2C" />
    </svg>
  );
}

export function BowlSvg() {
  return (
    <svg viewBox="0 0 200 80" width="100%" aria-hidden="true">
      <path d="M6 14 L194 14 C190 52 150 76 100 76 C50 76 10 52 6 14 Z" fill="#6CB4E8" />
      <path d="M18 30 C40 40 160 40 182 30" stroke="#fff" strokeWidth="5" fill="none" opacity="0.6" />
      <circle cx="60" cy="52" r="5" fill="#fff" opacity="0.7" />
      <circle cx="100" cy="56" r="5" fill="#fff" opacity="0.7" />
      <circle cx="140" cy="52" r="5" fill="#fff" opacity="0.7" />
      <rect x="2" y="6" width="196" height="14" rx="7" fill="#3F8FCB" />
    </svg>
  );
}
