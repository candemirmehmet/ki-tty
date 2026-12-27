// Pictures of the kitchen-scale story. All aria-hidden: the Piece or Spot around a picture carries its name.
import type { ReactNode } from "react";
import type { Sack, Thing } from "./draws.ts";

const INK = "#3b2f2f";

/**
 * One of Oma's weights with its value: the number at 16 px bold and the unit at 12 px on a second line, so it fits
 * inside a 52 px piece; the kilo (64 px) keeps "1 kg" on one line.
 */
export function WeightSvg({ g, size, bare = false }: { g: number; size?: number; bare?: boolean }) {
  const kilo = g >= 1000;
  const s = size ?? (kilo ? 64 : 52);
  const fill = kilo ? "#8a8f99" : g >= 100 ? "#a9adb5" : "#c3c6cc";
  return (
    <svg width={s} height={s} viewBox="0 0 52 52" aria-hidden="true">
      <rect x="21" y="2" width="10" height="7" rx="3" fill="#6b6f78" />
      <path d="M10 10 H42 L48 48 Q48 50 46 50 H6 Q4 50 4 48 Z" fill={fill} stroke="#5e626b" strokeWidth="2" />
      {bare ? null : kilo ? (
        <text x="26" y="36" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>
          {`${g / 1000} kg`}
        </text>
      ) : (
        <>
          <text x="26" y="30" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>
            {g}
          </text>
          <text x="26" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>
            g
          </text>
        </>
      )}
    </svg>
  );
}

/** Any of the drawn things; `w` x `h` is its box. */
function Pic({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {children}
    </svg>
  );
}

function Label({ x, y, text, size = 14 }: { x: number; y: number; text: string; size?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={INK}>
      {text}
    </text>
  );
}

/** Big things 120 to 160 px wide, small things 52 to 64 px (UX: "bigger" is visible). */
export const THING_SIZE: Readonly<Record<Thing, readonly [number, number]>> = {
  popcorn: [130, 140],
  honey: [56, 64],
  balloon: [120, 140],
  apple: [56, 56],
  wool: [120, 110],
  tomatoes: [56, 64],
  pumpkin: [150, 120],
  lemon: [60, 52],
  book: [140, 110],
  eraser: [60, 52],
  cushion: [150, 110],
};

