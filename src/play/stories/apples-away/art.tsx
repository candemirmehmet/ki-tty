// This story's own pictures: an apple that is not there, a hole under the table, and a thermometer
// that goes below zero.
import { motion } from "motion/react";
import { Txt, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { T } from "./text.ts";

const APPLE_PATH = "M20 13 C10 5 0 13 2 25 C4 37 12 43 20 41 C28 43 36 37 38 25 C40 13 30 5 20 13 Z";

/** A dashed apple: wanted, but not there. */
export function GhostApple({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <path d={APPLE_PATH} fill="#fff8" stroke="#b07a52" strokeWidth="2.5" strokeDasharray="4 3" />
      <rect x="18.5" y="4" width="3" height="9" rx="1.5" fill="none" stroke="#b07a52" strokeWidth="1.6" strokeDasharray="2 2" />
    </svg>
  );
}

/** A hole in the floor where a missing apple would be. */
export function HoleSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 44 40" aria-hidden="true">
      <ellipse cx="22" cy="31" rx="20" ry="8" fill="#4a3324" />
      <ellipse cx="22" cy="29" rx="16" ry="5" fill="#2b1c12" />
      <g transform="translate(9 1) scale(0.65)">
        <path d={APPLE_PATH} fill="none" stroke="#b07a52" strokeWidth="3" strokeDasharray="5 4" />
      </g>
    </svg>
  );
}

export function ArrowSvg() {
  return (
    <svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true">
      <path d="M4 20 H40" stroke="#6c7bd9" strokeWidth="7" strokeLinecap="round" />
      <path d="M34 6 L52 20 L34 34 Z" fill="#6c7bd9" />
    </svg>
  );
}

/** A thermometer from `top` down to `-bottom`, filled up to `value`. Below zero the fill is blue. */
export function Thermo({ top, bottom, value, height = 190, label = T.thermo }: { top: number; bottom: number; value: number; height?: number; label?: Bi }) {
  const k = useKitty();
  const pad = 12;
  const bulb = 18;
  const tubeH = height - pad - bulb * 2;
  const steps = top + bottom;
  const y = (v: number) => pad + ((top - v) / steps) * tubeH;
  const base = y(-bottom);
  const yv = y(Math.max(-bottom, Math.min(top, value)));
  const cold = value < 0;
  const fill = cold ? "#5b8de0" : "#ff6b5b";
  const ticks = Array.from({ length: steps + 1 }, (_, i) => top - i);
  const every = steps > 16 ? 5 : 1;
  const move = k.calm ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 18 } as const;
  return (
    <div className="aa-thermo" role="img" aria-label={`${label[k.lang]}: ${T.value(value)[k.lang]}`}>
      <svg width="74" height={height} viewBox={`0 0 74 ${height}`} aria-hidden="true">
        <rect x="27" y={pad - 6} width="20" height={tubeH + 14} rx="10" fill="#fff" stroke="#9aa3c8" strokeWidth="3" />
        <rect x={32} y={y(0)} width="10" height={base - y(0) + 4} fill="#dfe8fb" />
        {ticks.map((t) =>
          t % every === 0 || t === 0 ? (
            <g key={t}>
              <line x1={t === 0 ? 14 : 20} x2="27" y1={y(t)} y2={y(t)} stroke={t === 0 ? "#333" : "#9aa3c8"} strokeWidth={t === 0 ? 3 : 1.5} />
              {(t === 0 || t === top || t === -bottom) && (
                <text x="12" y={y(t) + 5} textAnchor="end" fontSize="14" fill="#555">
                  {t}
                </text>
              )}
            </g>
          ) : null,
        )}
        <motion.rect x="32" width="10" rx="5" fill={fill} initial={false} animate={{ y: yv, height: base - yv + 12 }} transition={move} />
        <circle cx="37" cy={height - bulb - 2} r={bulb} fill={fill} stroke="#9aa3c8" strokeWidth="3" />
        <motion.circle cx="62" r="6" fill={fill} initial={false} animate={{ cy: yv }} transition={move} />
      </svg>
      <span className="aa-thermo-value" data-cold={cold}>
        <Txt line={T.value(value)} />
      </span>
    </div>
  );
}

