// The cuttable vegetable bed, the piece list and the pictures for the garden story.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as KEvent, PointerEvent as PEvent, ReactNode } from "react";
import { NumberChoices, calmMotion, useCounting, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { productOptions, totalOptions } from "./draws.ts";
import { FINGER_STEP_PX, fingerGap } from "./spool.ts";
import { T } from "./text.ts";

export type Axis = "row" | "col";
/** What the grid shows: seedlings in a bed, bathroom floor tiles, or a sheet of stickers. */
export type Look = "bed" | "tiles" | "stickers";
const BASE: Record<Look, string> = { bed: "#5FB04A", tiles: "#8EC5E8", stickers: "#F59AC0" };
const GROUND: Record<Look, string> = { bed: "#9C6B45", tiles: "#B8C2CA", stickers: "#FDF3DC" };

/** A rectangle of the bed: rows r0..r1 and columns c0..c1, end excluded. */
export interface Patch {
  readonly key: string;
  readonly r0: number;
  readonly r1: number;
  readonly c0: number;
  readonly c1: number;
  readonly color: string;
}

export const UNCUT = "#5FB04A";
const TEAL = "#2EC4B6";
const VIOLET = "#6C7BD9";
const CORAL = "#FF7A6B";
const SUN = "#F4B942";
const RAIL = 56;
const TOP = 20;
const RIGHT = 32;

export const pRows = (p: Patch): number => p.r1 - p.r0;
export const pCols = (p: Patch): number => p.c1 - p.c0;
export const pValue = (p: Patch): number => pRows(p) * pCols(p);
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

/** A cut is good when it takes off the whole tens: 13 cut after 10 or after 3. */
export function goodCut(n: number, gap: number): boolean {
  const ones = n % 10;
  return ones !== 0 && (gap === n - ones || gap === ones);
}

/**
 * A tap one row from a good gap counts as that gap: a tap between rows is a 20 px band (less on a steep bed),
 * so the good place gets three bands. Drags and the knob keep their exact gap.
 */
export function nearGood(n: number, gap: number): number {
  if (goodCut(n, gap)) return gap;
  if (goodCut(n, gap - 1)) return gap - 1;
  if (goodCut(n, gap + 1)) return gap + 1;
  return gap;
}

/** The cells fit about 262 by 298 px: with the rail and padding (88 px), the 24 px gap and the side panel (at least
 * 250 px) the board stays inside the 660 px story at 1024 by 768, and inside 1280 by 600 with the rails. */
export function fitPitch(rows: number, cols: number): number {
  return clamp(Math.min(Math.floor(262 / rows), Math.floor(298 / cols)), 8, 22);
}

const smallTop = (rows: number, rowCut: number): boolean => rowCut <= rows - rowCut;

/** The rows the up-down string runs through: the thin strip, or the whole bed when `across`. */
export function colSpanOf(rows: number, rowCut: number | null, across: boolean): readonly [number, number] {
  if (across || rowCut === null) return [0, rows];
  return smallTop(rows, rowCut) ? [0, rowCut] : [rowCut, rows];
}

/**
 * The pieces after the cuts, biggest first. Without `across` the up-down cut splits only the thin strip
 * (10 x 14 stays whole because it is already easy). Colours stay with a piece when it is cut further.
 */
export function makePatches(rows: number, cols: number, rowCut: number | null, colCut: number | null, across: boolean): Patch[] {
  if (rowCut === null && colCut !== null) {
    const wideLeft = colCut >= cols - colCut;
    const cut: Patch[] = [
      { key: `0-${rows}-0-${colCut}`, r0: 0, r1: rows, c0: 0, c1: colCut, color: wideLeft ? TEAL : SUN },
      { key: `0-${rows}-${colCut}-${cols}`, r0: 0, r1: rows, c0: colCut, c1: cols, color: wideLeft ? SUN : TEAL },
    ];
    return cut.sort((x, y) => pValue(y) - pValue(x));
  }
  if (rowCut === null) return [{ key: "all", r0: 0, r1: rows, c0: 0, c1: cols, color: UNCUT }];
  const top = smallTop(rows, rowCut);
  const bands: (readonly [number, number, boolean])[] = [
    [0, rowCut, top],
    [rowCut, rows, !top],
  ];
  const out: Patch[] = [];
  for (const [r0, r1, strip] of bands) {
    const spans: (readonly [number, number])[] =
      colCut !== null && (across || strip) ? [[0, colCut], [colCut, cols]] : [[0, cols]];
    for (const [c0, c1] of spans) {
      const wide = c1 - c0 >= cols - (c1 - c0);
      const color = strip ? (wide ? CORAL : SUN) : wide ? TEAL : VIOLET;
      out.push({ key: `${r0}-${r1}-${c0}-${c1}`, r0, r1, c0, c1, color });
    }
  }
  return out.sort((x, y) => pValue(y) - pValue(x));
}

/** One question with options: a piece's product, or the total (key "total"). */
export interface Ask {
  readonly key: string;
  readonly p: number;
  readonly q: number;
  readonly options: readonly number[];
}
export const askFor = (p: Patch): Ask => ({ key: p.key, p: pRows(p), q: pCols(p), options: productOptions(pRows(p), pCols(p)) });
export const askTotalFor = (values: readonly number[]): Ask => ({ key: "total", p: 0, q: 0, options: totalOptions(values) });
export const askText = (ask: Ask, values: readonly number[]): string =>
  ask.key === "total" ? `${values.join(" + ")} = ?` : `${ask.p} × ${ask.q} = ?`;

export function Choices({ ask, values, onPick }: { ask: Ask; values: readonly number[]; onPick: (n: number) => void }) {
  // Her last pick keeps its outline until her next pick (B11); a new question (a new Ask) starts clean.
  const [mine, setMine] = useState<{ ask: Ask; n: number } | null>(null);
  const picked = mine && mine.ask === ask ? mine.n : null;
  return (
    <div className="gd-choices">
      <span className="gd-ask">{askText(ask, values)}</span>
      <NumberChoices
        options={ask.options}
        picked={picked}
        onPick={(n) => {
          setMine({ ask, n });
          onPick(n);
        }}
      />
    </div>
  );
}

function Pill({ x, y, w, h, text }: { x: number; y: number; w: number; h: number; text: string }) {
  const fs = clamp(h * 0.55, 11, 16);
  const tw = text.length * fs * 0.6 + 12;
  if (w < tw * 0.75 || h < fs + 2) return null;
  return (
    <g pointerEvents="none">
      <rect x={x + w / 2 - tw / 2} y={y + h / 2 - fs * 0.78} width={tw} height={fs * 1.56} rx={fs * 0.78} fill="#fff" opacity={0.94} />
      <text x={x + w / 2} y={y + h / 2} dominantBaseline="central" textAnchor="middle" fontSize={fs} fontWeight={700} fill="#3b2a1a">
        {text}
      </text>
    </g>
  );
}

interface BedProps {
  readonly rows: number;
  readonly cols: number;
  readonly pitch: number;
  readonly patches: readonly Patch[];
  readonly rowCut: number | null;
  readonly colCut: number | null;
  readonly colSpan: readonly [number, number];
  /** Which string she is placing now, or null. */
  readonly active: Axis | null;
  readonly known: ReadonlySet<string>;
  /** Seedlings counted one by one, in reading order. */
  readonly lit?: number | undefined;
  /** Counting help: the first `rows` rows of one piece light up. */
  readonly glow?: { readonly key: string; readonly rows: number } | null | undefined;
  /** Counting help: row and column numbers beside the bed. */
  readonly railRows?: number | undefined;
  readonly railCols?: number | undefined;
  /** `tap` is true for a pointer up on the gap it went down on (no drag); the knob's Enter passes none. */
  readonly onCut?: ((axis: Axis, gap: number, tap?: boolean) => void) | undefined;
  readonly onBedClick?: (() => void) | undefined;
  /** A click on the bed while there is nothing to do on it (no pointer look): the story says what to do instead. */
  readonly onStray?: (() => void) | undefined;
  /** The show-me hand takes the spool onto its whole rail, never to a gap (that would show the answer). */
  readonly guide?: boolean | undefined;
  /** KI-tty moves the dashed string here herself while she shows the cut. */
  readonly demo?: number | null | undefined;
  /** Her show runs ("Schau zu"): the bed and the knob take nothing. The kit locks only its own pieces. */
  readonly locked?: boolean | undefined;
  readonly look?: Look | undefined;
  /** The picture's name for screen readers (default: the bed). */
  readonly label?: Bi | undefined;
}

/**
 * The bed as a dot grid. A string is placed by dragging (on the bed or its rail), by a click between
 * two rows (or seedlings), or from the keyboard on the round knob (arrows move it, Enter places it).
 */
export function CutBed({
  rows,
  cols,
  pitch,
  patches,
  rowCut,
  colCut,
  colSpan,
  active,
  known,
  lit = 0,
  glow = null,
  railRows = 0,
  railCols = 0,
  onCut,
  onBedClick,
  onStray,
  guide = false,
  demo = null,
  locked = false,
  look = "bed",
  label,
}: BedProps) {
  const k = useKitty();
  const box = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  // Where this press began: its gap, and for a finger on the knob at a small pitch the start px on the spool's axis.
  const start = useRef<{ gap: number; px: number | null } | null>(null);
  const [pv, setPv] = useState<{ axis: Axis; gap: number } | null>(null);
  const W = cols * pitch;
  const H = rows * pitch;
  const lim = active === "col" ? cols : rows;
  const preview = active && pv && pv.axis === active ? pv.gap : Math.ceil(lim / 2);

  const show = (gap: number) => {
    if (active && (!pv || pv.axis !== active || pv.gap !== gap)) setPv({ axis: active, gap });
  };
  useEffect(() => {
    if (active && demo !== null) setPv({ axis: active, gap: demo });
  }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps -- only KI-tty's demo moves the string here; her own moves set pv
  const gapAt = (e: PEvent<HTMLDivElement>): number => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return preview;
    return active === "col"
      ? clamp(Math.round((e.clientX - r.left - RAIL) / pitch), 1, cols - 1)
      : clamp(Math.round((e.clientY - r.top - TOP) / pitch), 1, rows - 1);
  };
  const axisPx = (e: PEvent<HTMLDivElement>): number => (active === "col" ? e.clientX : e.clientY);
  // A finger that took the knob moves it one row per FINGER_STEP_PX; everything else follows the pointer.
  const gapNow = (e: PEvent<HTMLDivElement>): number => {
    const st = start.current;
    return st && st.px !== null ? fingerGap(st.gap, st.px, axisPx(e), pitch, lim) : gapAt(e);
  };
  const down = (e: PEvent<HTMLDivElement>) => {
    if (locked) return;
    if (!active) {
      (onBedClick ?? onStray)?.();
      return;
    }
    // Capture keeps the drag when the finger leaves the bed; a browser that refuses it must not end the story.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // the drag still works while the finger stays on the bed
    }
    pressed.current = true;
    const finger = e.pointerType !== "mouse" && pitch < FINGER_STEP_PX && (e.target as Element).closest(".gd-knob") !== null;
    const g = finger ? preview : gapAt(e);
    start.current = { gap: g, px: finger ? axisPx(e) : null };
    show(g);
  };
  const move = (e: PEvent<HTMLDivElement>) => {
    if (active && !locked && (pressed.current || e.pointerType === "mouse")) show(pressed.current ? gapNow(e) : gapAt(e));
  };
  const up = (e: PEvent<HTMLDivElement>) => {
    if (!active || locked || !pressed.current) return;
    pressed.current = false;
    const g = gapNow(e);
    const from = start.current;
    start.current = null;
    show(g);
    onCut?.(active, g, from !== null && g === from.gap);
  };
  const key = (e: KEvent<HTMLButtonElement>) => {
    if (!active || locked) return;
    const d = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : 0;
    if (d) {
      e.preventDefault();
      show(clamp(preview + d, 1, lim - 1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      show(e.key === "Home" ? 1 : lim - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onCut?.(active, preview);
    }
  };

  const patchAt = (r: number, c: number) => patches.find((p) => r >= p.r0 && r < p.r1 && c >= p.c0 && c < p.c1);
  const dots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = patchAt(r, c);
      const i = r * cols + c;
      const hi = (glow && p && p.key === glow.key && r - p.r0 < glow.rows) || r < railRows || c < railCols;
      const fill = lit > i ? "#FFE066" : p && p.key !== "all" ? p.color : BASE[look];
      dots.push(
        look === "tiles" ? (
          <rect
            key={i}
            x={c * pitch + 1}
            y={r * pitch + 1}
            width={pitch - 2}
            height={pitch - 2}
            rx={Math.max(1, pitch * 0.12)}
            fill={fill}
            stroke={hi ? "#fff" : "#6f7d88"}
            strokeWidth={hi ? 2.5 : 1}
          />
        ) : (
          <circle
            key={i}
            cx={(c + 0.5) * pitch}
            cy={(r + 0.5) * pitch}
            r={pitch * (hi ? 0.4 : look === "stickers" ? 0.36 : 0.28)}
            fill={fill}
            stroke={hi ? (look === "stickers" ? "#4b58b8" : "#fff") : look === "stickers" ? "#fff" : "#3d2a18"}
            strokeWidth={hi || look === "stickers" ? 2 : 1}
          />
        ),
      );
    }
  }

  const twine = (id: string, x1: number, y1: number, x2: number, y2: number) => (
    <g key={id}>
      <rect x={x1 - 3} y={y1 - 3} width={6} height={6} rx={1.5} fill="#7A4A24" />
      <rect x={x2 - 3} y={y2 - 3} width={6} height={6} rx={1.5} fill="#7A4A24" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5a3a1c" strokeWidth={5} strokeLinecap="round" />
      <motion.line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#F6E7BE"
        strokeWidth={3}
        strokeLinecap="round"
        initial={k.calm ? { opacity: 0 } : { pathLength: 0 }}
        animate={k.calm ? { opacity: 1 } : { pathLength: 1 }}
        transition={calmMotion(k.calm, { duration: 0.4 })}
      />
    </g>
  );

  const [s0, s1] = colSpan;
  const spanBands: (readonly [number, number])[] =
    rowCut !== null && rowCut > s0 && rowCut < s1
      ? [
          [s0, rowCut],
          [rowCut, s1],
        ]
      : [[s0, s1]];

  const previewPills =
    active === "row"
      ? [
          [0, preview],
          [preview, rows],
        ].map(([a, b]) => (
          <Pill key={`pr${a}`} x={0} y={(a ?? 0) * pitch} w={W} h={((b ?? 0) - (a ?? 0)) * pitch} text={`${(b ?? 0) - (a ?? 0)} × ${cols}`} />
        ))
      : active === "col"
        ? spanBands.flatMap(([a, b]) =>
            [
              [0, preview],
              [preview, cols],
            ].map(([c0, c1]) => (
              <Pill
                key={`pc${a}-${c0}`}
                x={(c0 ?? 0) * pitch}
                y={a * pitch}
                w={((c1 ?? 0) - (c0 ?? 0)) * pitch}
                h={(b - a) * pitch}
                text={`${b - a} × ${(c1 ?? 0) - (c0 ?? 0)}`}
              />
            )),
          )
        : null;

  // The spool still sits on her string: her pieces keep their pills, so a number she just found stays in its piece.
  const onString = active === "row" && rowCut !== null && preview === rowCut;
  const numFont = clamp(pitch * 0.7, 9, 14);
  const every = (i: number, minPitch: number) => pitch >= minPitch || (i + 1) % 5 === 0;

  return (
    <div
      ref={box}
      className="gd-bed"
      data-active={active ?? undefined}
      data-tap={!active && !!onBedClick}
      style={{ width: RAIL + W + RIGHT, height: TOP + H + RAIL }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        pressed.current = false;
        start.current = null;
      }}
    >
      <svg width={RAIL + W + RIGHT} height={TOP + H + RAIL} role="img" aria-label={k.t(label ?? T.bed(rows, cols))}>
        <rect x={6} y={TOP} width={RAIL - 14} height={H} rx={14} fill={active === "row" ? "#fff3c4" : "#efe6d6"} />
        <rect x={RAIL} y={TOP + H + 8} width={W} height={RAIL - 16} rx={14} fill={active === "col" ? "#fff3c4" : "#efe6d6"} />
        <g transform={`translate(${RAIL} ${TOP})`}>
          <rect x={-4} y={-4} width={W + 8} height={H + 8} rx={Math.max(6, pitch * 0.5)} fill={GROUND[look]} />
          {patches.length > 1 &&
            patches.map((p) => (
              <rect
                key={p.key}
                x={p.c0 * pitch + 1}
                y={p.r0 * pitch + 1}
                width={pCols(p) * pitch - 2}
                height={pRows(p) * pitch - 2}
                rx={Math.max(3, pitch * 0.3)}
                fill={p.color}
                opacity={0.32}
              />
            ))}
          {dots}
          {rowCut !== null && twine("row", -6, rowCut * pitch, W + 6, rowCut * pitch)}
          {colCut !== null && twine(`col${s0}`, colCut * pitch, s0 * pitch - 6, colCut * pitch, s1 * pitch + 6)}
          {active === "row" && (
            <line x1={-6} y1={preview * pitch} x2={W + 6} y2={preview * pitch} stroke="#fff" strokeWidth={3} strokeDasharray="8 6" pointerEvents="none" />
          )}
          {active === "col" && (
            <line
              x1={preview * pitch}
              y1={s0 * pitch - 6}
              x2={preview * pitch}
              y2={s1 * pitch + 6}
              stroke="#fff"
              strokeWidth={3}
              strokeDasharray="8 6"
              pointerEvents="none"
            />
          )}
          {(!active || onString) &&
            patches.length > 1 &&
            patches.map((p) => (
              <Pill
                key={`l${p.key}`}
                x={p.c0 * pitch}
                y={p.r0 * pitch}
                w={pCols(p) * pitch}
                h={pRows(p) * pitch}
                text={known.has(p.key) ? String(pValue(p)) : `${pRows(p)} × ${pCols(p)}`}
              />
            ))}
          {!onString && previewPills}
          {active === "col" &&
            patches
              .filter((p) => known.has(p.key) && (p.r1 <= s0 || p.r0 >= s1))
              .map((p) => (
                <Pill
                  key={`k${p.key}`}
                  x={p.c0 * pitch}
                  y={p.r0 * pitch}
                  w={pCols(p) * pitch}
                  h={pRows(p) * pitch}
                  text={String(pValue(p))}
                />
              ))}
        </g>
        {Array.from({ length: Math.min(railRows, rows) }, (_, i) =>
          every(i, 14) ? (
            <text key={`rn${i}`} x={RAIL + W + 16} y={TOP + (i + 0.5) * pitch} dominantBaseline="central" textAnchor="middle" fontSize={numFont} fontWeight={700} fill="#4b58b8">
              {i + 1}
            </text>
          ) : null,
        )}
        {Array.from({ length: Math.min(railCols, cols) }, (_, j) =>
          every(j, 18) ? (
            <text key={`cn${j}`} x={RAIL + (j + 0.5) * pitch} y={TOP - 8} textAnchor="middle" fontSize={numFont} fontWeight={700} fill="#4b58b8">
              {j + 1}
            </text>
          ) : null,
        )}
      </svg>
      {active && (
        <button
          type="button"
          role="slider"
          className="gd-knob"
          data-pop
          aria-label={k.t(T.knob)}
          aria-disabled={locked}
          aria-orientation={active === "row" ? "vertical" : "horizontal"}
          aria-valuemin={1}
          aria-valuemax={lim - 1}
          aria-valuenow={preview}
          aria-valuetext={k.t(active === "row" ? T.knobRow(preview, rows - preview) : T.knobCol(preview, cols - preview))}
          onKeyDown={key}
          data-guide={guide ? "from" : undefined}
          style={active === "row" ? { left: 1, top: TOP + preview * pitch - 26 } : { left: RAIL + preview * pitch - 26, top: TOP + H + 2 }}
        >
          <SpoolSvg />
        </button>
      )}
      {active && guide && (
        <div
          className="gd-goal"
          data-guide="to"
          style={
            active === "row"
              ? { left: 6, top: TOP, width: RAIL - 14, height: H }
              : { left: RAIL, top: TOP + H + 8, width: W, height: RAIL - 16 }
          }
        />
      )}
    </div>
  );
}

