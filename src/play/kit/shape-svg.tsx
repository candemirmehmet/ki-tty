// ShapeSvg: one flat shape (a Förmli, a bed, a window picture) drawn from shape-math, with the marks the stories put
// on it: counted corner dots, right-angle marks, lit sides, side labels and lines across. Targets on it take their px
// points from `shapeLayout` with the same size and pad.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useKitty } from "./kitty.tsx";
import { calmMotion } from "./motion.ts";
import { cornerMark, outsidePoint, SHAPE_PAD, shapeLayout } from "./shape-math.ts";
import type { Box, Pt, ShapeLayout } from "./shape-math.ts";
import { GLOW, POP } from "./tuning.ts";
import type { Bi } from "./types.ts";

const INK = "#3b2f2f";
/** The cutter look: a tin Förmli's silver rim (the silver of the kit's coins). */
const TIN = { rim: "#98A1A9", shine: "#D5DADF" } as const;

export interface ShapeLine {
  readonly from: Pt;
  readonly to: Pt;
  readonly look?: "dashed" | "solid";
}

export interface ShapeSvgProps {
  /** Corners in any units; the outline is fitted into `size`. */
  readonly points: readonly Pt[];
  /** Px box, a square side or `{ w, h }` (default 320). */
  readonly size?: Box;
  readonly pad?: number;
  /** `outline`: ink line on a fill; `cutter`: a cookie cutter's tin rim, no fill. */
  readonly look?: "outline" | "cutter";
  readonly fill?: string;
  /** Its name for a screen reader; without one the picture is hidden from it (a Piece or target names it). */
  readonly label?: Bi;
  /** Corners with a gold dot (counted). */
  readonly dots?: readonly number[];
  /** Corners with the small right-angle square. */
  readonly marks?: readonly number[];
  /** Sides drawn gold (side i runs from corner i to corner i + 1). */
  readonly lit?: readonly number[];
  /** Sides with the kit's "look here" glow. */
  readonly glow?: readonly number[];
  /** Text beyond each side's middle, null for none (a length, a count). */
  readonly sideLabels?: readonly (string | Bi | null)[];
  /** Lines across the shape in the same units as `points` (a fold line, a mirror line). */
  readonly lines?: readonly ShapeLine[];
  /** Extra drawing on top, in px. */
  readonly children?: (layout: ShapeLayout) => ReactNode;
}

export function ShapeSvg({
  points,
  size = 320,
  pad = SHAPE_PAD,
  look = "outline",
  fill,
  label,
  dots = [],
  marks = [],
  lit = [],
  glow = [],
  sideLabels = [],
  lines = [],
  children,
}: ShapeSvgProps) {
  const { lang, calm } = useKitty();
  const l = shapeLayout(points, size, pad);
  const p = l.points;
  const path = p.map((q, i) => `${i === 0 ? "M" : "L"}${q.x} ${q.y}`).join(" ") + " Z";
  const cutter = look === "cutter";
  const side = (i: number) => [p[i], p[(i + 1) % p.length]] as [Pt, Pt];
  const markSide = Math.min(18, l.scale * 0.15);
  const pop = calmMotion(calm, POP);
  return (
    <svg
      width={l.w}
      height={l.h}
      viewBox={`0 0 ${l.w} ${l.h}`}
      {...(label ? { role: "img", "aria-label": label[lang] } : { "aria-hidden": true })}
      style={{ overflow: "visible" }}
    >
      {cutter && <path d={path} fill="none" stroke={TIN.rim} strokeWidth={12} strokeLinejoin="round" />}
      <path
        data-outline=""
        d={path}
        fill={cutter ? "none" : (fill ?? "#fff6e0")}
        stroke={cutter ? TIN.shine : INK}
        strokeWidth={cutter ? 4 : 5}
        strokeLinejoin="round"
      />
      {p.map((_, i) => {
        const [a, b] = side(i);
        const on = lit.includes(i);
        return (
          <line
            key={`s${i}`}
            data-side={i}
            data-lit={on}
            className={glow.includes(i) ? "pl-glow" : undefined}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={on ? GLOW.gold : "transparent"}
            strokeWidth={9}
            strokeLinecap="round"
          />
        );
      })}
      {lines.map((ln, i) => {
        const a = l.px(ln.from);
        const b = l.px(ln.to);
        return (
          <line
            key={`l${i}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={INK}
            strokeWidth={3}
            strokeDasharray={ln.look === "solid" ? undefined : "10 8"}
            strokeLinecap="round"
          />
        );
      })}
      {marks.map((i) => {
        const [m0, m1, m2] = cornerMark(p, i, markSide);
        return <path key={`m${i}`} data-mark={i} d={`M${m0.x} ${m0.y} L${m1.x} ${m1.y} L${m2.x} ${m2.y}`} fill="none" stroke={INK} strokeWidth={3} />;
      })}
      {dots.map((i) => {
        const c = p[i];
        if (!c) return null;
        return (
          <motion.circle
            key={`d${i}`}
            data-corner={i}
            cx={c.x}
            cy={c.y}
            r={11}
            fill={GLOW.gold}
            stroke={INK}
            strokeWidth={2.5}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            initial={calm ? { opacity: 0 } : { scale: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1 }}
            transition={pop}
          />
        );
      })}
      {sideLabels.map((t, i) => {
        if (t === null || t === undefined) return null;
        const at = l.px(outsidePoint(points, i, 22 / l.scale));
        return (
          <text key={`t${i}`} x={at.x} y={at.y} textAnchor="middle" dominantBaseline="central" fontSize={22} fontWeight="bold" fill={INK} fontFamily="inherit">
            {typeof t === "string" ? t : t[lang]}
          </text>
        );
      })}
      {children?.(l)}
    </svg>
  );
}
