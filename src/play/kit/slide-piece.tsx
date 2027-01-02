// A piece that slides along one axis and snaps to ticks: the crayon she pushes to the 0. It shares NumberLine's
// layout (nlLayoutLoose at the same width), so stacked over a ruler in the same box its ends sit on the ticks.
// One tab stop: arrows step tick by tick, Home and End go to the ends, Enter or Space taps; a drag snaps when she lets go.
import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { notYet } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { useBoxWidth } from "./number-line.tsx";
import { nlLayoutLoose, nlSnap } from "./number-line-math.ts";
import type { NlView } from "./number-line-math.ts";
import { clickIsDragTail } from "./pointer.ts";
import { sfx } from "./sound.ts";
import { FLY } from "./tuning.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

export interface SlidePieceProps {
  /** The ticks it snaps to: the same view as the ruler under it. */
  readonly view: NlView;
  /** Where its left end sits, a tick of the view. Controlled: onMove proposes, the story sets it. */
  readonly at: number;
  /** Its length in the view's unit (a 7 cm crayon on a mm ruler is 70). 0: a 60 px knob centred on `at`. */
  readonly span?: number;
  /** The range of `at`; default the view's ends, the far end less the span. */
  readonly min?: number;
  readonly max?: number;
  /** She moved it to a new tick (drag let go, an arrow key). Start the handler with k.cut(). */
  readonly onMove: (at: number) => void;
  /** A tap without a drag (tap the piece, then a tick). */
  readonly onTap?: () => void;
  /** "Wachsstift". */
  readonly label: Bi;
  /** Where it lies, for screen readers: "liegt bei 2 Zentimetern". */
  readonly valueText: (at: number) => Bi;
  /** Not yet: stays focusable, aria-disabled, answers with the help and the hand. */
  readonly locked?: boolean;
  /** The show-me hand: "from" with a `data-guide="to"` tick set by the story, or "tap". */
  readonly guide?: "from" | "tap";
  /** Px, at least 48; default 64. */
  readonly height?: number;
  /** Default: the box's width (ResizeObserver), like NumberLine. */
  readonly width?: number;
  /** The picture, stretched over the piece. */
  readonly children: ReactNode;
  readonly className?: string;
}

const KNOB = 60;
/** A press that moves less than this is a tap, not a drag. */
const DRAG_FROM = 6;

const CSS = `
.pl-slide { position: relative; max-width: 100%; }
.pl-slide-piece { position: absolute; top: 0; left: 0; border-radius: 12px; user-select: none;
  cursor: grab; touch-action: none; display: grid; place-items: stretch; }
.pl-slide-piece[aria-disabled="true"] { cursor: default; }
.pl-slide-piece.is-dragging { cursor: grabbing; z-index: 2; }
.pl-frame .pl-slide-piece:focus-visible { outline: 4px solid var(--violet); outline-offset: 3px; }
.pl-slide-piece > * { pointer-events: none; width: 100%; height: 100%; }
`;

export function SlidePiece(props: SlidePieceProps) {
  const { view, at, span = 0, onMove, onTap, label, valueText, locked = false, guide, height = 64 } = props;
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const box = useRef<HTMLDivElement>(null);
  const width = useBoxWidth(box, props.width);
  const lo = props.min ?? view.from;
  const hi = props.max ?? view.to - span;
  const lay = width > 0 ? nlLayoutLoose(view, width) : null;
  const leftOf = (v: number) => (lay ? (span > 0 ? lay.x(v) : lay.x(v) - KNOB / 2) : 0);
  const w = lay && span > 0 ? Math.max(lay.x(at + span) - lay.x(at), 48) : KNOB;

  const x = useMotionValue(leftOf(at));
  const drag = useRef<{ id: number; x0: number; at0: number; moved: boolean } | null>(null);
  const dragEndedAt = useRef<number | null>(null);
  // A press refused in pointerdown already said the help (or nudged); its click says nothing more.
  const refused = useRef(false);
  const [dragging, setDragging] = useState(false);
  // A new release counter re-runs the settle even when the story refused the move and `at` stayed.
  const [settle, setSettle] = useState(0);

  useEffect(() => {
    const target = leftOf(at);
    if (calm || !lay) {
      x.set(target);
      return;
    }
    const a = animate(x, target, FLY);
    return () => a.stop();
  }, [at, width, settle, calm]); // eslint-disable-line react-hooks/exhaustive-deps -- leftOf follows at and width

  const busy = () => {
    if (watching) {
      nudgeWatch();
      return true;
    }
    if (locked) {
      notYet(lang);
      return true;
    }
    return false;
  };

  const move = (v: number) => {
    const next = nlSnap(view, v, lo, hi);
    if (next !== at) onMove(next);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    refused.current = busy();
    if (refused.current) return;
    drag.current = { id: e.pointerId, x0: e.clientX, at0: at, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !lay) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_FROM) return;
      d.moved = true;
      setDragging(true);
      sfx.pickUp();
    }
    const px = Math.min(Math.max(leftOf(d.at0) + dx, leftOf(lo)), leftOf(hi));
    x.set(px);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved || !lay) return;
    setDragging(false);
    dragEndedAt.current = e.timeStamp || performance.now();
    sfx.place();
    move(d.at0 + ((e.clientX - d.x0) / lay.pitch) * view.step);
    setSettle((n) => n + 1);
  };
  const onPointerCancel = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    setSettle((n) => n + 1);
  };

  const tap = () => {
    if (!onTap || busy()) return;
    sfx.tap();
    onTap();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.metaKey) return;
    if (e.key === "Enter" || e.key === " ") {
      if (!onTap) return;
      e.preventDefault();
      tap();
      return;
    }
    const to =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? at + view.step
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - view.step
      : e.key === "Home" ? lo
      : e.key === "End" ? hi
      : null;
    if (to === null) return;
    e.preventDefault();
    if (busy()) return;
    // At the end of its range nothing moves, so no sound.
    if (nlSnap(view, to, lo, hi) === at) return;
    sfx.tap();
    move(to);
  };

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (clickIsDragTail(dragEndedAt.current, e.timeStamp || performance.now())) return;
    if (refused.current) {
      refused.current = false;
      return;
    }
    tap();
  };

  return (
    <div ref={box} className={`pl-slide${props.className ? ` ${props.className}` : ""}`} style={{ width: props.width ?? "100%", height }}>
      <style href="pl-slide-piece" precedence="default">
        {CSS}
      </style>
      {/* A div: the slider role is not allowed on a button. */}
      <motion.div
        role="slider"
        tabIndex={0}
        className={`pl-slide-piece${dragging ? " is-dragging" : ""}`}
        aria-label={label[lang]}
        aria-valuemin={lo}
        aria-valuemax={hi}
        aria-valuenow={at}
        aria-valuetext={valueText(at)[lang]}
        aria-disabled={watching || locked}
        data-guide={guide && !locked ? guide : undefined}
        style={{ x, width: w, height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
        onClick={onClick}
      >
        {props.children}
      </motion.div>
    </div>
  );
}
