// The things, the bathtub and the results table shared by every part of the float-sink story.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Spot, Txt, calmMotion, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LevelIcon, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { T, nameOf } from "./text.ts";
import { THINGS } from "./things.ts";
import type { Level, Thing } from "./things.ts";

export { MAIN, POOL, THINGS, floats } from "./things.ts";
export type { Level, Thing } from "./things.ts";

export const LEVEL_WORD: readonly Bi[] = [T.high, T.deep, T.sinkLevel];

export function Outcome({ level, two = true }: { level: Level; two?: boolean }) {
  const word = two ? (level < 2 ? T.float : T.sink) : LEVEL_WORD[level];
  return (
    <span className="fs-out">
      <LevelIcon level={two && level === 1 ? 0 : level} />
      {word && <Txt line={word} />}
    </span>
  );
}

// 260 + gap 14 + table 384 = 658 px: the lab fits the ~660 px story area.
const TUB_W = 260;
const TUB_H = 170;
const WATER = 60;
const picSize = (t: Thing): number => (t.big ? 60 : 44);
/** The water line, a wave every 80 px that ends at the water's right edge. */
function wave(): string {
  let d = `M10 ${WATER} Q 50 ${WATER - 6} 90 ${WATER}`;
  for (let x = 170; x <= TUB_W - 10; x += 80) d += ` T ${x} ${WATER}`;
  return d;
}

/** The bathtub as a drop target. `order` fixes each thing's place along the tub. */
export function TubView({
  order,
  inTub,
  accepts,
  swap = {},
  highlight = null,
}: {
  order: readonly Thing[];
  inTub: readonly ThingId[];
  accepts: boolean;
  swap?: Readonly<Partial<Record<ThingId, ThingId>>>;
  highlight?: ThingId | null;
}) {
  const k = useKitty();
  const lane = (TUB_W - 20) / Math.max(1, order.length);
  return (
    <Spot id="tub" label={T.tub} accepts={accepts} className="fs-tub">
      <svg className="fs-tubbg" width={TUB_W} height={TUB_H} viewBox={`0 0 ${TUB_W} ${TUB_H}`} aria-hidden="true">
        <rect x="2" y="12" width={TUB_W - 4} height={TUB_H - 14} rx="40" fill="#FFFFFF" stroke="#B9C3CC" strokeWidth="4" />
        <rect x="10" y={WATER} width={TUB_W - 20} height={TUB_H - WATER - 10} rx="30" fill="#BFE3F7" />
        <path d={wave()} stroke="#4FA3E0" strokeWidth="3" fill="none" />
      </svg>
      {order.map((t, i) => {
        if (!inTub.includes(t.id)) return null;
        const shown = THINGS[swap[t.id] ?? t.id];
        const s = picSize(shown);
        const top = shown.level === 0 ? WATER - s * 0.72 : shown.level === 1 ? WATER - s * 0.3 : TUB_H - 12 - s;
        const left = 10 + i * lane + (lane - s) / 2;
        return (
          <motion.span
            key={t.id}
            className={`fs-intub${highlight === t.id ? " is-hi" : ""}`}
            style={{ left, width: s, height: s }}
            initial={k.calm ? { opacity: 0, top } : { top: -s }}
            animate={k.calm ? { opacity: 1, top } : { top }}
            // A slow spring of its own: the thing sinks or bobs up through water, a picture of the physics, not a pop.
            transition={calmMotion(k.calm, { type: "spring", stiffness: 90, damping: 12 })}
          >
            <ThingPic id={shown.id} size={s} />
          </motion.span>
        );
      })}
    </Spot>
  );
}

export interface Row {
  readonly t: Thing;
  readonly pic: ReactNode;
  readonly tip: ReactNode;
  readonly got: ReactNode;
  readonly hi?: boolean;
}

