// Pictures of the day: the sky strip, the tile, the moments, the practice cards. All static except the
// sky (colour, sun and moon follow the hour), which jumps in calm mode.
import { motion } from "motion/react";
import { useId } from "react";
import type { ReactNode } from "react";
import { AppleSvg, HAND_INK, Person, useKitty } from "../../kit/index.ts";
import type { Lang } from "../../kit/index.ts";

/** The sky colour of the hour that starts at h (0..23): the band cells and the clock slices use it too. */
const SKY_BY_HOUR = [
  "#1E2A5A", "#1E2A5A", "#1E2A5A", "#1E2A5A", "#1E2A5A", "#4B3F8C", "#F2A07B", "#A8DDF5", "#A8DDF5", "#8FD3F7", "#8FD3F7", "#8FD3F7",
  "#6EC6F0", "#6EC6F0", "#6EC6F0", "#86CDEE", "#86CDEE", "#F6C177", "#F08A5D", "#7A5BA6", "#22306A", "#22306A", "#22306A", "#22306A",
];
export function skyColor(h: number): string {
  return SKY_BY_HOUR[((Math.floor(h) % 24) + 24) % 24];
}
const NIGHT = (t: number) => t >= 20 || t <= 4;

export function SunIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={16} y1={2} x2={16} y2={7} stroke="#F2A900" strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${i * 45} 16 16)`} />
      ))}
      <circle cx={16} cy={16} r={8} fill="#FFD23F" stroke="#F2A900" strokeWidth={1.5} />
    </svg>
  );
}

export function MoonIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M21 4a12 12 0 1 0 7 21A10 10 0 0 1 21 4z" fill="#FFF3B0" stroke="#D9C46A" strokeWidth={1.5} />
    </svg>
  );
}

function Star({ x, y, r = 2 }: { x: number; y: number; r?: number }) {
  return <path d={`M${x} ${y - r * 2}L${x + r * 0.6} ${y - r * 0.6}L${x + r * 2} ${y}L${x + r * 0.6} ${y + r * 0.6}L${x} ${y + r * 2}L${x - r * 0.6} ${y + r * 0.6}L${x - r * 2} ${y}L${x - r * 0.6} ${y - r * 0.6}Z`} fill="#FFF6C8" />;
}

const STARS: readonly (readonly [number, number])[] = [
  [0.06, 0.2], [0.14, 0.45], [0.22, 0.15], [0.3, 0.38], [0.38, 0.12], [0.46, 0.3], [0.55, 0.18], [0.63, 0.42], [0.7, 0.14], [0.8, 0.3], [0.88, 0.12], [0.95, 0.4],
];

/** Where the sun (6 to 18) or the moon (18 to 6) stands: an arc from the left horizon over the top to the right. */
function arcAt(t: number, start: number, w: number, horizon: number, top: number): { x: number; y: number } {
  const u = (((t - start) % 24) + 24) % 24 / 12;
  const th = u * Math.PI;
  return { x: w / 2 - (w / 2 - 34) * Math.cos(th), y: horizon - (horizon - top) * Math.sin(th) };
}

/**
 * The sky over the family's house. `hour` 0..24 (fractions allowed): colour, sun, moon, stars and lit windows
 * follow it. `panorama`: the whole day from left to right, static.
 */
export function SkyStrip({ hour, w = 640, h = 84, panorama = false, label }: { hour: number; w?: number; h?: number; panorama?: boolean; label: string }) {
  const { calm } = useKitty();
  const uid = useId().replace(/:/g, "");
  const t = ((hour % 24) + 24) % 24;
  const horizon = h - 14;
  const top = 24;
  const sunUp = t >= 6 && t <= 18;
  const moonUp = t >= 18 || t <= 6;
  const sun = arcAt(t, 6, w, horizon, top);
  const moon = arcAt(t, 18, w, horizon, top);
  const sunR = Math.round(t) === 12 ? 26 : 22;
  const ease = calm ? { duration: 0 } : { duration: 0.4, ease: "easeInOut" as const };
  const lit = !panorama && t >= 18 && t <= 22;
  const house = (
    <g transform={`translate(${w * 0.8} ${h - 34})`}>
      <path d="M0 14L16 2L32 14Z" fill="#C8553D" />
      <rect x={3} y={14} width={26} height={18} fill="#F4E3C3" />
      <rect x={7} y={18} width={7} height={7} fill={lit ? "#FFD23F" : "#6B6F8A"} />
      <rect x={18} y={18} width={7} height={7} fill={lit ? "#FFD23F" : "#6B6F8A"} />
    </g>
  );
  return (
    <svg className="clockday-sky" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <rect width={w} height={h} rx={16} />
        </clipPath>
        {panorama && (
          <linearGradient id={`${uid}-day`} x1="0" y1="0" x2="1" y2="0">
            {Array.from({ length: 25 }, (_, i) => (
              <stop key={i} offset={i / 24} stopColor={skyColor(i)} />
            ))}
          </linearGradient>
        )}
      </defs>
      <g clipPath={`url(#${uid}-clip)`}>
        {panorama ? (
          <rect width={w} height={h} fill={`url(#${uid}-day)`} />
        ) : calm ? (
          <motion.rect key={Math.floor(t)} width={w} height={h} fill={skyColor(t)} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} />
        ) : (
          <motion.rect width={w} height={h} initial={false} animate={{ fill: skyColor(t) }} transition={{ duration: 0.4 }} />
        )}
        {panorama
          ? STARS.filter(([x]) => x < 0.16 || x > 0.84).map(([x, y], i) => <Star key={i} x={x * w} y={y * h} />)
          : NIGHT(t) && STARS.map(([x, y], i) => <Star key={i} x={x * w} y={y * h} />)}
        {panorama ? (
          <>
            <g transform={`translate(${w / 2 - 22} ${top - 22})`}>
              <SunIcon size={44} />
            </g>
            <g transform={`translate(8 ${horizon - 40})`}>
              <MoonIcon size={36} />
            </g>
            <g transform={`translate(${w - 44} ${horizon - 40})`}>
              <MoonIcon size={36} />
            </g>
          </>
        ) : (
          <>
            {sunUp && (
              <motion.g initial={false} animate={{ x: sun.x - sunR, y: sun.y - sunR }} transition={ease}>
                <SunIcon size={sunR * 2} />
              </motion.g>
            )}
            {moonUp && (
              <motion.g initial={false} animate={{ x: moon.x - 20, y: moon.y - 20 }} transition={ease}>
                <MoonIcon size={40} />
              </motion.g>
            )}
          </>
        )}
        <ellipse cx={w / 2} cy={h + 30} rx={w * 0.62} ry={46} fill={panorama || !NIGHT(t) ? "#8BC96A" : "#3D5A45"} />
        {house}
      </g>
    </svg>
  );
}

