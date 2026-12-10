// Pictures, helpers and the look of the times-ten story. Houses are counted from the right: 0 Einer, 1 Zehner,
// 2 Hunderter, 3 Tausender, so "times ten" is always house + 1.
import type { CSSProperties } from "react";
import { KIT, sfx, useKitty } from "../../kit/index.ts";
import type { Counting, Kitty } from "../../kit/index.ts";

export const HOUSE_COLORS = ["#2EC4B6", "#6C7BD9", "#E9A23B", "#FF7A6B"] as const;
export const HOUSES = [3, 2, 1, 0] as const; // left to right on screen
export const houseColor = (h: number): string => HOUSE_COLORS[h] ?? "#999";
export const houseVar = (h: number): CSSProperties => ({ ["--tt-c" as string]: houseColor(h) }) as CSSProperties;

/** The digit of `n` in house `h`, or null left of the number. */
export function digitAt(n: number, h: number): number | null {
  const d = String(n);
  const i = d.length - 1 - h;
  return i >= 0 ? Number(d[i]) : null;
}

/** The way back inside an extra example or a practice round. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="tt-back"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      <span aria-hidden="true">◀ </span>
      {k.t(KIT.back)}
    </button>
  );
}

/** Counts `times` groups of `per`: the dings tick and KI-tty says each running total. */
export function countBy(k: Kitty, count: Counting, key: string, times: number, per: number, step: number, then?: () => void): void {
  count.run(key, times, { step, then });
  for (let i = 1; i <= times; i++) {
    const n = String(i * per);
    k.later(i * step, () => k.say({ de: n, tr: n }, { queue: true }));
  }
}

export function CubeSvg({ size = 26, color }: { size?: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="1" width="18" height="18" rx="3" fill={color} stroke="#0000004d" strokeWidth="1.5" />
      <rect x="4" y="4" width="7" height="3" rx="1.5" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function StickSvg({ width = 12, color }: { width?: number; color: string }) {
  return (
    <svg width={width} height={width * 10} viewBox="0 0 20 200" aria-hidden="true">
      <rect x="1" y="1" width="18" height="198" rx="4" fill={color} stroke="#0000004d" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1="1" x2="19" y1={(i + 1) * 20} y2={(i + 1) * 20} stroke="#00000033" strokeWidth="1.5" />
      ))}
      <rect x="4" y="5" width="4" height="190" rx="2" fill="#fff" opacity="0.35" />
    </svg>
  );
}

const GRID = Array.from({ length: 9 }, (_, i) => (i + 1) * 10);

export function PlateSvg({ size = 84, color }: { size?: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="1" y="1" width="98" height="98" rx="5" fill={color} stroke="#0000004d" strokeWidth="2" />
      {GRID.map((g) => (
        <g key={g} stroke="#00000026" strokeWidth="1">
          <line x1={g} x2={g} y1="1" y2="99" />
          <line y1={g} y2={g} x1="1" x2="99" />
        </g>
      ))}
    </svg>
  );
}

/** A thousand: ten plates stacked into a block. */
export function ThousandSvg({ size = 82, color }: { size?: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <polygon points="0,20 20,0 120,0 100,20" fill={color} stroke="#0000004d" strokeWidth="2" opacity="0.75" />
      <polygon points="100,20 120,0 120,100 100,120" fill={color} stroke="#0000004d" strokeWidth="2" opacity="0.6" />
      <rect x="0" y="20" width="100" height="100" fill={color} stroke="#0000004d" strokeWidth="2" />
      {GRID.map((g) => (
        <g key={g} stroke="#00000026" strokeWidth="1">
          <line x1={g} x2={g} y1="20" y2="120" />
          <line y1={g + 20} y2={g + 20} x1="0" x2="100" />
        </g>
      ))}
    </svg>
  );
}

/** What a piece looks like in house `h`: cube, stick, plate or block. */
export function PieceArt({ h, small = false }: { h: number; small?: boolean }) {
  const c = houseColor(h);
  const f = small ? 0.5 : 1;
  if (h === 0) return <CubeSvg size={26 * f} color={c} />;
  if (h === 1) return <StickSvg width={12 * f} color={c} />;
  if (h === 2) return <PlateSvg size={84 * f} color={c} />;
  return <ThousandSvg size={82 * f} color={c} />;
}

export function CoinSvg({ size = 60, text, brass = false }: { size?: number; text: string; brass?: boolean }) {
  const face = brass ? "#E8C766" : "#D9DDE3";
  const rim = brass ? "#B08A2E" : "#9AA1AB";
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="28" fill={face} stroke={rim} strokeWidth="3" />
      <circle cx="30" cy="30" r="22" fill="none" stroke={rim} strokeWidth="1.5" strokeDasharray="2 3" />
      <text x="30" y="36" textAnchor="middle" fontSize="16" fontWeight="800" fill="#4a4a55">
        {text}
      </text>
    </svg>
  );
}

export function EggBoxSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 100 60" aria-hidden="true">
      <rect x="2" y="2" width="96" height="56" rx="10" fill="#C9A77C" stroke="#8C6A45" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx={13 + (i % 6) * 15} cy={i < 6 ? 18 : 42} rx="6" ry="8" fill="#FFF4DC" stroke="#D9C29B" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

