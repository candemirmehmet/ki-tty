// The shape of tests/oracles/<generator-id>.ts: the item's answer, worked out from the drawn
// parameters in plain TypeScript, apart from the entry's own expressions (plan 0001 section 4).
import type { BandRanges, ParamValue } from "../../src/practice/index.ts";

export type DrawnParams = Readonly<Record<string, ParamValue>>;

export interface Oracle {
  readonly answer: (params: DrawnParams) => number;
  /** Required when the entry has a claim: whether KI-tty's claim is true. */
  readonly claimHolds?: (params: DrawnParams) => boolean;
  /** Required when the entry names a generator: whether its outputs lie in the band. */
  readonly inBand?: (params: DrawnParams, ranges: BandRanges) => boolean;
}

/** A drawn parameter that must be a whole number. */
export function num(params: DrawnParams, name: string): number {
  const value = params[name];
  if (typeof value !== "number") throw new Error(`${name} = ${JSON.stringify(value)} is not a number`);
  return value;
}
