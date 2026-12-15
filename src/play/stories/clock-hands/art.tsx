// Pictures of the clock-hands story: Opa's cuckoo clock, the bird, the name-card creatures, Oma's cake,
// the reading glasses and the tile. All static unless a prop says otherwise; motion has a calm pose.
import { motion } from "motion/react";
import { HAND_INK, polar } from "../../kit/index.ts";

const WOOD = "#9A6239";
const WOOD_DARK = "#6E4124";
const ROOF = "#4A2E1F";
const LEAF = "#7FA35B";

/** The wooden house behind the dial. The dial itself is the kit ClockFace, placed over it. */
export function HouseArt({ w, h, cx, cy, r, doorY, door }: { w: number; h: number; cx: number; cy: number; r: number; doorY: number; door: number }) {
  const roofBase = cy - r * 0.78;
  const bodyTop = roofBase - 14;
  const bodyBottom = h - 16;
  return (
    <svg className="clock-hands-house-svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect x={10} y={bodyTop} width={w - 20} height={bodyBottom - bodyTop} rx={18} fill={WOOD} />
      <rect x={22} y={bodyTop + 12} width={w - 44} height={bodyBottom - bodyTop - 24} rx={12} fill="none" stroke={WOOD_DARK} strokeWidth={3} strokeDasharray="10 6" />
      {/* carved leaves in the four corners */}
      {[
        [34, bodyBottom - 34, 1],
        [w - 34, bodyBottom - 34, -1],
        [34, bodyTop + 40, 1],
        [w - 34, bodyTop + 40, -1],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s} 1)`}>
          <path d="M0 0 C10 -18 26 -18 30 -8 C20 -8 10 -4 0 0 Z" fill={LEAF} />
          <path d="M0 0 C6 14 20 18 28 10 C18 8 8 6 0 0 Z" fill="#6A8E48" />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={r + 12} fill={WOOD_DARK} />
      <path d={`M2 ${roofBase + 10} L${w / 2} 0 L${w - 2} ${roofBase + 10} Z`} fill={ROOF} />
      <path d={`M18 ${roofBase + 2} L${w / 2} 12 L${w - 18} ${roofBase + 2}`} fill="none" stroke="#6B4630" strokeWidth={4} />
      <rect x={cx - door / 2 - 5} y={doorY - door / 2 - 5} width={door + 10} height={door + 10} rx={8} fill={WOOD_DARK} />
      <rect x={cx - door / 2} y={doorY - door / 2} width={door} height={door} rx={6} fill="#2B1A10" />
      {/* the two pinecone weights at the bottom corners */}
      <Pinecone x={30} y={h - 40} />
      <Pinecone x={w - 30} y={h - 40} />
    </svg>
  );
}

function Pinecone({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={18} rx={12} ry={18} fill="#7A4A26" />
      {[6, 14, 22, 30].map((yy) => (
        <path key={yy} d={`M-10 ${yy} Q0 ${yy + 6} 10 ${yy}`} fill="none" stroke="#5A3418" strokeWidth={2.5} />
      ))}
    </g>
  );
}

/** The door shutter, swung open, drawn over the dark door when the bird is out. */
export function OpenShutter({ size }: { size: number }) {
  return (
    <svg width={size * 0.5} height={size} viewBox="0 0 24 48" aria-hidden="true">
      <path d="M0 2 L20 8 L20 40 L0 46 Z" fill={WOOD} stroke={WOOD_DARK} strokeWidth={2} />
    </svg>
  );
}

/** The cuckoo, peeking out of its door. */
export function BirdSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx={20} cy={24} rx={13} ry={11} fill="#C98B3D" />
      <circle cx={24} cy={14} r={9} fill="#D9A050" />
      <path d="M31 13 L39 15 L31 17 Z" fill="#F2B632" />
      <circle cx={26} cy={12} r={2} fill="#2B1D12" />
      <path d="M10 22 Q4 18 2 24 Q8 28 12 27 Z" fill="#A86E2A" />
      <path d="M14 24 Q20 30 26 25" fill="none" stroke="#A86E2A" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

/** Oma's round cake on a plate. */
export function CakeSvg({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 80 64" aria-hidden="true">
      <ellipse cx={40} cy={56} rx={38} ry={7} fill="#E8E2DA" stroke="#C9BFB2" strokeWidth={2} />
      <path d="M10 30 L10 50 Q40 60 70 50 L70 30 Z" fill="#E7A867" />
      <ellipse cx={40} cy={30} rx={30} ry={9} fill="#FBE3EC" />
      <path d="M10 30 Q14 40 18 32 Q22 40 26 33 Q30 41 34 34 Q38 41 42 34 Q46 41 50 34 Q54 40 58 33 Q62 40 66 32 Q68 38 70 30" fill="#FBE3EC" />
      {[24, 40, 56].map((x) => (
        <circle key={x} cx={x} cy={27} r={3.5} fill="#E0434F" />
      ))}
    </svg>
  );
}

/** Opa's small brass key for winding the clock. */
export function KeySvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 44 26" aria-hidden="true">
      <circle cx={10} cy={13} r={8} fill="none" stroke="#C9A227" strokeWidth={4} />
      <rect x={17} y={11} width={24} height={4} rx={2} fill="#C9A227" />
      <rect x={34} y={15} width={4} height={6} fill="#C9A227" />
      <rect x={28} y={15} width={3} height={5} fill="#C9A227" />
    </svg>
  );
}

/** KI-tty's reading glasses for the claim. */
export function GlassesSvg() {
  return (
    <svg width={64} height={26} viewBox="0 0 64 26" aria-hidden="true">
      <circle cx={16} cy={14} r={10} fill="#ffffff88" stroke="#3B2A1E" strokeWidth={3} />
      <circle cx={48} cy={14} r={10} fill="#ffffff88" stroke="#3B2A1E" strokeWidth={3} />
      <path d="M26 13 Q32 8 38 13" fill="none" stroke="#3B2A1E" strokeWidth={3} />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------
/** The icon of the turn-back button: the round arrow, running the other way. */
export function BackTurnIcon({ px = 63 }: { px?: number }) {
  const a = polar(24, 24, 18, 335);
  const b = polar(24, 24, 18, 40);
  const tip = polar(24, 24, 18, 20);
  const l = polar(24, 24, 13, 42);
  const r = polar(24, 24, 23, 42);
  return (
    <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden="true">
      <path d={`M${a.x} ${a.y}A18 18 0 1 0 ${b.x} ${b.y}`} fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M${l.x} ${l.y}L${tip.x} ${tip.y}L${r.x} ${r.y}Z`} fill="#fff" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------------------------------
// Name-card creatures. Each takes `moving` (the speed lines) and `calm`: calm shows a still second pose.
// The motion plays a short while and then rests, so nothing loops beside the clock.

/** German hook for the short hand: a snail that inches along it. */
export function Snail({ x, y, moving, calm }: { x: number; y: number; moving: boolean; calm: boolean }) {
  const pose = moving && calm ? 8 : 0;
  return (
    <g transform={`translate(${x + pose} ${y})`}>
      <motion.g animate={moving && !calm ? { x: 8 } : { x: 0 }} transition={moving && !calm ? { duration: 3, ease: "easeInOut" } : { duration: 0 }}>
        <path d="M-16 12 Q-16 2 0 4 L16 8 Q20 12 14 14 Z" fill="#E9C98A" />
        <circle cx={-4} cy={0} r={11} fill="#B06A3B" />
        <path d="M-4 0 m-6 0 a6 6 0 1 1 6 6 a3 3 0 1 1 -3 -3" fill="none" stroke="#7A4022" strokeWidth={2} />
        <line x1={14} y1={8} x2={18} y2={-2} stroke="#8C6A3A" strokeWidth={2} />
        <circle cx={18} cy={-3} r={2} fill="#2B1D12" />
      </motion.g>
    </g>
  );
}

/** Turkish hook for the short hand: a round, friendly scorpion whose tail curls like the hand's tip. */
export function Scorpion({ x, y, moving, calm, size = 1 }: { x: number; y: number; moving: boolean; calm: boolean; size?: number }) {
  const pose = moving && calm ? 20 : 0;
  return (
    <g transform={`translate(${x + pose} ${y}) scale(${size})`}>
      <motion.g animate={moving && !calm ? { x: 20 } : { x: 0 }} transition={moving && !calm ? { duration: 2, ease: "easeInOut" } : { duration: 0 }}>
        <path d="M-14 2 Q-24 -2 -24 -12 Q-24 -20 -16 -20 Q-12 -20 -12 -15" fill="none" stroke={HAND_INK.short} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={0} cy={4} rx={14} ry={9} fill="#D9704F" />
        {[-8, -2, 4].map((lx) => (
          <path key={lx} d={`M${lx} 10 l-3 6 M${lx + 2} 10 l3 6`} stroke="#8E3E26" strokeWidth={2} strokeLinecap="round" />
        ))}
        <path d="M12 0 q8 -6 12 -2 q-4 2 -8 4 M12 8 q8 4 12 0 q-4 -2 -8 -2" fill="#D9704F" stroke="#8E3E26" strokeWidth={1.5} />
        <circle cx={8} cy={1} r={1.8} fill="#2B1D12" />
        <circle cx={3} cy={1} r={1.8} fill="#2B1D12" />
        <path d="M3 6 Q6 8 9 6" fill="none" stroke="#2B1D12" strokeWidth={1.4} strokeLinecap="round" />
      </motion.g>
    </g>
  );
}

/** Turkish hook for the long hand: a rooftop wind vane whose flag repeats the flag on the hand. */
export function Vane({ x, y, moving, calm }: { x: number; y: number; moving: boolean; calm: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-16 34 L0 22 L16 34 Z" fill={ROOF} />
      <line x1={0} y1={22} x2={0} y2={-20} stroke="#5B3A29" strokeWidth={3} />
      <motion.g
        animate={moving && !calm ? { scaleX: [1, -1, 1] } : { scaleX: moving && calm ? -1 : 1 }}
        transition={moving && !calm ? { repeat: 2, duration: 0.9, ease: "linear" } : { duration: 0 }}
      >
        <line x1={-22} y1={-12} x2={22} y2={-12} stroke={HAND_INK.long} strokeWidth={3} strokeLinecap="round" />
        <path d="M22 -12 l-7 -5 l0 10 Z" fill={HAND_INK.long} />
        <path d="M-20 -12 Q-10 -22 -6 -12 Z" fill={HAND_INK.long} />
      </motion.g>
      <circle cx={0} cy={-20} r={3} fill="#C9A227" />
    </g>
  );
}

/** German hook for the long hand: the arc of minute marks its tip runs along, lit up. */
export function TickArc({ cx, cy, r, moving, calm }: { cx: number; cy: number; r: number; moving: boolean; calm: boolean }) {
  const marks = Array.from({ length: 9 }, (_, i) => 78 + i * 3);
  return (
    <g>
      {marks.map((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const x1 = cx + (r - 8) * Math.sin(a);
        const y1 = cy - (r - 8) * Math.cos(a);
        const x2 = cx + (r + 4) * Math.sin(a);
        const y2 = cy - (r + 4) * Math.cos(a);
        return (
          <motion.line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#F5C542"
            strokeWidth={4}
            strokeLinecap="round"
            initial={{ opacity: 1 }}
            animate={moving && !calm ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
            transition={moving && !calm ? { repeat: 2, duration: 1.2, delay: i * 0.12 } : { duration: 0 }}
          />
        );
      })}
    </g>
  );
}

/** The story tile: Opa's cuckoo clock at three o'clock, the bird looking out, a little scorpion on the short hand. */
export function CuckooClockIcon({ size = 110 }: { size?: number }) {
  const cx = 55;
  const cy = 70;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 110 126" aria-hidden="true">
      <rect x={14} y={34} width={82} height={78} rx={10} fill={WOOD} />
      <path d="M4 44 L55 4 L106 44 Z" fill={ROOF} />
      <rect x={45} y={18} width={20} height={20} rx={3} fill="#2B1A10" />
      <g transform="translate(46 16) scale(0.5)">
        <ellipse cx={20} cy={24} rx={13} ry={11} fill="#C98B3D" />
        <circle cx={24} cy={14} r={9} fill="#D9A050" />
        <path d="M31 13 L39 15 L31 17 Z" fill="#F2B632" />
        <circle cx={26} cy={12} r={2} fill="#2B1D12" />
      </g>
      <circle cx={cx} cy={cy} r={33} fill={WOOD_DARK} />
      <circle cx={cx} cy={cy} r={29} fill="#FFF8EC" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <circle key={i} cx={cx + 24 * Math.sin(a)} cy={cy - 24 * Math.cos(a)} r={i % 3 === 0 ? 2.6 : 1.6} fill="#4A2E1F" />;
      })}
      <line x1={cx} y1={cy} x2={cx + 15} y2={cy} stroke={HAND_INK.short} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${cx + 15} ${cy} q3 -4 5 0 q0 3 -3 3`} fill="none" stroke={HAND_INK.short} strokeWidth={2} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={cx} y2={cy - 25} stroke={HAND_INK.long} strokeWidth={3} strokeLinecap="round" />
      <path d={`M${cx} ${cy - 21} q5 1 4 5 l-4 -1 Z`} fill={HAND_INK.long} />
      <circle cx={cx} cy={cy} r={3} fill={ROOF} />
      <g transform={`translate(${cx + 9} ${cy - 6}) scale(0.45)`}>
        <ellipse cx={0} cy={4} rx={14} ry={9} fill="#D9704F" />
        <path d="M-14 2 Q-24 -2 -24 -12 Q-24 -20 -16 -20" fill="none" stroke="#8E3E26" strokeWidth={4} strokeLinecap="round" />
        <circle cx={6} cy={1} r={2} fill="#2B1D12" />
      </g>
      <line x1={34} y1={112} x2={34} y2={118} stroke="#5A3418" strokeWidth={2} />
      <line x1={76} y1={112} x2={76} y2={118} stroke="#5A3418" strokeWidth={2} />
      <ellipse cx={34} cy={121} rx={5} ry={5} fill="#7A4A26" />
      <ellipse cx={76} cy={121} rx={5} ry={5} fill="#7A4A26" />
    </svg>
  );
}