/** The tile: a clock over day and night, two rings for the two rounds, the short hand at 3. */
export function DayClockIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <path d="M55 1A54 54 0 0 1 93.2 93.2L16.8 16.8A54 54 0 0 1 55 1Z" fill="#8FD3F7" />
      <path d="M93.2 93.2A54 54 0 0 1 16.8 16.8Z" fill="#22306A" />
      <g transform="translate(80 8)">
        <SunIcon size={20} />
      </g>
      <g transform="translate(9 66)">
        <MoonIcon size={18} />
      </g>
      <Star x={30} y={94} r={1.6} />
      <Star x={20} y={56} r={1.4} />
      <circle cx={55} cy={55} r={44} fill="none" stroke="#F5C542" strokeWidth={5} />
      <circle cx={55} cy={55} r={38} fill="none" stroke="#6C5BD9" strokeWidth={5} />
      <path d="M55 6A49 49 0 1 1 36 9.8" fill="none" stroke="#5B3A29" strokeWidth={2} strokeDasharray="4 3" />
      <path d="M36 9.8l6 -5l-1 7z" fill="#5B3A29" />
      <circle cx={55} cy={55} r={34} fill="#FFF8EC" stroke="#5B3A29" strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={55} y1={24} x2={55} y2={i % 3 === 0 ? 30 : 27} stroke="#4A2E1F" strokeWidth={i % 3 === 0 ? 2.5 : 1.5} transform={`rotate(${i * 30} 55 55)`} />
      ))}
      <line x1={55} y1={55} x2={73} y2={55} stroke={HAND_INK.short} strokeWidth={6} strokeLinecap="round" />
      <line x1={55} y1={55} x2={55} y2={27} stroke={HAND_INK.long} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={55} cy={28} r={4} fill={HAND_INK.long} stroke="#FFF8EC" strokeWidth={1.5} />
      <circle cx={55} cy={55} r={3.5} fill="#5B3A29" />
      <circle cx={95} cy={55} r={9} fill="#fff" stroke="#6C5BD9" strokeWidth={2} />
      <text x={95} y={59} textAnchor="middle" fontSize={11} fontWeight={800} fill="#3B2A6B">
        15
      </text>
    </svg>
  );
}

