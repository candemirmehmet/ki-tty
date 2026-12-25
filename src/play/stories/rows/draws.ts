// Practice draws and the practice cards for the rows story. No React and no text.ts, so the test loads in node.
import type { PracticeSpec } from "../../kit/practice.ts";

export type K = "r" | "c";

// Rows and chairs differ, so turning always changes the picture. Steep reaches 9 x 12.
export const PRACTICE: PracticeSpec<K> = {
  normal: { r: [2, 5], c: [2, 6] },
  steep: { r: [4, 9], c: [6, 12] },
  where: (n) => n.r !== n.c,
};

/**
 * The cards of a round of r rows with c chairs (5.3 C): the known fact for the turned picture, the asked one for
 * the picture she sees, and the asked one answered. Numbers and signs only.
 */
export function practiceCards(r: number, c: number): { known: string; asked: string; done: string } {
  return { known: `${c} × ${r} = ${r * c}`, asked: `${r} × ${c} = ?`, done: `${r} × ${c} = ${r * c}` };
}
