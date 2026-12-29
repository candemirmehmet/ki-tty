import { at } from "../../kit/at.ts";
// Pictures of the machine story: number balls, Papa's cardboard machine, its crank and the tile icon.

const INK = "#3b2f2f";
const BALL_COLORS = ["#FF7A6B", "#2EC4B6", "#FFD23F", "#6C7BD9", "#9AD66B", "#F2A81D", "#C77DDB"] as const;

/** A ball's colour follows its number, so the same number always looks the same. */
export const ballColor = (n: number): string => at(BALL_COLORS, ((n % BALL_COLORS.length) + BALL_COLORS.length) % BALL_COLORS.length, "ball colour");

/**
 * A number ball. `blank` is a test ball with no number yet; `text` replaces the number ("14?", "?").
 * Long numbers get smaller digits so "1250" still fits.
 */
export function NumberBall({ n, size = 46, blank = false, text }: { n?: number; size?: number; blank?: boolean; text?: string }) {
  const label = text ?? (n === undefined ? "" : String(n));
  const fill = blank ? "#eceae4" : text !== undefined ? "#ffffff" : ballColor(n ?? 0);
  const font = label.length >= 4 ? 10 : label.length === 3 ? 12 : 15;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {/* A blank test ball has a dashed rim and no shine: a picture of what is left, never a ball to take. */}
      <circle
        cx="20"
        cy="20"
        r="18"
        fill={fill}
        stroke={text !== undefined ? "#6c7bd9" : blank ? "#8a7a66" : "#00000040"}
        strokeWidth={text !== undefined || blank ? 2.4 : 1.6}
        strokeDasharray={text !== undefined || blank ? "4 3" : undefined}
      />
      {!blank && <ellipse cx="13" cy="11" rx="5" ry="3.2" fill="#fff" opacity="0.7" />}
      {!blank && label && (
        <>
          <circle cx="20" cy="21" r="12" fill="#fff" opacity={text !== undefined ? 0 : 0.92} />
          <text x="20" y={21 + font * 0.36} textAnchor="middle" fontSize={font} fontWeight="700" fill={INK} fontFamily="inherit">
            {label}
          </text>
        </>
      )}
    </svg>
  );
}

/** The cardboard body behind the machine's parts: funnel, box, chute. The parts sit on it as HTML. */
export function MachineSvg({ width = 230, height = 270 }: { width?: number; height?: number }) {
  return (
    <svg className="machine-svg" width={width} height={height} viewBox="0 0 230 270" aria-hidden="true">
      {/* funnel */}
      <path d="M70 4 H160 L132 58 H98 Z" fill="#c9cde8" stroke="#7d86c9" strokeWidth="4" strokeLinejoin="round" />
      {/* body */}
      <rect x="6" y="56" width="200" height="160" rx="16" fill="#d9a46a" stroke="#9c6a35" strokeWidth="4" />
      <path d="M18 70 H194" stroke="#e8bf8c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="22" cy="200" r="4" fill="#9c6a35" />
      <circle cx="190" cy="200" r="4" fill="#9c6a35" />
      {/* chute */}
      <path d="M150 214 L150 232 Q150 250 168 250 H226" fill="none" stroke="#9c6a35" strokeWidth="5" strokeLinecap="round" />
      <rect x="4" y="232" width="222" height="34" rx="10" fill="#f3e3cc" stroke="#c9a77a" strokeWidth="3" />
    </svg>
  );
}

/** The crank on the machine's side: a wheel with an arm and a knob. The story turns it. */
export function CrankSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="24" fill="#f6d3a3" stroke="#9c6a35" strokeWidth="4" />
      <rect x="25" y="8" width="6" height="22" rx="3" fill="#9c6a35" />
      <circle cx="28" cy="9" r="6" fill="#FF7A6B" stroke={INK} strokeWidth="2" />
      <circle cx="28" cy="28" r="5" fill={INK} />
    </svg>
  );
}

/** Tile icon: the box with a big "?" plate, the funnel on top and a ball 4 at the chute. */
export function MachineTileSvg({ size = 90 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M26 6 H74 L60 28 H40 Z" fill="#c9cde8" stroke="#7d86c9" strokeWidth="4" strokeLinejoin="round" />
      <rect x="10" y="26" width="72" height="60" rx="10" fill="#d9a46a" stroke="#9c6a35" strokeWidth="4" />
      <rect x="20" y="38" width="52" height="34" rx="7" fill="#fffdf6" stroke="#9c6a35" strokeWidth="4" />
      <text x="46" y="66" textAnchor="middle" fontSize="30" fontWeight="800" fill="#6c7bd9" fontFamily="inherit">
        ?
      </text>
      <circle cx="84" cy="84" r="14" fill={ballColor(4)} stroke="#00000040" strokeWidth="4" />
      <circle cx="84" cy="85" r="9.5" fill="#fff" opacity="0.92" />
      <text x="84" y="91" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily="inherit">
        4
      </text>
    </svg>
  );
}
