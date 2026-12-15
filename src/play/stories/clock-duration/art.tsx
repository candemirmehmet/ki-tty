// Pictures of the story: the tile, the cake, the train, the scene cards and the use pictures.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { GOLD, HAND_INK, MountainIcon, Person, polar, useKitty, wedgePath } from "../../kit/index.ts";

/** Part colours: to the full hour, whole hours (two shades, alternating), the rest; amber for the cake's fives. */
export const CORAL = "#FF7A6B";
export const TEAL = "#2EC4B6";
export const TEAL_DARK = "#1E9E92";
export const VIOLET = "#6C7BD9";
export const AMBER = "#FFB84D";
export const INK = "#3B3A55";

/** The tile: a clock with a coral and a violet slice of passed time and a small train at the rim. */
export function ClockDurationIcon({ size = 90 }: { size?: number }) {
  const c = 50;
  const r = 40;
  const tick = (i: number) => {
    const a = polar(c, c, r - 5, i * 30);
    return <circle key={i} cx={a.x} cy={a.y} r={i % 3 === 0 ? 0 : 1.8} fill="#4A2E1F" />;
  };
  const num = (n: number, deg: number) => {
    const p = polar(c, c, r - 8, deg);
    return (
      <text key={n} x={p.x} y={p.y} dy="0.36em" textAnchor="middle" fontSize={10} fontWeight={800} fill="#4A2E1F">
        {n}
      </text>
    );
  };
  const long = polar(c, c, 34, 90);
  const short = polar(c, c, 20, 128);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={c} cy={c + 2} r={r + 4} fill="#0000001a" />
      <circle cx={c} cy={c} r={r + 4} fill="#5B3A29" />
      <circle cx={c} cy={c} r={r} fill="#FFF8EC" />
      <path d={wedgePath(c, c, 0, r - 2, 240, 359)} fill={CORAL} fillOpacity={0.6} />
      <path d={wedgePath(c, c, 0, r - 2, 361, 450)} fill={VIOLET} fillOpacity={0.6} />
      {Array.from({ length: 12 }, (_, i) => tick(i))}
      {num(12, 0)}
      {num(3, 90)}
      {num(6, 180)}
      {num(9, 270)}
      <line x1={c} y1={c} x2={short.x} y2={short.y} stroke={HAND_INK.short} strokeWidth={5} strokeLinecap="round" />
      <line x1={c} y1={c} x2={long.x} y2={long.y} stroke={HAND_INK.long} strokeWidth={3} strokeLinecap="round" />
      <circle cx={long.x} cy={long.y} r={3.6} fill={HAND_INK.long} stroke="#fff" strokeWidth={1.2} />
      <circle cx={c} cy={c} r={3.4} fill="#5B3A29" />
      <g transform="translate(60 78)">
        <rect x={0} y={0} width={34} height={14} rx={4} fill="#E2453C" />
        <rect x={4} y={3} width={8} height={6} rx={1.5} fill="#FFE9A8" />
        <rect x={15} y={3} width={8} height={6} rx={1.5} fill="#ffffffaa" />
        <circle cx={8} cy={15} r={3} fill={INK} />
        <circle cx={26} cy={15} r={3} fill={INK} />
      </g>
    </svg>
  );
}

/** An apple cake. */
export function CakeSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx={20} cy={31} rx={18} ry={5} fill="#E8D9C2" />
      <path d="M4 18 Q4 14 20 14 Q36 14 36 18 L36 28 Q36 32 20 32 Q4 32 4 28 Z" fill="#D9973F" />
      <ellipse cx={20} cy={18} rx={16} ry={4.5} fill="#F2C46D" />
      {[9, 16, 23, 30].map((x) => (
        <path key={x} d={`M${x - 3} 18 Q${x} 14 ${x + 3} 18`} fill="none" stroke="#B5452F" strokeWidth={1.6} strokeLinecap="round" />
      ))}
      <path d="M20 4 Q22 8 20 11" stroke="#9AD66B" strokeWidth={2} fill="none" strokeLinecap="round" />
      <circle cx={20} cy={11} r={2.6} fill="#E2453C" />
    </svg>
  );
}

