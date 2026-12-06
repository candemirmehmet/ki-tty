// The shape of tests/oracles/<generator-id>.ts: the item's answer, worked out from the drawn
// parameters in plain TypeScript, apart from the entry's own expressions (plan 0001 section 4).
import type { BandRanges, ParamValue } from "../../src/practice/index.ts";
import type { Line } from "../../src/schemas/story.ts";

export type DrawnParams = Readonly<Record<string, ParamValue>>;

/** One card of a MULTI item as she meets it: its text and the props its widget gets. */
export interface OracleCard {
  readonly text: Line;
  readonly props: Readonly<Record<string, unknown>>;
}

export interface Oracle {
  /** Required for a CHOICE entry: the number on the right card. */
  readonly answer?: (params: DrawnParams) => number;
  /** Required for a MULTI entry: whether this card belongs, from the card's face as the item shows it. */
  readonly cardBelongs?: (card: OracleCard, params: DrawnParams) => boolean;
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