/** Her guesses next to what the water did. Stays on screen; nothing is marked. */
export function ResultTable({ rows, tipHead }: { rows: readonly Row[]; tipHead: Bi }) {
  return (
    <div className="fs-table" role="table">
      <div className="fs-tr fs-th" role="row">
        <span role="columnheader">
          <Txt line={T.thing} />
        </span>
        <span role="columnheader" />
        <span role="columnheader">
          <Txt line={tipHead} />
        </span>
        <span role="columnheader">
          <Txt line={T.inWater} />
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.t.id} className={`fs-tr${r.hi ? " is-hi" : ""}`} role="row">
          <span role="cell" className="fs-picc">
            {r.pic}
          </span>
          <span role="cell" className="fs-name">
            <Txt line={nameOf(r.t.id)} />
          </span>
          <span role="cell">{r.tip}</span>
          <span role="cell">{r.got}</span>
        </div>
      ))}
    </div>
  );
}

export const LOOK = `
.fs-lab { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 14px; }
.fs-tub { position: relative; flex: none; width: ${TUB_W}px; height: ${TUB_H}px; padding: 0; background: none; border: 0; border-radius: 40px; }
.fs-tubbg { position: absolute; inset: 0; }
.fs-intub { position: absolute; display: grid; place-items: center; border-radius: 50%; }
.fs-intub.is-hi { box-shadow: 0 0 0 4px #F4B942; background: #fff6d6aa; }
.fs-table { display: grid; gap: 2px; max-width: 384px; font-size: 16px; }
.fs-tr { display: grid; grid-template-columns: 52px 1fr 116px 96px; align-items: center; gap: 6px; min-height: 50px; padding: 0 6px; background: #fffaf0; border-radius: 12px; }
.fs-tr.is-hi { background: #fff0c2; box-shadow: inset 0 0 0 3px #F4B942; }
.fs-th { min-height: 26px; background: none; font-size: 14px; font-weight: 700; }
.fs-picc { display: grid; place-items: center; }
.fs-name { line-height: 1.1; overflow-wrap: anywhere; hyphens: auto; }
.fs-piece { display: grid; place-items: center; width: 50px; height: 50px; padding: 0; }
.pl-piece.fs-piece:not([aria-disabled="true"]) { background: #fff; box-shadow: 0 0 0 3px #F4B942; }
.fs-dim { opacity: 0.45; }
.fs-dash { color: #aaa; }
.fs-out { display: inline-flex; align-items: center; gap: 4px; }
.fs-guess { display: flex; gap: 4px; }
.fs-gbtn { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; min-width: 56px; min-height: 48px; padding: 2px 4px; font: inherit; font-size: 13px; background: #fff; border: 2px solid #cfd8e0; border-radius: 12px; cursor: pointer; }
.fs-tr.is-hi .fs-gbtn { border: 3px solid var(--violet); box-shadow: 0 3px 0 #0002; }
@media (hover: hover) { .fs-gbtn:hover { background: #eef0ff; } }
.fs-side { display: flex; flex-direction: column; align-items: center; gap: 14px; min-width: 340px; }
.fs-card { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 18px; }
.fs-card h3 { margin: 0; min-width: 70px; font-size: 18px; }
.fs-lumps { position: relative; display: flex; gap: 4px; }
.fs-lump { position: relative; display: inline-flex; }
.fs-idea { display: flex; align-items: center; justify-content: center; gap: 24px; }
.fs-rule { max-width: 380px; padding: 16px 20px; font-size: 21px; line-height: 1.3; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.fs-order { display: flex; flex-direction: column; gap: 6px; }
.fs-slot { display: grid; grid-template-columns: 56px 1fr; align-items: center; gap: 8px; width: 230px; min-height: 58px; padding: 4px 10px; font: inherit; font-size: 17px; text-align: left; background: #fffaf0; border: 3px dashed #cfd8e0; border-radius: 16px; }
.fs-pile { display: flex; gap: 8px; justify-content: center; min-height: 58px; }
.fs-labcol { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.fs-col { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.fs-title { display: flex; gap: 14px; }
`;
