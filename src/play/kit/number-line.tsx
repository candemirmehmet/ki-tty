// A horizontal number line: ticks she can tap, pins and flags under it, jump arcs above and below, a zoom into a finer
// view. One tab stop for all ticks (useRoving), one tap rule (useTapGate). Geometry lives in number-line-math.ts.
// Bands, top to bottom: trail, arcs above, the line with its targets, arcs below, marks (nlHeight adds them up).
// `look="ruler"` draws the same ticks as a plastic ruler: numbers in one row on its body, mm drawn between (`sub`).
import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { Spot } from "./drag.tsx";
import { Decision } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { NL_BAND, NL_LABEL, nlBaseHeight, nlHeight, nlLayoutLoose, nlLong, nlRulerTicks, nlStemFrom, nlTicks, nlZoomSpan } from "./number-line-math.ts";
import type { NlLayout, NlLook, NlView } from "./number-line-math.ts";
import { useShow } from "./show.ts";
import { useRoving, useTapGate } from "./targets.tsx";
import { useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

export type { NlLook, NlView } from "./number-line-math.ts";

type NlTickState = "plain" | "landed";

export interface NlMark {
  readonly id: string;
  readonly at: number;
  /** The bought thing with its tag (pin), the note (flag). */
  readonly pic: ReactNode;
  readonly kind: "pin" | "flag";
  /** "Preis, 37 Franken", "Note, 50 Franken". */
  readonly label: Bi;
  /** A drop target (the bundle onto the present): a kit Spot of at least 48 px; the story's PickPlace is around the line. */
  readonly spot?: { readonly id: string; readonly accepts?: boolean };
}

export interface NlArc {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  /** On the arc: "3", "40 Rp", "6 Fr.". */
  readonly text: string;
  /** "Sprung, 40 Rappen". */
  readonly name: Bi;
  /** Forward above (default), backward below. */
  readonly side?: "above" | "below";
}

export interface NumberLineProps {
  readonly view: NlView;
  /** "Zahlenstrahl" / "Sayı doğrusu". */
  readonly label: Bi;
  /** The tick's accessible name, state included: "37 Franken, Preis", "40 Franken, gelandet". */
  readonly name: (v: number, state: NlTickState) => Bi;
  /** Tick text, only where `labelAt` says (default: long ticks and marks). */
  readonly format?: (v: number) => string;
  readonly labelAt?: (v: number) => boolean;
  readonly long?: (v: number) => boolean;
  /** Ticks are targets only when this is set. Start the handler with k.cut(). */
  readonly onTick?: (v: number) => void;
  readonly landed?: readonly number[];
  /** Which ticks are live; the rest stay focusable and aria-disabled and answer with the help and the hand. */
  readonly live?: (v: number) => boolean;
  /** The whole row not yet: aria-disabled, answers with the help. */
  readonly locked?: boolean;
  /** Wrap the tick row in <Decision>: the hand rings the row once, never one tick. */
  readonly decision?: boolean;
  readonly marks?: readonly NlMark[];
  readonly arcs?: readonly NlArc[];
  /** Arcs listed draw on, one after the other, under the watch; onDone once. Calm: they appear whole, onDone next frame. */
  readonly draw?: { readonly key: number; readonly ids: readonly string[]; readonly onDone?: () => void } | null;
  /** Set together with a new `view` in the same update: the old span grows to full width and the new ticks fade in,
   *  under the watch. Calm: an instant swap. A line that mounts with a zoom set plays it again. */
  readonly zoom?: { readonly key: number; readonly from: NlView; readonly onDone?: () => void } | null;
  /** Focus the tick at v when the key changes after mount. */
  readonly focus?: { readonly key: number; readonly v: number } | null;
  /** Finished jumps of earlier views, as small arcs with their text in a row above the line. */
  readonly trail?: readonly NlArc[];
  /** The show-me hand points at this tick (never inside a decision, never on a tick that is not live). */
  readonly guide?: number | null;
  /** Default: the container's width (ResizeObserver). */
  readonly width?: number;
  readonly className?: string;
  /** "line" (default) or "ruler": the ticks hang from a ruler's edge, numbers sit on its body in one row. */
  readonly look?: NlLook;
  /** Ruler only: each step drawn in this many parts (10: mm between cm ticks); they are never targets. A ruler in
   *  mm with sub 10 (`{ from: 0, to: 200, step: 10 }`) zooms into a cm with `nlZoomInto`. Default 1. */
  readonly sub?: number;
}

const INK = "#2B1D12";
const ARC_INK = "var(--violet)";
const LANDED = "#e0781a";
/** Per arc of a draw. */
const DRAW_MS = 650;
const ZOOM_MS = 500;
/** The mark box under its tick; the tick's target covers it too. */
const MARK = 60;
/** Where the line sits inside its band: between the two target rows, or under the labels. */
const LINE_Y = { staggered: 55, plain: 50 } as const;
const TRAIL_W = 64;
/** A pale outline round tick labels: drawn over the arcs, the number stays readable where an arc ends on it. */
const HALO = "#fffaf0";
/** The ruler's edge in its 110 px band (the upper target row above it is 50 px), its body and tick lengths. */
const RULER_EDGE = 50;
const RULER_BODY = 58;
const RULER_TICK = { long: 26, mid: 18, short: 11 } as const;
const RULER_LABEL = 48;
const RULER_FILL = "#fff1a8";
const RULER_RIM = "#c9a227";

const CSS = `
.pl-nl { position: relative; max-width: 100%; }
.pl-nl > svg, .pl-nl-layer { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
.pl-nl-row { position: absolute; left: 0; right: 0; }
.pl-nl-dec { position: absolute; inset: 0; }
.pl-nl-tick { position: absolute; z-index: 1; padding: 0; margin: 0; font: inherit; border: 0; border-radius: 12px;
  background: transparent; cursor: pointer; }
.pl-nl-tick[aria-disabled="true"] { cursor: default; }
@media (hover: hover) { .pl-nl-tick:not([aria-disabled="true"]):hover { background: #fff7d166; } }
.pl-nl-ext { position: absolute; display: block; border-radius: 12px; }
.pl-frame .pl-nl-tick:focus-visible > .pl-nl-ext { outline: 4px solid var(--violet); outline-offset: 3px; }
.pl-nl-mark { position: absolute; display: grid; place-items: center; }
.pl-nl-mark > * { max-width: 100%; max-height: 100%; }
.pl-spot.pl-nl-spot { position: absolute; z-index: 1; display: grid; place-items: center; padding: 0; }
`;

function NlStyle() {
  return (
    <style href="pl-number-line" precedence="default">
      {CSS}
    </style>
  );
}

/** The box's width from a ResizeObserver, measured before the first paint; SlidePiece shares it. */
export function useBoxWidth(ref: RefObject<HTMLDivElement | null>, given: number | undefined): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (given !== undefined) return;
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [given, ref]);
  return given ?? w;
}

