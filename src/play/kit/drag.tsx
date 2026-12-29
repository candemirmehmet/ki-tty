// Drag, click and keyboard as one (ADR-0010). A Piece can be dragged onto a Spot, or clicked (or Enter)
// to pick it up and a Spot clicked to put it down (or, with `onTap`, a click does something else). With exactly one Spot accepting, a click on a Piece
// puts it there at once. Escape drops what is held.
import { motion } from "motion/react";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { isOnKitty, kittyMouthDelta, useKitty } from "./kitty.tsx";
import { clickIsDragTail, dropPoint } from "./pointer.ts";
import { helpNow, showMe } from "./guide.tsx";
import { sfx, wrongPickSound } from "./sound.ts";
import { speakLine } from "./speech.ts";
import { nudgeWatch, useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";
import { calmMotion } from "./motion.ts";
import { FLY } from "./tuning.ts";

interface SpotEntry {
  readonly el: HTMLElement;
  readonly accepts: boolean;
  /** False for an unmarked spot: it listens, but shows no ring and does not count as the one open place. */
  readonly marked: boolean;
}

interface PickCtx {
  readonly held: string | null;
  hold(piece: string | null): void;
  readonly spots: Map<string, SpotEntry>;
  place(piece: string, spot: string): void;
}

/** Return true when the piece may stay (the kit plays `place`), false to refuse (her wrong pick: `wrongPickSound`, silent while `WRONG_PICK.sound` is false), nothing to play your own sound. */
export type OnPlace = (piece: string, spot: string) => boolean | void;

const Pick = createContext<PickCtx | undefined>(undefined);

function usePick(): PickCtx {
  const c = useContext(Pick);
  if (c === undefined) throw new Error("Piece and Spot need a PickPlace around them");
  return c;
}

/** One drag area. `onPlace` is called with the ids of the piece and the spot; the story decides what happens. */
export function PickPlace({ onPlace, children }: { onPlace: OnPlace; children: ReactNode }) {
  const [held, hold] = useState<string | null>(null);
  const spots = useRef(new Map<string, SpotEntry>()).current;
  const onPlaceRef = useRef(onPlace);
  onPlaceRef.current = onPlace;

  useEffect(() => {
    if (held === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hold(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [held]);

  const value = useMemo<PickCtx>(
    () => ({
      held,
      hold,
      spots,
      place(piece, spot) {
        hold(null);
        const ok = onPlaceRef.current(piece, spot);
        if (ok === true) sfx.place();
        else if (ok === false) wrongPickSound();
      },
    }),
    [held, spots],
  );
  return (
    <Pick value={value}>
      <div className="pl-pickplace">{children}</div>
    </Pick>
  );
}

/** For the kit's own parts (MoneySource, MoneyTray): what is held now, and a put-down as if a Spot were clicked. */
export function usePickPlace(): { readonly held: string | null; place(piece: string, spot: string): void } {
  const { held, place } = usePick();
  return { held, place };
}

function spotAt(spots: Map<string, SpotEntry>, x: number, y: number): string | null {
  // Under the finger first (the smallest spot wins, so a spot inside another is reachable); else the nearest one within reach.
  let inside: string | null = null;
  let area = Infinity;
  let near: string | null = null;
  let dist = Infinity;
  for (const [id, s] of spots) {
    if (!s.accepts) continue;
    const r = s.el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      const a = r.width * r.height;
      if (a < area) {
        area = a;
        inside = id;
      }
    } else if (x >= r.left - 24 && x <= r.right + 24 && y >= r.top - 40 && y <= r.bottom + 24) {
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const d = Math.hypot(dx, dy);
      if (d < dist) {
        dist = d;
        near = id;
      }
    }
  }
  return inside ?? near;
}

export interface PieceProps {
  readonly id: string;
  /** Read by screen readers; the picture carries no words. */
  readonly label: Bi;
  readonly disabled?: boolean;
  /** A small wiggle saying "me next" (never in calm mode). */
  readonly wiggle?: boolean;
  /** Give the placed copy in the Spot the same layoutId and it flies there. */
  readonly layoutId?: string;
  /** The show-me hand starts here (otherwise at the first free Piece). */
  readonly guide?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** For the kit (GridPiece sets it on a large block): hover scale 1.03 without a turn, drag scale 1.05. Stories leave it out. */
  readonly subtle?: boolean;
  /** A click or Enter without a drag calls this instead of picking the piece up (no one-click place, no sound: you
   *  play it). A drag still drags. While she watches or when disabled, the tap is answered as on any Piece. */
  readonly onTap?: () => void;
  readonly children: ReactNode;
}

export function Piece({ id, label, disabled = false, wiggle = false, layoutId, guide = false, className, style, subtle = false, onTap, children }: PieceProps) {
  const ctx = usePick();
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const off = disabled || watching;
  // When the last drag ended; cleared on the next pointer down, so after a touch drag (no click follows) her next tap still counts.
  const dragEnd = useRef<number | null>(null);
  const held = ctx.held === id;

  const activate = () => {
    if (watching) {
      nudgeWatch();
      return;
    }
    if (disabled) {
      // Not yet: say what comes first. `speak`, not `say`, so a story's pending `then` survives.
      sfx.lookAgain();
      const { help, hint } = helpNow();
      const say = help ?? hint;
      if (say) speakLine(say, lang, { aside: true });
      showMe();
      return;
    }
    if (onTap) {
      onTap();
      return;
    }
    const open = [...ctx.spots].filter(([, s]) => s.accepts && s.marked);
    const [only] = open;
    if (open.length === 1 && only) {
      ctx.place(id, only[0]);
      return;
    }
    if (!held) sfx.pickUp();
    ctx.hold(held ? null : id);
  };

  const moving = wiggle && !calm && !off;
  return (
    <motion.button
      type="button"
      layoutId={layoutId}
      className={`pl-piece${held ? " is-held" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={label[lang]}
      aria-pressed={held}
      data-guide={guide ? "from" : undefined}
      // Not the native `disabled`: a tap on a locked piece must still get an answer.
      aria-disabled={off}
      drag={!off}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: subtle ? 1.05 : 1.2, zIndex: 50 }}
      whileHover={off || calm ? undefined : subtle ? { scale: 1.03 } : { scale: 1.12, rotate: 6 }}
      animate={moving ? { rotate: [0, -8, 8, -4, 0] } : { rotate: 0 }}
      // Three wiggles say "me next"; after that the show-me hand takes over.
      transition={moving ? { repeat: 2, duration: 1.4, repeatDelay: 0.4 } : calmMotion(calm, FLY)}
      onPointerDownCapture={() => {
        dragEnd.current = null;
      }}
      onDragStart={() => {
        sfx.pickUp();
        if (ctx.held !== null) ctx.hold(null);
      }}
      onDragEnd={(e, info) => {
        dragEnd.current = performance.now();
        const p = dropPoint(e, info.point, { x: window.scrollX, y: window.scrollY });
        const hit = spotAt(ctx.spots, p.x, p.y);
        if (hit) ctx.place(id, hit);
      }}
      onClick={(e) => {
        // A Piece may sit inside a Spot: its click is the Piece's alone, the Spot gets clicks on its own surface.
        e.stopPropagation();
        if (clickIsDragTail(dragEnd.current, performance.now())) {
          dragEnd.current = null;
          return;
        }
        activate();
      }}
    >
      {children}
    </motion.button>
  );
}

export interface SpotProps {
  readonly id: string;
  readonly label: Bi;
  /** False: nothing can be put here now (a click still runs `onClick`). */
  readonly accepts?: boolean;
  /** With `accepts`: a drop still reaches `onPlace` (to refuse it with a line), but the spot shows no ring, is not the one-click place and the show-me hand never ends here. For wrong stations. */
  readonly unmarked?: boolean;
  /** A click when nothing is held, for example to count what is inside. */
  readonly onClick?: () => void;
  /** The show-me hand ends here (otherwise at the first open Spot). */
  readonly guide?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
}

export function Spot({ id, label, accepts = true, unmarked = false, onClick, guide = false, className, style, children }: SpotProps) {
  const ctx = usePick();
  const { lang } = useKitty();
  const ref = useRef<HTMLButtonElement>(null);
  const { spots } = ctx;
  const watching = useWatching();
  if (watching) accepts = false;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    spots.set(id, { el, accepts, marked: !unmarked });
    return () => {
      spots.delete(id);
    };
  }, [id, accepts, unmarked, spots]);

  const ready = ctx.held !== null && accepts && !unmarked;
  return (
    <button
      ref={ref}
      type="button"
      className={`pl-spot${ready ? " is-ready" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      aria-label={label[lang]}
      data-open={accepts && !unmarked}
      data-guide={guide ? "to" : undefined}
      onClick={() => {
        if (ctx.held !== null && accepts) ctx.place(ctx.held, id);
        else onClick?.();
      }}
    >
      {children}
    </button>
  );
}

interface ToKittyProps {
  readonly label: Bi;
  readonly disabled?: boolean;
  /** Called once she has it; then stop rendering this piece. */
  readonly onArrive: () => void;
  /** A gentle bob while it waits (never in calm mode). */
  readonly bob?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Something for KI-tty: click (or Enter) and it flies into her mouth; dragged onto her, it is hers too. In calm mode it fades. */
export function ToKitty({ label, disabled = false, onArrive, bob = true, className, children }: ToKittyProps) {
  const { lang, calm } = useKitty();
  const watching = useWatching();
  const off = watching || disabled;
  const ref = useRef<HTMLButtonElement>(null);
  const [flight, setFlight] = useState<{ x: number; y: number } | "fade" | null>(null);
  const arrived = useRef(false);
  const dragEnd = useRef<number | null>(null);

  const send = () => {
    if (off || flight) return;
    sfx.whoosh();
    setFlight((calm ? null : kittyMouthDelta(ref.current)) ?? "fade");
  };

  const animate =
    flight === "fade"
      ? { opacity: 0 }
      : flight
        ? { x: flight.x, y: flight.y, scale: 0.25, rotate: -40 }
        : bob && !calm && !off
          ? { y: [0, -6, 0] }
          : { y: 0 };
  return (
    <motion.button
      ref={ref}
      type="button"
      className={`pl-piece pl-to-kitty${className ? ` ${className}` : ""}`}
      aria-label={label[lang]}
      // Not the native `disabled`: that drops her keyboard focus, and a tap during a show needs an answer.
      aria-disabled={off}
      drag={!off && !flight}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.2, zIndex: 50 }}
      whileHover={off || calm ? undefined : { scale: 1.12, rotate: -6 }}
      animate={animate}
      transition={
        flight === "fade" ? { duration: 0.3 } : flight ? { duration: 0.6, ease: "easeIn" } : { y: { repeat: Infinity, duration: 1.6 } }
      }
      onPointerDownCapture={() => {
        dragEnd.current = null;
      }}
      onDragEnd={(e, info) => {
        dragEnd.current = performance.now();
        const p = dropPoint(e, info.point, { x: window.scrollX, y: window.scrollY });
        if (isOnKitty(p.x, p.y)) {
          sfx.whoosh();
          setFlight("fade");
        }
      }}
      onClick={() => {
        if (clickIsDragTail(dragEnd.current, performance.now())) {
          dragEnd.current = null;
          return;
        }
        if (off) {
          if (watching) nudgeWatch();
          return;
        }
        send();
      }}
      onAnimationComplete={() => {
        if (!flight || arrived.current) return;
        arrived.current = true;
        onArrive();
      }}
    >
      {children}
    </motion.button>
  );
}
