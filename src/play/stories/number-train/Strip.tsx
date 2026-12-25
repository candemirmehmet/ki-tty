// The jump strip: the whole train small (20 wagons at 30 px on 1024 x 768, 39 on 1280 x 800), one small arc per jump.
// Scenery only: she reads it, nothing on it is a target.
import { motion } from "motion/react";
import { useKitty } from "../../kit/index.ts";
import { useWidth } from "./Train.tsx";

const INK = "#2b1d12";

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
  const [ref, w] = useWidth();
  const { calm } = useKitty();
  const width = w ?? 644;
  const unit = Math.max(16, Math.min(width < 800 ? 30 : 39, Math.floor((width - 16) / p.n)));
  const H = 64;
  const dotted = (k: number) => p.dots !== undefined && k > p.dots[0] && k < p.dots[1];
  return (
    <div ref={ref} className="nt-strip-box" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
      <svg width={unit * p.n} height={H} aria-hidden="true" className="nt-strip">
        {Array.from({ length: p.n - 1 }, (_, j) => {
          const i = j + 1;
          if (dotted(i) || dotted(i + 1)) return null;
          const x1 = (i - 0.5) * unit + 2;
          const x2 = x1 + unit - 4;
          const lit = i <= (p.lit ?? 0);
          return (
            <motion.path
              key={i}
              d={`M${x1} 20Q${(x1 + x2) / 2} 2 ${x2} 20`}
              fill="none"
              stroke={lit ? "#e0a100" : "#7b4fd6"}
              strokeWidth={lit ? 3 : 2}
              initial={p.draw && !calm ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.12, delay: p.draw && !calm ? j * 0.06 : 0 }}
            />
          );
        })}
        {Array.from({ length: p.n }, (_, j) => {
          const k = j + 1;
          const x = j * unit;
          if (dotted(k)) return <circle key={k} cx={x + unit / 2} cy={32} r={2.5} fill={INK} />;
          const ring = p.rings?.has(k);
          const num = p.numbers?.get(k);
          return (
            <g key={k}>
              <rect x={x + 2} y={22} width={unit - 4} height={20} rx={4} fill="#fff4dc" stroke={ring ? "#7b4fd6" : INK} strokeWidth={ring ? 4 : 1.5} />
              {num !== undefined && (
                <text x={x + unit / 2} y={37} textAnchor="middle" fontSize={unit < 34 ? 11 : 13} fontWeight="700" fill={INK}>
                  {num}
                </text>
              )}
              {(k === 1 || k === p.n || num !== undefined) && (
                <text x={x + unit / 2} y={58} textAnchor="middle" fontSize="11" fill="#5d5249">
                  {k}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