/** A red train with three windows, 72 x 40 at w 72. */
export function TrainSvg({ w = 72 }: { w?: number }) {
  return (
    <svg width={w} height={(w * 40) / 72} viewBox="0 0 72 40" aria-hidden="true">
      <path d="M4 8 Q4 4 8 4 L58 4 Q68 4 70 16 L70 30 L4 30 Z" fill="#E2453C" />
      <rect x={4} y={22} width={66} height={5} fill="#FFFFFF" fillOpacity={0.85} />
      <rect x={9} y={9} width={11} height={9} rx={2} fill="#FFE9A8" />
      <rect x={24} y={9} width={11} height={9} rx={2} fill="#CFE8FF" />
      <rect x={39} y={9} width={11} height={9} rx={2} fill="#CFE8FF" />
      <path d="M56 9 L62 9 Q66 10 67 18 L56 18 Z" fill="#CFE8FF" />
      {[14, 30, 46, 60].map((x) => (
        <circle key={x} cx={x} cy={33} r={5} fill={INK} stroke="#9C9AB8" strokeWidth={1.5} />
      ))}
    </svg>
  );
}

/** An oven with the cake behind its glass; the oven light glows warmly (static). */
export function OvenSvg({ size = 130 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 130 130" aria-hidden="true">
      <rect x={8} y={8} width={114} height={116} rx={12} fill="#ECEFF4" stroke="#9AA3B5" strokeWidth={3} />
      <rect x={8} y={8} width={114} height={22} rx={10} fill="#D5DAE3" />
      {[30, 52, 74, 96].map((x) => (
        <circle key={x} cx={x} cy={19} r={5} fill="#7A8296" />
      ))}
      <rect x={20} y={42} width={90} height={68} rx={8} fill="#3A2A22" />
      <rect x={24} y={46} width={82} height={60} rx={6} fill="#FFB347" fillOpacity={0.45} />
      <circle cx={65} cy={58} r={24} fill="#FFD27A" fillOpacity={0.35} />
      <g transform="translate(45 70)">
        <CakeSvg size={40} />
      </g>
      <rect x={30} y={34} width={70} height={5} rx={2.5} fill="#7A8296" />
    </svg>
  );
}

/** A white scene card, 300 x 164. */
export function SceneCard({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="cd-scene" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </div>
  );
}

export function OvenScene() {
  return (
    <SceneCard>
      <Person who="babaanne" size={96} />
      <OvenSvg size={130} />
    </SceneCard>
  );
}

