// Shared pictures, drawn as SVG. A story brings its own the same way: any ReactNode works wherever the
// kit takes a picture (Piece, Spot, Pile, ToKitty, tiles).
import type { Bi } from "./types.ts";
import { KIT } from "./text.ts";

export function AppleSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <defs>
        <radialGradient id="pl-apple" cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FF7B6B" />
          <stop offset="1" stopColor="#D92F2F" />
        </radialGradient>
      </defs>
      <path d="M20 13 C10 5 0 13 2 25 C4 37 12 43 20 41 C28 43 36 37 38 25 C40 13 30 5 20 13 Z" fill="url(#pl-apple)" />
      <rect x="18.5" y="4" width="3" height="10" rx="1.5" fill="#7A4A21" />
      <ellipse cx="27" cy="8" rx="7" ry="3.5" fill="#5DBB46" transform="rotate(-25 27 8)" />
      <ellipse cx="12" cy="20" rx="4" ry="6" fill="#fff" opacity="0.45" transform="rotate(20 12 20)" />
    </svg>
  );
}

export function PearSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 40 48" aria-hidden="true">
      <path d="M20 8 C13 8 13 18 11 23 C6 29 4 35 8 41 C12 47 28 47 32 41 C36 35 34 29 29 23 C27 18 27 8 20 8 Z" fill="#B9D94A" />
      <path d="M20 8 C13 8 13 18 11 23 C6 29 4 35 8 41 C10 44 14 45.5 18 46 C10 40 12 30 16 22 C18 17 18 12 20 8 Z" fill="#9CC23A" />
      <rect x="19" y="1" width="2.6" height="9" rx="1.3" fill="#7A4A21" />
      <ellipse cx="26" cy="5" rx="6" ry="3" fill="#5DBB46" transform="rotate(-25 26 5)" />
      <ellipse cx="14" cy="32" rx="3" ry="5" fill="#fff" opacity="0.4" transform="rotate(15 14 32)" />
    </svg>
  );
}

export function BasketSvg() {
  return (
    <svg viewBox="0 0 200 80" width="100%" aria-hidden="true">
      <path d="M8 14 L192 14 L172 76 L28 76 Z" fill="#D99A55" />
      {[40, 70, 100, 130, 160].map((x) => (
        <line key={x} x1={x} y1="16" x2={x - (x - 100) * 0.12} y2="74" stroke="#B8763A" strokeWidth="4" />
      ))}
      <line x1="16" y1="38" x2="184" y2="38" stroke="#B8763A" strokeWidth="4" />
      <line x1="22" y1="58" x2="178" y2="58" stroke="#B8763A" strokeWidth="4" />
      <rect x="2" y="6" width="196" height="14" rx="7" fill="#A8692E" />
    </svg>
  );
}

/** `ghost`: a dashed outline, for a fish that is wanted but not there. */
export function FishSvg({ size = 64, ghost = false }: { size?: number; ghost?: boolean }) {
  if (ghost) {
    return (
      <svg width={size} height={size * 0.56} viewBox="0 0 60 34" aria-hidden="true">
        <g fill="none" stroke="#6C7BD9" strokeWidth="2.2" strokeDasharray="4 3">
          <polygon points="42,17 58,4 58,30" />
          <ellipse cx="25" cy="17" rx="21" ry="12.5" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size * 0.56} viewBox="0 0 60 34" aria-hidden="true">
      <polygon points="42,17 58,4 58,30" fill="#3A9AD9" />
      <ellipse cx="25" cy="17" rx="21" ry="12.5" fill="#5BB8F0" />
      <path d="M22 6 Q28 0 33 6" fill="#3A9AD9" />
      <circle cx="14" cy="14" r="3.4" fill="#fff" />
      <circle cx="13.4" cy="14" r="1.8" fill="#1d2b3a" />
      <path d="M8 20 Q11 23 14 20" stroke="#1d2b3a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M28 10 Q32 17 28 24" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.6" />
    </svg>
  );
}

export function PlateSvg() {
  return (
    <svg viewBox="0 0 300 70" width="100%" aria-hidden="true">
      <ellipse cx="150" cy="40" rx="142" ry="27" fill="#fff" stroke="#9CC9E8" strokeWidth="6" />
      <ellipse cx="150" cy="40" rx="98" ry="16" fill="#F1F8FF" />
    </svg>
  );
}

/** A coin, with an optional number on it. */
export function CoinSvg({ size = 44, value }: { size?: number; value?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="21" r="17" fill="#D9A400" />
      <circle cx="20" cy="19" r="17" fill="#FFD23F" />
      <circle cx="20" cy="19" r="12.5" fill="none" stroke="#E0A800" strokeWidth="2" />
      {value !== undefined && (
        <text x="20" y="25" textAnchor="middle" fontSize={value >= 10 ? 14 : 17} fontWeight="bold" fill="#7A5600" fontFamily="inherit">
          {value}
        </text>
      )}
    </svg>
  );
}

const NOTE_COLORS: Record<number, string> = { 5: "#c9b6f0", 10: "#ffd866", 20: "#ff9e8c", 50: "#9bdeac", 100: "#8fb8ff", 200: "#d9a77a", 1000: "#d6a4f5" };

