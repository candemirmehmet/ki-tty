// The train on a one-row Grid: the engine left, the wagons, the tunnel mouth with its tag right. Above the wagons a
// 64 px arc band holds the jump arcs and the gap spots (GridGapTap moved up into the band, so a gap spot never lies on
// a wagon); above that a 44 px row holds the jump sign and a check card. The pitch follows the measured width: 80 at
// 1024 x 768, 104 at 1280 x 800 (seven wagons: 70 with the engine half drawn).
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Grid, GridAt, GridGapTap, GridTap, Txt, fitPitch, useGrid, useKitty, useRoving } from "../../kit/index.ts";
import type { Bi, GridCell, GridFly } from "../../kit/index.ts";
import { EngineSvg, MagnifierSvg, TunnelSvg, WagonSvg } from "./art.tsx";
import { T, gapName, tagName, wagonName } from "./text.ts";

/** Room kept free of the measured width (16 px of slack). */
const SLACK = 16;
export const ARC_H = 64;
const WAGON_H = 60;
const NUM_H = 20;
const TOP_H = 44;
/** Moves a gap spot from the wagons' middle row into the middle of the arc band. */
const ALONG = -(WAGON_H / 2 + ARC_H / 2);

export interface Arc {
  /** Screen text on top of the arc ("+5", "−7"); none for a blank arc. */
  readonly label?: string;
  readonly lit?: boolean;
  readonly dashed?: boolean;
  /** A count badge on the arc. */
  readonly badge?: number;
}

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

/** Pitch, engine and tunnel width for `cols` wagons in `w` px. */
export function trainFit(w: number, cols: number, half: boolean): { pitch: number; engineW: number; tunnelW: number } {
  const engineW = half ? 32 : 64;
  const tunnelW = w < 800 ? 96 : 120;
  const max = cols > 6 ? 70 : 104;
  return { pitch: fitPitch({ rows: 1, cols }, { w: Math.max(0, w - SLACK) - engineW - tunnelW, h: 120 }, { max, min: 48 }), engineW, tunnelW };
}

export const arcLabel = (d: number): string => (d < 0 ? `\u2212${-d}` : `+${d}`);

export interface TrainProps {
  /** The first wagon on screen (1 until the train rolls out). */
  readonly from?: number;
  readonly cols?: 6 | 7;
  /** The number on wagon k. */
  readonly num: (k: number) => number;
  readonly hidden?: ReadonlySet<number>;
  /** Arc i spans wagons i and i + 1. */
  readonly arcs?: ReadonlyMap<number, Arc>;
  /** Live gap spots (gap i between wagons i and i + 1), in order. One tab stop. */
  readonly gaps?: readonly number[];
  readonly onGap?: (i: number) => void;
  /** Wagon tap targets; `live` are hers, the rest answer like a not-yet piece. One tab stop. */
  readonly wagons?: readonly number[];
  readonly live?: ReadonlySet<number>;
  readonly onWagon?: (k: number) => void;
  /** The hand rings these targets (wagon or gap), never on a decision. */
  readonly guideWagon?: number | null;
  readonly guideGap?: boolean;
  readonly rings?: ReadonlyMap<number, "on" | "strong">;
  readonly glowGaps?: boolean;
  readonly tag?: number | null;
  /** Under the tag: "?" until it is known. */
  readonly tagMark?: string;
  readonly sign?: Bi | null;
  /** A small card in the top row over a wagon, or over the tunnel (`at: "tag"`). */
  readonly card?: { readonly at: number | "tag"; readonly text: string } | null;
  readonly lupe?: readonly number[];
  readonly scope: string;
  readonly fly?: GridFly | null;
  readonly className?: string;
}

export function Train(p: TrainProps) {
  const [ref, w] = useWidth();
  const cols = p.cols ?? 6;
  const fit = trainFit(w ?? 660, cols, cols > 6);
  return (
    <div ref={ref} className={`nt-train-box${p.className ? ` ${p.className}` : ""}`}>
      {w !== null && <TrainAt {...p} cols={cols} {...fit} />}
    </div>
  );
}

