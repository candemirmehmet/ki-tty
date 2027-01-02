// The one fold primitive. `Hinge` turns its content about a line in the page, lifting toward her. `FoldView` folds one
// side of a picture (a Grid, an SVG) over a hinge line: closing, a pressed beat, opening, then `onDone`, all as a
// show. In calm mode nothing turns: the folded-over copy fades in on the other half and out again. NetFold
// (net-fold.tsx) nests Hinges for a net.
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { FADE } from "../../ui/calm.tsx";
import { clipPolygon, foldGeometry } from "./fold-math.ts";
import type { FoldFlap, FoldLine } from "./fold-math.ts";
import { useKitty } from "./kitty.tsx";
import type { Pt } from "./shape-math.ts";
import { FLY, FLY_MS, SHOW_BEAT } from "./tuning.ts";
import { useWatch } from "./turn.tsx";

export interface HingeProps {
  /** Unit axis in the page (`hingeAxis` in fold-math.ts gives the one that lifts toward her). */
  readonly axis: Pt;
  /** A point of the hinge line, in px of this element's box. */
  readonly origin: Pt;
  /** Degrees; 90 stands the flap up, 180 lays it over. */
  readonly angle: number;
  /** The angle it mounts at, then turns to `angle` (FoldView mounts its flap flat at 0). Default `angle`. */
  readonly from?: number;
  /** Jump instead of turning (calm mode). */
  readonly jump?: boolean;
  /** A copy she cannot reach: hidden from screen readers and from focus. */
  readonly inert?: boolean;
  readonly style?: CSSProperties;
  readonly className?: string;
  readonly children?: ReactNode;
  readonly [data: `data-${string}`]: string | boolean | undefined;
}

/** Content turned about a hinge line, with the kit's flight (FLY) between angles. Keeps 3D for nested hinges. */
export function Hinge({ axis, origin, angle, from, jump = false, inert = false, style, className, children, ...data }: HingeProps) {
  const a = useMotionValue(from ?? angle);
  const transform = useTransform(a, (d) => `rotate3d(${axis.x}, ${axis.y}, 0, ${d}deg)`);
  useEffect(() => {
    if (jump) {
      a.set(angle);
      return;
    }
    const c = animate(a, angle, FLY);
    return () => c.stop();
  }, [angle, jump, a]);
  return (
    <motion.div
      {...data}
      {...(inert ? { "aria-hidden": true, inert: true } : {})}
      className={className}
      style={{ ...style, transform, transformOrigin: `${origin.x}px ${origin.y}px`, transformStyle: "preserve-3d" }}
    >
      {children}
    </motion.div>
  );
}

/** One fold run; a new `key` starts it. `fold-open` (default): close, press, open. `fold`: close, press, stay
 *  folded. `open`: open a folded view. */
export interface FoldRun {
  readonly key: string | number;
  readonly steps?: "fold-open" | "fold" | "open";
  /** Once the run is over; also at once when a new key ends it early. Not on unmount. */
  readonly onDone?: () => void;
  /** The run locks the board as a show (default true). */
  readonly watch?: boolean;
}

type Phase = "open" | "closing" | "pressed" | "folded" | "opening";

export interface FoldViewProps {
  readonly width: number;
  readonly height: number;
  readonly line: FoldLine;
  readonly flap?: FoldFlap;
  readonly run?: FoldRun | null;
  /** The back of the paper the flap shows while it turns (a tint over the mirrored picture). */
  readonly back?: string;
  readonly className?: string;
  /** The picture. While a run is on, a second copy is drawn for the flap (inert, hidden from screen readers), so keep
   *  layoutId flights out of it during a fold. */
  readonly children: ReactNode;
}

export function FoldView({ width, height, line, flap = "start", run = null, back = "rgba(255, 246, 224, 0.35)", className, children }: FoldViewProps) {
  const { calm } = useKitty();
  const g = foldGeometry(line, width, height, flap);
  const [phase, setPhase] = useState<Phase>("open");
  const [watching, setWatching] = useState(false);
  useWatch(watching);
  const pending = useRef<{ timers: number[]; done?: () => void } | null>(null);
  const folded = useRef(false);
  const key = run?.key;

  useEffect(() => {
    if (!run) return;
    const prev = pending.current;
    if (prev) {
      prev.timers.forEach((t) => window.clearTimeout(t));
      pending.current = null;
      prev.done?.();
    }
    const move = calm ? FADE.duration * 1000 : FLY_MS;
    const steps = run.steps ?? "fold-open";
    const plan: [Phase, number][] =
      steps === "open"
        ? folded.current
          ? [["opening", move]]
          : []
        : steps === "fold"
          ? [
              ["closing", move],
              ["pressed", SHOW_BEAT.beat],
            ]
          : [
              ["closing", move],
              ["pressed", SHOW_BEAT.beat],
              ["opening", move],
            ];
    const end: Phase = steps === "fold" ? "folded" : "open";
    const entry: { timers: number[]; done?: () => void } = { timers: [], done: run.onDone };
    const finish = () => {
      if (pending.current === entry) pending.current = null;
      folded.current = end === "folded";
      setPhase(end);
      setWatching(false);
      entry.done?.();
    };
    let t = 0;
    plan.forEach(([p, ms], i) => {
      if (i === 0) setPhase(p);
      else entry.timers.push(window.setTimeout(() => setPhase(p), t));
      t += ms;
    });
    entry.timers.push(window.setTimeout(finish, t));
    pending.current = entry;
    setWatching(plan.length > 0 && run.watch !== false);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- a run starts only on a new key
  useEffect(
    () => () => {
      pending.current?.timers.forEach((t) => window.clearTimeout(t));
      pending.current = null;
    },
    [],
  );

  const on = phase !== "open";
  const over = phase === "closing" || phase === "pressed" || phase === "folded";
  const box: CSSProperties = { position: "absolute", inset: 0, width, height };
  return (
    <div
      data-fold={phase}
      className={className}
      style={{ position: "relative", width, height, perspective: 1400, transformStyle: "preserve-3d" }}
    >
      {/* The real picture stays mounted; while folded only its staying half shows (in calm mode all of it). */}
      <div style={{ ...box, clipPath: on && !calm ? clipPolygon(g.stay) : undefined }}>{children}</div>
      {on &&
        (calm ? (
          <motion.div
            data-flap=""
            data-calm="true"
            aria-hidden="true"
            inert
            style={{ ...box, transformOrigin: `${g.origin.x}px ${g.origin.y}px`, transform: `rotate3d(${g.axis.x}, ${g.axis.y}, 0, 180deg)`, pointerEvents: "none" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: over ? 1 : 0 }}
            transition={FADE}
          >
            <div style={{ ...box, clipPath: clipPolygon(g.flap) }}>
              {children}
              <div style={{ ...box, background: back }} />
            </div>
          </motion.div>
        ) : (
          <Hinge
            data-flap=""
            data-calm="false"
            axis={g.axis}
            origin={g.origin}
            from={0}
            angle={over ? 180 : 0}
            inert
            style={{ ...box, pointerEvents: "none" }}
          >
            <div style={{ ...box, clipPath: clipPolygon(g.flap) }}>
              {children}
              <div style={{ ...box, background: back }} />
            </div>
          </Hinge>
        ))}
    </div>
  );
}
