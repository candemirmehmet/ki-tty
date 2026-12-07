// Pictures, the sock piles and the shared bits of the odd-even story.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { BigButton, CountBadge, KIT, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Counting, Kitty } from "../../kit/index.ts";
import { T } from "./text.ts";

export const SOCK = "#2EC4B6";

/** One of Papa's socks; all look the same, so any two make a pair. */
export function SockSvg({ size = 30, tint = SOCK, ghost = false, flip = false }: { size?: number; tint?: string; ghost?: boolean; flip?: boolean }) {
  return (
    <svg width={size} height={size * 1.45} viewBox="0 0 30 44" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path
        d="M8 2 L20 2 L20 26 Q20 30 25 31 Q30 33 29 38 Q28 42 23 42 L13 42 Q7 42 7 35 Z"
        fill={ghost ? "#efe9e0" : tint}
        stroke={ghost ? "#cfc6b8" : "#1d6f68"}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeDasharray={ghost ? "3 3" : undefined}
      />
      {!ghost && (
        <>
          <rect x="8" y="5" width="12" height="3" fill="#fff" opacity="0.85" />
          <rect x="8" y="10" width="12" height="2" fill="#fff" opacity="0.6" />
          <path d="M24 42 Q28 42 29 38 Q29 35 27 33 Q24 37 24 42 Z" fill="#1d6f68" opacity="0.45" />
        </>
      )}
    </svg>
  );
}

const SKIN = ["#F2C9A0", "#D9A577", "#B9825A", "#F5D3B3"] as const;
const SHIRT = ["#FF7A6B", "#6C7BD9", "#F4B942", "#C77DDB", "#7BC86C", "#4FA3E0"] as const;