const runs = (q: number, n: number): string => {
  const all = Array.from({ length: n }, (_, i) => (i + 1) * q);
  return (n > 4 ? "… " : "") + all.slice(-4).join(", ");
};

/** The pieces as coloured cards with their small sums, and the big sum once every piece is known. */
export function Legend({
  rows,
  cols,
  patches,
  known,
  asking,
  glow = null,
  sumShown = 0,
  total,
  whole,
  counter,
  look = "bed",
}: {
  look?: Look | undefined;
  rows: number;
  cols: number;
  patches: readonly Patch[];
  known: ReadonlySet<string>;
  asking: string | null;
  glow?: { readonly key: string; readonly rows: number } | null | undefined;
  sumShown?: number | undefined;
  total: number | null;
  whole: number | null;
  counter?: number | undefined;
}) {
  const parts = patches.length > 1 ? patches : [];
  const allKnown = parts.length > 0 && parts.every((p) => known.has(p.key));
  const values = parts.map(pValue);
  const partial = values.slice(0, sumShown).map((_, i) => values.slice(0, i + 1).reduce((x, y) => x + y, 0));
  return (
    <div className="gd-legend">
      <div className="gd-chip gd-whole">
        <span className="gd-sw" style={{ background: BASE[look] }} />
        <span>
          {rows} × {cols} = {whole ?? "?"}
        </span>
      </div>
      {counter !== undefined && counter > 0 && (
        <div className="gd-counter" aria-live="polite">
          {counter}
        </div>
      )}
      {parts.map((p, i) => (
        <div key={p.key} className="gd-chip" data-active={asking === p.key} data-lit={sumShown > i} style={{ borderColor: p.color }}>
          <span className="gd-sw" style={{ background: p.color }} />
          <span>
            {pRows(p)} × {pCols(p)} = {known.has(p.key) ? pValue(p) : "?"}
          </span>
          {glow?.key === p.key && glow.rows > 0 && <small className="gd-help">{runs(pCols(p), glow.rows)}</small>}
        </div>
      ))}
      {allKnown && (
        <div className="gd-sum" data-active={asking === "total"}>
          {values.join(" + ")} = {total ?? "?"}
          {partial.length > 0 && <small className="gd-help">{partial.join(", ")}</small>}
        </div>
      )}
    </div>
  );
}

