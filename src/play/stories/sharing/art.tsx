// Pictures, small helpers and the look of the sharing story.
import { HeartSvg, KIT, Person, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, Counting, Kitty } from "../../kit/index.ts";
import { T } from "./text.ts";

export type Owner = "papa" | "mama" | "dede" | "babaanne" | "you";
export const ownerName = (o: Owner): Bi => (o === "you" ? T.you : KIT[o]);
export const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

export function OwnerPic({ o, size = 40 }: { o: Owner; size?: number }) {
  if (o === "you") {
    return (
      <span className="sh-you" style={{ width: size, height: size }}>
        <HeartSvg size={size * 0.7} />
      </span>
    );
  }
  return <Person who={o} size={size} />;
}

/** A round butter biscuit with chocolate drops. */
export function GuetzliSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill="#E8B26A" stroke="#B9803D" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="12" fill="none" stroke="#F3CD8E" strokeWidth="2" strokeDasharray="2 4" />
      <circle cx="14" cy="15" r="2.4" fill="#6B3E1F" />
      <circle cx="25" cy="13" r="2" fill="#6B3E1F" />
      <circle cx="23" cy="24" r="2.6" fill="#6B3E1F" />
      <circle cx="13" cy="25" r="2" fill="#6B3E1F" />
      <ellipse cx="13" cy="10" rx="4" ry="2" fill="#fff" opacity="0.4" />
    </svg>
  );
}

/** A paper bag; closed it has a red ribbon. */
export function BagSvg({ size = 80, closed = false }: { size?: number; closed?: boolean }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 60 70" aria-hidden="true">
      <path d="M8 20 L52 20 L48 66 L12 66 Z" fill="#D9B98C" stroke="#A3825A" strokeWidth="2.5" strokeLinejoin="round" />
      {closed ? (
        <>
          <path d="M12 20 L18 5 L42 5 L48 20 Z" fill="#CBA676" stroke="#A3825A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M20 12 C25 17 35 17 40 12" stroke="#FF7A6B" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <path d="M8 20 L14 11 L46 11 L52 20" fill="#EAD3AE" stroke="#A3825A" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** A roll of 10 Guetzli in paper, for the steeper practice. */
export function TenPackSvg({ h = 40 }: { h?: number }) {
  return (
    <svg width={h * 0.35} height={h} viewBox="0 0 14 40" aria-hidden="true">
      <rect x="1" y="1" width="12" height="38" rx="5" fill="#E8B26A" stroke="#B9803D" strokeWidth="1.5" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1="2" x2="12" y1={4.8 + i * 3.6} y2={4.8 + i * 3.6} stroke="#B9803D" strokeWidth="0.8" />
      ))}
      <rect x="1" y="14" width="12" height="12" fill="#6C7BD9" />
      <text x="7" y="23" fontSize="8" textAnchor="middle" fill="#fff" fontWeight="700">
        10
      </text>
    </svg>
  );
}

