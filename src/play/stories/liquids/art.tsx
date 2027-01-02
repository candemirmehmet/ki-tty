// The liquids story's pictures: the door icon and the containers of the tall claims. A container is drawn from its
// model size in draws.ts (inner width and height), so its picture holds the volume the story says; a pair shares
// one scale, or the check would teach the wrong thing.
import { ThingPic } from "../../kit/index.ts";
import { CUPS } from "./draws.ts";
import type { CupId } from "./draws.ts";

const INK = "#3b2f2f";
const GLASS = "#e6f4ff";
export const SYRUP = "#e85d5d";

/** One container, full of syrup or empty. `scale` px per model unit: give both containers of a pair the same. */
export function CupPic({ cup, full = true, scale = 0.8 }: { cup: CupId; full?: boolean; scale?: number }) {
  const c = CUPS[cup];
  const w = c.w * scale;
  const h = c.h * scale;
  const handle = cup === "cup" || cup === "pitcher";
  const pad = 4;
  const W = w + 2 * pad + (handle ? 16 : 0);
  const H = h + 2 * pad;
  const r = Math.min(8, w / 4);
  const body = `M ${pad} ${pad} V ${pad + h - r} Q ${pad} ${pad + h} ${pad + r} ${pad + h} H ${pad + w - r} Q ${pad + w} ${pad + h} ${pad + w} ${pad + h - r} V ${pad}`;
  return (
    <svg className="lq-cup" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {handle && <path d={`M ${pad + w} ${pad + h * 0.25} Q ${pad + w + 14} ${pad + h * 0.25} ${pad + w + 14} ${pad + h * 0.5} Q ${pad + w + 14} ${pad + h * 0.75} ${pad + w} ${pad + h * 0.75}`} fill="none" stroke={INK} strokeWidth="3" />}
      <path d={`${body} Z`} fill={GLASS} />
      {full && <path d={`${body} Z`} fill={SYRUP} opacity="0.8" />}
      <path d={body} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** The door tile: the big jug and a small glass. */
export function LiquidsIcon({ size = 110 }: { size?: number }) {
  return (
    <span className="lq-icon" style={{ display: "inline-flex", alignItems: "flex-end", gap: size * 0.04 }} aria-hidden="true">
      <ThingPic thing="jug" size={size * 0.8} />
      <ThingPic thing="glass" size={size * 0.4} />
    </span>
  );
}
