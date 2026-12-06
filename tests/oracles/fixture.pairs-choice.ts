import { num } from "../helpers/oracle.ts";
import type { Oracle } from "../helpers/oracle.ts";

export const oracle: Oracle = {
  answer: (p) => Math.abs(num(p, "first") - num(p, "second")),
  claimHolds: (p) => num(p, "first") > num(p, "second"),
  inBand: (p, ranges) => {
    const [min, max] = ranges.pair ?? [0, -1];
    const inRange = (n: number) => Number.isInteger(n) && n >= min && n <= max;
    return inRange(num(p, "first")) && inRange(num(p, "second")) && num(p, "first") !== num(p, "second");
  },
};
