// The round button of the time stories ("one whole round", "+1 hour", the +1 and -1 nudges), and of any story
// that turns something (a solid's quarter turn). It knows no clock: onPress is the story's. Moved out of clock.tsx,
// which re-exports it.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { HAND_INK, polar } from "./clock-math.ts";
import { useKitty } from "./kitty.tsx";
import { sfx } from "./sound.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";
import { notYetHelp } from "./turning.tsx";

// The clock face's paper and ink (clock.tsx), for the little clock on the round icon.
const FACE = "#FFF8EC";
const BROWN = "#4A2E1F";

interface TurnButtonProps {
  /** aria-label */
  readonly label: Bi;
  /** Visible text under the icon: 'Eine Runde' / 'Bir tur', '+1 Std.', '+1'. */
  readonly caption?: Bi | string;
  /** Default 'round': a curved arrow once round a little 12. */
  readonly icon?: "round" | "plus" | "minus" | ReactNode;
  /** Start it with k.cut(); set value and a sweep in the same update. */
  readonly onPress: () => void;
  /** Diameter, default 88, at least 48. */
  readonly size?: number;
  /** Not yet: the help line and the hand. */
  readonly disabled?: boolean;
  /** data-pop: hers when her turn begins (never on the one right answer). */
  readonly pop?: boolean;
  readonly guide?: boolean;
}

function TurnIcon({ icon, px }: { icon: "round" | "plus" | "minus"; px: number }) {
  if (icon !== "round") {
    return (
      <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden="true">
        <rect x={10} y={20.5} width={28} height={7} rx={3.5} fill="#fff" />
        {icon === "plus" && <rect x={20.5} y={10} width={7} height={28} rx={3.5} fill="#fff" />}
      </svg>
    );
  }
  const a = polar(24, 24, 18, 25);
  const b = polar(24, 24, 18, 320);
  const tip = polar(24, 24, 18, 340);
  const l = polar(24, 24, 13, 318);
  const r = polar(24, 24, 23, 318);
  return (
    <svg width={px} height={px} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx={24} cy={24} r={11} fill={FACE} />
      <line x1={24} y1={14.5} x2={24} y2={17.5} stroke={BROWN} strokeWidth={2} strokeLinecap="round" />
      <line x1={24} y1={24} x2={24} y2={16.5} stroke={HAND_INK.long} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={24} y1={24} x2={28.5} y2={24} stroke={HAND_INK.short} strokeWidth={2.8} strokeLinecap="round" />
      <path d={`M${a.x} ${a.y}A18 18 0 1 1 ${b.x} ${b.y}`} fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M${l.x} ${l.y}L${tip.x} ${tip.y}L${r.x} ${r.y}Z`} fill="#fff" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

/** One round button for 'one whole round', '+1 hour' and the +1 and -1 nudges. It knows no clock: onPress is the story's. */
export function TurnButton({ label, caption, icon = "round", onPress, size = 88, disabled = false, pop = false, guide = false }: TurnButtonProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const px = Math.max(48, size);
  const cap = caption === undefined ? null : typeof caption === "string" ? caption : caption[lang];
  const off = watching || disabled;
  const builtIn = icon === "round" ? "round" : icon === "plus" ? "plus" : icon === "minus" ? "minus" : null;
  return (
    <motion.button
      type="button"
      className="pl-clock-turn"
      lang={HTML_LANG[lang]}
      aria-label={label[lang]}
      aria-disabled={off}
      data-pop={pop ? "" : undefined}
      data-guide={guide && !disabled ? "tap" : undefined}
      whileTap={calm || off ? undefined : { scale: 0.95 }}
      onClick={() => {
        if (watching) {
          nudgeWatch();
          return;
        }
        if (disabled) {
          notYetHelp(lang);
          return;
        }
        sfx.tap();
        onPress();
      }}
    >
      <span className="pl-clock-turn-disc" style={{ width: px, height: px }}>
        {builtIn ? <TurnIcon icon={builtIn} px={Math.round(px * 0.72)} /> : icon}
      </span>
      {cap !== null && <span className="pl-clock-turn-cap">{cap}</span>}
    </motion.button>
  );
}