/** A number as a line KI-tty says (the same in both languages). */
export const num = (n: number): Bi => ({ de: String(n), tr: String(n) });
/** 1, 2, ..., n. */
export const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
/** q, 2q, ..., nq: counting row by row. */
export const runSums = (q: number, n: number): number[] => Array.from({ length: n }, (_, i) => (i + 1) * q);
/** The running sums of the pieces: 140, 170, 182. */
export const partialSums = (values: readonly number[]): number[] => values.map((_, i) => values.slice(0, i + 1).reduce((x, y) => x + y, 0));

/**
 * The kit's counting help, spoken: every tick lights the next number and KI-tty says it. `clear` (and
 * leaving) stops the ticks and the numbers still to come.
 */
export function useTalkCount() {
  const k = useKitty();
  const c = useCounting();
  const token = useRef(0);
  useEffect(
    () => () => {
      token.current += 1;
    },
    [],
  );
  return {
    shown: c.shown,
    clear() {
      token.current += 1;
      c.clear();
    },
    run(key: string, labels: readonly number[], step: number, opts: { delay?: number; then?: () => void } = {}) {
      const t = token.current;
      const live = () => token.current === t;
      const go = () => {
        if (!live()) return;
        const then = opts.then;
        // The kit says each label, so `clear` and `k.cut` stop the voice with the ticks.
        const say = (i: number) => String(labels[i - 1] ?? i);
        c.run(key, labels.length, then ? { step, say, then: () => live() && then() } : { step, say });
      };
      if (opts.delay) k.later(opts.delay, go);
      else go();
    },
  };
}
export type TalkCount = ReturnType<typeof useTalkCount>;

