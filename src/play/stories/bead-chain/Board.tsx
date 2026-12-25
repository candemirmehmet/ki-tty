// The thread on a one-row Grid: 12 places from the clasp to the sewing basket, place numbers under the beads, core
// frames as dashed outlines, the tag with the far place on the basket. The pitch follows the width the story gives it
// (fitPitch over 12 places plus the basket), so 1024 x 768 and 1280 x 800 show the same thread, only bigger.
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Grid, GridAt, fitPitch, useKitty } from "../../kit/index.ts";
import type { Bi, GridCell, GridFly, GridOutline } from "../../kit/index.ts";
import { BasketSvg, BeadSvg, MagnifierSvg } from "./art.tsx";
import type { Bead } from "./draws.ts";

export const PLACES = 12;
export const FRAME_COLOR = "#7b4fd6";
/** Room kept free of the measured width (retro rule 8: 16 px of slack). */
const SLACK = 16;
const NUM_H = 22;

/** The width of a box, measured; null until laid out. */
export function useWidth(): [React.RefObject<HTMLDivElement | null>, number | null] {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setW(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Pitch and basket width for a thread of `places` in `w` px: basket 64 below 800 px of story width, else 80. */
export function threadFit(w: number, places = PLACES, basket = true, max = 64): { pitch: number; basketW: number } {
  const inner = Math.max(0, w - SLACK);
  const basketW = basket ? (w < 800 ? 64 : 80) : 0;
  return { pitch: fitPitch({ rows: 1, cols: places }, { w: inner - basketW, h: max }, { max, min: 12 }), basketW };
}

export interface ThreadProps {
  /** The first place on screen (1 until the thread is pulled out). */
  readonly from: number;
  readonly places?: number;
  /** The bead at place n, or null for an empty place. */
  readonly bead: (n: number) => Bead | null;
  /** Core length: frame k covers places (k - 1) L + 1 to k L. */
  readonly len: number;
  readonly frames: number;
  readonly tag?: number | null;
  readonly basket?: boolean;
  readonly rings?: ReadonlyMap<number, "on" | "strong">;
  /** The next empty place, glowing (threading). */
  readonly glow?: number | null;
  readonly lupe?: number | null;
  readonly label: Bi;
  readonly scope: string;
  readonly fly?: GridFly | null;
  readonly maxPitch?: number;
  readonly className?: string;
  /** GridTaps over the places, from the pitch. */
  readonly taps?: (pitch: number) => ReactNode;
}

export function Thread(p: ThreadProps) {
  const [ref, w] = useWidth();
  const places = p.places ?? PLACES;
  const basket = p.basket ?? true;
  const { pitch, basketW } = threadFit(w ?? 660, places, basket, p.maxPitch ?? 64);
  return (
    <div ref={ref} className={`bc-thread-box${p.className ? ` ${p.className}` : ""}`}>
      {w !== null && <ThreadAt {...p} places={places} pitch={pitch} basketW={basket ? basketW : 0} />}
    </div>
  );
}

function ThreadAt(p: ThreadProps & { pitch: number; basketW: number; places: number }) {
  const { lang } = useKitty();
  const { pitch, from, places } = p;
  const to = from + places - 1;
  const cells: GridCell[] = [];
  const outlines: GridOutline[] = [];
  for (let n = from; n <= to; n++) {
    const b = p.bead(n);
    const c = n - from;
    if (b) cells.push({ id: `p${n}`, r: 0, c, pic: <BeadSvg bead={b} size={Math.max(10, pitch - 8)} />, ring: p.rings?.get(n) });
    else outlines.push({ id: `e${n}`, at: { r: 0, c }, look: "dashed", color: "#9a8f86", width: 2, pad: -6, radius: pitch / 2, glow: p.glow === n });
  }
  for (let k = 1; k <= p.frames; k++) {
    const a = Math.max((k - 1) * p.len + 1, from);
    const z = Math.min(k * p.len, to);
    if (a > z) continue;
    outlines.push({ id: `f${k}`, at: { r: 0, c: a - from, cols: z - a + 1 }, look: "dashed", color: FRAME_COLOR, width: 3, pad: -1, radius: 10 });
  }
  return (
    <div className="bc-thread" style={{ height: pitch + NUM_H }}>
      <Grid
        rows={1}
        cols={places}
        pitch={pitch}
        cells={cells}
        outlines={outlines}
        lines={[{ id: "thread", x1: 0, y1: 0.5, x2: places, y2: 0.5, look: "solid", color: "#8a5a2b", width: 2 }]}
        label={p.label}
        scope={p.scope}
        fly={p.fly ?? null}
        reserve={{ bottom: NUM_H }}
        className="bc-grid"
      >
        {Array.from({ length: places }, (_, i) => (
          <GridAt key={from + i} at={{ r: 1, c: i }} className="bc-num" style={{ height: NUM_H, top: pitch }}>
            <span lang={lang === "de" ? "de-CH" : "tr"}>{from + i}</span>
          </GridAt>
        ))}
        {p.lupe != null && p.lupe >= from && p.lupe <= to && (
          <GridAt at={{ r: 0, c: p.lupe - from }} className="bc-lupe">
            <MagnifierSvg size={Math.round(pitch * 1.15)} />
          </GridAt>
        )}
        {p.taps?.(pitch)}
      </Grid>
      {p.basketW > 0 && (
        <div className="bc-basket" style={{ width: p.basketW }}>
          {p.tag != null && <span className="bc-tag">{p.tag}</span>}
          <BasketSvg size={p.basketW} />
        </div>
      )}
    </div>
  );
}

/** Story CSS, one string for every part. */
export const LOOK = `
.bc-stage { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.bc-top { display: flex; align-items: flex-end; gap: 12px; width: 100%; min-height: 48px; }
.bc-sign { display: flex; align-items: center; gap: 4px; font-size: 20px; font-weight: 700; padding: 4px 10px; border-radius: 12px; background: #ffffffcc; }
.bc-thread-box { width: 100%; display: flex; justify-content: center; }
.bc-thread { display: flex; align-items: flex-start; }
.bc-grid { flex: none; }
.bc-num { display: flex; justify-content: center; align-items: flex-start; font-size: 14px; color: #5d5249; pointer-events: none; }
.bc-lupe { display: flex; justify-content: center; align-items: center; pointer-events: none; z-index: 3; }
.bc-basket { position: relative; flex: none; display: flex; justify-content: center; }
.bc-tag { position: absolute; top: -18px; left: 50%; transform: translateX(-50%); min-width: 34px; padding: 1px 6px; border: 2px solid #2b1d12; border-radius: 8px; background: #fff; font-size: 18px; font-weight: 700; text-align: center; z-index: 2; }
.bc-strip { display: flex; justify-content: center; align-items: flex-start; gap: 2px; min-height: 52px; }
.bc-block { display: flex; flex-direction: column; align-items: center; }
.bc-block-beads { display: flex; justify-content: center; align-items: center; border: 2px dashed ${FRAME_COLOR}; border-radius: 8px; padding: 2px; height: 24px; width: 100%; box-sizing: border-box; overflow: hidden; }
.bc-block-num { font-size: 13px; color: #5d5249; line-height: 18px; }
.bc-mini { border-radius: 50%; }
.bc-mini[data-ring] { outline: 3px solid ${FRAME_COLOR}; outline-offset: 1px; }
.bc-long { display: flex; align-items: center; gap: 6px; font-size: 14px; color: #5d5249; }
.bc-long-bar { height: 20px; border: 2px dashed ${FRAME_COLOR}; border-radius: 8px; background: repeating-linear-gradient(90deg, #3a7bd533 0 6px, #ffd23f55 6px 12px, #e5484d33 12px 18px); }
.bc-stage .bc-choices { display: flex; justify-content: center; min-height: 64px; gap: 8px; }
.bc-stage .bc-choices .pl-decision { flex-wrap: nowrap; gap: 8px; }
.bc-stage .bc-choices .pl-big { flex: none; white-space: nowrap; }
.bc-picked { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 64px; }
.bc-card { padding: 8px 16px; border-radius: 14px; background: #fff; border: 2px solid ${FRAME_COLOR}; font-size: 20px; font-weight: 700; text-align: center; max-width: 560px; }
.bc-both { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.bc-both-label { font-size: 15px; font-weight: 700; color: #5d5249; align-self: flex-start; }
.pl-story:has(.bc-stage) .pl-actions[data-compact] { padding-bottom: 8px; }
`;
