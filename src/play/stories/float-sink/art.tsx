// Pictures for the float-sink story: every thing from the house, the tub, the ship.

export type ThingId =
  | "cork"
  | "coin"
  | "apple"
  | "log"
  | "stone"
  | "clay"
  | "boat"
  | "boatFull"
  | "leaf"
  | "duck"
  | "sponge"
  | "ice"
  | "key"
  | "spoon"
  | "marble"
  | "pencil"
  | "ball"
  | "melon"
  | "brick"
  | "orange"
  | "orangePeeled"
  | "bottleEmpty"
  | "bottleFull";

const CLAY = "#B07BD8";
const CLAY_DARK = "#7E4FA8";

function body(id: ThingId) {
  switch (id) {
    case "cork":
      return (
        <>
          <path d="M12 8 H28 L26 34 H14 Z" fill="#D9A86C" stroke="#9C6B36" strokeWidth="2" />
          <circle cx="18" cy="16" r="1.6" fill="#9C6B36" />
          <circle cx="23" cy="24" r="1.6" fill="#9C6B36" />
          <circle cx="17" cy="28" r="1.3" fill="#9C6B36" />
        </>
      );
    case "coin":
      return (
        <>
          <circle cx="20" cy="20" r="12" fill="#F4C542" stroke="#B88A12" strokeWidth="2.5" />
          <circle cx="20" cy="20" r="7" fill="none" stroke="#B88A12" strokeWidth="1.5" />
        </>
      );
    case "apple":
      return (
        <>
          <path d="M20 12 C10 6 4 16 8 26 C11 34 17 35 20 32 C23 35 29 34 32 26 C36 16 30 6 20 12 Z" fill="#E5484D" stroke="#A3262B" strokeWidth="2" />
          <path d="M20 12 L21 5" stroke="#6B4423" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 7 C26 3 31 5 31 7 C27 9 24 9 22 7 Z" fill="#5DBB63" />
        </>
      );
    case "log":
      return (
        <>
          <rect x="3" y="12" width="32" height="17" rx="8" fill="#A0693A" stroke="#6E4520" strokeWidth="2" />
          <ellipse cx="33" cy="20.5" rx="5" ry="8.5" fill="#E2B57E" stroke="#6E4520" strokeWidth="2" />
          <ellipse cx="33" cy="20.5" rx="2" ry="4" fill="none" stroke="#B9874F" strokeWidth="1.3" />
          <path d="M9 17 H24 M12 24 H27" stroke="#7E5028" strokeWidth="1.5" />
        </>
      );
    case "stone":
      return <path d="M7 26 C6 17 14 11 22 12 C31 13 35 20 33 27 C30 33 11 33 7 26 Z" fill="#8F969E" stroke="#5E646B" strokeWidth="2" />;
    case "clay":
      return (
        <>
          <circle cx="20" cy="21" r="12" fill={CLAY} stroke={CLAY_DARK} strokeWidth="2" />
          <ellipse cx="15" cy="16" rx="4" ry="2.5" fill="#fff" opacity="0.4" />
        </>
      );
    case "boat":
    case "boatFull":
      return (
        <>
          <path d="M3 18 H37 C35 28 29 32 20 32 C11 32 5 28 3 18 Z" fill={CLAY} stroke={CLAY_DARK} strokeWidth="2" />
          {id === "boatFull" && <path d="M6 19 H34 C32 26 27 29 20 29 C13 29 8 26 6 19 Z" fill="#5AA9E6" />}
        </>
      );
    case "leaf":
      return (
        <>
          <path d="M6 30 C6 14 18 6 34 8 C34 24 22 32 6 30 Z" fill="#6CC04A" stroke="#3F8A28" strokeWidth="2" />
          <path d="M8 29 C16 22 24 16 31 10" stroke="#3F8A28" strokeWidth="1.5" fill="none" />
        </>
      );
    case "duck":
      return (
        <>
          <path d="M5 24 C5 32 33 34 34 24 C34 20 28 19 24 21 C20 19 8 18 5 24 Z" fill="#FFD43B" stroke="#C99A00" strokeWidth="2" />
          <circle cx="26" cy="14" r="7" fill="#FFD43B" stroke="#C99A00" strokeWidth="2" />
          <path d="M32 14 L38 15 L32 17 Z" fill="#FF8C1A" />
          <circle cx="28" cy="12" r="1.3" fill="#333" />
        </>
      );
    case "sponge":
      return (
        <>
          <rect x="5" y="11" width="30" height="19" rx="4" fill="#FFE066" stroke="#C9A400" strokeWidth="2" />
          <circle cx="12" cy="17" r="2" fill="#E0B800" />
          <circle cx="22" cy="22" r="2.5" fill="#E0B800" />
          <circle cx="29" cy="16" r="1.6" fill="#E0B800" />
          <circle cx="14" cy="25" r="1.4" fill="#E0B800" />
        </>
      );
    case "ice":
      return (
        <>
          <rect x="9" y="9" width="22" height="22" rx="5" fill="#CFEFFF" stroke="#7CC4E8" strokeWidth="2" opacity="0.95" />
          <path d="M13 14 L18 13" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case "key":
      return (
        <>
          <circle cx="11" cy="20" r="7" fill="none" stroke="#8A9199" strokeWidth="4" />
          <path d="M18 20 H35 M29 20 V26 M34 20 V25" stroke="#8A9199" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "spoon":
      return (
        <>
          <ellipse cx="11" cy="20" rx="7" ry="5" fill="#C3C9D0" stroke="#7D858E" strokeWidth="2" />
          <path d="M18 20 H36" stroke="#7D858E" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "marble":
      return (
        <>
          <circle cx="20" cy="20" r="10" fill="#4FA3E0" stroke="#2A6FA3" strokeWidth="2" />
          <path d="M13 22 C17 14 23 26 27 17" stroke="#fff" strokeWidth="2" fill="none" opacity="0.8" />
        </>
      );
    case "pencil":
      return (
        <>
          <path d="M6 26 L28 10 L32 15 L10 31 Z" fill="#F4B942" stroke="#B07D12" strokeWidth="2" />
          <path d="M6 26 L10 31 L3 33 Z" fill="#E8C9A0" stroke="#B07D12" strokeWidth="1.5" />
          <path d="M28 10 L32 15 L35 13 L31 8 Z" fill="#E36FA6" />
        </>
      );
    case "ball":
      return (
        <>
          <circle cx="20" cy="20" r="15" fill="#fff" stroke="#999" strokeWidth="2" />
          <path d="M20 5 C12 12 12 28 20 35 C14 28 14 12 20 5 Z" fill="#FF7A6B" />
          <path d="M20 5 C28 12 28 28 20 35 C26 28 26 12 20 5 Z" fill="#2EC4B6" />
          <path d="M5 20 C12 16 28 16 35 20 C28 24 12 24 5 20 Z" fill="#F4B942" opacity="0.85" />
        </>
      );
    case "melon":
      return (
        <>
          <ellipse cx="20" cy="21" rx="16" ry="13" fill="#3E9B4F" stroke="#24672F" strokeWidth="2" />
          <path d="M10 12 C12 20 12 26 9 31 M20 8 V34 M30 12 C28 20 28 26 31 31" stroke="#9AD98E" strokeWidth="2" fill="none" />
        </>
      );
    case "brick":
      return (
        <>
          <rect x="3" y="11" width="34" height="19" rx="2" fill="#C2502E" stroke="#83301A" strokeWidth="2" />
          <path d="M3 20.5 H37 M14 11 V20.5 M26 20.5 V30" stroke="#E7A58C" strokeWidth="1.5" />
        </>
      );
    case "orange":
      return (
        <>
          <circle cx="20" cy="21" r="13" fill="#FF9F1C" stroke="#C46F00" strokeWidth="2" />
          <circle cx="15" cy="17" r="0.9" fill="#C46F00" />
          <circle cx="24" cy="25" r="0.9" fill="#C46F00" />
          <circle cx="19" cy="28" r="0.9" fill="#C46F00" />
          <path d="M20 8 C23 4 28 5 28 6 C25 9 22 9 20 8 Z" fill="#5DBB63" />
        </>
      );
    case "orangePeeled":
      return (
        <>
          <circle cx="20" cy="21" r="11" fill="#FFC26B" stroke="#E39A3B" strokeWidth="2" />
          <path d="M20 10 V32 M10 17 C16 20 24 20 30 17 M10 25 C16 22 24 22 30 25" stroke="#F3E2C3" strokeWidth="1.5" fill="none" />
        </>
      );
    case "bottleEmpty":
    case "bottleFull":
      return (
        <>
          <path d="M16 4 H24 V10 C30 12 31 16 31 20 V34 C31 36 30 37 28 37 H12 C10 37 9 36 9 34 V20 C9 16 10 12 16 10 Z" fill="#E6F4EE" stroke="#5C9E86" strokeWidth="2" opacity="0.9" />
          {id === "bottleFull" && <path d="M11 18 H29 V34 C29 35 28 35.5 27 35.5 H13 C12 35.5 11 35 11 34 Z" fill="#5AA9E6" />}
          <rect x="15" y="2" width="10" height="5" rx="1.5" fill="#E5484D" />
        </>
      );
  }
}

/** One thing seen from the side, in a 40 x 40 box. */
export function ThingPic({ id, size = 40 }: { id: ThingId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {body(id)}
    </svg>
  );
}

/** Up out of the water, or down to the bottom. */
export function LevelIcon({ level, size = 22 }: { level: 0 | 1 | 2; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12 C5 10 7 14 10 12 C13 10 15 14 18 12 C20 11 21 12 22 12" stroke="#4FA3E0" strokeWidth="2.5" fill="none" />
      {level === 0 && <path d="M12 9 V2 M8 5 L12 1.5 L16 5" stroke="#2A8C5A" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
      {level === 1 && <circle cx="12" cy="13" r="4" fill="#2A8C5A" />}
      {level === 2 && <path d="M12 15 V22 M8 19 L12 22.5 L16 19" stroke="#6C7BD9" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
    </svg>
  );
}

/** A big steel ship on the waves. */
export function ShipSvg({ size = 200 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 200 140" aria-hidden="true">
      <rect x="0" y="92" width="200" height="48" fill="#BFE3F7" />
      <path d="M20 70 H180 L160 112 H40 Z" fill="#5E6B78" stroke="#3B4550" strokeWidth="3" />
      <rect x="60" y="44" width="70" height="26" rx="3" fill="#F2F2F2" stroke="#9AA3AD" strokeWidth="2" />
      <rect x="140" y="30" width="16" height="40" fill="#E5484D" />
      {[70, 88, 106].map((x) => (
        <circle key={x} cx={x} cy="57" r="5" fill="#8FC9EE" />
      ))}
      <path d="M0 96 C20 90 30 102 50 96 C70 90 80 102 100 96 C120 90 130 102 150 96 C170 90 180 102 200 96" stroke="#4FA3E0" strokeWidth="3" fill="none" />
    </svg>
  );
}

/** Five lumps of clay in a row, for counting. */
export function LumpSvg({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="14" r="10" fill={CLAY} stroke={CLAY_DARK} strokeWidth="2" />
    </svg>
  );
}
