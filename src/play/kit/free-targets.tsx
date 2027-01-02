// Tap and drop targets at free points and along free lines on a picture: corners and sides of a shape, a symmetry
// axis, the corners, edges and faces of a solid, the outer edges of a grid frame. One part for all of them: every
// target at least 48 px across, one tab stop, the kit tap rule, an optional Decision and count badges.
import type { KeyboardEvent, ReactNode } from "react";
import { Spot } from "./drag.tsx";
import { freeBox, freeClamp, freeScale, isFreeLine } from "./free-math.ts";
import type { FreeBox, FreePlace } from "./free-math.ts";
import { DECISION_ATTR } from "./guide.tsx";
import { useKitty } from "./kitty.tsx";
import { rovingNext } from "./roving.ts";
import { useRoving, useTapGate } from "./targets.tsx";
import { useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";
import { CountBadge } from "./ui.tsx";

export interface FreeTarget {
  readonly id: string;
  /** What a screen reader hears ("Ecke, hinten oben links"). */
  readonly label: Bi;
  /** A point or a line in the picture's units (`view`, or px). */
  readonly at: FreePlace;
  /** Tap: her mark on it (a picked line, a counted corner), a neutral look. Left out: no pressed state. */
  readonly pressed?: boolean;
  /** Tap: not open yet; a tap reads the help (or the hint) and shows the hand. */
  readonly notYet?: boolean;
  /** A count badge on the target. */
  readonly badge?: number;
  /** The show-me hand points here. Ignored inside a decision. */
  readonly guide?: boolean;
  /** Drop: false, nothing can be put here now. */
  readonly accepts?: boolean;
  /** Drop: a drop still reaches `onPlace`, but no ring and never the one-click place (as on `Spot`). */
  readonly unmarked?: boolean;
  /** Drawn inside the target (a lit outline, a marker). */
  readonly children?: ReactNode;
}

interface FreeTargetsProps {
  /** In reading order: the arrow keys follow this order. */
  readonly targets: readonly FreeTarget[];
  /** The px size the picture is drawn at. */
  readonly size: { readonly w: number; readonly h: number };
  /** The picture's own units (an SVG viewBox from 0, 0; cells for a grid frame). Left out: px. */
  readonly view?: { readonly w: number; readonly h: number };
  /** The least px across a target, at least 48. */
  readonly min?: number;
  /** Lines lose min/2 at each end so corners and meeting edges do not overlap. Default: on when the set holds more
   *  than one target and at least one line (a cube's corners and edges, a grid frame's sides). */
  readonly inset?: boolean;
  /** Tap: called with the id she tapped. Drop: a click on a target while nothing is held. */
  readonly onTap?: (id: string) => void;
  /** Drop targets: `Spot`s for the `PickPlace` around. */
  readonly drop?: boolean;
  /** The targets are her answer: a Decision, the hand rings the whole picture once. */
  readonly decision?: boolean;
  /** Name of the group. */
  readonly label?: Bi;
  /** Tap: every target not open yet. */
  readonly notYet?: boolean;
  /** Tap: no tap sound (the handler plays its own). */
  readonly quiet?: boolean;
  /** Tap: the targets pop with the pieces when her turn begins. */
  readonly pop?: boolean;
  /** Count badges at free points with no target. */
  readonly badges?: readonly { readonly at: FreePlace; readonly n: number }[];
  readonly className?: string;
  /** The picture under the targets (drawn at `size`). */
  readonly children?: ReactNode;
}

const deg = (d: number) => Math.round(d * 100) / 100;

function boxStyle(b: FreeBox) {
  return {
    position: "absolute" as const,
    left: b.left,
    top: b.top,
    width: b.width,
    height: b.height,
    transform: b.rotate === 0 ? undefined : `rotate(${deg(b.rotate)}deg)`,
  };
}

/** Keeps a badge or a mark upright inside a turned line target. */
function Upright({ rotate, children }: { rotate: number; children: ReactNode }) {
  return (
    <span className="pl-free-in" style={rotate === 0 ? undefined : { transform: `rotate(${deg(-rotate)}deg)` }}>
      {children}
    </span>
  );
}

/**
 * Targets on a picture at free points and lines. Tap (default): one tab stop, the arrow keys (Up and Down as Left and
 * Right) move it in the given order, Enter and Space tap; every tap goes through the kit tap rule (during a show the
 * badge nudges, `notYet` reads the help). `drop`: each target is a `Spot` for the `PickPlace` around (Tab reaches each,
 * as with every Spot). A line is as long as it is drawn and 48 px across, turned to its angle, so a diagonal axis
 * or a cube edge is a target too (see `inset`). An upright box at the picture's edge is moved inside it. Give a grid frame's outer edges with `gridEdge` and `view` in cells.
 */
export function FreeTargets({
  targets,
  size,
  view,
  min = 48,
  inset,
  onTap,
  drop = false,
  decision = false,
  label,
  notYet = false,
  quiet = false,
  pop = false,
  badges,
  className,
  children,
}: FreeTargetsProps) {
  const { lang } = useKitty();
  const watching = useWatching();
  const gate = useTapGate();
  const roving = useRoving({ count: targets.length, initial: Math.max(0, targets.findIndex((t) => t.pressed)) });
  const scale = freeScale(size, view);
  const px = Math.max(48, min);
  const trim = inset ?? (targets.length > 1 && targets.some((t) => isFreeLine(t.at)));
  const boxOf = (at: FreePlace, o?: { inset?: boolean }) => freeClamp(freeBox(at, scale, px, o), size);
  const onKey = (i: number) => (e: KeyboardEvent) => {
    // Alt or Cmd with an arrow belongs to the browser (back, forward).
    if (e.altKey || e.metaKey) return;
    const key = e.key === "ArrowUp" ? "ArrowLeft" : e.key === "ArrowDown" ? "ArrowRight" : e.key;
    const next = rovingNext(i, key, { count: targets.length });
    if (next === null) return;
    e.preventDefault();
    roving.focus(next);
  };
  return (
    <div
      {...(decision ? DECISION_ATTR : {})}
      className={`pl-free${className ? ` ${className}` : ""}`}
      role="group"
      aria-label={label?.[lang]}
      style={{ position: "relative", width: size.w, height: size.h }}
    >
      {children}
      {targets.map((t, i) => {
        const b = boxOf(t.at, { inset: trim });
        const inner = (
          <Upright rotate={b.rotate}>
            {t.children}
            {t.badge !== undefined && <CountBadge n={t.badge} />}
          </Upright>
        );
        if (drop) {
          return (
            <Spot
              key={t.id}
              id={t.id}
              label={t.label}
              accepts={t.accepts}
              unmarked={t.unmarked}
              guide={t.guide === true && !decision}
              onClick={onTap ? () => onTap(t.id) : undefined}
              className={`pl-free-spot${isFreeLine(t.at) ? " is-line" : ""}`}
              style={boxStyle(b)}
            >
              {inner}
            </Spot>
          );
        }
        const off = notYet || t.notYet === true;
        return (
          <button
            key={t.id}
            ref={roving.refOf(i)}
            type="button"
            tabIndex={roving.tabIndexOf(i)}
            onKeyDown={onKey(i)}
            className="pl-free-tap"
            style={boxStyle(b)}
            aria-label={t.label[lang]}
            aria-pressed={t.pressed}
            aria-disabled={watching || off || undefined}
            data-line={isFreeLine(t.at) || undefined}
            data-guide={t.guide && !decision && !off ? "tap" : undefined}
            data-pop={pop ? "" : undefined}
            onClick={() => gate(() => onTap?.(t.id), { disabled: off, quiet })}
          >
            {inner}
          </button>
        );
      })}
      {badges?.map((g, i) => (
        <span key={`badge-${i}`} className="pl-free-badge" aria-hidden="true" style={boxStyle(boxOf(g.at))}>
          <CountBadge n={g.n} />
        </span>
      ))}
    </div>
  );
}