/** The train with a long trail of 19 gold dots, one for each five minutes of the trip. */
export function TrainPreview() {
  const { calm } = useKitty();
  return (
    <SceneCard>
      <div className="cd-preview">
        <TrainSvg w={92} />
        <div className="cd-dots">
          {Array.from({ length: 19 }, (_, i) => (
            <motion.span
              key={i}
              className="cd-dot"
              style={{ background: GOLD }}
              initial={calm ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={calm ? { duration: 0 } : { delay: i * 0.04, type: "spring", stiffness: 400, damping: 18 }}
            />
          ))}
        </div>
      </div>
    </SceneCard>
  );
}

/** The train at the platform, Mama waving at the window. */
export function TrainTicket() {
  return (
    <SceneCard>
      <div className="cd-platform">
        <div className="cd-platform-train">
          <TrainSvg w={150} />
          <div className="cd-platform-mama">
            <Person who="mama" size={40} />
          </div>
        </div>
        <div className="cd-platform-floor" />
      </div>
    </SceneCard>
  );
}

/** Opa's station on the rails: a small roof over him. */
export function StationIcon({ wave = false }: { wave?: boolean }) {
  const { calm } = useKitty();
  return (
    <span className="cd-station" aria-hidden="true">
      <svg width={40} height={14} viewBox="0 0 40 14">
        <path d="M2 13 L20 2 L38 13 Z" fill="#B5452F" />
      </svg>
      <motion.span
        style={{ display: "block", transformOrigin: "50% 90%" }}
        animate={wave && !calm ? { rotate: [0, -10, 10, -10, 10, 0] } : { rotate: 0 }}
        transition={{ duration: 0.9 }}
      >
        <Person who="dede" size={30} />
      </motion.span>
    </span>
  );
}

function Bike({ w = 120 }: { w?: number }) {
  return (
    <svg width={w} height={(w * 70) / 120} viewBox="0 0 120 70" aria-hidden="true">
      <circle cx={26} cy={48} r={18} fill="none" stroke={INK} strokeWidth={5} />
      <circle cx={94} cy={48} r={18} fill="none" stroke={INK} strokeWidth={5} />
      <path d="M26 48 L50 22 L80 22 L94 48 M50 22 L60 48 L80 22 M60 48 L26 48" fill="none" stroke={TEAL} strokeWidth={5} strokeLinejoin="round" />
      <path d="M44 16 L56 16 M80 22 L76 10 L86 10" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function BikeScene() {
  return (
    <SceneCard>
      <div className="cd-stack">
        <Person who="papa" size={64} />
        <div className="cd-stack-under">
          <Bike w={130} />
        </div>
      </div>
    </SceneCard>
  );
}

export function SwimScene() {
  return (
    <SceneCard>
      <div className="cd-pool">
        <div className="cd-pool-person">
          <Person who="mama" size={72} />
        </div>
        <svg className="cd-pool-water" width={280} height={70} viewBox="0 0 280 70" aria-hidden="true">
          <rect x={0} y={10} width={280} height={60} rx={14} fill="#6EC6F0" />
          {[22, 40].map((y) => (
            <path key={y} d={`M10 ${y} q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          ))}
        </svg>
      </div>
    </SceneCard>
  );
}

export function LakeScene() {
  return (
    <SceneCard>
      <div className="cd-lake">
        <svg className="cd-lake-water" width={290} height={150} viewBox="0 0 290 150" aria-hidden="true">
          <ellipse cx={190} cy={118} rx={100} ry={26} fill="#6EC6F0" />
          <path d="M104 40 Q170 20 214 96" fill="none" stroke="#7A5A3A" strokeWidth={3} />
          <line x1={214} y1={96} x2={214} y2={118} stroke="#3B3A55" strokeWidth={1.5} />
          <circle cx={214} cy={118} r={4} fill="#E2453C" />
        </svg>
        <div className="cd-lake-person">
          <Person who="dede" size={80} />
        </div>
      </div>
    </SceneCard>
  );
}

export function HikeScene() {
  return (
    <SceneCard>
      <div className="cd-hike">
        <span className="cd-hike-mountain">
          <MountainIcon size={130} />
        </span>
        <div className="cd-hike-person">
          <Person who="babaanne" size={80} />
          <svg width={14} height={86} viewBox="0 0 14 86" aria-hidden="true">
            <line x1={7} y1={2} x2={7} y2={84} stroke="#7A5A3A" strokeWidth={5} strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </SceneCard>
  );
}

/** The goal flag on the rim, 28 px, with an optional small picture. */
export function GoalFlag({ icon, gold = false }: { icon?: ReactNode; gold?: boolean }) {
  return (
    <span className="cd-goal" data-gold={gold || undefined}>
      <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
        <line x1={6} y1={3} x2={6} y2={26} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <path d="M7 4 L24 9 L7 15 Z" fill="#E2453C" />
      </svg>
      {icon && <span className="cd-goal-icon">{icon}</span>}
    </span>
  );
}

/** A tiny three-colour bar: the trick on every use picture. */
export function ThreeBar() {
  return (
    <span className="cd-threebar" aria-hidden="true">
      <span style={{ background: CORAL, flex: 1 }} />
      <span style={{ background: TEAL, flex: 2 }} />
      <span style={{ background: VIOLET, flex: 1 }} />
    </span>
  );
}

function FilmSvg() {
  return (
    <svg width={96} height={80} viewBox="0 0 96 80" aria-hidden="true">
      <rect x={4} y={6} width={88} height={56} rx={6} fill={INK} />
      <rect x={10} y={12} width={76} height={44} rx={3} fill="#8EC5F5" />
      <circle cx={34} cy={30} r={8} fill="#FFD866" />
      <path d="M10 56 L36 36 L54 50 L66 40 L86 56 Z" fill="#9BDEAC" />
      {[18, 34, 50, 66, 82].map((x) => (
        <circle key={x} cx={x} cy={72} r={5} fill="#C9B6F0" />
      ))}
    </svg>
  );
}

function SchoolSvg() {
  return (
    <svg width={96} height={86} viewBox="0 0 96 86" aria-hidden="true">
      <path d="M8 34 L48 8 L88 34 Z" fill="#B5452F" />
      <rect x={14} y={34} width={68} height={48} fill="#FFD9A8" />
      <circle cx={48} cy={26} r={9} fill="#FFF8EC" stroke="#5B3A29" strokeWidth={2} />
      <line x1={48} y1={26} x2={48} y2={20} stroke={HAND_INK.long} strokeWidth={2} strokeLinecap="round" />
      <line x1={48} y1={26} x2={52} y2={26} stroke={HAND_INK.short} strokeWidth={2.4} strokeLinecap="round" />
      <rect x={40} y={56} width={16} height={26} fill="#7A5038" />
      <rect x={20} y={44} width={14} height={12} fill="#CFE8FF" />
      <rect x={62} y={44} width={14} height={12} fill="#CFE8FF" />
    </svg>
  );
}

export function UsePic({ kind }: { kind: "train" | "oven" | "film" | "school" }) {
  const pic = kind === "train" ? <TrainSvg w={100} /> : kind === "oven" ? <OvenSvg size={84} /> : kind === "film" ? <FilmSvg /> : <SchoolSvg />;
  return (
    <span className="cd-use-pic">
      {pic}
      <ThreeBar />
    </span>
  );
}
