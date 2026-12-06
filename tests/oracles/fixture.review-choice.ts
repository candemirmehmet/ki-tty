import { num } from "../helpers/oracle.ts";
import type { Oracle } from "../helpers/oracle.ts";

export const oracle: Oracle = {
  answer: (p) => num(p, "a") + num(p, "b"),
  claimHolds: (p) => num(p, "a") > num(p, "b"),
};
