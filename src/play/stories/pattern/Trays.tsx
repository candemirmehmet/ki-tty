// The Guetzli trays of the main scene, the mystery box and the row of jumps under the magnifier.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { GuetzliSvg, POP, calmMotion, useKitty } from "../../kit/index.ts";
import type { Counting } from "../../kit/index.ts";
import { MagnifierSvg } from "./art.tsx";

const RING_BG = ["#fff1c9", "#d9f2ee", "#ffe0dc", "#e4e6fb", "#e9f6d8"] as const;
const CELL = 24;

interface Cell {
  readonly r: number;
  readonly c: number;
  readonly ring: number;
  readonly iRing: number;
}

/** Cells of an n by n square in building order: ring k is the L that turns (k-1)² into k². */
function cellsOf(n: number): Cell[] {
  const out: Cell[] = [];
  for (let k = 1; k <= n; k++) {
    let i = 0;
    for (let c = 0; c < k; c++) out.push({ r: k - 1, c, ring: k, iRing: i++ });
    for (let r = k - 2; r >= 0; r--) out.push({ r, c: k - 1, ring: k, iRing: i++ });
  }
  return out;
}

export function Tray({ n, filled, building, count }: { n: number; filled: number; building: boolean; count: Counting }) {
  const { calm } = useKitty();
  const cells = cellsOf(n);
  return (
    <div className="pa-grid" style={{ gridTemplateColumns: `repeat(${n}, ${CELL}px)`, gridTemplateRows: `repeat(${n}, ${CELL}px)` }}>
      {cells.map((cell, i) => {
        const style = { gridRow: n - cell.r, gridColumn: cell.c + 1 };
        if (i >= filled) return <span key={i} className="pa-ghost" data-show={building} style={style} />;
        const ringBadge = count.shown(`ring${cell.ring}`) > cell.iRing ? cell.iRing + 1 : null;
        const figBadge = count.shown(`fig${n}`) > i ? i + 1 : null;
        const badge = ringBadge ?? figBadge;
        return (
          <motion.span
            key={i}
            className="pa-cell"
            style={{ ...style, background: RING_BG[(cell.ring - 1) % RING_BG.length] }}
            initial={calm ? { opacity: 0 } : { scale: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1 }}
            transition={calmMotion(calm, POP)}
          >
            <GuetzliSvg size={CELL - 2} />
            {badge !== null && <span className="pa-badge">{badge}</span>}
          </motion.span>
        );
      })}
    </div>
  );
}

export function Mystery({ label }: { label: ReactNode }) {
  return <div className="pa-mystery">{label}</div>;
}

export function Jumps({ jumps }: { jumps: readonly (number | string)[] }) {
  const { calm } = useKitty();
  return (
    <div className="pa-jumps">
      <MagnifierSvg size={34} />
      {jumps.map((j, i) => (
        <motion.span
          key={i}
          className="pa-jump"
          initial={calm ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={calmMotion(calm, { delay: i * 0.25 })}
        >
          +{j}
        </motion.span>
      ))}
    </div>
  );
}