/** A banknote with its value, about 7 to 4. The colour follows the value and is the same in both languages. */
export function NoteSvg({ value, width = 84 }: { value: number; width?: number }) {
  const fill = NOTE_COLORS[value] ?? "#d9d9d9";
  return (
    <svg width={width} height={Math.round((width * 4) / 7)} viewBox="0 0 84 48" aria-hidden="true">
      <rect x="2" y="4" width="80" height="42" rx="6" fill="#0002" />
      <rect x="2" y="2" width="80" height="42" rx="6" fill={fill} stroke="#3b2f2f" strokeOpacity="0.35" strokeWidth="3" />
      <ellipse cx="17" cy="23" rx="8" ry="12" fill="#fff" opacity="0.45" />
      <text x="46" y="30" textAnchor="middle" fontSize={value >= 1000 ? 16 : 20} fontWeight="bold" fill="#3b2f2f" fontFamily="inherit">
        {value}
      </text>
    </svg>
  );
}

export const BLOCK_COLORS = ["#FF7A6B", "#2EC4B6", "#FFD23F", "#6C7BD9", "#9AD66B"] as const;

/** A toy block seen a little from above. */
export function BlockSvg({ size = 44, color = BLOCK_COLORS[0] }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="3" y="9" width="32" height="28" rx="4" fill={color} />
      <rect x="3" y="9" width="32" height="28" rx="4" fill="#000" opacity="0.12" />
      <rect x="3" y="5" width="32" height="28" rx="4" fill={color} />
      <rect x="8" y="10" width="22" height="18" rx="3" fill="#fff" opacity="0.25" />
    </svg>
  );
}

export type Who = "papa" | "mama" | "dede" | "babaanne";

export const WHO_NAME: Readonly<Record<Who, Bi>> = { papa: KIT.papa, mama: KIT.mama, dede: KIT.dede, babaanne: KIT.babaanne };

const SKIN = "#F2C9A0";
const INK = "#2B1D12";

/** Papa, Mama, Dede or Babaanne as a small round portrait. */
export function Person({ who, size = 64 }: { who: Who; size?: number }) {
  const grey = who === "dede" || who === "babaanne";
  const hair = grey ? "#C9C4BC" : "#4A2E1C";
  const shirt = { papa: "#2EC4B6", mama: "#FF7A6B", dede: "#6C7BD9", babaanne: "#C77DDB" }[who];
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 64 72" aria-hidden="true">
      {who === "mama" && <path d="M12 34 C10 14 22 8 32 8 C42 8 54 14 52 34 L54 52 L10 52 Z" fill={hair} />}
      <ellipse cx="32" cy="70" rx="25" ry="17" fill={shirt} />
      <rect x="27" y="44" width="10" height="9" fill={SKIN} />
      <circle cx="32" cy="31" r="17" fill={SKIN} />
      {who === "papa" && <path d="M15 28 C15 14 24 11 32 11 C41 11 49 15 49 28 C45 20 38 18 32 18 C26 18 19 20 15 28 Z" fill={hair} />}
      {who === "mama" && <path d="M15 30 C16 16 26 13 34 14 C42 15 48 20 49 30 C42 22 30 20 15 30 Z" fill={hair} />}
      {who === "dede" && (
        <>
          <path d="M15 32 C14 24 16 20 19 18 L20 30 Z M49 32 C50 24 48 20 45 18 L44 30 Z" fill={hair} />
          <path d="M25 39 Q32 35 39 39 Q32 42 25 39 Z" fill={hair} />
        </>
      )}
      {who === "babaanne" && (
        <>
          <circle cx="32" cy="10" r="7" fill={hair} />
          <path d="M15 30 C15 16 24 13 32 13 C40 13 49 16 49 30 C44 21 38 19 32 19 C26 19 20 21 15 30 Z" fill={hair} />
        </>
      )}
      {grey && (
        <g fill="none" stroke={INK} strokeWidth="1.6">
          <circle cx="25.5" cy="30" r="5" />
          <circle cx="38.5" cy="30" r="5" />
          <line x1="30.5" y1="30" x2="33.5" y2="30" />
        </g>
      )}
      <circle cx="25.5" cy="30" r="1.9" fill={INK} />
      <circle cx="38.5" cy="30" r="1.9" fill={INK} />
      <circle cx="21" cy="37" r="2.8" fill="#FF9EB0" opacity="0.6" />
      <circle cx="43" cy="37" r="2.8" fill="#FF9EB0" opacity="0.6" />
      <path d="M27 41 Q32 45 37 41" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {who === "mama" && (
        <>
          <circle cx="15" cy="36" r="1.8" fill="#FFD23F" />
          <circle cx="49" cy="36" r="1.8" fill="#FFD23F" />
        </>
      )}
    </svg>
  );
}

export function HouseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 11.5 L12 4 L21 11.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10.5 V20 H10 V15 H14 V20 H18 V10.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

export function SpeakerIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
      <path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MountainIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 20 L9 7 L13 13 L16 9 L22 20 Z" fill="currentColor" />
      <path d="M9 7 L11 10.5 L9.6 10 L8.2 11 L7.6 9.8 Z" fill="#fff" opacity="0.8" />
    </svg>
  );
}

export function HeartSvg({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 13" aria-hidden="true">
      <path d="M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 13 C6 10 0 7 0 3 Z" fill="#FF7A9A" />
    </svg>
  );
}
