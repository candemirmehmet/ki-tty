// Pictures, the composed compound picture, the back button and the story's CSS.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { KIT, sfx, useKitty } from "../../kit/index.ts";

const SKIN = "#F2C9A0";

/** Every picture in a 40 x 40 box. */
const ART: Readonly<Record<string, () => ReactNode>> = {
  house: () => (
    <>
      <path d="M5 19 L20 6 L35 19 Z" fill="#E36F5B" />
      <rect x="9" y="18" width="22" height="17" fill="#F6D7A7" stroke="#B9895A" strokeWidth="1.5" />
      <rect x="17" y="24" width="7" height="11" fill="#8C5A35" />
      <rect x="11" y="21" width="5" height="5" fill="#9FD3F0" />
    </>
  ),
  cat: () => (
    <>
      <path d="M9 14 L11 4 L17 11 Z M31 14 L29 4 L23 11 Z" fill="#F4A259" />
      <circle cx="20" cy="21" r="13" fill="#F4A259" />
      <circle cx="15" cy="19" r="2" fill="#333" />
      <circle cx="25" cy="19" r="2" fill="#333" />
      <path d="M18 25 Q20 27 22 25" stroke="#333" fill="none" strokeWidth="1.5" />
      <path d="M5 23 L13 24 M5 27 L13 26 M35 23 L27 24 M35 27 L27 26" stroke="#333" strokeWidth="1" />
    </>
  ),
  rose: () => (
    <>
      <path d="M20 20 L20 37" stroke="#3E9B4F" strokeWidth="3" />
      <path d="M20 30 Q12 26 11 31 Q16 34 20 30" fill="#5DBB63" />
      <circle cx="20" cy="14" r="9" fill="#E0435C" />
      <path d="M14 14 Q20 6 26 14 Q20 20 14 14" fill="#B82E45" />
    </>
  ),
  eye: () => (
    <>
      <path d="M3 20 Q20 4 37 20 Q20 36 3 20 Z" fill="#fff" stroke="#555" strokeWidth="2" />
      <circle cx="20" cy="20" r="7" fill="#4FA3E0" />
      <circle cx="20" cy="20" r="3.5" fill="#222" />
      <circle cx="22" cy="18" r="1.3" fill="#fff" />
    </>
  ),
  book: () => (
    <>
      <path d="M4 9 Q12 6 20 10 L20 34 Q12 30 4 33 Z" fill="#6C7BD9" />
      <path d="M36 9 Q28 6 20 10 L20 34 Q28 30 36 33 Z" fill="#8F9BE6" />
      <path d="M8 14 L16 15 M8 19 L16 20 M24 15 L32 14 M24 20 L32 19" stroke="#fff" strokeWidth="1.5" />
    </>
  ),
  bird: () => (
    <>
      <ellipse cx="19" cy="23" rx="12" ry="9" fill="#2EC4B6" />
      <circle cx="28" cy="15" r="6" fill="#2EC4B6" />
      <path d="M33 14 L39 16 L33 18 Z" fill="#F4B942" />
      <circle cx="29" cy="14" r="1.4" fill="#222" />
      <path d="M12 21 Q19 15 23 24 Q16 27 12 21" fill="#1E9488" />
      <path d="M7 22 L1 18 L3 26 Z" fill="#1E9488" />
      <path d="M17 31 L16 37 M22 31 L23 37" stroke="#F4B942" strokeWidth="2" />
    </>
  ),
  school: () => (
    <>
      <rect x="5" y="15" width="30" height="21" fill="#F4D58D" stroke="#B9895A" strokeWidth="1.5" />
      <path d="M3 16 L20 7 L37 16 Z" fill="#C0504D" />
      <circle cx="20" cy="12.5" r="2.5" fill="#fff" />
      <rect x="17" y="26" width="6" height="10" fill="#8C5A35" />
      <rect x="8" y="20" width="6" height="5" fill="#9FD3F0" />
      <rect x="26" y="20" width="6" height="5" fill="#9FD3F0" />
      <path d="M20 7 L20 1 L26 3 L20 5" fill="#E36F5B" stroke="#555" strokeWidth="0.8" />
    </>
  ),
  child: () => (
    <>
      <circle cx="20" cy="10" r="7" fill={SKIN} />
      <path d="M13 8 Q20 0 27 8 Q20 5 13 8" fill="#6B4226" />
      <path d="M12 32 L14 18 Q20 15 26 18 L28 32 Z" fill="#FF7A6B" />
      <path d="M14 20 L8 27 M26 20 L32 27" stroke={SKIN} strokeWidth="3" strokeLinecap="round" />
      <path d="M16 32 L16 39 M24 32 L24 39" stroke="#4A5A8A" strokeWidth="3.5" />
      <circle cx="17.5" cy="10" r="1" fill="#333" />
      <circle cx="22.5" cy="10" r="1" fill="#333" />
    </>
  ),
  lake: () => (
    <>
      <ellipse cx="20" cy="26" rx="17" ry="9" fill="#4FA3E0" />
      <path d="M9 25 Q12 23 15 25 M22 28 Q25 26 28 28" stroke="#fff" strokeWidth="1.5" fill="none" />
      <path d="M4 22 L6 12 L8 22 M32 21 L34 11 L36 21" stroke="#3E9B4F" strokeWidth="2" fill="none" />
    </>
  ),
  forest: () => (
    <>
      <path d="M8 30 L14 8 L20 30 Z" fill="#3E9B4F" />
      <path d="M18 32 L25 5 L32 32 Z" fill="#2F7D3E" />
      <path d="M26 33 L32 14 L38 33 Z" fill="#5DBB63" />
      <path d="M14 30 L14 36 M25 32 L25 37 M32 33 L32 37" stroke="#7A4A24" strokeWidth="2.5" />
    </>
  ),
  apple: () => (
    <>
      <circle cx="20" cy="23" r="13" fill="#E0435C" />
      <path d="M20 11 L21 4" stroke="#7A4A24" strokeWidth="2.5" />
      <path d="M21 7 Q28 2 30 8 Q24 11 21 7" fill="#5DBB63" />
      <ellipse cx="15" cy="19" rx="3" ry="4" fill="#fff" opacity="0.5" />
    </>
  ),
  tree: () => (
    <>
      <rect x="17" y="22" width="6" height="16" fill="#8C5A35" />
      <circle cx="20" cy="15" r="12" fill="#5DBB63" />
      <circle cx="12" cy="20" r="7" fill="#4CA857" />
      <circle cx="28" cy="20" r="7" fill="#4CA857" />
    </>
  ),
  door: () => (
    <>
      <rect x="9" y="3" width="22" height="35" rx="2" fill="#A86B3C" stroke="#7A4A24" strokeWidth="2" />
      <rect x="13" y="8" width="14" height="10" rx="1" fill="#C98A55" />
      <rect x="13" y="22" width="14" height="11" rx="1" fill="#C98A55" />
      <circle cx="27" cy="21" r="1.8" fill="#F4B942" />
    </>
  ),
  hand: () => (
    <>
      <rect x="11" y="18" width="18" height="18" rx="7" fill={SKIN} />
      <rect x="11" y="6" width="4" height="16" rx="2" fill={SKIN} />
      <rect x="16" y="3" width="4" height="18" rx="2" fill={SKIN} />
      <rect x="21" y="4" width="4" height="18" rx="2" fill={SKIN} />
      <rect x="26" y="8" width="4" height="15" rx="2" fill={SKIN} />
      <path d="M12 27 L5 20" stroke={SKIN} strokeWidth="4.5" strokeLinecap="round" />
    </>
  ),
  shoe: () => (
    <>
      <path d="M4 30 L6 16 L16 16 Q18 23 27 24 Q36 25 36 32 L4 32 Z" fill="#C0504D" />
      <rect x="3" y="31" width="34" height="4" rx="2" fill="#555" />
      <path d="M9 20 L15 20 M9 24 L16 24" stroke="#fff" strokeWidth="1.5" />
    </>
  ),
  snow: () => (
    <g stroke="#4FA3E0" strokeWidth="2.5" strokeLinecap="round" fill="none">
      <path d="M20 4 L20 36 M6 12 L34 28 M6 28 L34 12" />
      <path d="M16 7 L20 11 L24 7 M16 33 L20 29 L24 33" />
    </g>
  ),
  ball: () => (
    <>
      <circle cx="20" cy="20" r="15" fill="#fff" stroke="#333" strokeWidth="2" />
      <path d="M20 13 L26 17 L24 24 L16 24 L14 17 Z" fill="#333" />
    </>
  ),
  man: () => (
    <>
      <circle cx="20" cy="9" r="6.5" fill={SKIN} />
      <path d="M16 11.5 Q20 14 24 11.5" stroke="#6B4226" strokeWidth="1.8" fill="none" />
      <path d="M11 34 L13 17 Q20 14 27 17 L29 34 Z" fill="#6C7BD9" />
      <path d="M13 19 L7 28 M27 19 L33 28" stroke={SKIN} strokeWidth="3" strokeLinecap="round" />
      <path d="M16 34 L16 40 M24 34 L24 40" stroke="#444" strokeWidth="3.5" />
    </>
  ),
  fish: () => (
    <>
      <ellipse cx="18" cy="20" rx="13" ry="9" fill="#F4B942" />
      <path d="M30 20 L39 12 L39 28 Z" fill="#FF9F43" />
      <circle cx="11" cy="18" r="1.8" fill="#222" />
      <path d="M17 13 Q21 20 17 27" stroke="#E08A1E" fill="none" strokeWidth="1.5" />
    </>
  ),
  star: () => <path d="M20 3 L25 15 L38 15 L27.5 23 L31.5 36 L20 28 L8.5 36 L12.5 23 L2 15 L15 15 Z" fill="#F4B942" stroke="#D99A1E" strokeWidth="1.5" />,
  hat: () => (
    <>
      <ellipse cx="20" cy="30" rx="17" ry="5" fill="#444" />
      <rect x="11" y="10" width="18" height="20" rx="2" fill="#555" />
      <rect x="11" y="24" width="18" height="4" fill="#C0504D" />
    </>
  ),
};

