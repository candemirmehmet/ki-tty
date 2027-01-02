// A measuring jug: the number line's tick logic stood upright (gaugeLayout), a liquid that rises to `level`, an
// optional arrow at a target line. A picture, one button with `onTap` (a tap on the jug takes a pour back), or a
// drop place with `spot` (a Spot inside the story's PickPlace: pieces are poured onto it).
import { motion } from "motion/react";
import { useId } from "react";
import type { ReactNode } from "react";
import { Spot } from "./drag.tsx";
import { useKitty } from "./kitty.tsx";
import { gaugeLayout, nlLong, nlRulerTicks, nlTicks } from "./number-line-math.ts";
import type { NlView } from "./number-line-math.ts";
import { useTapGate } from "./targets.tsx";
import { FLY } from "./tuning.ts";
import { useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

export interface LevelGaugeProps {
  /** The lines, bottom to top, in the story's unit: 0 to 10 dl is `{ from: 0, to: 10, step: 1 }`. */
  readonly view: NlView;
  /** The amount inside, in the view's unit; between two lines is fine. */
  readonly level: number;
  /** "Messbecher" / "Ölçü kabı". */
  readonly label: Bi;
  /** The amount in words for screen readers: "3 Deziliter". */
  readonly name: (level: number) => Bi;
  /** Line text, where `labelAt` says (default every line up to 11 lines, else the long ones). */
  readonly format?: (v: number) => string;
  readonly labelAt?: (v: number) => boolean;
  /** Long lines; default every 10 steps. Lines every 5 steps are mid. */
  readonly long?: (v: number) => boolean;
  /** A target line marked with an arrow ("fill to the arrow"). */
  readonly arrow?: number | null;
  /** Makes the jug one button. Start the handler with k.cut(). */
  readonly onTap?: () => void;
  /** Makes the jug a Spot (needs a PickPlace around it): a piece dropped or tapped onto it reaches the PickPlace's
   *  `onPlace` with `id`; `onClick` is a tap with nothing held (take a pour back); `accepts` false takes nothing. */
  readonly spot?: { readonly id: string; readonly accepts?: boolean; readonly onClick?: () => void; readonly guide?: boolean };
  /** Not yet: stays tappable, answers with the help and the hand. */
  readonly locked?: boolean;
  /** The show-me hand points at the jug. */
  readonly guide?: boolean;
  /** Px; the jug keeps its shape inside. Default 160 by 300. */
  readonly width?: number;
  readonly height?: number;
  /** The liquid. Default a syrup red. */
  readonly color?: string;
  /** Drawn behind the liquid's surface, inside the jug (a stream, a glass tipping in). */
  readonly children?: ReactNode;
  readonly className?: string;
}

const INK = "#2B1D12";
const GLASS = "#eef7fb";
const SYRUP = "#e85d5d";
const HALO = "#fffaf0";
const TICK = { long: 0.42, mid: 0.3, short: 0.2 } as const;
/** The jug's wall inside its box: room on the right for the spout and on the left for the arrow. */
const WALL = { left: 28, right: 16 } as const;

const CSS = `
.pl-gauge { position: relative; display: inline-block; padding: 0; margin: 0; border: 0; background: transparent; font: inherit; }
button.pl-gauge { cursor: pointer; border-radius: 16px; }
button.pl-gauge[aria-disabled="true"] { cursor: default; }
.pl-frame button.pl-gauge:focus-visible { outline: 4px solid var(--violet); outline-offset: 3px; }
.pl-gauge > svg { display: block; overflow: visible; pointer-events: none; }
`;

export function LevelGauge(props: LevelGaugeProps) {
  const { view, level, label, name, arrow = null, onTap, locked = false, guide = false, width = 160, height = 300, color = SYRUP } = props;
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const gate = useTapGate();
  const g = gaugeLayout(view, height);
  const ticks = nlTicks(view);
  const long = props.long ?? ((v: number) => nlLong(view, v));
  const labelAt = props.labelAt ?? (ticks.length <= 11 ? () => true : long);
  const format = props.format ?? ((v: number) => String(v));
  const x0 = WALL.left;
  const x1 = width - WALL.right;
  const inner = x1 - x0;
  const bottom = height - 8;
  const top = 8;
  const clamped = Math.min(Math.max(level, view.from), view.to);
  const surface = level <= view.from ? bottom : g.y(clamped);
  const said = name(level);
  const full = `${label[lang]}, ${said[lang]}`;
  const jug = `M ${x0} ${top} L ${x0} ${bottom - 16} Q ${x0} ${bottom} ${x0 + 16} ${bottom} L ${x1 - 16} ${bottom} Q ${x1} ${bottom} ${x1} ${bottom - 16} L ${x1} ${top + 10} L ${x1 + 12} ${top}`;
  // One id per jug: two identical jugs on one board would otherwise clip each other's liquid.
  const clip = `pl-gauge-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const picture = (
    <svg width={width} height={height} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={`${jug} Z`} />
        </clipPath>
      </defs>
      <path d={`${jug} Z`} fill={GLASS} />
      <g clipPath={`url(#${clip})`}>
        {props.children}
        <motion.rect
          x={x0}
          width={inner}
          fill={color}
          fillOpacity={0.85}
          initial={false}
          animate={{ y: surface, height: Math.max(bottom - surface, 0) }}
          transition={calm ? { duration: 0 } : FLY}
        />
      </g>
      {nlRulerTicks(view, 1, long).map((t) => (
        <line key={t.v} data-size={t.size} x1={x0} x2={x0 + inner * TICK[t.size]} y1={g.y(t.v)} y2={g.y(t.v)} stroke={INK} strokeWidth={t.size === "long" ? 3 : 2} />
      ))}
      {ticks.filter(labelAt).map((v) => (
        <text key={`t${v}`} x={x0 + inner * TICK.long + 6} y={g.y(v) + 6} fontSize={18} fontWeight={600} fill={INK} stroke={HALO} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
          {format(v)}
        </text>
      ))}
      <path d={jug} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      {arrow !== null && (
        <path className="pl-gauge-arrow" d={`M 2 ${g.y(arrow) - 10} L ${x0 - 6} ${g.y(arrow)} L 2 ${g.y(arrow) + 10} Z`} fill="var(--violet)" />
      )}
    </svg>
  );

  const box = { width, height };
  const cls = `pl-gauge${props.className ? ` ${props.className}` : ""}`;
  if (props.spot) {
    const { id, accepts = true, onClick, guide: toHere = false } = props.spot;
    return (
      <Spot id={id} label={{ de: `${label.de}, ${said.de}`, tr: `${label.tr}, ${said.tr}` }} accepts={accepts} onClick={onClick} guide={toHere} className={cls} style={box}>
        <GaugeStyle />
        {picture}
      </Spot>
    );
  }
  if (!onTap) {
    return (
      <div className={`pl-gauge${props.className ? ` ${props.className}` : ""}`} role="img" aria-label={full} style={box}>
        <GaugeStyle />
        {picture}
      </div>
    );
  }
  return (
    <button
      type="button"
      className={`pl-gauge${props.className ? ` ${props.className}` : ""}`}
      aria-label={full}
      aria-disabled={watching || locked}
      data-guide={guide && !locked ? "tap" : undefined}
      style={box}
      onClick={() => gate(onTap, { disabled: locked })}
    >
      <GaugeStyle />
      {picture}
    </button>
  );
}

function GaugeStyle() {
  return (
    <style href="pl-level-gauge" precedence="default">
      {CSS}
    </style>
  );
}
