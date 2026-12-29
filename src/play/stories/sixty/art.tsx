// Story pictures. Static unless a prop says otherwise; every motion has a calm variant.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { GOLD, HAND_INK, at, calmMotion, polar, wedgePath } from "../../kit/index.ts";

const RIM = "#5B3A29";
const FACE = "#FFF8EC";
const INK = "#2B1D12";
const SKIN = "#F2C9A0";

/** The tile: a 60 dial shared 20 | 20 | 20 in the family colours, three hands, a gold 60. */
export function SixtyIcon({ size = 110 }: { size?: number }) {
  const c = 50;
  const parts = ["#2EC4B6", "#FF7A6B", "#6C7BD9"];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={c} cy={c + 1.5} r={47} fill="#0000001f" />
      <circle cx={c} cy={c} r={47} fill={RIM} />
      <circle cx={c} cy={c} r={43} fill={FACE} />
      {parts.map((col, i) => (
        <path key={col} d={wedgePath(c, c, 0, 41, i * 120, (i + 1) * 120)} fill={col} fillOpacity={0.4} stroke={col} strokeWidth={1} />
      ))}
      {Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        const a = polar(c, c, major ? 36 : 39, i * 6);
        const b = polar(c, c, 42, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={major ? RIM : "#CDBFAE"} strokeWidth={major ? 1.6 : 0.8} strokeLinecap="round" />;
      })}
      {parts.map((col, i) => {
        const p = polar(c, c, 24, i * 120 + 60);
        return (
          <g key={`b${col}`}>
            <circle cx={p.x} cy={p.y} r={7.5} fill="#fff" stroke={col} strokeWidth={1.5} />
            <text x={p.x} y={p.y} dy="0.35em" textAnchor="middle" fontSize={8} fontWeight={800} fill={INK}>
              20
            </text>
          </g>
        );
      })}
      <line x1={c} y1={c} x2={polar(c, c, 22, 120).x} y2={polar(c, c, 22, 120).y} stroke={HAND_INK.short} strokeWidth={5} strokeLinecap="round" />
      <line x1={c} y1={c} x2={c} y2={c - 36} stroke={HAND_INK.long} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={polar(c, c, -7, 240).x} y1={polar(c, c, -7, 240).y} x2={polar(c, c, 38, 240).x} y2={polar(c, c, 38, 240).y} stroke={HAND_INK.second} strokeWidth={1.4} strokeLinecap="round" />
      <circle cx={c} cy={c} r={3.5} fill={RIM} />
      <circle cx={84} cy={84} r={14} fill={GOLD} stroke="#fff" strokeWidth={2} />
      <text x={84} y={84} dy="0.36em" textAnchor="middle" fontSize={12} fontWeight={900} fill={INK}>
        60
      </text>
    </svg>
  );
}

/** Her own little portrait for practice ("du"), the same size as the kit Person. */
export function KidSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 64 72" aria-hidden="true">
      <path d="M13 36 C10 16 22 9 32 9 C42 9 54 16 51 36 Z" fill="#7A4A26" />
      <ellipse cx="32" cy="70" rx="25" ry="17" fill="#9AD66B" />
      <rect x="27" y="44" width="10" height="9" fill={SKIN} />
      <circle cx="32" cy="31" r="16" fill={SKIN} />
      <path d="M16 28 C18 16 28 13 36 15 C44 17 48 22 48 28 C40 22 28 20 16 28 Z" fill="#7A4A26" />
      <circle cx="13" cy="30" r="5" fill="#7A4A26" />
      <circle cx="51" cy="30" r="5" fill="#7A4A26" />
      <circle cx="26" cy="31" r="1.9" fill={INK} />
      <circle cx="38" cy="31" r="1.9" fill={INK} />
      <circle cx="22" cy="37" r="2.6" fill="#FF9EB0" opacity="0.6" />
      <circle cx="42" cy="37" r="2.6" fill="#FF9EB0" opacity="0.6" />
      <path d="M27 40 Q32 44 37 40" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** KI-tty's head for a portrait row or a speech card. */