/** The German words that have a picture. */
export const DE_ART: Readonly<Record<string, string>> = {
  Apfel: "apple", Baum: "tree", Haus: "house", Tür: "door", Hand: "hand", Schuh: "shoe",
  Schnee: "snow", Ball: "ball", Mann: "man", Fisch: "fish", Stern: "star", Hut: "hat",
};

export function Pic({ name, size = 48 }: { name: string; size?: number }) {
  const draw = ART[name];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {draw ? draw() : null}
    </svg>
  );
}

/** A compound picture: the last word big (it says what it is), the first word as a little badge on it. */
export function Compose({ a, b, size = 80 }: { a: string; b: string; size?: number }) {
  const { calm } = useKitty();
  const badge = Math.round(size * 0.5);
  return (
    <motion.span
      className="wp-compose"
      style={{ width: size, height: size }}
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
      animate={calm ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={calm ? undefined : { type: "spring", stiffness: 300, damping: 14 }}
    >
      <Pic name={b} size={size} />
      <span className="wp-compose-a" style={{ width: badge, height: badge }}>
        <Pic name={a} size={Math.round(badge * 0.8)} />
      </span>
    </motion.span>
  );
}

/** A compound written in two colours: the first part, then the last part that says what it is. */
export function CompoundWord({ parts, lastOn = true }: { parts: readonly string[]; lastOn?: boolean }) {
  return (
    <span className="wp-cw">
      {parts.map((p, i) => {
        const last = i === parts.length - 1;
        return (
          <span key={i} className={last && lastOn ? "wp-cw-b" : "wp-cw-a"}>
            {i === 0 ? p : p.toLowerCase()}
          </span>
        );
      })}
    </span>
  );
}

export const joinWord = (parts: readonly string[]): string => parts.map((p, i) => (i === 0 ? p : p.toLowerCase())).join("");

/** The way back inside an extra example or a practice round, to where she came from. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="wp-back"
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

export const LOOK = `
.wp-sort, .wp-join { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.wp-tray { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; min-height: 56px; }
.pl-piece.wp-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 72px; min-height: 56px; padding: 4px 8px; font-size: 20px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 16px; }
.wp-gloss { font-size: 13px; color: #6b6157; }
.wp-piles { display: flex; gap: 18px; justify-content: center; }
.pl-spot.wp-pile { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 300px; min-height: 120px; padding: 8px; border: 3px dashed #c9bba5; border-radius: 20px; }
/* Both piles one fill: the ending on each pile names it, so no colour stands for a side. */
.pl-spot.wp-pile { background: #f7f2ea; }
/* Cards she can take look like cards to lift; places that take nothing now are quiet (solid, pale). */
.pl-piece.wp-card:not([aria-disabled="true"]) { border-color: #c9a96e; box-shadow: 0 4px 0 #e0cba3; }
@media (hover: hover) { .pl-piece.wp-card:not([aria-disabled="true"]):hover { border-color: #6c7bd9; } }
.pl-piece.wp-card[aria-disabled="true"] { filter: grayscale(0.7); opacity: 0.6; border-color: #ebe3d6; cursor: default; }
.pl-spot.wp-pile[data-open="false"], .pl-spot.wp-target[data-open="false"], .pl-spot.wp-slot[data-open="false"] { border-style: solid; border-color: #ebe3d6; }
.wp-tap { display: inline-flex; }
.wp-end { font-size: 24px; }
.wp-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.wp-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px 2px 4px; font-size: 19px; background: #fff; border: 2px solid #e8d9bf; border-radius: 12px; }
.wp-word { letter-spacing: 0.5px; }
.wp-mark { color: #fff; background: #6c7bd9; border-radius: 6px; padding: 0 2px; }
.wp-suf { color: #c0504d; font-weight: 700; }
.wp-strip { display: flex; justify-content: center; gap: 24px; }
.wp-letters { display: inline-flex; gap: 4px; }
.wp-letter { position: relative; display: grid; place-items: center; width: 34px; height: 38px; font-size: 22px; background: #fff; border: 2px solid #e8d9bf; border-radius: 8px; }
.wp-compose { position: relative; display: inline-block; }
.wp-compose-a { position: absolute; left: -8px; top: -8px; display: grid; place-items: center; background: #fff; border: 2px solid #e8d9bf; border-radius: 50%; }
.wp-targets { display: flex; gap: 16px; }
.pl-spot.wp-target { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 170px; min-height: 150px; padding: 8px; font-size: 20px; background: #f7f2ea; border: 3px dashed #c9bba5; border-radius: 20px; }
.wp-cw { font-size: 22px; }
.wp-cw-a { color: #4a5aa8; }
.wp-cw-b { color: #c0504d; font-weight: 700; }
.wp-idea { display: flex; gap: 32px; justify-content: center; align-items: center; flex-wrap: wrap; }
.wp-rule { display: flex; flex-direction: column; gap: 10px; font-size: 24px; }
.wp-rule span { padding: 8px 16px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 16px; }
.wp-sum { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 24px; }
.wp-sum-pics { display: flex; align-items: center; gap: 10px; }
.wp-slots { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 28px; }
.pl-spot.wp-slot { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; width: 130px; min-height: 104px; padding: 6px; font-size: 19px; background: #f7f2ea; border: 3px dashed #c9bba5; border-radius: 18px; }
.wp-slot small { font-size: 13px; color: #6b6157; }
.pl-spot.wp-slot[data-hl="true"] { border-color: #c0504d; border-style: solid; }
.wp-result { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 150px; }
.wp-target-word { margin: 0; font-size: 30px; text-align: center; }
.wp-controls { display: flex; justify-content: center; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 8px; }
.wp-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.wp-back:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
`;
