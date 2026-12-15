// Pictures of this story: the tile, Oma's oven with its display, the recipe card, the cake plate in
// quarters, Opa's phone card and the family's train, bus and car. Still pictures; motion lives in parts.tsx.
import type { ReactNode } from "react";
import { GOLD, HAND_INK, PASSED_COLOR, polar, wedgePath } from "../../kit/clock-math.ts";

const BROWN = "#4A2E1F";
const CREAM = "#FFF8EC";
export const CHIP_BLUE = "#3E86D6";

/** The tile: a clock at 3:15 with the first quarter blue, lit marks 12 to 3 and the chips 5, 10, 15. */
export function ClockMinutesIcon({ size = 110 }: { size?: number }) {
  const c = 55;
  const R = 38;
  const marks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    const a = polar(c, c, big ? R - 7 : R - 4, i * 6);
    const b = polar(c, c, R - 1.5, i * 6);
    const lit = i >= 1 && i <= 15;
    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={lit ? GOLD : big ? BROWN : "#CDBFAE"} strokeWidth={lit ? 2 : big ? 1.6 : 0.8} />;
  });
  const long = polar(c, c, 31, 90);
  const short = polar(c, c, 19, 97.5);
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <circle cx={c} cy={c + 1.5} r={R + 3} fill="#0000001f" />
      <circle cx={c} cy={c} r={R + 3} fill="#5B3A29" />
      <circle cx={c} cy={c} r={R} fill={CREAM} />
      <path d={wedgePath(c, c, 0, R - 2, 0, 90)} fill={PASSED_COLOR} fillOpacity={0.55} />
      {marks}
      {Array.from({ length: 12 }, (_, i) => {
        const p = polar(c, c, R - 13, (i + 1) * 30);
        return (
          <text key={i} x={p.x} y={p.y} dy="0.36em" textAnchor="middle" fontSize={8} fontWeight={800} fill={BROWN}>
            {i + 1}
          </text>
        );
      })}
      <line x1={c} y1={c} x2={short.x} y2={short.y} stroke={HAND_INK.short} strokeWidth={4} strokeLinecap="round" />
      <line x1={c} y1={c} x2={long.x} y2={long.y} stroke={HAND_INK.long} strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={long.x} cy={long.y} r={3.4} fill={HAND_INK.long} />
      <circle cx={c} cy={c} r={3} fill="#5B3A29" />
      {[1, 2, 3].map((n) => {
        const p = polar(c, c, R + 11, n * 30);
        return (
          <g key={n}>
            <circle cx={p.x} cy={p.y} r={7.5} fill={CHIP_BLUE} stroke="#fff" strokeWidth={1.2} />
            <text x={p.x} y={p.y} dy="0.35em" textAnchor="middle" fontSize={7.5} fontWeight={800} fill="#fff">
              {5 * n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** A round cake seen from the side, for the oven window and the recipe card. */
function CakeSide({ x, y, w, golden }: { x: number; y: number; w: number; golden: boolean }) {
  const h = w * 0.42;
  const top = golden ? "#E9A94B" : "#F6E2B8";
  const side = golden ? "#C98535" : "#EBCF97";
  return (
    <g>
      <rect x={x} y={y + h * 0.25} width={w} height={h * 0.75} rx={w * 0.08} fill={side} />
      <ellipse cx={x + w / 2} cy={y + h * 0.25} rx={w / 2} ry={h * 0.25} fill={top} />
      {golden && <path d={`M${x + w * 0.2} ${y + h * 0.22}q${w * 0.15} ${-h * 0.12} ${w * 0.3} 0`} stroke="#fff6" strokeWidth={2} fill="none" />}
    </g>
  );
}

/** A small bell beside the oven when the cake is done. */
export function BellSvg({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 5c-7 0-11 6-11 13v8l-4 5h30l-4-5v-8C31 11 27 5 20 5z" fill={GOLD} stroke="#B38A1C" strokeWidth={2} strokeLinejoin="round" />
      <circle cx={20} cy={34} r={3.5} fill="#B38A1C" />
      <circle cx={20} cy={4} r={2.5} fill="#B38A1C" />
    </svg>
  );
}

/** Oma's oven, 150 x 170: a display slot at the top (HTML, so the kit DigitalClock sits in it) and a window with the cake. */
export function Oven({ cake, bell = false, display }: { cake: "raw" | "golden"; bell?: boolean; display?: ReactNode }) {
  return (
    <div className="cm-oven">
      <svg width={150} height={170} viewBox="0 0 150 170" aria-hidden="true">
        <rect x={4} y={4} width={142} height={160} rx={16} fill="#EDEFF4" stroke="#9AA0B4" strokeWidth={3} />
        <rect x={4} y={4} width={142} height={52} rx={16} fill="#D9DCE6" />
        <circle cx={128} cy={30} r={7} fill="#9AA0B4" />
        <rect x={16} y={66} width={118} height={86} rx={12} fill="#4B3B36" />
        <rect x={24} y={74} width={102} height={70} rx={8} fill={cake === "golden" ? "#FFB45C" : "#7A5A48"} fillOpacity={cake === "golden" ? 0.55 : 0.6} />
        <line x1={30} y1={128} x2={120} y2={128} stroke="#C9C4BC" strokeWidth={2} />
        <CakeSide x={45} y={96} w={60} golden={cake === "golden"} />
        <rect x={40} y={60} width={70} height={6} rx={3} fill="#9AA0B4" />
      </svg>
      {display && <div className="cm-oven-display">{display}</div>}
      {bell && (
        <div className="cm-oven-bell">
          <BellSvg />
        </div>
      )}
    </div>
  );
}

/** The recipe card in Oma's hand: a cake and "15 Minuten". */
export function RecipeCard({ text }: { text: string }) {
  return (
    <div className="cm-recipe">
      <svg width={40} height={30} viewBox="0 0 60 44" aria-hidden="true">
        <CakeSide x={4} y={8} w={52} golden />
      </svg>
      <span>{text}</span>
    </div>
  );
}

/** Oma's cake from above, cut in 4 like the clock: piece i covers the i-th quarter from the 12. */
export function CakePlate({ blue, goldLast = false, size = 160 }: { blue: number; goldLast?: boolean; size?: number }) {
  const c = 80;
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      <circle cx={c} cy={c + 3} r={76} fill="#0000001a" />
      <circle cx={c} cy={c} r={76} fill="#fff" stroke="#D8D8E4" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={wedgePath(c, c, 0, 60, i * 90 + 2, i * 90 + 88)} fill={i < blue ? PASSED_COLOR : "#F3D9A4"} stroke="#C98535" strokeWidth={2} />
      ))}
      {goldLast && blue < 4 && <path d={wedgePath(c, c, 0, 62, 270, 360)} fill={GOLD} fillOpacity={0.2} stroke={GOLD} strokeWidth={4} strokeDasharray="7 5" />}
      <circle cx={c} cy={c} r={5} fill="#C98535" />
    </svg>
  );
}

export function BusSvg({ width = 140 }: { width?: number }) {
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 140 84" aria-hidden="true">
      <rect x={6} y={10} width={128} height={56} rx={12} fill="#FFC23D" stroke="#C98F12" strokeWidth={3} />
      {[16, 44, 72, 100].map((x) => (
        <rect key={x} x={x} y={20} width={22} height={18} rx={4} fill="#BFE3FF" />
      ))}
      <rect x={6} y={46} width={128} height={6} fill="#E0A21E" />
      <circle cx={34} cy={68} r={11} fill="#3B3A55" />
      <circle cx={106} cy={68} r={11} fill="#3B3A55" />
      <circle cx={34} cy={68} r={4} fill="#ddd" />
      <circle cx={106} cy={68} r={4} fill="#ddd" />
    </svg>
  );
}

