// The jump strip: the whole train small (20 wagons at 30 px on 1024 x 768, 39 on 1280 x 800), one small arc per jump.
// Scenery only: she reads it, nothing on it is a target.
import { CountStrip } from "../../kit/index.ts";

export interface StripProps {
  readonly n: number;
  /** Numbers written on these wagons. */
  readonly numbers?: ReadonlyMap<number, number>;
  /** Wagons left out between, drawn as dots (the middle of a long train). */
  readonly dots?: readonly [number, number];
  /** Arcs are drawn left to right as the strip appears (calm: at once). */
  readonly draw?: boolean;
  /** Arcs 1 to `lit` are gold. */
  readonly lit?: number;
  readonly rings?: ReadonlySet<number>;
}

export function JumpStrip(p: StripProps) {
  return <CountStrip kind="units" {...p} />;
}