export function KittyHeadSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 64 72" aria-hidden="true">
      <ellipse cx="32" cy="70" rx="25" ry="17" fill="#F4B942" />
      <path d="M12 20 L18 4 L28 16 Z M52 20 L46 4 L36 16 Z" fill="#8E8E9A" />
      <path d="M15 17 L18 8 L24 15 Z M49 17 L46 8 L40 15 Z" fill="#F7B6C2" />
      <ellipse cx="32" cy="32" rx="21" ry="18" fill="#9C9CA8" />
      <ellipse cx="32" cy="38" rx="11" ry="8" fill="#E8E8EE" />
      <circle cx="24" cy="29" r="3" fill={INK} />
      <circle cx="40" cy="29" r="3" fill={INK} />
      <circle cx="25" cy="28" r="1" fill="#fff" />
      <circle cx="41" cy="28" r="1" fill="#fff" />
      <path d="M30 35 L34 35 L32 37.5 Z" fill="#F28CA0" />
      <path d="M32 37.5 Q29 41 26 39 M32 37.5 Q35 41 38 39" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M12 34 L22 36 M12 40 L22 38 M52 34 L42 36 M52 40 L42 38" stroke={INK} strokeWidth="0.9" />
    </svg>
  );
}

/** The hill with a winding path and a flag; the walker (KI-tty with Opa) goes up with t 0..45 and down with 45..90. */
export function HillSvg({ t, calm }: { t: number; calm: boolean }) {
  // The path: left foot (16, 168) up to the top (112, 46), down to the right foot (208, 168).
  const up = [
    [16, 168],
    [60, 150],
    [44, 120],
    [92, 100],
    [76, 72],
    [112, 46],
  ];
  const down = [
    [112, 46],
    [146, 70],
    [128, 98],
    [178, 118],
    [160, 146],
    [208, 168],
  ];
  const along = (pts: number[][], f: number) => {
    const seg = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1)));
    const u = f * (pts.length - 1) - seg;
    const [x0 = 0, y0 = 0] = at(pts, seg, "path");
    const [x1 = 0, y1 = 0] = at(pts, seg + 1, "path");
    return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u };
  };
  const tt = Math.max(0, Math.min(90, t));
  const p = tt <= 45 ? along(up, tt / 45) : along(down, (tt - 45) / 45);
  const line = (pts: number[][]) => pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join("");
  return (
    <svg width={224} height={180} viewBox="0 0 224 180" aria-hidden="true">
      <rect width="224" height="180" rx="16" fill="#DDF1FF" />
      <circle cx="190" cy="32" r="16" fill="#FFD866" />
      <path d="M0 176 C40 120 70 40 112 36 C154 40 184 120 224 176 Z" fill="#8CCB6A" />
      <path d="M0 180 L0 166 C60 150 160 150 224 166 L224 180 Z" fill="#6FB552" />
      <path d={line(up)} fill="none" stroke="#9AD66B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={line(down)} fill="none" stroke="#4BA3E3" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={line(up)} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" />
      <path d={line(down)} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" />
      <line x1="112" y1="40" x2="112" y2="14" stroke={RIM} strokeWidth="2.5" />
      <path d="M112 14 L132 20 L112 26 Z" fill="#FF7A6B" />
      <motion.g
        initial={false}
        animate={{ x: p.x, y: p.y }}
        transition={calmMotion(calm, { type: "tween", duration: 0.2 })}
      >
        <circle cx="-7" cy="-14" r="9" fill="#9C9CA8" stroke="#fff" strokeWidth="2" />
        <path d="M-14 -21 L-12 -28 L-8 -22 Z M0 -21 L-2 -28 L-6 -22 Z" fill="#9C9CA8" />
        <circle cx="8" cy="-16" r="9" fill={SKIN} stroke="#fff" strokeWidth="2" />
        <path d="M0 -18 C0 -26 16 -26 16 -18 Z" fill="#C9C4BC" />
        <circle cx="0" cy="0" r="3" fill={RIM} />
      </motion.g>
    </svg>
  );
}

/** A clay tablet with wedge marks: counting with 60 in old Babylon. */
export function TabletSvg({ size = 120 }: { size?: number }) {
  const wedge = (x: number, y: number, r = 0) => <path key={`${x}-${y}-${r}`} d="M0 0 L12 -4 L12 4 Z" transform={`translate(${x} ${y}) rotate(${r})`} fill="#8A5A3C" />;
  const nail = (x: number, y: number) => <path key={`n${x}-${y}`} d="M-4 0 L4 0 L0 12 Z" transform={`translate(${x} ${y})`} fill="#8A5A3C" />;
  return (
    <svg width={size} height={size * 0.84} viewBox="0 0 120 100" aria-hidden="true">
      <path d="M10 8 Q60 0 110 8 Q118 50 110 92 Q60 100 10 92 Q2 50 10 8 Z" fill="#D9B58A" stroke="#A87C52" strokeWidth="3" />
      {[nail(24, 20), nail(34, 20), nail(44, 20), wedge(60, 26, 0), wedge(76, 26, 0)]}
      {[wedge(20, 52, 0), wedge(36, 52, 0), nail(56, 46), nail(66, 46)]}
      {[nail(24, 70), wedge(40, 76, 0), wedge(56, 76, 0), wedge(72, 76, 0), nail(90, 70)]}
    </svg>
  );
}

