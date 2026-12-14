// NEW: pictures for the stairs story. Flat shapes, the same ink as the other tiles.
import { motion } from "motion/react";
import { useRef } from "react";

const INK = "#3b2f2f";
const STEP = "#ffd166";
export const HOP_COLOR = "#9bdeac";
export const JUMP_COLOR = "#ffb703";

/** KI-tty's little head: the mark that climbs the stair (KI-tty herself stays in her slot). */
export function CatMarkSvg({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M10 26 L12 6 L26 18 Z" fill="#FFB46B" />
      <path d="M50 26 L48 6 L34 18 Z" fill="#FFB46B" />
      <path d="M14 22 L15 11 L23 18 Z" fill="#FFC9C2" />
      <path d="M46 22 L45 11 L37 18 Z" fill="#FFC9C2" />
      <ellipse cx="30" cy="34" rx="22" ry="20" fill="#FFB46B" stroke="#F08A3C" strokeWidth="2" />
      <circle cx="22" cy="32" r="3.4" fill={INK} />
      <circle cx="38" cy="32" r="3.4" fill={INK} />
      <path d="M27 39 L33 39 L30 42 Z" fill="#FF7F9C" />
      <path d="M30 42 Q26 46 23 43 M30 42 Q34 46 37 43" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Oma's door with a heart. Drawn at (x, y) = its top left corner, 16 x 22. */
function Door({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x} y={y} width="16" height="22" rx="3" fill="#e63946" stroke={INK} strokeWidth="1.5" />
      <path
        d={`M${x + 8} ${y + 13} C${x + 3} ${y + 9} ${x + 4} ${y + 5} ${x + 8} ${y + 7.5} C${x + 12} ${y + 5} ${x + 13} ${y + 9} ${x + 8} ${y + 13} Z`}
        fill="#fff"
      />
      <circle cx={x + 12.5} cy={y + 15} r="1.2" fill={INK} />
    </g>
  );
}

/** A hop card: an arc over one block, the digit 1. */
export function HopCardSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="8" fill={HOP_COLOR} stroke={INK} strokeWidth="2" />
      <rect x="14" y="29" width="12" height="6" rx="1" fill="#fff" opacity="0.7" />
      <path d="M11 32 Q20 17 29 32" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <text x="20" y="15" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>
        1
      </text>
    </svg>
  );
}

/** A jump card: a big arc over two blocks, the digit 2. */
export function JumpCardSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="8" fill={JUMP_COLOR} stroke={INK} strokeWidth="2" />
      <rect x="7" y="29" width="12" height="6" rx="1" fill="#fff" opacity="0.7" />
      <rect x="21" y="29" width="12" height="6" rx="1" fill="#fff" opacity="0.7" />
      <path d="M5 32 Q20 9 35 32" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <text x="20" y="15" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>
        2
      </text>
    </svg>
  );
}

export function CardSvg({ c, size }: { c: number; size: number }) {
  return c === 1 ? <HopCardSvg size={size} /> : <JumpCardSvg size={size} />;
}

const W = 260;
const H = 170;
const FLOOR = 40;
const GROUND = 166;

/** Where the cat stands on step `i` (0 = the floor) of an n-step stair: the middle of the step, its feet on top. */
function catSpot(n: number, i: number): { x: number; y: number } {
  const sw = (W - FLOOR) / (n + 1);
  const sh = Math.min(28, 110 / n);
  if (i === 0) return { x: FLOOR / 2, y: GROUND };
  return { x: FLOOR + (i - 1) * sw + sw / 2, y: GROUND - i * sh };
}

/**
 * A stair of n steps (up to 10) rising left to right, Oma's door on the wide top landing, and the cat mark
 * on step `at`. The cat arcs up on each card; back down (undo, a pinned route) it fades. Calm: it only fades.
 */
