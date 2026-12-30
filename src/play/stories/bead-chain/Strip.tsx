// The counting strip under the thread: one block per stamped core (not one cell per bead), so any far place fits;
// the number of the block's last place under it. Scenery only (aria-hidden): nothing on it is a target.
import { CountStrip, at } from "../../kit/index.ts";
import { BeadSvg } from "./art.tsx";
import { beadAt } from "./draws.ts";
import type { Bead } from "./draws.ts";
import { FRAME_COLOR } from "./Board.tsx";

export interface StripProps {
  readonly core: readonly Bead[];
  readonly blocks: number;
  /** The tag's place: beads after it in its block are pale. */
  readonly tag?: number | null;
  /** Rung beads by place number. */
  readonly ring?: readonly number[];
  /** Below the blocks: the long bar of 99 beads and place 100 (step idea). */
  readonly long?: boolean;
  /** False keeps the long bar's room but hides it, until the line idea2 explains it. */
  readonly longShown?: boolean;
}

export function Strip({ core, blocks, tag, ring = [], long = false, longShown = true }: StripProps) {
  return (
    <CountStrip
      kind="blocks"
      len={core.length}
      blocks={blocks}
      renderUnit={(n, size, dim) => <BeadSvg bead={beadAt(core, n)} size={size} pale={dim} />}
      dimAfter={tag}
      ring={ring}
      color={FRAME_COLOR}
      after={
        long
          ? (avail) => (
              <div className="bc-long" style={{ justifyContent: "center", marginTop: 6, visibility: longShown ? undefined : "hidden" }}>
                <span>1</span>
                <span className="bc-long-bar" style={{ width: Math.min(420, avail - 120) }} />
                <span>99</span>
                <span className="bc-mini" data-ring="">
                  <BeadSvg bead={at(core, 0, "core")} size={18} />
                </span>
                <span>100</span>
              </div>
            )
          : undefined
      }
    />
  );
}