/**
 * A small way-back or way-on button in the corner of an example or a practice round (48 px high). Navigation, so a
 * plain button: like BackArrow it is never locked by KI-tty's show. Its labels (T.backPractice, T.backIdea, T.moreBtn) are not the
 * kit BackPill's word, so it stays the garden's own (text freeze).
 */
export function NavBtn({ line, dir, onClick }: { line: Bi; dir: "back" | "on"; onClick: () => void }) {
  const k = useKitty();
  return (
    <button type="button" className="gd-nav" onClick={onClick}>
      {dir === "back" && <span aria-hidden="true">◀</span>} {k.t(line)} {dir === "on" && <span aria-hidden="true">▶</span>}
    </button>
  );
}

/** The side column: the way back on top, then the piece list. */
export function Side({ nav, title, children }: { nav?: ReactNode; title?: ReactNode; children: ReactNode }) {
  return (
    <div className="gd-side">
      {nav && <div className="gd-navrow">{nav}</div>}
      {title && <div className="gd-extitle">{title}</div>}
      {children}
    </div>
  );
}

/** A bathroom floor tile. */
export function TileSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="3" y="3" width="34" height="34" rx="3" fill="#B8C2CA" />
      <rect x="5" y="5" width="14" height="14" rx="2" fill="#8EC5E8" />
      <rect x="21" y="5" width="14" height="14" rx="2" fill="#8EC5E8" />
      <rect x="5" y="21" width="14" height="14" rx="2" fill="#8EC5E8" />
      <rect x="21" y="21" width="14" height="14" rx="2" fill="#8EC5E8" />
    </svg>
  );
}

