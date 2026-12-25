// The counting strip under the thread: one block per stamped core (not one cell per bead), so any far place fits;
// the number of the block's last place under it. Scenery only (aria-hidden): nothing on it is a target.
import { BeadSvg } from "./art.tsx";
import type { Bead } from "./draws.ts";
import { useWidth } from "./Board.tsx";

export interface StripProps {
  readonly core: readonly Bead[];
  readonly blocks: number;
  /** The tag's place: beads after it in its block are pale. */
  readonly tag?: number | null;
  /** Rung beads by place number. */
  readonly ring?: readonly number[];
  /** Below the blocks: the long bar of 99 beads and place 100 (step idea). */
  readonly long?: boolean;
}

export function Strip({ core, blocks, tag, ring = [], long = false }: StripProps) {
  const [ref, w] = useWidth();
  const L = core.length;
  const avail = Math.max(0, (w ?? 644) - 16);
  const bw = Math.max(16, Math.min(L * 30, Math.floor(avail / Math.max(1, blocks)) - 2));
  const mini = Math.max(5, Math.min(18, Math.floor((bw - 8) / L)));
  return (
    <div ref={ref} className="bc-strip-box" aria-hidden="true" style={{ width: "100%" }}>
      <div className="bc-strip">
        {Array.from({ length: blocks }, (_, k) => (
          <div key={k} className="bc-block" style={{ width: bw }}>
            <div className="bc-block-beads">
              {core.map((b, i) => {
                const n = k * L + i + 1;
                return (
                  <span key={i} className="bc-mini" data-ring={ring.includes(n) || undefined}>
                    <BeadSvg bead={b} size={mini} pale={tag != null && n > tag} />
                  </span>
                );
              })}
            </div>
            <span className="bc-block-num">{(k + 1) * L}</span>
          </div>
        ))}
      </div>
      {long && (
        <div className="bc-long" style={{ justifyContent: "center", marginTop: 6 }}>
          <span>1</span>
          <span className="bc-long-bar" style={{ width: Math.min(420, avail - 120) }} />
          <span>99</span>
          <span className="bc-mini" data-ring="">
            <BeadSvg bead={core[0]} size={18} />
          </span>
          <span>100</span>
        </div>
      )}
    </div>
  );
}
