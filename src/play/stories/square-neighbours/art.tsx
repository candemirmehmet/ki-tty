// Story pictures: cake pieces, tip pieces, the plate, the example pictures and the tile icon.

/** One square piece of apple cake, seen from above. */
export function CakePieceSvg({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="6" fill="#F2C14E" stroke="#C98A2B" strokeWidth="2" />
      <circle cx="9" cy="10" r="1.6" fill="#D9A441" />
      <circle cx="31" cy="30" r="1.6" fill="#D9A441" />
      <circle cx="30" cy="9" r="1.2" fill="#D9A441" />
      <path d="M9 26 C12 15 26 12 32 17 C26 17 16 19 9 26 Z" fill="#F7E3A1" stroke="#D9A441" strokeWidth="1.4" />
      <path d="M9 26 C16 19 26 17 32 17" fill="none" stroke="#D94F3D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** A pale tip piece with a dashed edge: her guess, never real cake. */
export function TipPieceSvg({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="2" y="2" width="36" height="36" rx="6" fill="#FFF3C8" stroke="#C98A2B" strokeWidth="2.4" strokeDasharray="5 4" />
      <path d="M10 26 C13 16 26 13 31 18" fill="none" stroke="#E8C77A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** KI-tty's plate: a rounded square, white with a blue rim, so a corner of 3 by 3 fits. */
export function PlateBoardSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="3" y="3" width="94" height="94" rx="18" fill="#fff" stroke="#9CC9E8" strokeWidth="6" />
      <rect x="14" y="14" width="72" height="72" rx="12" fill="#F1F8FF" />
    </svg>
  );
}

export function TulipSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M30 56 V30" stroke="#4E9A3A" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 46 C22 44 18 38 18 34 C24 36 28 40 30 46 Z" fill="#7CC35B" />
      <path d="M18 14 L24 22 L30 10 L36 22 L42 14 C44 26 40 34 30 34 C20 34 16 26 18 14 Z" fill="#FF5A6E" stroke="#C93A4E" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** A round bread roll (Brötli, poğaça). */
export function BroetliSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <ellipse cx="30" cy="34" rx="24" ry="18" fill="#D9963F" stroke="#A8692A" strokeWidth="2.4" />
      <ellipse cx="26" cy="28" rx="12" ry="6" fill="#E9B467" opacity="0.7" />
      <path d="M20 26 L26 40 M30 24 L34 40 M40 26 L42 38" stroke="#A8692A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** A round biscuit (Guetzli, kurabiye) with sugar dots. */
export function GuetzliSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="23" fill="#F0C987" stroke="#B88440" strokeWidth="2.4" />
      <circle cx="30" cy="30" r="15" fill="none" stroke="#DDA95C" strokeWidth="2" strokeDasharray="3 4" />
      <circle cx="24" cy="24" r="2.2" fill="#FF7A6B" />
      <circle cx="36" cy="27" r="2.2" fill="#6C7BD9" />
      <circle cx="29" cy="37" r="2.2" fill="#2EC4B6" />
    </svg>
  );
}

const ICON_PIECE = "M0 0 h18 v18 h-18 Z";

/** The tile: a 3 by 3 cake, the dashed 2 by 4 tray over it, the right column lifted, one piece on a plate. */
export function SquareCakeIcon({ size = 90 }: { size?: number }) {
  const piece = (x: number, y: number, key: string) => (
    <path key={key} d={ICON_PIECE} transform={`translate(${x} ${y})`} fill="#F2C14E" stroke="#C98A2B" strokeWidth="1.6" />
  );
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {[0, 1, 2].flatMap((r) => [0, 1].map((c) => piece(15 + c * 20, 9 + r * 20, `${r}-${c}`)))}
      {[0, 1, 2].map((r) => piece(55, 6 + r * 20, `lift-${r}`))}
      <rect x="13" y="7" width="42" height="82" rx="4" fill="none" stroke="#FF7A6B" strokeWidth="2.6" strokeDasharray="5 4" />
      <rect x="15" y="69" width="18" height="18" rx="2" fill="none" stroke="#FF7A6B" strokeWidth="1.4" strokeDasharray="3 3" />
      <rect x="35" y="69" width="18" height="18" rx="2" fill="none" stroke="#FF7A6B" strokeWidth="1.4" strokeDasharray="3 3" />
      <rect x="60" y="68" width="34" height="28" rx="8" fill="#fff" stroke="#9CC9E8" strokeWidth="3" />
      {piece(68, 73, "left")}
    </svg>
  );
}
