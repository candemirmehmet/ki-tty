// Pictures of the year story. Colours of the seasons and of the month lengths live here too.
import { GOLD, HAND_INK, polar, wedgePath } from "../../kit/index.ts";

export type Season = 0 | 1 | 2 | 3;
/** Meteorological seasons: winter Dez Jan Feb, spring Mär to Mai, summer Jun to Aug, autumn Sep to Nov. */
export const seasonOf = (m: number): Season => (Math.floor((((m % 12) + 12) % 12) / 3) as Season);
/** paint: the sector behind the ring; strong: passed months and lit chips. */
export const SEASON = [
  { paint: "#DCEBFA", strong: "#8EC5F5" },
  { paint: "#DDF2CF", strong: "#9BDEAC" },
  { paint: "#FFF0B3", strong: "#FFD866" },
  { paint: "#FFE0C4", strong: "#FFB38A" },
] as const;
/** Month length colours: 31 gold, 30 blue, 28 or 29 violet. */
export const LEN_COLOR = (n: number): string => (n >= 31 ? GOLD : n === 30 ? "#7FB2E8" : "#B79BE8");

/** One season's small glyph as an SVG <g> centred at (x, y), about s px. */
export function SeasonGlyph({ season, x, y, s }: { season: Season; x: number; y: number; s: number }) {
  const k = s / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {season === 0 && (
        <g stroke="#4F8FD6" strokeWidth={2.4} strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1={0} y1={-10} x2={0} y2={10} />
              <line x1={-3.5} y1={-7} x2={0} y2={-4} />
              <line x1={3.5} y1={-7} x2={0} y2={-4} />
              <line x1={-3.5} y1={7} x2={0} y2={4} />
              <line x1={3.5} y1={7} x2={0} y2={4} />
            </g>
          ))}
        </g>
      )}
      {season === 1 && (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-6} rx={4.5} ry={6.5} fill="#F7A8C4" transform={`rotate(${a})`} />
          ))}
          <circle r={3.5} fill="#FFD23F" />
        </g>
      )}
      {season === 2 && (
        <g>
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={0} y1={-8} x2={0} y2={-11.5} stroke="#F2A400" strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${i * 45})`} />
          ))}
          <circle r={6.5} fill="#FFD23F" stroke="#F2A400" strokeWidth={1.5} />
        </g>
      )}
      {season === 3 && (
        <g transform="rotate(-30)">
          <path d="M0 -11 C8 -6 8 5 0 11 C-8 5 -8 -6 0 -11 Z" fill="#F08A3C" stroke="#C4621E" strokeWidth={1.2} />
          <line x1={0} y1={-9} x2={0} y2={13} stroke="#9B4A14" strokeWidth={1.4} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

export function SeasonIcon({ season, size = 40 }: { season: Season; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-16 -16 32 32" aria-hidden="true">
      <SeasonGlyph season={season} x={0} y={0} s={24} />
    </svg>
  );
}

/** The tile: four season sectors, twelve dots, the short hand on the 7 with a cake. */
export function YearRingIcon({ size = 110 }: { size?: number }) {
  const c = 55;
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <circle cx={c} cy={c + 2} r={52} fill="#0000001a" />
      <circle cx={c} cy={c} r={52} fill="#6A4430" />
      {([0, 1, 2, 3] as const).map((s) => (
        <path key={s} d={wedgePath(c, c, 0, 49, -15 + s * 90, 75 + s * 90)} fill={SEASON[s].paint} />
      ))}
      {([0, 1, 2, 3] as const).map((s) => {
        const p = polar(c, c, 34, 30 + s * 90);
        return <SeasonGlyph key={s} season={s} x={p.x} y={p.y} s={15} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const p = polar(c, c, 44, i * 30);
        return <circle key={i} cx={p.x} cy={p.y} r={2.4} fill="#6A4430" />;
      })}
      <g transform={`rotate(210 ${c} ${c})`}>
        <path d={`M${c - 4} ${c + 4}L${c - 2} ${c - 30}A2 2 0 0 1 ${c + 2} ${c - 30}L${c + 4} ${c + 4}Z`} fill={HAND_INK.short} stroke={HAND_INK.halo} strokeWidth={1.5} />
      </g>
      <circle cx={c} cy={c} r={5} fill="#5B3A29" />
      <g transform={`translate(${polar(c, c, 38, 210).x - 9} ${polar(c, c, 38, 210).y - 12})`}>
        <CakeArt />
      </g>
    </svg>
  );
}

function CakeArt({ flicker = false }: { flicker?: boolean }) {
  return (
    <g>
      <rect x={1} y={11} width={16} height={9} rx={2} fill="#F7A8C4" stroke="#C9577E" strokeWidth={1} />
      <path d="M1 14 Q5 17 9 14 Q13 17 17 14" fill="none" stroke="#fff" strokeWidth={1.4} />
      <rect x={8} y={4} width={2} height={7} fill="#6C7BD9" />
      <path className={flicker ? "year-flame" : undefined} d="M9 0 C11 2 11 4 9 4.5 C7 4 7 2 9 0 Z" fill="#FFB020" />
    </g>
  );
}

/** Her birthday cake with one candle; the flame flickers unless calm. */
export function CakeSvg({ size = 56, calm = true }: { size?: number; calm?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="-1 -1 20 22" aria-hidden="true">
      <CakeArt flicker={!calm} />
    </svg>
  );
}

export function SunSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={0} y1={-19} x2={0} y2={-27} stroke="#F2A400" strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <circle r={16} fill="#FFD23F" stroke="#F2A400" strokeWidth={3} />
      <circle cx={-5} cy={-3} r={2} fill="#7A4A12" />
      <circle cx={5} cy={-3} r={2} fill="#7A4A12" />
      <path d="M-6 5 Q0 10 6 5" fill="none" stroke="#7A4A12" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export function BagSvg({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 6 V4 a4 3 0 0 1 8 0 V6" fill="none" stroke="#2E6FB5" strokeWidth={2} />
      <rect x={4} y={6} width={16} height={16} rx={4} fill="#4F8FD6" />
      <rect x={7} y={13} width={10} height={6} rx={2} fill="#FFD23F" />
    </svg>
  );
}

export function KiteSvg({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1 L20 9 L12 17 L4 9 Z" fill="#FF7A6B" stroke="#C9473A" strokeWidth={1.2} />
      <path d="M12 1 V17 M4 9 H20" stroke="#fff" strokeWidth={1} />
      <path d="M12 17 Q9 20 12 21 Q15 22 12 24" fill="none" stroke="#6C7BD9" strokeWidth={1.4} />
    </svg>
  );
}

export function WallCalendarSvg({ size = 80 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <rect x={8} y={12} width={64} height={60} rx={8} fill="#fff" stroke="#6A4430" strokeWidth={3} />
      <rect x={8} y={12} width={64} height={16} rx={8} fill="#FF7A6B" />
      <rect x={8} y={20} width={64} height={8} fill="#FF7A6B" />
      <circle cx={26} cy={12} r={4} fill="#6A4430" />
      <circle cx={54} cy={12} r={4} fill="#6A4430" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={15 + (i % 4) * 13} y={34 + Math.floor(i / 4) * 12} width={9} height={8} rx={2} fill={i === 0 ? "#FFD23F" : "#E8DCCB"} />
      ))}
    </svg>
  );
}

/** A pearl: gold is an extra day; grey is one of Februar's missing days. */
export function PearlSvg({ size = 40, grey = false }: { size?: number; grey?: boolean }) {
  const id = grey ? "year-pearl-grey" : "year-pearl-gold";
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="45%" stopColor={grey ? "#C9C9CF" : "#FFE07A"} />
          <stop offset="100%" stopColor={grey ? "#8D8D96" : "#D9A400"} />
        </radialGradient>
      </defs>
      <circle cx={20} cy={21} r={16} fill="#0000001f" />
      <circle cx={20} cy={19} r={16} fill={`url(#${id})`} />
    </svg>
  );
}

