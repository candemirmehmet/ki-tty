// The hundred board on the kit Grid: coloured layers, rings and glow drawn as Grid outlines, the digits on top in each
// cell's target, one tab stop for all 100 cells. Paint, hop and ring shows run under KI-tty's watch.
import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { PawSvg } from "./art.tsx";
import { Grid, GridAt, GridTap } from "./grid.tsx";
import type { GridOutline } from "./grid.tsx";
import { Decision } from "./guide.tsx";
import { cellOf, numberAt } from "./hundred-math.ts";
import { useKitty } from "./kitty.tsx";
import { useRoving } from "./targets.tsx";
import { KIT } from "./text.ts";
import { useWatch } from "./turn.tsx";
import type { Bi } from "./types.ts";

export interface BoardLayer {
  readonly id: string;
  readonly cells: readonly number[];
  /** fill: the cell's colour; rim: a ring inset 4 px (neighbours stay apart at gap 0); dots: fill with a dot pattern. */
  readonly look: "fill" | "rim" | "dots";
  readonly color: string;
  /** The state word in the cell's name: "bunt" / "boyalı", "hellblau mit Punkten", "mit Rand". */
  readonly state: Bi;
}

export interface HundredBoardProps {
  /** From fitPitch; with onTap a development warning below 48. */
  readonly pitch: number;
  /** Default 1: 1 top left, 100 bottom right. 0: 0 to 99. */
  readonly start?: 0 | 1;
  /** Default true; false for thumbnails. The digits are about 0.38 of the pitch. */
  readonly numbers?: boolean;
  /** "Hundertertafel" / "Yüzlük tablo". */
  readonly label: Bi;
  /** Bottom first. */
  readonly layers?: readonly BoardLayer[];
  readonly rings?: readonly { readonly n: number; readonly strong?: boolean }[];
  readonly glow?: readonly number[];
  /** Closed cells are pale, aria-disabled, and answer a tap with the help and the hand. Default: all open. */
  readonly open?: (n: number) => boolean;
  /** Cells are targets only when this is set; a still board has no buttons and no tab stop. Start with k.cut(). */
  readonly onTap?: (n: number) => void;
  /** Default true when onTap is set: the board sits in a <Decision>, so the hand rings the board, never a cell. */
  readonly decision?: boolean;
  /** Default: the number, each layer's state word, KIT.cellRinged, KIT.cellClosed. */
  readonly cellName?: (n: number) => Bi;
  /** Add the cells to their layer and set `paint` in the same update: they show one by one (stagger default 60 ms) under
   *  the watch, then onDone once. Calm: all at once, onDone next frame. */
  readonly paint?: { readonly key: number; readonly layer: string; readonly cells: readonly number[]; readonly stagger?: number; readonly onDone?: () => void } | null;
  /** The same, with KI-tty's paw arcing from cell to cell; a cell colours as the paw lands. Calm: no paw, all at once. */
  readonly hop?: { readonly key: number; readonly layer: string; readonly path: readonly number[]; readonly onDone?: () => void } | null;
  /** Rings one after another (4, 14, 24); the cells ring whether or not `rings` lists them. Calm: together. */
  readonly ringSeq?: { readonly key: number; readonly cells: readonly number[]; readonly onDone?: () => void } | null;
  /** On mount and on each new key, focus goes to the board's tab stop, on cell n if given. */
  readonly focus?: { readonly key: number; readonly n?: number } | null;
  /** Overlay scenery through GridAt. */
  readonly children?: ReactNode;
}

const SIDE = 10;
const INK = "#2B1D12";
const CLOSED = "#e6e1d8";
const RING = "#6c7bd9";
const GLOW = "#ff9f1c";
const PAINT_MS = 60;
/** One hop: half the time the paw flies, half it sits while the cell colours. */
const HOP_MS = 500;
const RING_MS = 450;

const CSS = `
.pl-hb { position: relative; flex: none; background: #fff; }
.pl-hb-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
.pl-hb-num { font-weight: 600; line-height: 1; color: ${INK}; pointer-events: none; font-variant-numeric: tabular-nums; }
.pl-hb-dec { position: absolute; inset: 0; }
.pl-hb-paw { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; }
.pl-frame .pl-hb .pl-grid-tap:focus-visible { z-index: 2; outline: 4px solid var(--violet); outline-offset: 0; }
`;

function HbStyle() {
  return (
    <style href="pl-hundred-board" precedence="default">
      {CSS}
    </style>
  );
}

/**
 * A show of `steps` parts of `perMs` each, started by each new key: the watch while it runs, then onDone once.
 * Quick (calm, or nothing to show): no watch, onDone next frame. A new key fires the old onDone first; unmount drops it.
 */
