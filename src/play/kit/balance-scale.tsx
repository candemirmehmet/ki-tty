// A two-pan scale (balance, kitchen-scale). Pans hold whatever the story puts in them; the scale only tips.
import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { useKitty } from "./kitty.tsx";
import type { Bi } from "./types.ts";
import { calmMotion } from "./motion.ts";

/** Which pan is down: 1 the left, -1 the right, 0 level. */
export type Tilt = -1 | 0 | 1;

/** The tilt for two weights in any one unit (apples, grams). */
export function tiltOf(left: number, right: number): Tilt {
  return left > right ? 1 : left < right ? -1 : 0;
}

/** The px between the two pans. */
const BETWEEN = 28;

/** The width of one pan for a scale `width` px wide. */
export function panWidth(width: number): number {
  return (width - BETWEEN) / 2;
}

interface BalanceScaleProps {
  /** What lies in the left pan. */
  readonly left: ReactNode;
  readonly right: ReactNode;
  readonly tilt: Tilt;
  /** Read in her language, for example the equation the scale shows. */
  readonly label: Bi;
  /** Default 540: each pan 256 px. */
  readonly width?: number;
  /** Chips under each pan that move with it (a note with the pan's weight). None by default. */
  readonly under?: { readonly left?: ReactNode; readonly right?: ReactNode };
  /** Added to the root beside "pl-scale". */
  readonly className?: string;
}

const CSS = `
.pl-scale { width: var(--pl-scale-w); display: flex; flex-direction: column; align-items: center; }
.pl-scale-pans { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; }
.pl-scale-pan { width: var(--pl-scale-pan); display: flex; flex-direction: column; align-items: center; }
.pl-scale-load { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; align-content: flex-end; gap: 2px; box-sizing: border-box; width: var(--pl-scale-pan); min-height: 52px; padding: 0; }
.pl-scale-dish { position: relative; box-sizing: border-box; width: var(--pl-scale-pan); height: 16px; background: #EDE3D3; border: 3px solid #9C8A70; border-top: none; border-radius: 0 0 128px 128px / 0 0 16px 16px; }
.pl-scale-dish::after { content: ""; position: absolute; left: 50%; top: 16px; width: 8px; height: 14px; margin-left: -4px; background: #9C8A70; }
.pl-scale-unders { width: 100%; display: flex; justify-content: space-between; align-items: flex-start; margin-top: 26px; padding-bottom: 18px; }
.pl-scale-under { width: var(--pl-scale-pan); display: flex; justify-content: center; }
.pl-scale-stand { position: relative; display: flex; flex-direction: column; align-items: center; margin-top: 12px; }
.pl-scale-beam { width: 300px; height: 10px; background: var(--violet); border-radius: 5px; }
.pl-scale-post { width: 14px; height: 34px; background: #5865B8; }
.pl-scale-foot { width: 150px; height: 14px; background: #5865B8; border-radius: 7px; }
`;

/**
 * A two-pan scale: the heavier pan goes down 18 px, the beam turns 6 degrees. In calm mode the pans jump to
 * their place instead of swinging. The chips of `under` sit in their own row below the foot, each under its pan
 * and moving with it, so a chip on one side never lifts that pan's dish and the stems keep reaching the beam.
 * The row keeps 26 px above (18 px of swing plus 8 px clear of the foot) and 18 px below for the swing down.
 */
export function BalanceScale({ left, right, tilt, label, width = 540, under, className }: BalanceScaleProps) {
  const k = useKitty();
  const tr = calmMotion(k.calm, { type: "spring", stiffness: 140, damping: 9 } as const);
  const size = { "--pl-scale-w": `${width}px`, "--pl-scale-pan": `${panWidth(width)}px` } as CSSProperties;
  return (
    <div className={`pl-scale${className ? ` ${className}` : ""}`} style={size} role="group" aria-label={k.t(label)}>
      <div className="pl-scale-pans">
        <motion.div className="pl-scale-pan" animate={{ y: tilt * 18 }} transition={tr}>
          <div className="pl-scale-load">{left}</div>
          <div className="pl-scale-dish" />
        </motion.div>
        <motion.div className="pl-scale-pan" animate={{ y: -tilt * 18 }} transition={tr}>
          <div className="pl-scale-load">{right}</div>
          <div className="pl-scale-dish" />
        </motion.div>
      </div>
      <div className="pl-scale-stand">
        <motion.div className="pl-scale-beam" animate={{ rotate: -tilt * 6 }} transition={tr} />
        <div className="pl-scale-post" />
        <div className="pl-scale-foot" />
      </div>
      {(under?.left !== undefined || under?.right !== undefined) && (
        <div className="pl-scale-unders">
          <motion.div className="pl-scale-under" animate={{ y: tilt * 18 }} transition={tr}>
            {under?.left}
          </motion.div>
          <motion.div className="pl-scale-under" animate={{ y: -tilt * 18 }} transition={tr}>
            {under?.right}
          </motion.div>
        </div>
      )}
      <style href="pl-balance-scale" precedence="default">
        {CSS}
      </style>
    </div>
  );
}