/** A round sticker with a little star. */
export function StickerSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#F59AC0" stroke="#fff" strokeWidth="3" />
      <path d="M20 10 L23 17 L30 17 L24.5 21.5 L26.5 29 L20 24.5 L13.5 29 L15.5 21.5 L10 17 L17 17 Z" fill="#FFE066" />
    </svg>
  );
}

/** A seedling: two leaves on a stem. */
export function SeedlingSvg({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="35" rx="13" ry="4" fill="#9C6B45" />
      <path d="M20 35 V18" stroke="#3E8E2F" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 22 C10 22 7 14 8 9 C15 9 20 14 20 22 Z" fill="#5FB04A" stroke="#3E8E2F" strokeWidth="1.5" />
      <path d="M20 19 C28 19 33 13 32 6 C25 6 20 11 20 19 Z" fill="#7BC86C" stroke="#3E8E2F" strokeWidth="1.5" />
    </svg>
  );
}

/** A spool of garden string, the knob that moves the string. */
export function SpoolSvg({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <rect x="6" y="4" width="24" height="5" rx="2" fill="#A86B3C" />
      <rect x="6" y="27" width="24" height="5" rx="2" fill="#A86B3C" />
      <rect x="9" y="9" width="18" height="18" fill="#F6E7BE" stroke="#C9A77C" strokeWidth="1.5" />
      <path d="M9 13 H27 M9 17 H27 M9 21 H27 M9 25 H27" stroke="#C9A77C" strokeWidth="1.2" />
    </svg>
  );
}