export function StairSvg({ n, at, calm, width = W }: { n: number; at: number; calm: boolean; width?: number }) {
  const sw = (W - FLOOR) / (n + 1);
  const sh = Math.min(28, 110 / n);
  // The last move, worked out once per change of step: a re-render for anything else must neither arc
  // again nor fade, and a repeated render (StrictMode) finds the same move.
  const move = useRef({ n, at, fromAt: at, up: false });
  if (move.current.at !== at || move.current.n !== n) {
    const same = move.current.n === n;
    move.current = { n, at, fromAt: same ? move.current.at : 0, up: same && at > move.current.at && !calm };
  }
  const from = catSpot(n, Math.min(move.current.fromAt, n));
  const to = catSpot(n, at);
  const up = move.current.up && !calm;
  const top = GROUND - n * sh;
  return (
    <svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect x="0" y={GROUND} width={W} height={H - GROUND} fill="#d9c7a5" />
      {Array.from({ length: n }, (_, k) => {
        const i = k + 1;
        const x = FLOOR + (i - 1) * sw;
        return <rect key={i} x={x} y={GROUND - i * sh} width={W - x} height={i * sh} fill={STEP} stroke={INK} strokeWidth="1.5" />;
      })}
      <Door x={FLOOR + (n - 1) * sw + sw * 1.5 - 4} y={top - 22} />
      {up ? (
        <motion.g
          key={`up-${n}`}
          initial={{ x: from.x - 16, y: from.y - 30 }}
          animate={{ x: [from.x - 16, (from.x + to.x) / 2 - 16, to.x - 16], y: [from.y - 30, Math.min(from.y, to.y) - 58, to.y - 30] }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <CatMarkSvg size={32} />
        </motion.g>
      ) : (
        <motion.g key={`at-${n}-${at}`} initial={{ opacity: 0, x: to.x - 16, y: to.y - 30 }} animate={{ opacity: 1, x: to.x - 16, y: to.y - 30 }} transition={{ duration: 0.3 }}>
          <CatMarkSvg size={32} />
        </motion.g>
      )}
    </svg>
  );
}

/** The tile: four steps of 20 px, Oma's door on the landing, the cat mark on step 2. */
export function StairsIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      {[1, 2, 3, 4].map((i) => {
        const x = 17 + (i - 1) * 15;
        return <rect key={i} x={x} y={105 - 20 * i} width={92 - x} height={20 * i} fill={STEP} stroke={INK} strokeWidth="2" />;
      })}
      <Door x={70} y={3} />
      <g transform="translate(31.5 49)">
        <CatMarkSvg size={16} />
      </g>
    </svg>
  );
}

/** Papa's garden path of 6 fields: short, long, short, long. */
export function PathSvg({ size = 200 }: { size?: number }) {
  const parts = [1, 2, 1, 2];
  let x = 4;
  return (
    <svg width={size} height={size * 0.3} viewBox="0 0 200 60" aria-hidden="true">
      <rect x="0" y="10" width="200" height="40" rx="8" fill="#8fd18f" />
      {parts.map((p, i) => {
        const w = p * 32 - 4;
        const r = <rect key={i} x={x} y="16" width={w} height="28" rx="4" fill={p === 1 ? "#c9c4bc" : "#a39c90"} stroke={INK} strokeWidth="1.5" />;
        x += p * 32;
        return r;
      })}
    </svg>
  );
}

/** Opa's drum and a row of short and long tones. */
export function DrumSvg({ size = 200 }: { size?: number }) {
  const parts = [1, 2, 1, 1, 2];
  let x = 70;
  return (
    <svg width={size} height={size * 0.35} viewBox="0 0 200 70" aria-hidden="true">
      <ellipse cx="32" cy="26" rx="26" ry="9" fill="#ffd166" stroke={INK} strokeWidth="2" />
      <path d="M6 26 L6 54 Q32 66 58 54 L58 26" fill="#e63946" stroke={INK} strokeWidth="2" />
      <path d="M10 32 L22 54 L34 32 L46 54 L56 34" stroke="#fff" strokeWidth="2" fill="none" />
      <line x1="40" y1="6" x2="30" y2="22" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {parts.map((p, i) => {
        const w = p * 16 - 4;
        const r = <rect key={i} x={x} y="30" width={w} height="12" rx="6" fill={p === 1 ? "#6c7bd9" : "#2ec4b6"} />;
        x += p * 16 + 2;
        return r;
      })}
    </svg>
  );
}