export function TrainSvg({ width = 140 }: { width?: number }) {
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 140 84" aria-hidden="true">
      <rect x={4} y={14} width={96} height={50} rx={10} fill="#E8574A" stroke="#B53A30" strokeWidth={3} />
      <path d="M100 30h22c8 0 14 8 14 16v18h-36z" fill="#E8574A" stroke="#B53A30" strokeWidth={3} strokeLinejoin="round" />
      {[14, 42, 70].map((x) => (
        <rect key={x} x={x} y={24} width={20} height={16} rx={3} fill="#BFE3FF" />
      ))}
      <rect x={110} y={38} width={16} height={10} rx={2} fill="#BFE3FF" />
      <rect x={0} y={74} width={140} height={4} rx={2} fill="#7A6A5E" />
      {[24, 62, 116].map((x) => (
        <circle key={x} cx={x} cy={68} r={8} fill="#3B3A55" />
      ))}
    </svg>
  );
}

export function CarSvg({ width = 140 }: { width?: number }) {
  return (
    <svg width={width} height={width * 0.6} viewBox="0 0 140 84" aria-hidden="true">
      <path d="M10 56c0-10 6-16 16-18l16-18c4-4 8-6 14-6h28c6 0 11 2 15 6l16 18c10 2 15 8 15 18v6H10z" fill="#2EC4B6" stroke="#1E8C82" strokeWidth={3} strokeLinejoin="round" />
      <path d="M46 24h20v16H32zM74 24h18l14 16H74z" fill="#BFE3FF" />
      <circle cx={38} cy={64} r={12} fill="#3B3A55" />
      <circle cx={104} cy={64} r={12} fill="#3B3A55" />
      <circle cx={38} cy={64} r={4.5} fill="#ddd" />
      <circle cx={104} cy={64} r={4.5} fill="#ddd" />
    </svg>
  );
}

/** Opa's message on a phone: the time he comes, later the bus he takes (no digits then). */
export function PhoneCard({ text, bus }: { text: string; bus: boolean }) {
  return (
    <div className="cm-phone">
      <svg width={26} height={40} viewBox="0 0 26 40" aria-hidden="true">
        <rect x={1.5} y={1.5} width={23} height={37} rx={5} fill="#3B3A55" />
        <rect x={4.5} y={6} width={17} height={26} rx={2} fill="#BFE3FF" />
      </svg>
      {bus ? <BusSvg width={110} /> : <span className="cm-phone-text">{text}</span>}
    </div>
  );
}