/** The home tile: a small bed cut by a string into three coloured pieces. */
export function BedIcon({ size = 90 }: { size?: number }) {
  const cells = Array.from({ length: 25 }, (_, i) => ({ r: Math.floor(i / 5), c: i % 5 }));
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden="true">
      <rect x="4" y="4" width="82" height="82" rx="14" fill="#9C6B45" />
      {cells.map(({ r, c }) => (
        <circle key={`${r}${c}`} cx={15 + c * 15} cy={15 + r * 15} r="5" fill={r < 3 ? TEAL : c < 3 ? CORAL : SUN} stroke="#3d2a18" strokeWidth="1" />
      ))}
      <line x1="6" y1="52" x2="84" y2="52" stroke="#F6E7BE" strokeWidth="3" strokeLinecap="round" />
      <line x1="52" y1="52" x2="52" y2="84" stroke="#F6E7BE" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const LOOK = `
.gd-board { display: flex; align-items: center; justify-content: center; gap: 24px; }
.gd-bed { position: relative; flex: none; user-select: none; -webkit-user-select: none; }
.gd-bed[data-active] { touch-action: none; cursor: pointer; }
.gd-bed[data-tap="true"] { cursor: pointer; }
.gd-bed svg { display: block; overflow: visible; }
.gd-knob { position: absolute; display: grid; place-items: center; width: 52px; height: 52px; padding: 0; background: #fff; border: 3px solid #8a5a2b; border-radius: 50%; box-shadow: 0 4px 0 #0002; cursor: grab; }
.gd-goal { position: absolute; pointer-events: none; }
@media (hover: hover) { .gd-knob:hover { background: #fff3c4; } }
.gd-legend { display: flex; flex-direction: column; gap: 8px; min-width: 250px; max-width: 330px; }
.gd-chip { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 5px 14px; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 18px; }
.gd-chip[data-active="true"] { outline: 4px solid #F4B942; outline-offset: 2px; }
.gd-chip[data-lit="true"] { background: #fff8dd; }
.gd-whole { font-weight: 700; }
.gd-sw { flex: none; width: 20px; height: 20px; border-radius: 6px; }
.gd-help { flex-basis: 100%; font-size: 15px; color: #6b5a45; }
.gd-counter { align-self: center; min-width: 72px; padding: 4px 16px; font-size: 40px; font-weight: 700; text-align: center; color: #b07a00; background: #fff3c4; border-radius: 20px; }
.gd-sum { display: flex; flex-wrap: wrap; gap: 4px 10px; padding: 6px 14px; font-size: 22px; font-weight: 700; background: #fff8dd; border-radius: 18px; }
.gd-sum[data-active="true"] { outline: 4px solid #F4B942; outline-offset: 2px; }
.gd-choices { display: flex; align-items: center; justify-content: center; gap: 16px; flex-wrap: wrap; }
.gd-side { display: flex; flex-direction: column; gap: 8px; }
.gd-navrow { display: flex; flex-wrap: wrap; gap: 8px; }
.gd-nav { min-height: 48px; padding: 6px 14px; font: inherit; font-size: 17px; font-weight: 700; color: #3b2a1a; background: #fff; border: 3px solid #e8d9bf; border-radius: 24px; cursor: pointer; }
@media (hover: hover) { .gd-nav:hover { background: #fff8dd; } }
.gd-extitle { display: flex; align-items: center; gap: 10px; font-size: 20px; font-weight: 700; }
.gd-ask { padding: 6px 18px; font-size: 30px; font-weight: 700; background: #fff; border-radius: 18px; }
`;