function useShow(key: number | null, steps: number, perMs: number, quick: boolean, onDone: (() => void) | undefined): { running: number | null; at: number } {
  const [running, setRunning] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const seen = useRef<number | null>(null);
  const pending = useRef<{ ids: number[]; frame: boolean; done?: () => void } | null>(null);
  const cancel = (p: { ids: number[]; frame: boolean }) => {
    for (const id of p.ids) {
      if (p.frame) cancelAnimationFrame(id);
      else window.clearTimeout(id);
    }
  };
  useLayoutEffect(() => {
    if (key === null || key === seen.current) return;
    seen.current = key;
    const prev = pending.current;
    if (prev) {
      cancel(prev);
      pending.current = null;
      prev.done?.();
    }
    const entry: { ids: number[]; frame: boolean; done?: () => void } = { ids: [], frame: quick, done: onDone };
    const finish = () => {
      if (pending.current === entry) pending.current = null;
      setRunning((r) => (r === key ? null : r));
      entry.done?.();
    };
    if (quick) entry.ids.push(requestAnimationFrame(finish));
    else {
      for (let i = 1; i < steps; i++) entry.ids.push(window.setTimeout(() => setAt(i), i * perMs));
      entry.ids.push(window.setTimeout(finish, steps * perMs));
    }
    pending.current = entry;
    setAt(0);
    setRunning(quick ? null : key);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      const p = pending.current;
      if (p) cancel(p);
      pending.current = null;
      // StrictMode mounts twice: the second mount starts the show again instead of waiting for a cancelled one.
      seen.current = null;
    },
    [],
  );
  useWatch(running !== null);
  return { running, at };
}

const onBoard = (n: number | undefined, start: 0 | 1): n is number => n !== undefined && Number.isInteger(n) && n >= start && n <= start + SIDE * SIDE - 1;