/** The line, its ticks and their labels: drawn for the view, and once more for the old view during a zoom. */
function Ticks(props: {
  readonly view: NlView;
  readonly look: NlLook;
  readonly sub: number;
  readonly ticks: readonly number[];
  readonly lay: NlLayout;
  readonly lineY: number;
  readonly long: (v: number) => boolean;
  readonly labelAt: (v: number) => boolean;
  readonly format: (v: number) => string;
  readonly landed: ReadonlySet<number>;
}) {
  const { ticks, lay, lineY, long, labelAt, format, landed } = props;
  const first = ticks[0] ?? 0;
  const last = ticks[ticks.length - 1] ?? 0;
  if (props.look === "ruler") return <RulerTicks {...props} first={first} last={last} />;
  return (
    <g aria-hidden="true">
      <line x1={lay.x(first)} x2={lay.x(last)} y1={lineY} y2={lineY} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      {ticks.map((v, i) => {
        const x = lay.x(v);
        const half = long(v) ? 14 : 8;
        const below = lay.stagger && i % 2 === 1;
        return (
          <g key={v}>
            <line x1={x} x2={x} y1={lineY - half} y2={lineY + half} stroke={INK} strokeWidth={long(v) ? 3 : 2} />
            {landed.has(v) && <circle cx={x} cy={lineY} r={7} fill={LANDED} />}
            {labelAt(v) && (
              <text x={x} y={lineY + (below ? NL_LABEL.below : NL_LABEL.above)} textAnchor="middle" fontSize={18} fontWeight={600} fill={INK}
                stroke={HALO} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">
                {format(v)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function RulerTicks(props: Parameters<typeof Ticks>[0] & { readonly first: number; readonly last: number }) {
  const { view, sub, ticks, lay, lineY, long, labelAt, format, landed, first, last } = props;
  const x0 = lay.x(first);
  const x1 = lay.x(last);
  return (
    <g aria-hidden="true">
      <rect className="pl-nl-body" x={x0 - 16} y={lineY} width={x1 - x0 + 32} height={RULER_BODY} rx={8} fill={RULER_FILL} stroke={RULER_RIM} strokeWidth={2} />
      {nlRulerTicks(view, sub, long).map((t) => (
        <line key={t.v} data-size={t.size} x1={lay.x(t.v)} x2={lay.x(t.v)} y1={lineY} y2={lineY + RULER_TICK[t.size]} stroke={INK} strokeWidth={t.size === "long" ? 2.5 : 1.5} />
      ))}
      {ticks.filter((v) => landed.has(v)).map((v) => (
        <circle key={`d${v}`} cx={lay.x(v)} cy={lineY} r={7} fill={LANDED} />
      ))}
      {ticks.filter(labelAt).map((v) => (
        <text key={`t${v}`} x={lay.x(v)} y={lineY + RULER_LABEL} textAnchor="middle" fontSize={18} fontWeight={600} fill={INK}>
          {format(v)}
        </text>
      ))}
    </g>
  );
}

function arcPath(xa: number, xb: number, lineY: number, apexY: number): string {
  // A cubic with both controls at c peaks at lineY + 0.75 (c - lineY).
  const c = lineY + (apexY - lineY) / 0.75;
  return `M ${xa} ${lineY} C ${xa} ${c}, ${xb} ${c}, ${xb} ${lineY}`;
}

export function NumberLine(props: NumberLineProps) {
  const { view, label, name, onTick, live, locked = false, decision = false, marks = [], arcs = [], trail = [], guide = null, look = "line", sub = 1 } = props;
  const ruler = look === "ruler";
  const { lang, calm } = useKitty();
  const box = useRef<HTMLDivElement>(null);
  const width = useBoxWidth(box, props.width);
  const watching = useWatching();
  const gate = useTapGate();

  const ticks = useMemo(() => nlTicks(view), [view.from, view.to, view.step]); // eslint-disable-line react-hooks/exhaustive-deps -- keyed by the view's numbers, not the view object a caller rebuilds each render
  const lay = width > 0 ? nlLayoutLoose(view, width) : null;
  const tooNarrow = lay?.tooNarrow === true;
  useEffect(() => {
    if (tooNarrow && import.meta.env?.DEV) console.warn("[kit] NumberLine: under 24 px per tick at", width, "px:", view.from, "to", view.to);
  }, [tooNarrow]); // eslint-disable-line react-hooks/exhaustive-deps -- warns once per change of tooNarrow, not per width

  const long = props.long ?? ((v: number) => (ruler && sub > 1) || nlLong(view, v));
  const markAt = new Map(marks.map((m) => [m.at, m]));
  const labelAt = props.labelAt ?? ((v: number) => long(v) || markAt.has(v));
  const format = props.format ?? ((v: number) => String(v));
  const landed = new Set(props.landed ?? []);

  const stagger = lay?.stagger ?? false;
  const arcsAbove = arcs.some((a) => a.side !== "below");
  const arcsBelow = arcs.some((a) => a.side === "below");
  const height = nlHeight({ stagger, arcsAbove, arcsBelow, marks: marks.length > 0, trail: trail.length > 0, look });
  const trailH = trail.length > 0 ? NL_BAND.trail : 0;
  const baseTop = trailH + (arcsAbove ? NL_BAND.arcs : 0);
  const baseH = nlBaseHeight(stagger, look);
  const lineY = baseTop + (ruler ? RULER_EDGE : stagger ? LINE_Y.staggered : LINE_Y.plain);
  const belowTop = baseTop + baseH;
  const marksTop = belowTop + (arcsBelow ? NL_BAND.arcs : 0);

  const drawIds = props.draw?.ids ?? [];
  const drawShow = useShow(props.draw?.key ?? null, Math.max(drawIds.length, 1), DRAW_MS, calm || drawIds.length === 0, props.draw?.onDone);
  const zoomShow = useShow(props.zoom?.key ?? null, 1, ZOOM_MS, calm, props.zoom?.onDone);
  const zooming = zoomShow.running !== null && props.zoom ? props.zoom : null;

  const r = useRoving({ count: onTick ? ticks.length : 0 });
  const focusKey = props.focus?.key;
  const seenFocus = useRef(focusKey);
  useLayoutEffect(() => {
    const f = props.focus;
    if (!f || f.key === seenFocus.current) return;
    seenFocus.current = f.key;
    const i = ticks.indexOf(f.v);
    if (i >= 0) r.focus(i);
  }, [focusKey]); // eslint-disable-line react-hooks/exhaustive-deps -- only a new focus key moves focus

  const arcPhase = (id: string): "hidden" | "drawing" | "whole" => {
    if (drawShow.running === null) return "whole";
    const j = drawIds.indexOf(id);
    if (j < 0 || j < drawShow.at) return "whole";
    return j === drawShow.at ? "drawing" : "hidden";
  };

  const ticksDrawn = lay && (
    <Ticks view={view} look={look} sub={sub} ticks={ticks} lay={lay} lineY={lineY} long={long} labelAt={labelAt} format={format} landed={landed} />
  );

  const scenery = lay && (
    <svg width={width} height={height} aria-hidden={arcs.length === 0 && trail.length === 0 ? true : undefined}>
      {trail.map((a, i) => {
        const x0 = 24 + i * TRAIL_W;
        return (
          <g key={a.id} role="img" aria-label={a.name[lang]}>
            <path d={arcPath(x0 + 6, x0 + TRAIL_W - 6, 36, 18)} fill="none" stroke={ARC_INK} strokeWidth={3} strokeLinecap="round" />
            <text x={x0 + TRAIL_W / 2} y={14} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>
              {a.text}
            </text>
          </g>
        );
      })}
      {marks.map((m) => (
        <line key={m.id} x1={lay.x(m.at)} x2={lay.x(m.at)} y1={ruler ? lineY + RULER_BODY : nlStemFrom(lineY, stagger && ticks.indexOf(m.at) % 2 === 1 && labelAt(m.at))} y2={marksTop + 4} stroke={INK} strokeWidth={2} strokeDasharray={m.kind === "flag" ? undefined : "4 4"} aria-hidden="true" />
      ))}
      {arcs.map((a) => {
        const phase = arcPhase(a.id);
        if (phase === "hidden") return null;
        const xa = lay.x(a.from);
        const xb = lay.x(a.to);
        const below = a.side === "below";
        const apexY = below ? marksTop - 18 : baseTop - NL_BAND.arcs + 22;
        const textY = below ? apexY + 18 : apexY - 6;
        const d = arcPath(xa, xb, lineY, apexY);
        const stroke = { fill: "none", stroke: ARC_INK, strokeWidth: 4, strokeLinecap: "round" as const };
        const text = { x: (xa + xb) / 2, y: textY, textAnchor: "middle" as const, fontSize: 18, fontWeight: 700, fill: INK };
        return (
          <g key={a.id} role="img" aria-label={a.name[lang]}>
            {phase === "drawing" ? (
              <>
                <motion.path d={d} {...stroke} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: (DRAW_MS * 0.8) / 1000, ease: "easeInOut" }} />
                <motion.text {...text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (DRAW_MS * 0.6) / 1000, duration: 0.15 }}>
                  {a.text}
                </motion.text>
              </>
            ) : (
              <>
                <path d={d} {...stroke} />
                <text {...text}>{a.text}</text>
              </>
            )}
          </g>
        );
      })}
      {/* After the arcs, so an arc ending on a labelled tick passes under its number. */}
      {zooming ? (
        <motion.g key={`in:${zoomShow.running}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: ZOOM_MS / 1000 }}>
          {ticksDrawn}
        </motion.g>
      ) : (
        ticksDrawn
      )}
    </svg>
  );

  // The old view during a zoom: its span [next.from, next.to] grows to the new line's length while it fades.
  let oldLayer: ReactNode = null;
  if (zooming && lay) {
    const old = zooming.from;
    // A ruler zooms between the cm view and one cm in mm: the old ruler keeps its own mm, long ticks and numbers.
    const oldSub = ruler ? Math.max(1, Math.round(old.step / view.step)) : 1;
    const oldLong = (v: number) => (ruler && oldSub > 1) || nlLong(old, v);
    const oldLay = nlLayoutLoose(old, width);
    const span = nlZoomSpan(old, view, width);
    const s = (lay.x(view.to) - lay.x(view.from)) / Math.max(span.x1 - span.x0, 1);
    oldLayer = (
      <motion.div
        key={`out:${zoomShow.running}`}
        className="pl-nl-layer"
        aria-hidden="true"
        style={{ transformOrigin: "0 0" }}
        initial={{ x: 0, scaleX: 1, opacity: 1 }}
        animate={{ x: lay.x(view.from) - span.x0 * s, scaleX: s, opacity: 0 }}
        transition={{ duration: ZOOM_MS / 1000, ease: "easeInOut" }}
      >
        <svg width={width} height={height}>
          <Ticks view={old} look={look} sub={oldSub} ticks={nlTicks(old)} lay={oldLay} lineY={lineY} long={oldLong} labelAt={oldLong} format={format} landed={new Set()} />
        </svg>
      </motion.div>
    );
  }

  // A mark is centred on its tick but kept inside the box, so a mark on an end tick never makes the story scroll.
  const markLeft = (x: number) => Math.max(0, Math.min(x - MARK / 2, width - MARK));
  const markPics = lay
    ? marks.map((m) => {
        const left = markLeft(lay.x(m.at));
        if (m.spot) {
          return (
            <Spot key={m.id} id={m.spot.id} label={m.label} accepts={m.spot.accepts} className="pl-nl-spot" style={{ left, top: marksTop + 2, width: MARK, height: MARK }}>
              {m.pic}
            </Spot>
          );
        }
        return (
          <div key={m.id} className="pl-nl-mark" data-kind={m.kind} role="img" aria-label={m.label[lang]} style={{ left, top: marksTop + 2, width: MARK, height: MARK }}>
            {m.pic}
          </div>
        );
      })
    : null;

  let row: ReactNode = null;
  if (lay && onTick) {
    const w = stagger ? 48 : Math.min(lay.pitch, 64);
    const buttons = ticks.map((v, i) => {
      const off = locked || (live ? !live(v) : false);
      const state: NlTickState = landed.has(v) ? "landed" : "plain";
      const lower = stagger && i % 2 === 1;
      const top = lower ? lineY - baseTop : 0;
      const h = stagger ? (lower ? baseH - (lineY - baseTop) : lineY - baseTop) : baseH;
      const mark = markAt.get(v);
      // Like a mark, an end tick's target (up to 64 px around a tick 24 px in) is kept inside the box.
      const left = Math.max(0, Math.min(lay.x(v) - w / 2, width - w));
      return (
        <button
          key={v}
          ref={r.refOf(i)}
          type="button"
          className="pl-nl-tick"
          tabIndex={r.tabIndexOf(i)}
          onKeyDown={r.onKeyDown}
          onFocus={() => r.focus(i)}
          style={{ left, top, width: w, height: h }}
          aria-label={name(v, state)[lang]}
          aria-disabled={watching || off}
          data-guide={!decision && guide === v && !off ? "tap" : undefined}
          onClick={() => gate(() => onTick(v), { disabled: off })}
        >
          {mark && !mark.spot && (
            <span className="pl-nl-ext" aria-hidden="true" style={{ left: markLeft(lay.x(v)) - left, top: marksTop + 2 - baseTop - top, width: MARK, height: MARK }} />
          )}
        </button>
      );
    });
    const rowStyle = { top: baseTop, height: baseH };
    // The Decision fills the row, so the hand rings the whole row (a zero-height box would be skipped).
    row = (
      <div className="pl-nl-row" style={rowStyle}>
        {decision ? <Decision className="pl-nl-dec">{buttons}</Decision> : buttons}
      </div>
    );
  }

  return (
    <div
      ref={box}
      className={`pl-nl${props.className ? ` ${props.className}` : ""}`}
      role="group"
      aria-label={label[lang]}
      style={{ width: props.width ?? "100%", height }}
    >
      <NlStyle />
      {oldLayer}
      {scenery}
      {markPics}
      {row}
    </div>
  );
}