export function RobotSvg({ size = 70 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 70 70" aria-hidden="true">
      <line x1="35" y1="4" x2="35" y2="14" stroke="#6C7BD9" strokeWidth="3" />
      <circle cx="35" cy="5" r="4" fill="#FF7A6B" />
      <rect x="14" y="14" width="42" height="26" rx="8" fill="#B9C3F0" stroke="#6C7BD9" strokeWidth="3" />
      <circle cx="26" cy="27" r="5" fill="#fff" />
      <circle cx="44" cy="27" r="5" fill="#fff" />
      <circle cx="26" cy="27" r="2.5" fill="#333" />
      <circle cx="44" cy="27" r="2.5" fill="#333" />
      <rect x="20" y="42" width="30" height="16" rx="5" fill="#B9C3F0" stroke="#6C7BD9" strokeWidth="3" />
      <rect x="20" y="58" width="9" height="10" rx="3" fill="#6C7BD9" />
      <rect x="41" y="58" width="9" height="10" rx="3" fill="#6C7BD9" />
    </svg>
  );
}

export const LOOK = `
.tt-street { display: flex; gap: 10px; justify-content: center; align-items: flex-end; }
.tt-house { position: relative; width: 150px; height: 182px; }
.tt-roof { display: grid; place-items: end center; height: 34px; padding-bottom: 4px; font-size: 14px; font-weight: 700; color: #fff; background: var(--tt-c); clip-path: polygon(14% 0, 86% 0, 100% 100%, 0 100%); }
.tt-floor { position: absolute; left: 0; right: 0; top: 34px; bottom: 0; width: 100%; padding: 0; background: #fffaf0; border: 3px solid var(--tt-c); border-top: none; border-radius: 0 0 16px 16px; }
.tt-glow { box-shadow: 0 0 0 5px #FFD23F, 0 0 18px 6px #FFD23F; }
.tt-in { position: absolute; left: 6px; right: 6px; top: 40px; bottom: 8px; display: flex; align-items: flex-end; justify-content: center; gap: 4px; pointer-events: none; }
.tt-in > * { pointer-events: auto; }
.tt-piece { display: grid; place-items: end center; min-width: 48px; min-height: 48px; padding: 0; background: transparent; border: none; }
.tt-placed { display: grid; place-items: end center; pointer-events: none !important; }
.tt-digits { display: flex; gap: 10px; justify-content: center; margin-top: 4px; }
.tt-digits span { width: 150px; height: 44px; text-align: center; font-size: 34px; font-weight: 800; line-height: 44px; color: var(--tt-c); border-radius: 12px; }
.tt-digits span[data-new="true"] { background: #fff3c4; }
.tt-dstreet { display: flex; gap: 8px; justify-content: center; }
.tt-cell { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 88px; }
.tt-dname { font-size: 13px; font-weight: 700; color: var(--tt-c); }
.tt-box, .tt-tspot { display: grid; place-items: center; width: 100%; height: 64px; padding: 0; background: #fffaf0; border: 3px solid var(--tt-c); border-radius: 14px; }
.tt-tspot { border-style: dashed; }
/* .pl-spot (kit) would shrink the floor to a pill and drop the borders: these win by specificity. */
.tt-house .tt-floor { position: absolute; border: 3px solid var(--tt-c); border-top: none; border-radius: 0 0 16px 16px; background: #fffaf0; cursor: pointer; }
.tt-house .tt-floor[data-open="false"] { outline: none; cursor: default; background: #f6f1e6; }
.tt-cell .tt-tspot { border: 3px dashed var(--tt-c); border-radius: 14px; background: #fffaf0; cursor: pointer; }
.tt-cell .tt-tspot[data-open="false"] { outline: none; cursor: default; border-style: solid; border-color: #e4dccd; background: #f6f1e6; }
.tt-cell .tt-tspot[data-open="false"]:has(.tt-digit) { border-color: var(--tt-c); background: #fffaf0; }
.tt-digit { display: inline-block; font-size: 38px; font-weight: 800; line-height: 1; color: #3b3355; }
.tt-ghost { opacity: 0.2; }
.tt-dpiece { display: grid; place-items: center; width: 56px; height: 56px; padding: 0; font: inherit; font-size: 38px; font-weight: 800; color: #3b3355; background: #fff; border: 3px solid var(--tt-c, #c77ddb); border-radius: 12px; }
.tt-shift { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.tt-srow { display: flex; gap: 8px; align-items: flex-end; }
.tt-rowlabel { width: 80px; align-self: center; font-size: 16px; text-align: right; }
.tt-tray { display: flex; gap: 6px; width: 124px; min-height: 64px; align-items: center; }
.tt-arrow { margin: 6px 0 10px; font-size: 16px; font-weight: 700; color: #6c5a8e; }
.tt-head { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 6px; }
.tt-money { display: flex; align-items: center; justify-content: center; gap: 14px; }
.tt-coinrow { display: flex; gap: 4px; justify-content: center; margin-top: 6px; }
.tt-coinrow span { display: flex; flex-direction: column; align-items: center; width: 46px; font-size: 15px; font-weight: 700; }
.tt-coinrow b { opacity: 0; transition: opacity 0.3s; }
.tt-coinrow b[data-on="true"] { opacity: 1; }
.tt-small { font-size: 15px; text-align: center; margin: 4px 0; }
.tt-btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 8px; }
.tt-groups { display: flex; gap: 6px; justify-content: center; margin-top: 8px; }
.tt-groups span { display: grid; place-items: center; min-width: 44px; height: 40px; padding: 0 6px; font-size: 18px; font-weight: 700; background: #f3ede3; border-radius: 12px; }
.tt-groups span[data-on="true"] { background: #fff3c4; }
.tt-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.tt-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
`;