/** A round Guetzli with chocolate dots. */
export function GuetzliSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill="#e8b46a" stroke="#b57a35" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="12" fill="#f2c983" />
      <circle cx="14" cy="15" r="2.6" fill="#5a3a22" />
      <circle cx="25" cy="13" r="2.2" fill="#5a3a22" />
      <circle cx="26" cy="24" r="2.6" fill="#5a3a22" />
      <circle cx="15" cy="26" r="2.2" fill="#5a3a22" />
      <circle cx="20" cy="20" r="1.8" fill="#5a3a22" />
    </svg>
  );
}

/** A dashed Guetzli: wanted, but not there. */
export function GhostGuetzli({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#fff8" stroke="#b07a52" strokeWidth="2.5" strokeDasharray="4 3" />
    </svg>
  );
}

/** A hole in the floor where a missing Guetzli would be. */
export function GuetzliHole({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 44 40" aria-hidden="true">
      <ellipse cx="22" cy="31" rx="20" ry="8" fill="#4a3324" />
      <ellipse cx="22" cy="29" rx="16" ry="5" fill="#2b1c12" />
      <circle cx="22" cy="14" r="10" fill="none" stroke="#b07a52" strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
}

/** A wooden crate of 100 apples; `ghost` draws it dashed (wanted, not there). */
export function CrateSvg({ size = 56, ghost = false }: { size?: number; ghost?: boolean }) {
  const line = ghost ? "#b07a52" : "#8a5a2b";
  const dash = ghost ? "4 3" : undefined;
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 60 48" aria-hidden="true">
      {!ghost && [12, 24, 36, 48].map((x) => <circle key={x} cx={x} cy={11} r={6} fill="#ff6b5b" />)}
      <rect x="3" y="14" width="54" height="31" rx="4" fill={ghost ? "#fff8" : "#d9a066"} stroke={line} strokeWidth="2.5" strokeDasharray={dash} />
      <line x1="3" x2="57" y1="24" y2="24" stroke={line} strokeWidth="2" strokeDasharray={dash} />
      <text x="30" y="41" textAnchor="middle" fontSize="14" fontWeight="700" fill={ghost ? "#b07a52" : "#5a3a1a"}>
        100
      </text>
    </svg>
  );
}

/** A tied bag of 10 apples; `ghost` draws it dashed. */
export function BagSvg({ size = 40, ghost = false }: { size?: number; ghost?: boolean }) {
  const line = ghost ? "#b07a52" : "#7a5a2e";
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <path
        d="M13 9 L27 9 L25 15 C35 20 38 33 33 39 C27 44 13 44 7 39 C2 33 5 20 15 15 Z"
        fill={ghost ? "#fff8" : "#e9cf94"}
        stroke={line}
        strokeWidth="2.5"
        strokeDasharray={ghost ? "4 3" : undefined}
      />
      <path d="M14 14 Q20 11 26 14" fill="none" stroke={ghost ? "#b07a52" : "#c43f30"} strokeWidth="2.5" />
      <text x="20" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill={ghost ? "#b07a52" : "#5a3a1a"}>
        10
      </text>
    </svg>
  );
}

/** A board with scissors: where a bag is opened. */
export function BoardSvg({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 60 48" aria-hidden="true">
      <rect x="2" y="10" width="56" height="34" rx="8" fill="#e3b77a" stroke="#a0703a" strokeWidth="2.5" />
      <circle cx="18" cy="32" r="6" fill="none" stroke="#6c7bd9" strokeWidth="3" />
      <circle cx="42" cy="32" r="6" fill="none" stroke="#6c7bd9" strokeWidth="3" />
      <path d="M22 28 L38 6 M38 28 L22 6" stroke="#6c7bd9" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
