// Pictures, the scale and the equation trail for the balance story.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { AppleSvg, BigButton, PearSvg, Pile, useKitty } from "../../kit/index.ts";
import type { FruitKind } from "./text.ts";

/** A balance puzzle: lb boxes and li fruit on the left, rb boxes and ri fruit on the right, h in a box. */
export interface Cfg {
  readonly lb: number;
  readonly li: number;
  readonly rb: number;
  readonly ri: number;
  readonly h: number;
  readonly fruit: FruitKind;
}

export const MAIN: Cfg = { lb: 1, li: 3, rb: 0, ri: 7, h: 4, fruit: "apple" };

export function Fruit({ kind, size = 34 }: { kind: FruitKind; size?: number }) {
  return kind === "pear" ? <PearSvg size={size * 0.9} /> : <AppleSvg size={size} />;
}

/** A closed cardboard box with "?" or, once found, its number. */
export function BoxSvg({ size = 46, value }: { size?: number; value?: number | null }) {
  const open = value !== undefined && value !== null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="3" y="11" width="34" height="26" rx="3" fill="#C98F52" stroke="#8A5A2B" strokeWidth="2" />
      <path d="M2 11 L20 5 L38 11 Z" fill={open ? "#F3D9A4" : "#B57A3E"} stroke="#8A5A2B" strokeWidth="2" strokeLinejoin="round" />
      <rect x="17" y="11" width="6" height="26" fill="#E7C27D" opacity="0.7" />
      <text x="20" y="31" textAnchor="middle" fontSize="17" fontWeight="700" fill={open ? "#2E7D32" : "#fff"} stroke="#5b3a1a" strokeWidth="0.6">
        {open ? value : "?"}
      </text>
    </svg>
  );
}

export function BasketIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 50 40" aria-hidden="true">
      <path d="M10 16 C10 2 40 2 40 16" fill="none" stroke="#8A5A2B" strokeWidth="3" />
      <path d="M3 16 H47 L41 38 H9 Z" fill="#D9A55B" stroke="#8A5A2B" strokeWidth="2" strokeLinejoin="round" />
      <path d="M8 24 H42 M10 31 H40 M17 16 L19 38 M25 16 V38 M33 16 L31 38" stroke="#A9773A" strokeWidth="1.5" />
    </svg>
  );
}

/** The scale on its own, for the home tile and the title. */
export function ScaleIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 110 80" aria-hidden="true">
      <path d="M8 30 H46 Q27 44 8 30 Z" fill="#EDE3D3" stroke="#9C8A70" strokeWidth="2" />
      <path d="M64 30 H102 Q83 44 64 30 Z" fill="#EDE3D3" stroke="#9C8A70" strokeWidth="2" />
      <rect x="25" y="38" width="60" height="6" rx="3" fill="#6C7BD9" />
      <rect x="51" y="40" width="8" height="28" fill="#5865B8" />
      <rect x="35" y="66" width="40" height="8" rx="4" fill="#5865B8" />
      <rect x="10" y="12" width="20" height="18" rx="2" fill="#C98F52" stroke="#8A5A2B" strokeWidth="1.5" />
      <text x="20" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">?</text>
      <circle cx="38" cy="24" r="6" fill="#E5484D" />
      <circle cx="72" cy="24" r="6" fill="#E5484D" />
      <circle cx="84" cy="24" r="6" fill="#E5484D" />
      <circle cx="96" cy="24" r="6" fill="#E5484D" />
    </svg>
  );
}

/**
 * A two-pan kitchen scale. `tilt` is the sign of left minus right weight: 1 puts the left pan down.
 * In calm mode the pans jump to their place instead of swinging.
 */
export function Scale({ left, right, tilt, label }: { left: ReactNode; right: ReactNode; tilt: number; label: string }) {
  const k = useKitty();
  const tr = k.calm ? { duration: 0 } : ({ type: "spring", stiffness: 140, damping: 9 } as const);
  return (
    <div className="bl-scale" role="group" aria-label={label}>
      <div className="bl-pans">
        <motion.div className="bl-pan" animate={{ y: tilt * 18 }} transition={tr}>
          <div className="bl-load">{left}</div>
          <div className="bl-dish" />
        </motion.div>
        <motion.div className="bl-pan" animate={{ y: -tilt * 18 }} transition={tr}>
          <div className="bl-load">{right}</div>
          <div className="bl-dish" />
        </motion.div>
      </div>
      <div className="bl-stand">
        <motion.div className="bl-beam" animate={{ rotate: -tilt * 6 }} transition={tr} />
        <div className="bl-post" />
        <div className="bl-foot" />
      </div>
    </div>
  );
}

/** What lies in a pan when nothing there can be picked up; `shown` puts count badges on the fruit. */
export function StaticPan({ boxes, items, fruit, value, shown = 0, faded = 0 }: { boxes: number; items: number; fruit: FruitKind; value?: number | null; shown?: number; faded?: number }) {
  return (
    <>
      {Array.from({ length: boxes }, (_, i) => (
        <span key={`b${i}`} className="bl-cell">
          <BoxSvg value={value} />
        </span>
      ))}
      {items > 0 && <Pile n={items} item={<span className="bl-cell"><Fruit kind={fruit} /></span>} shown={shown} faded={faded} className="bl-pile" />}
    </>
  );
}