/** Mama's scarf with narrow and wide stripes. */
export function ScarfSvg({ size = 200 }: { size?: number }) {
  const parts = [1, 2, 1, 1, 2, 1];
  let x = 20;
  return (
    <svg width={size} height={size * 0.3} viewBox="0 0 200 60" aria-hidden="true">
      <rect x="20" y="14" width="160" height="32" rx="4" fill="#fff1df" stroke={INK} strokeWidth="1.5" />
      {parts.map((p, i) => {
        const w = p * 10;
        const r = <rect key={i} x={x} y="14" width={w} height="32" fill={i % 2 === 0 ? "#ff7a6b" : "#c77ddb"} />;
        x += w + 10;
        return r;
      })}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1="20" y1={18 + i * 8} x2="8" y2={18 + i * 8} stroke="#ff7a6b" strokeWidth="2" />
          <line x1="180" y1={18 + i * 8} x2="192" y2={18 + i * 8} stroke="#ff7a6b" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

/** A pine cone with its scales in spirals. */
export function PineConeSvg({ size = 90 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden="true">
      <ellipse cx="45" cy="48" rx="26" ry="36" fill="#a0612b" stroke={INK} strokeWidth="2" />
      {[-24, -12, 0, 12, 24].map((d) => (
        <path key={`a${d}`} d={`M${45 + d - 18} 20 Q45 48 ${45 + d + 14} 82`} stroke="#6b3d16" strokeWidth="1.6" fill="none" />
      ))}
      {[-24, -12, 0, 12, 24].map((d) => (
        <path key={`b${d}`} d={`M${45 + d + 18} 20 Q45 48 ${45 + d - 14} 82`} stroke="#d08a4b" strokeWidth="1.6" fill="none" />
      ))}
      <rect x="40" y="6" width="10" height="8" rx="2" fill="#5a7d2b" />
    </svg>
  );
}

/** A sunflower: seeds in spirals, yellow petals. */
export function SunflowerSvg({ size = 90 }: { size?: number }) {
  const seeds = Array.from({ length: 60 }, (_, i) => {
    const a = i * 2.39996;
    const r = 2.6 * Math.sqrt(i);
    return { x: 45 + r * Math.cos(a), y: 45 + r * Math.sin(a) };
  });
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cx="45" cy="14" rx="7" ry="14" fill="#ffd23f" stroke="#e0a800" strokeWidth="1" transform={`rotate(${i * 22.5} 45 45)`} />
      ))}
      <circle cx="45" cy="45" r="22" fill="#6b3d16" />
      {seeds.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r="1.5" fill="#d08a4b" />
      ))}
    </svg>
  );
}

/** Papa's cellar stair, drawn small: many steps going down into the dark. */
export function CellarStairSvg({ n }: { n: number }) {
  const sw = 140 / n;
  const sh = 80 / n;
  return (
    <svg width={160} height={100} viewBox="0 0 160 100" aria-hidden="true">
      <rect x="0" y="0" width="160" height="100" rx="10" fill="#5b4a6b" />
      {Array.from({ length: n }, (_, k) => (
        <rect key={k} x={10 + k * sw} y={10 + k * sh} width={sw} height={90 - k * sh} fill={STEP} stroke={INK} strokeWidth="1" />
      ))}
      <circle cx="148" cy="14" r="6" fill="#fff3b0" />
    </svg>
  );
}