export const MARBLE_COLORS = ["#FF7A6B", "#2EC4B6", "#6C7BD9", "#F4B942", "#C77DDB"] as const;
export function MarbleSvg({ size = 22, color = "#2EC4B6" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill={color} stroke="#00000033" strokeWidth="1" />
      <path d="M5 11 C8 7 12 13 15 9" stroke="#ffffffaa" strokeWidth="1.6" fill="none" />
      <circle cx="7" cy="6.5" r="2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

export function EggSvg({ size = 26 }: { size?: number }) {
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 20 25" aria-hidden="true">
      <ellipse cx="10" cy="13.5" rx="8.5" ry="10.5" fill="#FFF4DC" stroke="#D9C29B" strokeWidth="1.5" />
      <ellipse cx="7" cy="9" rx="2.5" ry="3.5" fill="#fff" opacity="0.8" />
    </svg>
  );
}

const HAIR = ["#5B341F", "#F4B942", "#1F1F1F", "#C0522B", "#8A5A3B"] as const;
/** A child at the birthday table; `i` picks hair and shirt. */
export function KidSvg({ i, size = 46 }: { i: number; size?: number }) {
  const hair = HAIR[i % HAIR.length] ?? "#5B341F";
  const shirt = MARBLE_COLORS[i % MARBLE_COLORS.length] ?? "#2EC4B6";
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 40 C8 30 13 27 20 27 C27 27 32 30 32 40 Z" fill={shirt} />
      <circle cx="20" cy="16" r="10" fill="#F6CBA4" />
      <path d="M10 15 C10 6 30 6 30 15 C27 10 14 10 10 15 Z" fill={hair} />
      <circle cx="16.5" cy="17" r="1.4" fill="#3a2a20" />
      <circle cx="23.5" cy="17" r="1.4" fill="#3a2a20" />
      <path d="M17 21 C19 23 21 23 23 21" stroke="#3a2a20" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Three Guetzli on a plate, for the home tile. */
export function ShareIcon() {
  return (
    <span style={{ display: "grid", justifyItems: "center" }}>
      <span style={{ display: "flex", gap: 2, marginBottom: -14 }}>
        <GuetzliSvg size={34} />
        <GuetzliSvg size={34} />
        <GuetzliSvg size={34} />
      </span>
      <svg width="116" height="34" viewBox="0 0 116 34" aria-hidden="true">
        <ellipse cx="58" cy="17" rx="56" ry="15" fill="#fffdf8" stroke="#d8cdbd" strokeWidth="3" />
        <ellipse cx="58" cy="17" rx="38" ry="9" fill="none" stroke="#e6ddcf" strokeWidth="2" />
      </svg>
    </span>
  );
}

/** The way back inside an extra example or a practice round, to where she came from. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="sh-back"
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

/** Lights up `groups` running totals one after another; KI-tty says each one aloud (3, 6, 9...). */
export function countTotals(k: Kitty, count: Counting, key: string, groups: number, per: number, step: number, then?: () => void): void {
  count.run(key, groups, { step, say: (i) => k.t(T.num(i * per)), then });
}

/** Counts several piles one after another (keys `${prefix}0`, `${prefix}1`...), every number spoken. */
export function countEach(count: Counting, prefix: string, ns: readonly number[], then?: () => void, i = 0): void {
  const n = ns[i];
  if (n === undefined) {
    then?.();
    return;
  }
  count.run(`${prefix}${i}`, n, { speak: true, then: () => countEach(count, prefix, ns, then, i + 1) });
}

export function Look() {
  return (
    <style href="ki-tty-sharing" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
/* 232 + 14 + 3 x 132 + 2 x 6 = 654: the tray and three plates fit the 660 px story without a sideways scroll. */
.sh-row2 { display: flex; align-items: center; justify-content: center; gap: 14px; }
.sh-tray { display: grid; grid-template-columns: repeat(4, 50px); grid-auto-rows: 50px; gap: 4px; min-width: 216px; min-height: 162px; align-content: center; justify-content: center; padding: 8px; background: #f3ede3; border-radius: 22px; }
.sh-cookie { display: grid; place-items: center; width: 50px; height: 50px; padding: 0; }
.sh-plates { display: flex; gap: 6px; align-items: flex-end; justify-content: center; }
.sh-seat { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.sh-who { display: flex; align-items: center; gap: 6px; min-height: 44px; font-size: 16px; }
.sh-you { display: grid; place-items: center; background: #ffe3ea; border-radius: 50%; }
.sh-plate { position: relative; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 2px; width: 132px; height: 100px; min-height: 48px; padding: 16px 22px; font: inherit; border: 0; border-radius: 50%; cursor: pointer;
  background: radial-gradient(ellipse at center, #fffdf8 0 50%, #e6ddcf 51% 55%, #fffdf8 56% 68%, #d8cdbd 69% 71%, transparent 72%); }
.sh-plate:focus-visible, .sh-bag:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.sh-plate[data-extra="true"] { box-shadow: 0 0 0 4px #F4B94288; }
.sh-c { position: relative; display: inline-flex; }
.sh-c[data-extra="true"] { filter: drop-shadow(0 0 4px #F4B942); }
.sh-total { display: grid; place-items: center; min-width: 32px; height: 30px; padding: 0 6px; color: #fff; font-size: 17px; background: #6c7bd9; border-radius: 15px; opacity: 0; transition: opacity 0.3s; }
.sh-total[data-on="true"] { opacity: 1; }
.sh-restbox { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 96px; height: 100px; font-size: 15px; border: 3px dashed #d8cdbd; border-radius: 22px; }
.sh-bags { display: flex; gap: 14px; align-items: flex-end; min-width: 330px; }
.sh-bag { position: relative; display: grid; place-items: center; width: 96px; height: 112px; padding: 0; font: inherit; background: none; border: 0; border-radius: 18px; }
.sh-bag-in { position: absolute; bottom: 14px; left: 50%; display: grid; grid-template-columns: repeat(2, 24px); gap: 1px; transform: translateX(-50%); }
.sh-guess { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
.sh-guess .pl-hint { flex-basis: 100%; }
.sh-tap { display: inline-flex; }
.sh-plates .pl-spot.sh-plate { border: 4px dashed #d8cdbd; border-radius: 50%; opacity: 0.75; }
.sh-plates .pl-spot.sh-plate.sh-wait { border: 4px solid #F4B942; background-color: #fff4cf; opacity: 1; }
@media (hover: hover) { button.sh-plate:not(:disabled):hover { outline: 4px solid #6c7bd9; outline-offset: 2px; } }
/* Ready look without hover: a count plate stands on a shadow while it can be tapped. */
button.sh-plate:not(.pl-spot):not(:disabled) { filter: drop-shadow(0 4px 0 #cbbfa9); }
.sh-rows { display: grid; gap: 6px; padding: 10px 14px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.sh-rowline { display: flex; align-items: center; gap: 6px; }
.sh-rowline .sh-who { width: 92px; min-height: 40px; }
.sh-eqs { display: flex; justify-content: center; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 8px; }
.sh-col { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.sh-ctrl { display: flex; justify-content: center; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 8px; }
.sh-ctrl p { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.sh-ppile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 3px; max-width: 640px; min-height: 44px; padding: 6px 12px; background: #f3ede3; border-radius: 18px; }
.sh-ppile .sh-tag { margin-right: 8px; font-size: 16px; font-weight: 700; }
.sh-pplates { display: flex; gap: 8px; justify-content: center; margin-top: 10px; }
.sh-pplate { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 3px; min-height: 120px; padding: 8px 4px; background: #fffdf8; border: 3px solid #e6ddcf; border-radius: 40px; }
.sh-ptens { display: flex; gap: 2px; min-height: 4px; }
.sh-pones { display: grid; grid-template-columns: repeat(4, 15px); gap: 1px; }
.sh-pnum { margin-top: auto; font-size: 18px; font-weight: 700; }
.sh-kids { display: flex; gap: 12px; justify-content: center; }
.sh-kid { display: flex; flex-direction: column; align-items: center; width: 92px; }
.sh-kid-m { display: grid; grid-template-columns: repeat(2, 22px); gap: 2px; min-height: 48px; }
.sh-boxes { display: flex; gap: 16px; justify-content: center; }
.sh-box { display: grid; grid-template-columns: repeat(3, 34px); grid-auto-rows: 38px; gap: 4px; padding: 8px; background: #C9A77C; border: 3px solid #8C6A45; border-radius: 16px; }
.sh-cup { position: relative; display: grid; place-items: center; background: #B48D60; border-radius: 50%; }
.sh-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.sh-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
`;
