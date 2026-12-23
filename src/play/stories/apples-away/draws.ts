import type { PracticeSpec } from "../../kit/index.ts";

// At least 2 given and 2 missing, so German never needs "1 Apfel" in the shared lines. "Steiler" mixes
// the small steep rounds (kind 0) with big-number rounds (kind 1) of crates, bags and single apples.
// The largest d per band (6, 9) is also the thermometer bottom in Round.tsx: change both together.
export type PKey = "a" | "b" | "kind" | "h" | "at" | "ao" | "bt" | "bo";
export const PRACTICE: PracticeSpec<PKey> = {
  normal: { a: [4, 10], b: [2, 8], kind: [0, 0], h: [1, 1], at: [2, 2], ao: [0, 0], bt: [1, 1], bo: [1, 1] },
  steep: { a: [11, 20], b: [4, 15], kind: [0, 1], h: [1, 2], at: [2, 5], ao: [0, 5], bt: [1, 4], bo: [1, 9] },
  where: (n, band) => (n.kind === 1 ? n.bt < n.at && n.bo > n.ao : n.a - n.b >= 2 && n.a - n.b <= (band === "steep" ? 9 : 6)),
};
