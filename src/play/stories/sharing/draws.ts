// Pure draws and sizes for the sharing practice: the bands, her likely slips, the plate row that fits.
// No React and no text here, so the test loads in node.
import type { PracticeSpec } from "../../kit/practice.ts";

export type Keys = "g" | "q" | "r";

// Normal: up to 30, with and without a rest. Steep: 20 to 100 on 2 to 9 plates.
export const PRACTICE: PracticeSpec<Keys> = {
  normal: { g: [2, 5], q: [2, 6], r: [0, 4] },
  steep: { g: [2, 9], q: [3, 12], r: [0, 8] },
  where: (n, band) => {
    const t = n.g * n.q + n.r;
    return n.r < n.g && (band === "steep" ? t >= 20 && t <= 100 : t <= 30);
  },
};

/**
 * Her likely wrong guesses for total = g * q + r on g plates, likeliest first: one more when a rest is there,
 * the number of plates, double the share, the total minus one per plate. Each at least 1, distinct, never q.
 * A share of 2 also gets 1 (one round dealt): no other number lies below it, and without it the kit's filler rule
 * keeps 2 at the bottom whenever 3 is a slip, so its place could never move (B8 rule: place tests sweep).
 */
export function guessMistakes(g: number, q: number, r: number): number[] {
  const out: number[] = [];
  for (const n of [...(r > 0 ? [q + 1] : []), g, 2 * q, g * q + r - g, ...(q === 2 ? [1] : [])]) {
    if (n >= 1 && n !== q && !out.includes(n)) out.push(n);
  }
  return out;
}

/** The line right after any guess, right or wrong: it names no number (Review Focus 5). */
export const afterGuess = (steep: boolean): "pCheck" | "pTensFirst" => (steep ? "pTensFirst" : "pCheck");

/** The pieces before the share in the result: "Genau wie du gedacht hast!" only for the right guess. */
export const resultLead = (guess: number, q: number): readonly ("pHit" | "pEach")[] => (guess === q ? ["pHit", "pEach"] : ["pEach"]);

/** The `.sh-pplates` gap and a plate's padding plus border on both sides (art.tsx); the plate is border-box. */
export const PLATE_GAP = 8;
export const PLATE_INSET = 14;
/** A single Guetzli in a plate's ones grid, and a ten pack at h 32. */
export const ONES_COL = { size: 15, gap: 1 } as const;
export const TEN_PACK = { width: 11.2, gap: 2 } as const;

/** One plate's whole width: g plates and their gaps stay within 640 px, so 9 plates fit the story area. */
export function plateWidth(g: number): number {
  return Math.min(104, Math.floor(640 / g) - 8);
}

/** Four Guetzli per row where the plate holds them, else three. */
export function onesCols(width: number): 3 | 4 {
  return 4 * ONES_COL.size + 3 * ONES_COL.gap <= width - PLATE_INSET ? 4 : 3;
}