export function ThingSvg({ thing, small = false }: { thing: Thing; small?: boolean }) {
  const [w0, h0] = THING_SIZE[thing];
  const k = small ? 0.6 : 1;
  const [w, h] = [Math.round(w0 * k), Math.round(h0 * k)];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w0} ${h0}`} aria-hidden="true">
      {THING_ART[thing]}
    </svg>
  );
}

const THING_ART: Readonly<Record<Thing, ReactNode>> = {
  popcorn: (
    <>
      <path d="M20 40 H110 L98 138 H32 Z" fill="#fff" stroke="#d24b4b" strokeWidth="3" />
      <path d="M40 40 L46 138 M65 40 V138 M90 40 L84 138" stroke="#d24b4b" strokeWidth="8" />
      {[[30, 34], [50, 22], [70, 30], [90, 20], [104, 34], [62, 12], [40, 14]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="13" fill="#fff6d6" stroke="#e0b84b" strokeWidth="2" />
      ))}
    </>
  ),
  honey: (
    <>
      <rect x="10" y="4" width="36" height="10" rx="3" fill="#b5651d" />
      <rect x="4" y="14" width="48" height="48" rx="10" fill="#f2b632" stroke="#b5651d" strokeWidth="2" />
      <rect x="12" y="28" width="32" height="18" rx="4" fill="#fff8e1" />
    </>
  ),
  balloon: (
    <>
      <ellipse cx="60" cy="56" rx="48" ry="54" fill="#e85d75" />
      <path d="M60 110 L54 118 H66 Z" fill="#c94a60" />
      <path d="M60 118 Q50 128 62 138" stroke="#666" strokeWidth="2" fill="none" />
    </>
  ),
  apple: (
    <>
      <circle cx="28" cy="32" r="22" fill="#e0473c" />
      <path d="M28 12 Q30 4 36 2" stroke="#6b4423" strokeWidth="3" fill="none" />
      <ellipse cx="38" cy="8" rx="7" ry="4" fill="#5aa64b" />
    </>
  ),
  wool: (
    <>
      <circle cx="60" cy="56" r="50" fill="#8fb3e0" />
      <path d="M18 40 Q60 70 102 40 M14 62 Q60 92 106 62 M24 84 Q60 104 96 84 M40 12 Q30 56 44 104" stroke="#5d84b8" strokeWidth="4" fill="none" />
    </>
  ),
  tomatoes: (
    <>
      <rect x="6" y="4" width="44" height="56" rx="6" fill="#c9ccd1" stroke="#80848c" strokeWidth="2" />
      <rect x="6" y="18" width="44" height="28" fill="#e0473c" />
      <circle cx="28" cy="32" r="8" fill="#ff8a7a" />
    </>
  ),
  pumpkin: (
    <>
      <ellipse cx="75" cy="68" rx="70" ry="48" fill="#f28c28" />
      <path d="M45 26 Q30 68 45 112 M75 20 V116 M105 26 Q120 68 105 112" stroke="#c96a14" strokeWidth="4" fill="none" />
      <rect x="70" y="4" width="10" height="18" rx="3" fill="#5a7d2a" />
    </>
  ),
  lemon: (
    <>
      <ellipse cx="30" cy="27" rx="26" ry="20" fill="#f7dc3b" stroke="#c9ad12" strokeWidth="2" />
    </>
  ),
  book: (
    <>
      <rect x="8" y="10" width="124" height="92" rx="6" fill="#3d8fb5" />
      <rect x="18" y="10" width="8" height="92" fill="#2c6d8c" />
      <rect x="40" y="34" width="76" height="16" rx="4" fill="#fff" />
    </>
  ),
  eraser: (
    <>
      <rect x="4" y="14" width="52" height="28" rx="6" fill="#f4a6c0" />
      <rect x="32" y="14" width="24" height="28" rx="4" fill="#7ab3e0" />
    </>
  ),
  cushion: (
    <>
      <path d="M12 14 Q75 0 138 14 Q150 55 138 96 Q75 110 12 96 Q0 55 12 14 Z" fill="#b89be0" stroke="#8a6cc0" strokeWidth="3" />
      <circle cx="75" cy="55" r="6" fill="#8a6cc0" />
    </>
  ),
};

export function ButterSvg() {
  return (
    <Pic w={110} h={60}>
      <rect x="4" y="8" width="102" height="48" rx="6" fill="#ffe07a" stroke="#c9a227" strokeWidth="2" />
      <Label x={55} y={38} text="250 g" size={18} />
    </Pic>
  );
}

export function FlourSvg({ label = "1 kg" }: { label?: string }) {
  return (
    <Pic w={96} h={120}>
      <path d="M12 16 H84 L88 116 H8 Z" fill="#f5efe1" stroke="#b9a67a" strokeWidth="3" />
      <path d="M12 16 L24 4 H72 L84 16" fill="#e8dfc7" stroke="#b9a67a" strokeWidth="3" />
      <Label x={48} y={72} text={label} size={18} />
    </Pic>
  );
}

export function CheeseSvg() {
  return (
    <Pic w={110} h={80}>
      <path d="M6 70 L104 70 L104 30 L6 54 Z" fill="#ffd34d" stroke="#c99a12" strokeWidth="3" />
      <circle cx="40" cy="58" r="5" fill="#e0a812" />
      <circle cx="78" cy="50" r="7" fill="#e0a812" />
      <Label x={70} y={66} text="½ kg" size={14} />
    </Pic>
  );
}

/** The big sack of cotton wool with its "1 kg" tag. */
export function CottonSackSvg() {
  return (
    <Pic w={130} h={120}>
      <path d="M20 30 Q10 70 22 114 H108 Q120 70 110 30 Z" fill="#fbfbf7" stroke="#b7b0a0" strokeWidth="3" />
      <path d="M20 30 Q65 12 110 30" fill="none" stroke="#b7b0a0" strokeWidth="3" />
      {[[45, 60], [80, 70], [60, 92], [90, 96]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="10" fill="#eeeeea" />
      ))}
      <rect x="40" y="2" width="50" height="22" rx="5" fill="#fff3c4" stroke="#c9a227" strokeWidth="2" />
      <Label x={65} y={18} text="1 kg" size={14} />
    </Pic>
  );
}

const SACK_FILL: Readonly<Record<Sack, string>> = { nuts: "#a0703c", sugar: "#ffffff", potatoes: "#c9a26b", apples: "#e0473c" };

/** A filled Säckli with a picture of what is inside. */
export function SaeckliSvg({ sack }: { sack: Sack }) {
  return (
    <Pic w={110} h={110}>
      <path d="M22 30 Q8 70 20 104 H90 Q102 70 88 30 Z" fill="#e8d9b5" stroke="#9c8352" strokeWidth="3" />
      <path d="M30 30 Q55 14 80 30" fill="none" stroke="#9c8352" strokeWidth="4" />
      <circle cx="55" cy="70" r="20" fill={SACK_FILL[sack]} stroke="#7a5a30" strokeWidth="2" />
    </Pic>
  );
}

/** The flour bag on the shelf in the pour, and the flour heap in the left pan. */
export function FlourHeapSvg() {
  return (
    <Pic w={140} h={60}>
      <path d="M6 58 Q70 -10 134 58 Z" fill="#f7f2e6" stroke="#cfc3a3" strokeWidth="2" />
    </Pic>
  );
}

/** The kitchen weight of the Messen door, drawn bigger: the story's tile icon. */
export function KitchenScaleIcon({ size = 90 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden="true">
      <rect x="40" y="30" width="10" height="44" fill="#5865B8" />
      <rect x="22" y="74" width="46" height="10" rx="5" fill="#5865B8" />
      <rect x="6" y="26" width="78" height="7" rx="3" fill="#6C7BD9" />
      <path d="M4 34 Q20 46 36 34 Z" fill="#EDE3D3" stroke="#9C8A70" strokeWidth="2" />
      <path d="M54 34 Q70 46 86 34 Z" fill="#EDE3D3" stroke="#9C8A70" strokeWidth="2" />
      <path d="M12 30 H28 L31 16 Q31 14 29 14 H11 Q9 14 9 16 Z" fill="#8a8f99" />
      <rect x="15" y="8" width="6" height="6" rx="2" fill="#6b6f78" />
    </svg>
  );
}