/** A child from the class, seen from the front. */
export function ChildSvg({ size = 36, i = 0 }: { size?: number; i?: number }) {
  const skin = SKIN[i % SKIN.length];
  const shirt = SHIRT[i % SHIRT.length];
  return (
    <svg width={size} height={size * 1.45} viewBox="0 0 30 44" aria-hidden="true">
      <rect x="9" y="34" width="4" height="9" rx="2" fill="#4a4a5a" />
      <rect x="17" y="34" width="4" height="9" rx="2" fill="#4a4a5a" />
      <rect x="6" y="17" width="18" height="19" rx="6" fill={shirt} />
      <circle cx="15" cy="10" r="8" fill={skin} />
      <path d={i % 2 ? "M7 9 Q8 1 15 2 Q22 1 23 9 Q19 5 15 6 Q11 5 7 9 Z" : "M7 10 Q6 2 15 2 Q24 2 23 10 L23 16 L21 9 Q15 6 9 9 L7 16 Z"} fill="#5B341F" />
      <circle cx="12" cy="11" r="1.2" fill="#333" />
      <circle cx="18" cy="11" r="1.2" fill="#333" />
      <path d="M12.5 14 Q15 16 17.5 14" stroke="#333" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A shoe from the side; `flip` turns it, so two make a pair. */
export function ShoeSvg({ size = 40, tint = "#6C7BD9", flip = false }: { size?: number; tint?: string; flip?: boolean }) {
  return (
    <svg width={size} height={size * 0.64} viewBox="0 0 44 28" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 22 Q4 9 10 8 L19 8 Q21 14 30 15 Q40 16 40 22 L40 24 L4 24 Z" fill={tint} stroke="#00000044" strokeWidth="1.5" />
      <rect x="3" y="23" width="38" height="3.5" rx="1.7" fill="#3d3d4a" />
      <path d="M21 13 L25 11 M24 14 L28 12" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** A sock that has no partner yet: it looks around (not in calm mode). */
export function LonelySock({ size = 28, layoutId }: { size?: number; layoutId?: string }) {
  const k = useKitty();
  return (
    <motion.span
      className="oe-lonely"
      layoutId={k.calm ? undefined : layoutId}
      animate={k.calm ? undefined : { rotate: [0, -9, 9, 0] }}
      transition={k.calm ? undefined : { duration: 1.6, repeat: Infinity, repeatDelay: 1.4 }}
    >
      <SockSvg size={size} />
    </motion.span>
  );
}

/** Two socks in a pocket; `n` puts a count badge on it. */
export function SockPair({ size = 28, n, fresh = false, lead }: { size?: number; n?: number; fresh?: boolean; lead?: ReactNode }) {
  return (
    <span className="oe-pair" data-fresh={fresh}>
      {lead ?? <SockSvg size={size} />}
      <SockSvg size={size} flip />
      {n !== undefined && <CountBadge n={n} />}
    </span>
  );
}

/** `n` socks laid out as pairs, then the lonely one (unless `lonely` is off). Badges count pairs from `offset`. */
export function SockPile({ n, size = 28, offset = 0, shown = 0, lonely = true, extra }: { n: number; size?: number; offset?: number; shown?: number; lonely?: boolean; extra?: ReactNode }) {
  return (
    <div className="oe-pile">
      {Array.from({ length: Math.floor(n / 2) }, (_, i) => (
        <SockPair key={i} size={size} n={shown > offset + i ? offset + i + 1 : undefined} />
      ))}
      {lonely && n % 2 === 1 && <LonelySock size={size} />}
      {extra}
    </div>
  );
}

/** "gerade" and "ungerade", each with its little picture. */
export function OddEvenButtons({ onPick }: { onPick: (c: "even" | "odd") => void }) {
  return (
    <>
      <BigButton tone="plain" onClick={() => onPick("even")}>
        <span className="oe-icon" aria-hidden="true">
          <SockSvg size={18} />
          <SockSvg size={18} flip />
        </span>
        <Txt line={T.even} />
      </BigButton>
      <BigButton tone="plain" onClick={() => onPick("odd")}>
        <span className="oe-icon" aria-hidden="true">
          <SockSvg size={18} />
          <SockSvg size={18} flip />
          <span className="oe-icon-gap" />
          <SockSvg size={18} />
        </span>
        <Txt line={T.odd} />
      </BigButton>
    </>
  );
}

/** The way back inside an extra example or a practice round. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="oe-back"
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

/** Counts n groups of `by`: the badges light up and KI-tty says 10, 20, 30 ... aloud. */
export function countBy(k: Kitty, count: Counting, key: string, n: number, by: number, step: number, then?: () => void): void {
  count.run(key, n, { step, then });
  for (let i = 1; i <= n; i++) {
    const s = String(i * by);
    k.later(i * step, () => k.say({ de: s, tr: s }, { queue: true }));
  }
}

/** The number with its last digit marked. */
export function LastDigit({ n }: { n: number }) {
  const s = String(n);
  return (
    <span>
      {s.slice(0, -1)}
      <b className="oe-last">{s.slice(-1)}</b>
    </span>
  );
}

export const LOOK = `
.oe-title { display: flex; align-items: flex-end; gap: 4px; }
.oe-hang { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.oe-line { position: relative; display: flex; justify-content: center; gap: 8px; min-width: 560px; min-height: 84px; padding: 6px 20px 0; }
.oe-line::before { content: ""; position: absolute; left: 0; right: 0; top: 12px; height: 3px; background: #a98b6a; border-radius: 2px; }
.oe-piece { position: relative; display: grid; justify-items: center; align-content: start; width: 52px; min-height: 76px; padding: 0; }
.oe-peg { width: 8px; height: 14px; margin-bottom: -5px; background: #e8a33d; border-radius: 2px; z-index: 1; }
.oe-pockets { display: flex; justify-content: center; gap: 14px; }
.oe-pocket { position: relative; display: flex; gap: 2px; padding: 6px; background: #f3ede3; border: 3px solid #e2d6c2; border-radius: 18px; }
.oe-pocket[data-full="true"] { background: #dff5f2; border-color: #2ec4b6; }
.oe-pocket[data-lonely="true"] { border-color: #f4b942; border-style: dashed; }
.oe-slot { display: grid; place-items: center; width: 52px; height: 66px; padding: 0; border-radius: 12px; }
.oe-pile { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; max-width: 290px; min-height: 56px; }
.oe-pair { position: relative; display: inline-flex; padding: 3px 6px; background: #dff5f2; border: 2px solid #2ec4b6; border-radius: 14px; }
.oe-pair > svg + svg { margin-left: -6px; }
.oe-pair[data-fresh="true"] { background: #fff4d6; border-color: #f4b942; }
.oe-lonely { display: inline-flex; padding: 3px 4px; border: 2px dashed #f4b942; border-radius: 14px; }
.oe-lone-btn { display: grid; place-items: center; min-width: 52px; min-height: 56px; padding: 0; border-radius: 14px; }
.oe-baskets { display: flex; align-items: center; justify-content: center; gap: 18px; }
.oe-basket { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 14px 12px; background: #f6e7cf; border: 3px solid #c9a77c; border-radius: 10px 10px 26px 26px; }
.oe-basket h3, .oe-mid h3 { margin: 0; font-size: 19px; }
.oe-mid { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 70px; font-size: 40px; }
.oe-icon { display: inline-flex; align-items: center; }
.oe-icon > svg + svg { margin-left: -4px; }
.oe-icon-gap { width: 6px; }
.oe-rules { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.oe-rules .pl-math { font-size: 28px; }
.oe-last { color: #e0533f; }
.oe-problem { display: flex; justify-content: center; }
.oe-controls { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; }
.oe-controls p { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
.oe-bags { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; }
.oe-bag { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 70px; padding: 6px 2px; background: #e9d6b4; border: 3px solid #b08c5c; border-radius: 12px 12px 22px 22px; font-size: 16px; }
.oe-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.oe-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.oe-kids { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 4px 10px; max-width: 520px; min-height: 150px; }
.oe-kids[data-lined="true"] { display: grid; grid-template-rows: repeat(2, auto); grid-auto-flow: column; gap: 4px 12px; max-width: none; }
.oe-kid { position: relative; display: inline-flex; }
.oe-kids[data-lined="true"] .oe-kid:nth-child(odd) .pl-badge { top: -14px; }
.oe-mat { display: flex; justify-content: center; gap: 18px; padding: 10px 16px; background: #c86b5b33; border: 3px dashed #c86b5b; border-radius: 16px; }
.oe-owner { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 15px; }
.oe-shoes { display: flex; gap: 2px; }
.oe-shoe { position: relative; display: inline-flex; }
.oe-shelf { display: grid; grid-template-columns: repeat(5, 84px); gap: 8px; }
.oe-box { position: relative; display: flex; flex-direction: column; align-items: center; padding: 4px; background: #fff; border: 3px solid #e2d6c2; border-radius: 10px; font-size: 18px; }
.oe-box[data-on="true"] { border-color: #6c7bd9; background: #eef0fb; }
.oe-box-pairs { display: flex; gap: 2px; }
.oe-box-pairs i { width: 10px; height: 8px; background: #6c7bd9; border-radius: 4px 4px 2px 2px; }
.oe-row { display: flex; align-items: center; justify-content: center; gap: 18px; }
`;