export function HundredBoard(props: HundredBoardProps) {
  const { pitch, start = 1, numbers = true, label, layers = [], rings = [], glow = [], open, onTap, cellName } = props;
  const decision = props.decision ?? onTap !== undefined;
  const { lang, calm } = useKitty();

  const paint = props.paint ?? null;
  const hop = props.hop ?? null;
  const ringSeq = props.ringSeq ?? null;
  const paintShow = useShow(paint?.key ?? null, Math.max(paint?.cells.length ?? 0, 1), paint?.stagger ?? PAINT_MS, calm || !paint?.cells.length, paint?.onDone);
  const hopShow = useShow(hop?.key ?? null, 2 * Math.max(hop?.path.length ?? 0, 1), HOP_MS / 2, calm || !hop?.path.length, hop?.onDone);
  const ringShow = useShow(ringSeq?.key ?? null, Math.max(ringSeq?.cells.length ?? 0, 1), RING_MS, calm || !ringSeq?.cells.length, ringSeq?.onDone);

  const small = onTap !== undefined && pitch < 48;
  useEffect(() => {
    if (small && import.meta.env?.DEV) console.warn("[kit] HundredBoard: cells are targets at a pitch under 48 px:", pitch);
  }, [small]); // eslint-disable-line react-hooks/exhaustive-deps

  // What shows now: a running paint or hop hides the cells it has not reached yet.
  const paintAt = paintShow.running !== null && paint ? new Map(paint.cells.map((n, i) => [n, i] as const)) : null;
  const hopAt = hopShow.running !== null && hop ? new Map([...hop.path].reverse().map((n, i) => [n, hop.path.length - 1 - i] as const)) : null;
  const shows = (layer: string, n: number): boolean => {
    if (paintAt && paint?.layer === layer) {
      const i = paintAt.get(n);
      if (i !== undefined && i > paintShow.at) return false;
    }
    if (hopAt && hop?.layer === layer) {
      const i = hopAt.get(n);
      if (i !== undefined && 2 * i + 1 > hopShow.at) return false;
    }
    return true;
  };
  const shown = layers.map((L) => ({ layer: L, cells: new Set(L.cells.filter((n) => onBoard(n, start) && shows(L.id, n))) }));

  const ringOf = new Map<number, boolean>();
  for (const ring of rings) ringOf.set(ring.n, ring.strong === true);
  if (ringSeq) {
    ringSeq.cells.forEach((n, i) => {
      if (ringShow.running !== null && i > ringShow.at) ringOf.delete(n);
      else if (!ringOf.has(n)) ringOf.set(n, false);
    });
  }

  const closed = (n: number) => (open ? !open(n) : false);
  const at = (n: number) => cellOf(n, start);
  const outlines: GridOutline[] = [];
  if (open) {
    for (let i = 0; i < SIDE * SIDE; i++) {
      const n = i + start;
      if (closed(n)) outlines.push({ id: `closed:${n}`, at: at(n), fill: CLOSED, color: CLOSED, width: 0, radius: 0 });
    }
  }
  for (const { layer: L, cells } of shown) {
    for (const n of cells) {
      if (L.look === "rim") {
        outlines.push({ id: `${L.id}:${n}`, at: at(n), color: L.color, width: 4, pad: -4, radius: 4 });
        continue;
      }
      outlines.push({ id: `${L.id}:${n}`, at: at(n), fill: L.color, color: L.color, width: 0, radius: 0 });
      if (L.look === "dots") outlines.push({ id: `${L.id}:${n}:dots`, at: at(n), fill: "url(#pl-hb-dots)", color: L.color, width: 0, radius: 0 });
    }
  }
  for (const n of glow) if (onBoard(n, start)) outlines.push({ id: `glow:${n}`, at: at(n), color: GLOW, width: 3, pad: -2, glow: true });
  for (const [n, strong] of ringOf) if (onBoard(n, start)) outlines.push({ id: `ring:${n}`, at: at(n), color: RING, width: strong ? 6 : 3, pad: strong ? -3 : -2, radius: 8 });

  const nameOf =
    cellName ??
    ((n: number): Bi => {
      const parts: Bi[] = [{ de: String(n), tr: String(n) }];
      for (const { layer: L, cells } of shown) if (cells.has(n)) parts.push(L.state);
      if (ringOf.has(n)) parts.push(KIT.cellRinged);
      if (closed(n)) parts.push(KIT.cellClosed);
      return { de: parts.map((p) => p.de).join(", "), tr: parts.map((p) => p.tr).join(", ") };
    });

  const r = useRoving({ count: onTap ? SIDE * SIDE : 0, cols: SIDE });
  const focusKey = props.focus?.key;
  const seenFocus = useRef<number | null>(null);
  useLayoutEffect(() => {
    const f = props.focus;
    if (!f || !onTap || f.key === seenFocus.current) return;
    seenFocus.current = f.key;
    if (onBoard(f.n, start)) {
      const p = cellOf(f.n, start);
      r.focus(p.r * SIDE + p.c);
    } else r.focus(r.index);
  }, [focusKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const digit = (n: number) =>
    numbers ? (
      <span className="pl-hb-num" style={{ fontSize: Math.round(pitch * 0.38) }}>
        {n}
      </span>
    ) : null;

  let cells: ReactNode;
  if (onTap) {
    const taps = Array.from({ length: SIDE * SIDE }, (_, i) => {
      const n = numberAt(Math.floor(i / SIDE), i % SIDE, start);
      return (
        <GridTap
          key={n}
          at={{ r: Math.floor(i / SIDE), c: i % SIDE }}
          label={nameOf(n)}
          disabled={closed(n)}
          // Under 48 px the pads would overlap and a tap could land on the neighbour: keep each target to its cell.
          min={small ? pitch : 48}
          tabIndex={r.tabIndexOf(i)}
          onKeyDown={r.onKeyDown}
          ref={r.refOf(i)}
          onFocus={() => r.focus(i)}
          onTap={() => onTap(n)}
        >
          {digit(n)}
        </GridTap>
      );
    });
    cells = decision ? <Decision className="pl-hb-dec">{taps}</Decision> : taps;
  } else if (numbers) {
    cells = Array.from({ length: SIDE * SIDE }, (_, i) => (
      <GridAt key={i} at={{ r: Math.floor(i / SIDE), c: i % SIDE }}>
        {digit(i + start)}
      </GridAt>
    ));
  }

  let paw: ReactNode = null;
  if (hopShow.running !== null && hop && hop.path.length > 0) {
    const i = Math.min(Math.floor(hopShow.at / 2), hop.path.length - 1);
    const size = Math.round(pitch * 0.8);
    const centre = (n: number) => {
      const p = cellOf(n, start);
      return { x: p.c * pitch + pitch / 2 - size / 2, y: p.r * pitch + pitch / 2 - size / 2 };
    };
    const b = centre(hop.path[i]);
    const ms = HOP_MS / 2 / 1000;
    if (i === 0) {
      paw = (
        <motion.div key={`${hopShow.running}:0`} className="pl-hb-paw" initial={{ x: b.x, y: b.y, opacity: 0 }} animate={{ x: b.x, y: b.y, opacity: 1 }} transition={{ duration: ms }}>
          <PawSvg size={size} />
        </motion.div>
      );
    } else {
      const a = centre(hop.path[i - 1]);
      // The apex stays inside the board, so a hop on the top line or across a line end is never clipped.
      const apex = Math.max(0, Math.min(a.y, b.y) - pitch * 0.6);
      paw = (
        <motion.div
          key={`${hopShow.running}:${i}`}
          className="pl-hb-paw"
          initial={{ x: a.x, y: a.y }}
          animate={{ x: [a.x, (a.x + b.x) / 2, b.x], y: [a.y, apex, b.y] }}
          transition={{ duration: ms, ease: "easeInOut" }}
        >
          <PawSvg size={size} />
        </motion.div>
      );
    }
  }

  return (
    <div
      className="pl-hb"
      role={onTap ? "group" : "img"}
      aria-label={label[lang]}
      style={{ width: SIDE * pitch, height: SIDE * pitch }}
    >
      <HbStyle />
      <svg className="pl-hb-defs" aria-hidden="true">
        <defs>
          <pattern id="pl-hb-dots" width={8} height={8} patternUnits="userSpaceOnUse">
            <circle cx={4} cy={4} r={1.6} fill={INK} opacity={0.4} />
          </pattern>
        </defs>
      </svg>
      <Grid rows={SIDE} cols={SIDE} pitch={pitch} gap={0} cells={[]} ground="lines" outlines={outlines}>
        {cells}
        {paw}
        {props.children}
      </Grid>
    </div>
  );
}