export function Paw({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <ellipse cx={8} cy={10.5} rx={4} ry={3.5} fill="#E0781A" />
      <circle cx={3.2} cy={6.5} r={1.7} fill="#E0781A" />
      <circle cx={6.4} cy={3.8} r={1.7} fill="#E0781A" />
      <circle cx={9.8} cy={3.8} r={1.7} fill="#E0781A" />
      <circle cx={12.8} cy={6.5} r={1.7} fill="#E0781A" />
    </svg>
  );
}

/** KI-tty's nightcap for the wrong claim. */
export function Nightcap() {
  return (
    <svg width={70} height={56} viewBox="0 0 70 56" aria-hidden="true">
      <path d="M6 48C10 24 30 6 52 8C46 16 44 26 46 34L64 30C60 40 50 46 40 48Z" fill="#4B58B8" />
      <rect x={4} y={44} width={44} height={10} rx={5} fill="#fff" />
      <circle cx={64} cy={30} r={6} fill="#fff" />
      <Star x={30} y={28} r={3} />
    </svg>
  );
}

export function BowlPic({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x={27} y={14} width={10} height={12} rx={2} fill="#fff" stroke="#8A5A3C" strokeWidth={1.5} />
      <path d="M37 17q4 0 4 3t-4 3" fill="none" stroke="#8A5A3C" strokeWidth={1.5} />
      <path d="M3 20h26q-1 14 -13 14t-13 -14z" fill="#FF7A6B" />
      <ellipse cx={16} cy={20} rx={13} ry={3} fill="#FFE9B0" />
      <line x1={18} y1={19} x2={26} y2={6} stroke="#9AA0A6" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}

export function SchoolBagPic({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M14 8a6 6 0 0 1 12 0" fill="none" stroke="#2B5BA8" strokeWidth={3} />
      <rect x={7} y={8} width={26} height={28} rx={6} fill="#2E86DE" />
      <rect x={11} y={20} width={18} height={12} rx={3} fill="#FFD23F" />
      <rect x={18} y={18} width={4} height={6} rx={1} fill="#2B5BA8" />
    </svg>
  );
}

export function PlatePic({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx={20} cy={22} r={14} fill="#fff" stroke="#C9C4BC" strokeWidth={2} />
      <circle cx={20} cy={22} r={8} fill="#9AD66B" />
      <circle cx={17} cy={20} r={3} fill="#FF7A6B" />
      <line x1={4} y1={8} x2={4} y2={36} stroke="#9AA0A6" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={36} y1={8} x2={36} y2={36} stroke="#9AA0A6" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  );
}

export function BedPic({ size = 28, moon = true }: { size?: number; moon?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x={3} y={14} width={4} height={22} rx={1} fill="#8A5A3C" />
      <rect x={33} y={22} width={4} height={14} rx={1} fill="#8A5A3C" />
      <rect x={5} y={24} width={30} height={8} rx={2} fill="#C77DDB" />
      <rect x={7} y={19} width={10} height={6} rx={3} fill="#fff" />
      {moon && <path d="M30 3a7 7 0 1 0 6 11a6 6 0 0 1 -6 -11z" fill="#FFE66B" />}
    </svg>
  );
}

export function CakePic({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx={32} cy={54} rx={28} ry={5} fill="#E6D3B3" />
      <rect x={10} y={30} width={44} height={22} rx={4} fill="#D9925A" />
      <path d="M10 34q5 6 11 0t11 0t11 0t11 0v-4h-44z" fill="#FFF3E6" />
      <circle cx={22} cy={26} r={4} fill="#E8384F" />
      <circle cx={42} cy={26} r={4} fill="#E8384F" />
      <rect x={31} y={14} width={3} height={14} fill="#6C7BD9" />
      <path d="M32.5 8q3 4 0 6q-3 -2 0 -6z" fill="#FFB000" />
    </svg>
  );
}

/** The Handy with a 24 hour time on its screen. */
export function HandyPic({ text, w = 72 }: { text: string; w?: number }) {
  const h = (w * 120) / 72;
  return (
    <svg width={w} height={h} viewBox="0 0 72 120" aria-hidden="true">
      <rect x={2} y={2} width={68} height={116} rx={12} fill="#2B2D42" />
      <rect x={7} y={14} width={58} height={88} rx={4} fill="#DFF3FF" />
      <text x={36} y={64} textAnchor="middle" fontSize={20} fontWeight={800} fill="#2B2D42">
        {text}
      </text>
      <circle cx={36} cy={110} r={4} fill="#55586F" />
    </svg>
  );
}

export function TrainPic({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x={6} y={6} width={28} height={24} rx={6} fill="#E8384F" />
      <rect x={10} y={10} width={20} height={9} rx={2} fill="#DFF3FF" />
      <circle cx={13} cy={25} r={2} fill="#FFD23F" />
      <circle cx={27} cy={25} r={2} fill="#FFD23F" />
      <path d="M12 30l-4 6M28 30l4 6" stroke="#555" strokeWidth={2.5} />
    </svg>
  );
}

export function BusPic({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x={3} y={8} width={34} height={22} rx={5} fill="#2EC4B6" />
      <rect x={6} y={11} width={8} height={8} rx={1} fill="#DFF3FF" />
      <rect x={16} y={11} width={8} height={8} rx={1} fill="#DFF3FF" />
      <rect x={26} y={11} width={8} height={8} rx={1} fill="#DFF3FF" />
      <circle cx={11} cy={31} r={4} fill="#333" />
      <circle cx={29} cy={31} r={4} fill="#333" />
    </svg>
  );
}

/** The departure board: a Swiss station board with a train in German, a bus terminal board in Turkish. */
export function BoardPic({ lang, text }: { lang: Lang; text: string }) {
  const de = lang === "de";
  return (
    <svg width={150} height={72} viewBox="0 0 150 72" aria-hidden="true">
      <rect x={1} y={1} width={148} height={70} rx={10} fill={de ? "#1F4E9A" : "#2B2D42"} />
      <g transform="translate(10 16)">{de ? <TrainPic size={40} /> : <BusPic size={40} />}</g>
      <text x={100} y={46} textAnchor="middle" fontSize={26} fontWeight={800} fill={de ? "#fff" : "#FFD27A"}>
        {text}
      </text>
    </svg>
  );
}

/** One whole round: a gold ring with 12 inside. */
export function RingChip({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx={32} cy={32} r={26} fill="#fff" stroke="#F5C542" strokeWidth={9} />
      <path d="M50 12l6 -2l-1 6" fill="none" stroke="#B8860B" strokeWidth={2.5} strokeLinecap="round" />
      <text x={32} y={40} textAnchor="middle" fontSize={22} fontWeight={800} fill="#5B3A29">
        12
      </text>
    </svg>
  );
}

function Zzz({ x, y }: { x: number; y: number }) {
  return (
    <text x={x} y={y} fontSize={13} fontWeight={800} fill="#6C7BD9">
      Zz
    </text>
  );
}

function Pic({ children }: { children: ReactNode }) {
  return (
    <svg width={64} height={64} viewBox="0 0 64 64" aria-hidden="true">
      {children}
    </svg>
  );
}

function Sleeping({ who }: { who: "dede" | "babaanne" }) {
  return (
    <span className="clockday-act-pic">
      <Person who={who} size={52} />
      <svg className="clockday-zz" width={28} height={20} viewBox="0 0 28 20" aria-hidden="true">
        <Zzz x={2} y={16} />
      </svg>
    </span>
  );
}

/** The picture for the activity at hour 0..23 (the practice card). */
export function ActPic({ h, lang }: { h: number; lang: Lang }): ReactNode {
  switch (h) {
    case 0:
    case 23:
      return (
        <Pic>
          <rect width={64} height={64} rx={14} fill="#22306A" />
          <Star x={14} y={16} r={2.5} />
          <Star x={50} y={46} r={2} />
          <g transform="translate(18 12)">
            <MoonIcon size={36} />
          </g>
        </Pic>
      );
    case 1:
      return (
        <Pic>
          <path d="M18 10h28l-4 46h-20z" fill="#DFF3FF" stroke="#7FB2D9" strokeWidth={2.5} />
          <path d="M21 28h22l-2.5 26h-17z" fill="#8EC5F5" />
        </Pic>
      );
    case 2:
    case 13:
      return <Sleeping who="dede" />;
    case 3:
      return (
        <Pic>
          <path d="M8 44q0 -24 26 -24q18 0 22 18q-2 6 -10 6h-38z" fill="#8A5A3C" />
          {Array.from({ length: 7 }, (_, i) => (
            <line key={i} x1={14 + i * 5} y1={26} x2={10 + i * 5} y2={16} stroke="#5B3A29" strokeWidth={2} />
          ))}
          <circle cx={52} cy={36} r={2} fill="#222" />
          <circle cx={58} cy={41} r={2.4} fill="#222" />
          <ellipse cx={32} cy={48} rx={26} ry={3} fill="#8BC96A" />
        </Pic>
      );
    case 4:
      return (
        <Pic>
          <path d="M8 30q8 -10 16 0q8 -10 16 0" fill="none" stroke="#4B58B8" strokeWidth={3} strokeLinecap="round" />
          <path d="M28 46q6 -8 12 0q6 -8 12 0" fill="none" stroke="#4B58B8" strokeWidth={3} strokeLinecap="round" />
          <circle cx={52} cy={14} r={7} fill="#FFD23F" />
        </Pic>
      );
    case 5:
      return (
        <Pic>
          <line x1={10} y1={54} x2={46} y2={8} stroke="#8A5A3C" strokeWidth={4} strokeLinecap="round" />
          <path d="M46 8q10 10 4 40" fill="none" stroke="#555" strokeWidth={1.5} />
          <path d="M44 50q6 -6 12 0q-6 6 -12 0zM56 50l5 -4v8z" fill="#2EC4B6" />
        </Pic>
      );
    case 6:
      return (
        <Pic>
          <path d="M8 40q0 -14 12 -16l8 6q10 4 22 4q8 0 8 8v4h-50z" fill="#FF7A6B" />
          <rect x={8} y={46} width={50} height={6} rx={3} fill="#fff" />
          <line x1={22} y1={30} x2={28} y2={34} stroke="#fff" strokeWidth={2} />
        </Pic>
      );
    case 7:
      return <BowlPic size={64} />;
    case 8:
      return <SchoolBagPic size={64} />;
    case 9:
      return (
        <Pic>
          <circle cx={32} cy={34} r={22} fill="#FFD23F" />
          <path d="M10 34h44M32 12v44" stroke="#E0781A" strokeWidth={3} />
          <path d="M16 18q16 16 0 32M48 18q-16 16 0 32" fill="none" stroke="#E0781A" strokeWidth={3} />
        </Pic>
      );
    case 10:
      return <AppleSvg size={60} />;
    case 11:
      return (
        <Pic>
          <path d="M6 40q0 -18 26 -18t26 18q0 8 -8 8h-36q-8 0 -8 -8z" fill="#D9925A" />
          <path d="M20 28l-4 10M32 26v12M44 28l4 10" stroke="#B5703C" strokeWidth={3} strokeLinecap="round" />
        </Pic>
      );
    case 12:
    case 18:
      return <PlatePic size={64} />;
    case 14:
      return (
        <Pic>
          <rect width={64} height={64} rx={14} fill="#8EC5F5" />
          <circle cx={32} cy={32} r={20} fill="none" stroke="#FF7A6B" strokeWidth={11} />
          <path d="M18 18l6 6M46 46l-6 -6M46 18l-6 6M18 46l6 -6" stroke="#fff" strokeWidth={5} />
        </Pic>
      );
    case 15:
      return <Person who="babaanne" size={56} />;
    case 16:
      return (
        <Pic>
          <path d="M8 28h30v12q0 12 -15 12t-15 -12z" fill="#C77DDB" />
          <path d="M38 32q10 0 6 10l-6 2" fill="none" stroke="#C77DDB" strokeWidth={3} />
          <rect x={18} y={22} width={10} height={6} rx={3} fill="#C77DDB" />
          <g transform="translate(36 34) scale(0.4)">
            <CakeShape />
          </g>
        </Pic>
      );
    case 17:
      return lang === "de" ? <TrainPic size={64} /> : <BusPic size={64} />;
    case 19:
      return (
        <Pic>
          <path d="M6 30h52v6q0 16 -16 16h-20q-16 0 -16 -16z" fill="#fff" stroke="#7FB2D9" strokeWidth={2.5} />
          <circle cx={20} cy={24} r={5} fill="#DFF3FF" stroke="#7FB2D9" />
          <circle cx={32} cy={20} r={4} fill="#DFF3FF" stroke="#7FB2D9" />
          <circle cx={42} cy={25} r={5} fill="#DFF3FF" stroke="#7FB2D9" />
          <line x1={16} y1={52} x2={14} y2={58} stroke="#9AA0A6" strokeWidth={3} />
          <line x1={48} y1={52} x2={50} y2={58} stroke="#9AA0A6" strokeWidth={3} />
        </Pic>
      );
    case 20:
      return <BedPic size={64} />;
    case 21:
      return (
        <Pic>
          <path d="M32 16q-12 -6 -26 -2v36q14 -4 26 2z" fill="#FF7A6B" />
          <path d="M32 16q12 -6 26 -2v36q-14 -4 -26 2z" fill="#FF9E8F" />
          <path d="M10 22q10 -2 18 2M10 30q10 -2 18 2M36 24q8 -4 18 -2M36 32q8 -4 18 -2" stroke="#fff" strokeWidth={1.5} fill="none" />
        </Pic>
      );
    case 22:
      return (
        <span className="clockday-act-pic">
          <BedPic size={60} moon={false} />
          <span className="clockday-act-badge">
            <Person who="dede" size={28} />
          </span>
        </span>
      );
    default:
      return null;
  }
}

function CakeShape() {
  return (
    <>
      <rect x={10} y={30} width={44} height={22} rx={4} fill="#D9925A" />
      <path d="M10 34q5 6 11 0t11 0t11 0t11 0v-4h-44z" fill="#FFF3E6" />
      <circle cx={32} cy={26} r={5} fill="#E8384F" />
    </>
  );
}

/** The five moments of the family's day: hour and picture. */
export const MOMENTS = [
  { h: 7, pic: (s: number) => <BowlPic size={s} /> },
  { h: 8, pic: (s: number) => <SchoolBagPic size={s} /> },
  { h: 15, pic: (s: number) => <Person who="babaanne" size={s * 0.9} /> },
  { h: 18, pic: (s: number) => <PlatePic size={s} /> },
  { h: 20, pic: (s: number) => <BedPic size={s} /> },
] as const;