/** One side of an equation: "?", "2 × ?", "? + 3", "7". */
export function sideEq(boxes: number, items: number): string {
  const p: string[] = [];
  if (boxes === 1) p.push("?");
  else if (boxes > 1) p.push(`${boxes} × ?`);
  if (items > 0 || p.length === 0) p.push(String(items));
  return p.join(" + ");
}

export function eqOf(lb: number, li: number, rb: number, ri: number, tilt = 0): string {
  const rel = tilt > 0 ? ">" : tilt < 0 ? "<" : "=";
  return `${sideEq(lb, li)} ${rel} ${sideEq(rb, ri)}`;
}

/** The equations written beside the scale, newest last. */
export function EqTrail({ eqs }: { eqs: readonly string[] }) {
  const k = useKitty();
  return (
    <div className="bl-trail">
      {eqs.map((e, i) => (
        <motion.div
          key={`${i}-${e}`}
          className="bl-eq"
          data-last={i === eqs.length - 1}
          initial={k.calm ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={k.calm ? { opacity: 1 } : { opacity: 1, y: 0 }}
        >
          {i > 0 && <span className="bl-down" aria-hidden="true">↓</span>}
          {e}
        </motion.div>
      ))}
    </div>
  );
}

/** Big number buttons for "what is in the box?". */
export function NumberPick({ options, onPick }: { options: readonly number[]; onPick: (n: number) => void }) {
  return (
    <div className="bl-numbers" role="group">
      {options.map((n) => (
        <BigButton key={n} tone="plain" onClick={() => onPick(n)} label={{ de: String(n), tr: String(n) }}>
          <span className="bl-num">{n}</span>
        </BigButton>
      ))}
    </div>
  );
}

export const LOOK = `
.bl-wrap { display: flex; align-items: center; justify-content: center; gap: 18px; }
.bl-main { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bl-scale { width: 600px; display: flex; flex-direction: column; align-items: center; }
.bl-pans { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; }
.bl-pan { width: 280px; display: flex; flex-direction: column; align-items: center; }
.bl-load { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; align-content: flex-end; gap: 2px; width: 270px; min-height: 52px; padding: 0 4px; }
.bl-dish { position: relative; width: 280px; height: 16px; background: #EDE3D3; border: 3px solid #9C8A70; border-top: none; border-radius: 0 0 140px 140px / 0 0 16px 16px; }
.bl-dish::after { content: ""; position: absolute; left: 50%; top: 16px; width: 8px; height: 14px; margin-left: -4px; background: #9C8A70; }
.bl-stand { position: relative; display: flex; flex-direction: column; align-items: center; margin-top: 12px; }
.bl-beam { width: 340px; height: 10px; background: #6C7BD9; border-radius: 5px; }
.bl-post { width: 14px; height: 34px; background: #5865B8; }
.bl-foot { width: 150px; height: 14px; background: #5865B8; border-radius: 7px; }
.bl-cell { display: inline-grid; place-items: center; width: 48px; height: 48px; position: relative; }
.bl-pile { gap: 2px; align-items: flex-end; }
.pl-piece.bl-piece { display: grid; place-items: center; width: 50px; height: 50px; min-width: 48px; min-height: 48px; padding: 0; border-radius: 14px; background: #fff8e4; border: 3px solid #f0c060; }
.pl-piece.bl-piece[aria-disabled="true"] { background: transparent; border-color: transparent; }
.bl-quiet { cursor: default; opacity: 0.7; }
.bl-copied, .bl-pile .pl-pile-item[data-faded="true"] { opacity: 0.45; }
.bl-show { display: inline-flex; }
.bl-side { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 210px; }
.bl-trail { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.bl-eq { display: flex; flex-direction: column; align-items: center; padding: 4px 12px; font-size: 22px; font-weight: 700; color: #8a8072; white-space: nowrap; }
.bl-eq[data-last="true"] { color: #2f2a24; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 14px; }
.bl-down { font-size: 18px; color: #6C7BD9; }
.pl-spot.bl-basket { display: flex; flex-direction: column; align-items: center; min-width: 110px; min-height: 96px; padding: 6px; background: #f3ede3; border-radius: 20px; font-size: 15px; }
.bl-plates { display: flex; justify-content: center; gap: 18px; }
.pl-spot.bl-plate { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 0; width: 150px; min-height: 58px; padding: 4px 8px; background: radial-gradient(ellipse at center, #ffffff 55%, #e9e1d4 56%, #e9e1d4 62%, #ffffff 63%); border: 3px solid #d8cdbb; border-radius: 50%; }
.bl-plate .bl-cell { width: 22px; height: 26px; }
.bl-numbers { display: flex; gap: 14px; }
.bl-num { display: inline-block; min-width: 40px; font-size: 34px; font-weight: 700; }
.bl-title { display: flex; justify-content: center; }
.bl-idea { display: flex; align-items: center; justify-content: center; gap: 30px; }
.bl-cards { display: flex; flex-direction: column; align-items: center; gap: 10px; }
`;