const SKIN = "#F4C7A1";
const SKIN_LINE = "#C98E68";

/** One fist seen from the back of the hand, knuckles up; local box 300 x 230, knuckles at x 36, 108, 180, 252. */
function Fist({ x, mirror }: { x: number; mirror: boolean }) {
  const ks = [36, 108, 180, 252];
  return (
    <g transform={mirror ? `translate(${x + 300} 0) scale(-1 1)` : `translate(${x} 0)`}>
      <rect x={4} y={44} width={292} height={182} rx={46} fill={SKIN} stroke={SKIN_LINE} strokeWidth={3} />
      {ks.map((k) => (
        <g key={k}>
          <circle cx={k} cy={46} r={32} fill={SKIN} stroke={SKIN_LINE} strokeWidth={3} />
          <ellipse cx={k - 8} cy={34} rx={10} ry={6} fill="#fff" opacity={0.45} />
        </g>
      ))}
      <rect x={6} y={50} width={288} height={40} fill={SKIN} />
      {[72, 144, 216].map((v) => (
        <path key={v} d={`M${v} 88 V150`} stroke={SKIN_LINE} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
      ))}
      <path d="M296 150 Q250 160 220 196" fill="none" stroke={SKIN_LINE} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** Two fists touching at x 300, as an SVG <g> in a 600 x 230 box. */
export function FistsG() {
  return (
    <g>
      <Fist x={0} mirror={false} />
      <Fist x={300} mirror />
    </g>
  );
}

export function FistsSvg({ width = 600 }: { width?: number }) {
  return (
    <svg width={width} height={(width * 230) / 600} viewBox="0 0 600 230" aria-hidden="true" style={{ overflow: "visible" }}>
      <FistsG />
    </svg>
  );
}

/** A slice of a 24 hour day: a quarter, 6 hours. */
export function QuarterSvg({ size = 64, tag }: { size?: number; tag: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d={wedgePath(6, 58, 0, 52, 0, 90)} fill="#FFD866" stroke="#D9A400" strokeWidth={2.5} />
      {[1, 2, 3, 4, 5].map((i) => {
        const a = polar(6, 58, 44, i * 15);
        const b = polar(6, 58, 50, i * 15);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#B98A00" strokeWidth={1.5} />;
      })}
      <text x={24} y={46} fontSize={14} fontWeight={800} fill="#6A4430" textAnchor="middle">
        {tag}
      </text>
    </svg>
  );
}

/** The 24 hour day circle; `filled` quarters from the top right, clockwise. */
export function DayCircleSvg({ size = 200, filled, gold = false }: { size?: number; filled: number; gold?: boolean }) {
  const c = size / 2;
  const r = c - 6;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={c} cy={c} r={r} fill={gold ? GOLD : "#FFFDF6"} stroke="#6A4430" strokeWidth={4} />
      {!gold &&
        [0, 1, 2, 3].map((q) => (q < filled ? <path key={q} d={wedgePath(c, c, 0, r - 2, q * 90, (q + 1) * 90)} fill="#FFD866" stroke="#D9A400" strokeWidth={2} /> : null))}
      {Array.from({ length: 24 }, (_, i) => {
        const a = polar(c, c, r - 10, i * 15);
        const b = polar(c, c, r - 2, i * 15);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#6A4430" strokeWidth={i % 6 === 0 ? 3 : 1.5} />;
      })}
      {!gold &&
        [0, 90, 180, 270].map((d) => {
          const p = polar(c, c, r - 2, d);
          return <line key={d} x1={c} y1={c} x2={p.x} y2={p.y} stroke="#6A4430" strokeWidth={2} strokeDasharray="6 5" />;
        })}
    </svg>
  );
}

/** The sun with the earth's loop: one round and a small extra arc past the start. */
export function EarthLoopSvg({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 96 72" aria-hidden="true">
      <ellipse cx={48} cy={36} rx={40} ry={28} fill="none" stroke="#9AA6D9" strokeWidth={2.5} />
      <path d="M48 8 A40 28 0 0 1 70 12.5" fill="none" stroke="#F2A400" strokeWidth={5} strokeLinecap="round" />
      <circle cx={48} cy={36} r={10} fill="#FFD23F" stroke="#F2A400" strokeWidth={2} />
      <circle cx={48} cy={8} r={6} fill="#4F8FD6" stroke="#2E6FB5" strokeWidth={1.5} />
      <path d="M45 6 q3 -2 5 1 q-2 3 -5 1z" fill="#6FBF73" />
    </svg>
  );
}

export function SuitcaseSvg({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <path d="M40 30 V20 a6 6 0 0 1 6 -6 h18 a6 6 0 0 1 6 6 V30" fill="none" stroke="#6A4430" strokeWidth={6} />
      <rect x={12} y={30} width={86} height={66} rx={12} fill="#FF9F43" stroke="#C46B12" strokeWidth={3} />
      <rect x={30} y={30} width={8} height={66} fill="#C46B12" />
      <rect x={72} y={30} width={8} height={66} fill="#C46B12" />
      <circle cx={55} cy={62} r={11} fill="#FFD23F" />
      <path d="M48 62 q7 -12 14 0" fill="#4F8FD6" />
    </svg>
  );
}

/** The beach umbrella flag on a practice slot. */
export function UmbrellaSvg({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M3 14 A13 11 0 0 1 29 14 Z" fill="#FF7A6B" stroke="#C9473A" strokeWidth={1.2} />
      <path d="M11.5 14 A4.5 9 0 0 1 20.5 14" fill="#fff" />
      <line x1={16} y1={14} x2={16} y2={30} stroke="#6A4430" strokeWidth={2.2} strokeLinecap="round" />
    </svg>
  );
}

export function FlagSvg({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 32 48" aria-hidden="true">
      <line x1={6} y1={2} x2={6} y2={46} stroke="#6A4430" strokeWidth={3} strokeLinecap="round" />
      <path d="M7 4 L28 10 L7 17 Z" fill="#2EC4B6" stroke="#1E8F84" strokeWidth={1.2} />
    </svg>
  );
}

export function PawSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx={20} cy={26} rx={10} ry={8.5} fill="#8A5A3C" />
      {[
        [9, 14],
        [16, 9],
        [24, 9],
        [31, 14],
      ].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx={4} ry={5} fill="#8A5A3C" />
      ))}
    </svg>
  );
}

export function StoneSvg({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 48 34" aria-hidden="true">
      <path d="M3 24 C2 12 12 4 24 4 C37 4 46 12 45 23 C44 31 35 32 24 32 C12 32 4 31 3 24 Z" fill="#C9BFB2" stroke="#8C8072" strokeWidth={2} />
      <ellipse cx={17} cy={12} rx={8} ry={3} fill="#fff" opacity={0.4} />
    </svg>
  );
}