function TrainAt(p: TrainProps & { cols: number; pitch: number; engineW: number; tunnelW: number }) {
  const { lang } = useKitty();
  const from = p.from ?? 1;
  const { pitch, cols } = p;
  const to = from + cols - 1;
  const hidden = p.hidden ?? new Set<number>();
  const cells: GridCell[] = [];
  for (let k = from; k <= to; k++) {
    cells.push({ id: `w${k}`, r: 0, c: k - from, pic: <WagonSvg w={pitch - 10} n={p.num(k)} snow={hidden.has(k)} />, ring: p.rings?.get(k) });
  }
  // A card over the tunnel is right-aligned: centred there, "50 × 9 = 450" would reach past the story edge.
  const cardLeft = p.card && p.card.at !== "tag" ? p.engineW + (p.card.at - from + 0.5) * pitch : 0;
  return (
    <div className="nt-train">
      <div className="nt-top" style={{ height: TOP_H, width: p.engineW + cols * pitch + p.tunnelW }}>
        {p.card && (
          <span className="nt-card" style={p.card.at === "tag" ? { right: 0, transform: "none" } : { left: cardLeft }}>
            {p.card.text}
          </span>
        )}
        {p.sign && (
          <span className="nt-sign">
            <Txt line={p.sign} />
          </span>
        )}
      </div>
      <div className="nt-row">
        <div className="nt-engine" style={{ width: p.engineW, marginTop: ARC_H, height: WAGON_H }}>
          <EngineSvg />
        </div>
        <Grid
          rows={1}
          cols={cols}
          pitch={{ x: pitch, y: WAGON_H }}
          cells={cells}
          lines={[{ id: "rail", x1: 0, y1: 1, x2: cols, y2: 1, look: "solid", color: "#6b5a4a", width: 3 }]}
          label={T.board.label}
          scope={p.scope}
          fly={p.fly ?? null}
          reserve={{ top: ARC_H, bottom: NUM_H }}
          className="nt-grid"
        >
          <Arcs from={from} to={to} arcs={p.arcs} />
          {Array.from({ length: cols }, (_, i) => (
            <GridAt key={`n${from + i}`} at={{ r: 1, c: i }} className="nt-num" style={{ height: NUM_H, top: WAGON_H }}>
              <span lang={lang === "de" ? "de-CH" : "tr"}>{from + i}</span>
            </GridAt>
          ))}
          {(p.lupe ?? []).filter((k) => k >= from && k <= to).map((k) => (
            <GridAt key={`l${k}`} at={{ r: 0, c: k - from }} className="nt-lupe">
              <MagnifierSvg size={Math.round(Math.min(pitch, 72))} />
            </GridAt>
          ))}
          <GapTaps from={from} to={to} gaps={p.gaps ?? []} onGap={p.onGap} glow={p.glowGaps ?? false} guide={p.guideGap ?? false} />
          <WagonTaps from={from} to={to} wagons={p.wagons ?? []} live={p.live} onWagon={p.onWagon} hidden={hidden} num={p.num} guide={p.guideWagon ?? null} />
        </Grid>
        <div className="nt-tunnel" style={{ width: p.tunnelW, marginTop: ARC_H + WAGON_H - 96 }}>
          <TunnelSvg w={p.tunnelW} />
          {p.tag != null && (
            <span className="nt-tag">
              <Txt line={tagName(p.tag)} />
              <b>{p.tagMark ?? "?"}</b>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** The jump arcs from wagon centre to wagon centre, drawn in the band above the wagons (scenery). */
function Arcs({ from, to, arcs }: { from: number; to: number; arcs?: ReadonlyMap<number, Arc> }) {
  const g = useGrid();
  const { calm } = useKitty();
  if (!arcs || arcs.size === 0) return null;
  const items = [...arcs.entries()].filter(([i]) => i >= from && i + 1 <= to);
  return (
    <svg className="nt-arcs" width={g.w} height={ARC_H} style={{ left: 0, top: -ARC_H }} aria-hidden="true">
      {items.map(([i, a]) => {
        const x1 = (i - from + 0.5) * g.px + 6;
        const x2 = x1 + g.px - 12;
        const mid = (x1 + x2) / 2;
        const d = `M${x1} ${ARC_H - 2}Q${mid} ${18} ${x2} ${ARC_H - 2}`;
        const stroke = a.lit ? "#e0a100" : "#7b4fd6";
        return (
          <g key={i}>
            <motion.path
              d={d}
              fill="none"
              stroke={stroke}
              strokeWidth={a.lit ? 5 : 3}
              strokeDasharray={a.dashed ? "6 5" : undefined}
              strokeLinecap="round"
              initial={calm || a.dashed ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35 }}
            />
            {a.label && (
              <text x={mid} y={22} textAnchor="middle" fontSize="18" fontWeight="700" fill="#2b1d12">
                {a.label}
              </text>
            )}
            {a.badge !== undefined && (
              <g>
                <circle cx={mid} cy={36} r={11} fill="#7b4fd6" />
                <text x={mid} y={41} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">
                  {a.badge}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** A tapped gap leaves the screen; once she used the gaps, focus goes to the next open one, never to the page. */
function GapTaps({ from, to, gaps, onGap, glow, guide }: { from: number; to: number; gaps: readonly number[]; onGap?: (i: number) => void; glow: boolean; guide: boolean }) {
  const shown = gaps.filter((i) => i >= from && i + 1 <= to);
  const r = useRoving({ count: shown.length });
  const had = useRef(false);
  useLayoutEffect(() => {
    const a = document.activeElement;
    const lost = !a || a === document.body || !a.isConnected;
    if (had.current && lost && shown.length > 0) r.focus(Math.min(r.index, shown.length - 1));
  }, [shown.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {shown.map((i, j) => (
        <GridGapTap
          key={`g${i}`}
          between={[{ r: 0, c: i - from }, { r: 0, c: i - from + 1 }]}
          along={ALONG}
          className={`nt-gap${glow ? " nt-gap-glow" : ""}`}
          label={gapName(i)}
          guide={guide && j === 0}
          tabIndex={r.tabIndexOf(j)}
          onKeyDown={r.onKeyDown}
          ref={r.refOf(j)}
          onFocus={() => {
            had.current = true;
            r.focus(j);
          }}
          onTap={() => onGap?.(i)}
        />
      ))}
    </>
  );
}

function WagonTaps(p: { from: number; to: number; wagons: readonly number[]; live?: ReadonlySet<number>; onWagon?: (k: number) => void; hidden: ReadonlySet<number>; num: (k: number) => number; guide: number | null }) {
  const shown = p.wagons.filter((k) => k >= p.from && k <= p.to);
  const r = useRoving({ count: shown.length, initial: Math.max(0, shown.findIndex((k) => p.live?.has(k) ?? true)) });
  return (
    <>
      {shown.map((k, j) => (
        <GridTap
          key={`t${k}`}
          at={{ r: 0, c: k - p.from }}
          className="nt-wagon-tap"
          label={wagonName(k, p.hidden.has(k) ? null : p.num(k))}
          disabled={!(p.live?.has(k) ?? true)}
          guide={p.guide === k}
          tabIndex={r.tabIndexOf(j)}
          onKeyDown={r.onKeyDown}
          ref={r.refOf(j)}
          onFocus={() => r.focus(j)}
          onTap={() => p.onWagon?.(k)}
        />
      ))}
    </>
  );
}

export function Choices({ children }: { children: ReactNode }) {
  return <div className="nt-choices">{children}</div>;
}

/** Story CSS, one string for every part. */
export const LOOK = `
.nt-stage { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.nt-train-box { width: 100%; display: flex; justify-content: center; }
.nt-train { display: flex; flex-direction: column; align-items: flex-start; }
.nt-top { position: relative; display: flex; justify-content: flex-end; align-items: center; }
.nt-sign { font-size: 20px; font-weight: 700; padding: 4px 10px; border-radius: 12px; background: #ffffffcc; border: 2px solid #7b4fd6; }
.nt-card { position: absolute; top: 4px; transform: translateX(-50%); padding: 4px 10px; border-radius: 10px; background: #fff; border: 2px solid #c8553d; font-size: 20px; font-weight: 700; white-space: nowrap; }
.nt-row { display: flex; align-items: flex-start; }
.nt-engine { flex: none; overflow: hidden; display: flex; justify-content: flex-end; align-items: flex-end; }
.nt-grid { flex: none; }
.nt-num { display: flex; justify-content: center; align-items: flex-start; font-size: 14px; color: #5d5249; pointer-events: none; }
.nt-lupe { display: flex; justify-content: center; align-items: center; pointer-events: none; z-index: 3; }
.nt-arcs { position: absolute; overflow: visible; pointer-events: none; }
.nt-gap { border-radius: 50%; }
.nt-gap::after { content: ""; position: absolute; inset: 14px; border-radius: 50%; border: 3px dashed #7b4fd6; background: #ffffffaa; }
.nt-gap-glow::after { border-color: #e0a100; background: #fff3c4; }
.nt-tunnel { position: relative; flex: none; height: 96px; }
.nt-tag { position: absolute; left: 50%; top: 40px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; padding: 2px 6px; border: 2px solid #2b1d12; border-radius: 8px; background: #fff; font-size: 16px; font-weight: 700; white-space: nowrap; line-height: 20px; }
.nt-choices { display: flex; justify-content: center; min-height: 64px; }
.nt-choices .pl-decision, .nt-choices .pl-choices { flex-wrap: nowrap; }
.nt-idea-card { padding: 8px 16px; border-radius: 14px; background: #fff; border: 2px solid #7b4fd6; font-size: 20px; font-weight: 700; text-align: center; max-width: 560px; }
.nt-strip { display: flex; flex-direction: column; align-items: center; }
.pl-story:has(.nt-stage) .pl-actions[data-compact] { padding-bottom: 8px; }
`;
