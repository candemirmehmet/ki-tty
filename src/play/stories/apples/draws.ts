import type { PracticeSpec } from "../../kit/practice.ts";

// Two or more apples each, so German never needs "1 Apfel" in the shared lines.
export const PRACTICE: PracticeSpec<"a" | "b"> = {
  normal: { a: [2, 6], b: [2, 6] },
  steep: { a: [7, 15], b: [7, 15] },
  where: (n) => n.a !== n.b,
};
