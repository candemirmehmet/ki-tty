import type { PracticeSpec } from "../../kit/practice.ts";

// Normal: sums up to 20. Steep: three-digit sums, and k = 2 an odd number of socks in each of 2 to 9 bags.
// `a` stays odd so every bag leaves one lonely sock (T.helpRoundTimes and T.pCheckTimes say so).
export const PRACTICE: PracticeSpec<"a" | "b" | "k"> = {
  normal: { a: [1, 12], b: [1, 12], k: [0, 0] },
  steep: { a: [101, 999], b: [101, 999], k: [0, 2] },
  where: (n, band) => (band === "normal" ? n.a + n.b <= 20 : n.k < 2 || n.a % 2 === 1),
};

/** The number of bags in a steep bags round: 2 to 9, so an even count of bags (an even total) occurs too. */
export function bagsOf(b: number): number {
  return 2 + (b % 8);
}
