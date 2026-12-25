// Story pictures: five beads (colour plus shape, each with an ink outline so yellow reads on white), the sewing basket
// with its tag, the magnifier and the tile icon.
import type { Bead } from "./draws.ts";

const INK = "#2b1d12";
export const BEAD_FILL: Readonly<Record<Bead, string>> = {
  blau: "#3a7bd5",
  gelb: "#ffd23f",
  rot: "#e5484d",
  gruen: "#2fb86b",
  lila: "#9b5de5",
};

/** One bead, drawn in a 40 x 40 box: blau round, gelb a cube, rot a heart, grün a drop, lila a star. */
export function BeadSvg({ bead, size = 40, pale = false }: { bead: Bead; size?: number; pale?: boolean }) {
  const fill = BEAD_FILL[bead];
  const common = { fill, stroke: INK, strokeWidth: 2, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ opacity: pale ? 0.35 : 1, display: "block" }}>
      {bead === "blau" && <circle cx="20" cy="20" r="15" {...common} />}
      {bead === "gelb" && <rect x="6" y="6" width="28" height="28" rx="4" {...common} />}
      {bead === "rot" && <path d="M20 34 C8 25 4 18 7 12 C10 6 17 6 20 12 C23 6 30 6 33 12 C36 18 32 25 20 34 Z" {...common} />}
      {bead === "gruen" && <path d="M20 4 C27 14 32 20 32 25 C32 32 26 36 20 36 C14 36 8 32 8 25 C8 20 13 14 20 4 Z" {...common} />}
      {bead === "lila" && <path d="M20 4 L24.5 14.5 L36 15.5 L27 23 L30 34 L20 28 L10 34 L13 23 L4 15.5 L15.5 14.5 Z" {...common} />}
      <circle cx="20" cy="20" r="2.5" fill="#fff" stroke={INK} strokeWidth="1" />
    </svg>
  );
}

/** The sewing basket the long thread runs into; the tag with the far place hangs on it (drawn by the board). */
export function BasketSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ display: "block" }}>
      <path d="M6 26 H58 L52 58 H12 Z" fill="#c98b4b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 36 H54 M12 46 H52" stroke="#8a5a2b" strokeWidth="2" />
      <path d="M4 26 Q32 14 60 26" fill="#e7b57a" stroke={INK} strokeWidth="2" />
      <circle cx="22" cy="22" r="5" fill="#ff8fb1" stroke={INK} strokeWidth="1.5" />
      <path d="M0 30 Q6 30 10 28" stroke={INK} strokeWidth="2" fill="none" />
    </svg>
  );
}

export function MagnifierSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="22" cy="22" r="17" fill="#ffffff55" stroke={INK} strokeWidth="4" />
      <path d="M34 34 L50 50" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function StampSvg({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="10" y="2" width="8" height="12" rx="3" fill="#8a5a2b" stroke={INK} strokeWidth="1.5" />
      <rect x="3" y="14" width="22" height="7" rx="2" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <rect x="3" y="23" width="22" height="3" rx="1" fill="none" stroke="#7b4fd6" strokeWidth="1.5" strokeDasharray="3 2" />
    </svg>
  );
}

/** The tile icon: a short thread of the main bracelet into the basket. */
export function BraceletIcon() {
  const beads: Bead[] = ["blau", "gelb", "rot", "blau", "gelb"];
  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      {beads.map((b, i) => (
        <BeadSvg key={i} bead={b} size={22} />
      ))}
      <BasketSvg size={40} />
    </span>
  );
}