const Frame = ({ children, w = 120, h = 100 }: { children: ReactNode; w?: number; h?: number }) => (
  <svg width={w} height={h} viewBox="0 0 120 100" aria-hidden="true">
    {children}
  </svg>
);

export function CakeSvg() {
  return (
    <Frame>
      <ellipse cx="60" cy="84" rx="50" ry="10" fill="#E9E1F5" />
      <path d="M16 50 L104 50 L100 80 Q60 90 20 80 Z" fill="#E7A867" />
      <ellipse cx="60" cy="50" rx="44" ry="12" fill="#F4C27F" />
      {[30, 50, 70, 90].map((x) => (
        <circle key={x} cx={x} cy={48} r="6" fill="#E74C3C" />
      ))}
      {[34, 54, 74].map((x) => (
        <path key={x} d={`M${x} 40 l2 -6`} stroke="#5B8C2A" strokeWidth="2" />
      ))}
    </Frame>
  );
}

/** An egg cup and a sand timer; the sand runs in normal mode. */
export function EggTimerSvg({ calm }: { calm: boolean }) {
  return (
    <Frame>
      <path d="M14 92 L46 92 L40 78 L20 78 Z" fill="#2EC4B6" />
      <path d="M18 78 Q14 60 30 58 Q46 60 42 78 Z" fill="#46D3C5" />
      <ellipse cx="30" cy="46" rx="13" ry="17" fill="#FFF6E5" stroke="#E8D9BE" strokeWidth="2" />
      <rect x="70" y="10" width="40" height="6" rx="3" fill="#8A5A3C" />
      <rect x="70" y="86" width="40" height="6" rx="3" fill="#8A5A3C" />
      <path d="M74 16 L106 16 Q106 40 90 51 Q106 62 106 86 L74 86 Q74 62 90 51 Q74 40 74 16 Z" fill="#E6F4FF" stroke="#9CC3E0" strokeWidth="2" />
      <path d="M80 26 L100 26 Q98 40 90 48 Q82 40 80 26 Z" fill="#F2C063" />
      <path d="M78 86 Q90 70 102 86 Z" fill="#F2C063" />
      {calm ? (
        <line x1="90" y1="50" x2="90" y2="80" stroke="#F2C063" strokeWidth="2" />
      ) : (
        <motion.line x1="90" y1="50" x2="90" y2="80" stroke="#F2C063" strokeWidth="2" strokeDasharray="3 4" animate={{ strokeDashoffset: [0, -14] }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
      )}
    </Frame>
  );
}

export function TrainSvg() {
  return (
    <Frame>
      <rect x="6" y="88" width="108" height="4" fill="#8A5A3C" />
      <rect x="10" y="34" width="62" height="46" rx="8" fill="#FF7A6B" />
      <rect x="72" y="46" width="40" height="34" rx="6" fill="#E55B4B" />
      <rect x="18" y="42" width="18" height="16" rx="3" fill="#DDF1FF" />
      <rect x="44" y="42" width="18" height="16" rx="3" fill="#DDF1FF" />
      <rect x="80" y="52" width="24" height="12" rx="3" fill="#DDF1FF" />
      {[24, 52, 92].map((x) => (
        <circle key={x} cx={x} cy={84} r="7" fill={INK} />
      ))}
    </Frame>
  );
}

export function RicePotSvg() {
  return (
    <Frame>
      <path d="M50 20 Q54 12 50 6 M64 20 Q68 12 64 6" stroke="#B8C4D0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="58" cy="32" rx="40" ry="9" fill="#FFFDF6" stroke="#E2D6C0" strokeWidth="2" />
      <path d="M18 34 L98 34 L92 82 Q58 92 24 82 Z" fill="#6C7BD9" />
      <rect x="4" y="40" width="16" height="8" rx="4" fill="#4B58B8" />
      <rect x="96" y="40" width="16" height="8" rx="4" fill="#4B58B8" />
    </Frame>
  );
}

export function BookSvg() {
  return (
    <Frame>
      <path d="M60 24 Q36 14 12 20 L12 84 Q36 78 60 88 Z" fill="#FFFDF6" stroke="#2EC4B6" strokeWidth="4" strokeLinejoin="round" />
      <path d="M60 24 Q84 14 108 20 L108 84 Q84 78 60 88 Z" fill="#FFFDF6" stroke="#2EC4B6" strokeWidth="4" strokeLinejoin="round" />
      {[34, 46, 58].map((y) => (
        <g key={y} stroke="#CDBFAE" strokeWidth="2">
          <line x1="22" y1={y} x2="50" y2={y + 2} />
          <line x1="70" y1={y + 2} x2="98" y2={y} />
        </g>
      ))}
    </Frame>
  );
}

export function ShoeSvg() {
  return (
    <Frame>
      <path d="M14 70 L18 40 Q30 36 40 46 Q58 58 86 60 Q106 62 108 76 L108 82 L14 82 Z" fill="#FF7A6B" />
      <rect x="12" y="80" width="98" height="8" rx="4" fill="#fff" stroke="#E2D6C0" strokeWidth="2" />
      {[34, 44, 54].map((x) => (
        <line key={x} x1={x} y1={50} x2={x + 8} y2={56} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      ))}
    </Frame>
  );
}

export function LakeSvg() {
  return (
    <Frame>
      <rect width="120" height="100" rx="12" fill="#DDF1FF" />
      <path d="M0 52 L22 30 L40 46 L62 22 L90 50 L120 34 L120 60 L0 60 Z" fill="#8CCB6A" />
      <ellipse cx="60" cy="74" rx="56" ry="20" fill="#4BA3E3" />
      <path d="M30 74 q8 -4 16 0 M64 82 q8 -4 16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M78 66 L98 66 L94 72 L82 72 Z" fill="#8A5A3C" />
      <line x1="88" y1="66" x2="88" y2="52" stroke="#8A5A3C" strokeWidth="2" />
      <path d="M88 52 L98 62 L88 62 Z" fill="#fff" />
    </Frame>
  );
}

export function ToothbrushSvg() {
  return (
    <Frame>
      <rect x="10" y="56" width="80" height="12" rx="6" fill="#2EC4B6" transform="rotate(-20 50 62)" />
      <rect x="78" y="30" width="28" height="12" rx="3" fill="#fff" stroke="#9CC3E0" strokeWidth="2" transform="rotate(-20 92 36)" />
      {[82, 88, 94, 100].map((x) => (
        <line key={x} x1={x} y1={30} x2={x - 3} y2={20} stroke="#8EC5F5" strokeWidth="3" strokeLinecap="round" transform="rotate(-20 92 36)" />
      ))}
    </Frame>
  );
}

export function TeapotSvg() {
  return (
    <Frame>
      <path d="M50 22 Q54 14 50 8" stroke="#B8C4D0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="56" cy="30" rx="16" ry="5" fill="#C77DDB" />
      <circle cx="56" cy="24" r="4" fill="#C77DDB" />
      <path d="M26 40 Q56 26 86 40 Q96 70 80 84 L32 84 Q16 70 26 40 Z" fill="#E0A6EC" />
      <path d="M86 46 Q108 44 104 64 Q100 74 88 72" stroke="#C77DDB" strokeWidth="6" fill="none" />
      <path d="M26 54 Q8 52 6 40" stroke="#C77DDB" strokeWidth="6" fill="none" strokeLinecap="round" />
    </Frame>
  );
}

export function NotesSvg() {
  return (
    <Frame>
      <path d="M40 20 L92 10 L92 64" stroke="#6C7BD9" strokeWidth="5" fill="none" />
      <line x1="40" y1="20" x2="40" y2="74" stroke="#6C7BD9" strokeWidth="5" />
      <ellipse cx="32" cy="76" rx="11" ry="8" fill="#6C7BD9" />
      <ellipse cx="84" cy="66" rx="11" ry="8" fill="#6C7BD9" />
      <path d="M14 36 L14 58" stroke="#FF7A6B" strokeWidth="4" />
      <ellipse cx="9" cy="60" rx="7" ry="5" fill="#FF7A6B" />
    </Frame>
  );
}

export function PanSvg() {
  return (
    <Frame>
      <ellipse cx="50" cy="62" rx="40" ry="16" fill="#3E3E48" />
      <ellipse cx="50" cy="58" rx="34" ry="11" fill="#F4C27F" />
      <ellipse cx="44" cy="56" rx="8" ry="3" fill="#E7A867" />
      <rect x="88" y="56" width="30" height="8" rx="4" fill="#8A5A3C" />
    </Frame>
  );
}

export function HammockSvg() {
  return (
    <Frame>
      <line x1="12" y1="14" x2="12" y2="92" stroke="#8A5A3C" strokeWidth="6" />
      <line x1="108" y1="14" x2="108" y2="92" stroke="#8A5A3C" strokeWidth="6" />
      <path d="M12 30 Q60 90 108 30" stroke="#FF7A6B" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M12 30 Q60 76 108 30" stroke="#FFB38A" strokeWidth="4" fill="none" />
    </Frame>
  );
}
