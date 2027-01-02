// SolidSvg: one solid in the school's oblique picture, hidden edges dashed, turned by quarter turns. A change of
// `turn` runs as a show (she watches) and ends with `onTurned`; in calm mode the turn jumps. Targets on it (corners,
// edges, faces) take their px points from `solidLayout` with the same options.
import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { FADE } from "../../ui/calm.tsx";
import { useKitty } from "./kitty.tsx";
import type { Box, Pt } from "./shape-math.ts";
import { solidLayout } from "./solid-math.ts";
import type { SolidArc, SolidDims, SolidKind, SolidLayout } from "./solid-math.ts";
import { FLY, FLY_MS, GLOW } from "./tuning.ts";
import { useWatch } from "./turn.tsx";
import type { Bi } from "./types.ts";

const INK = "#3b2f2f";
const DASH = "9 7";

export interface SolidSvgProps {
  readonly kind: SolidKind;
  /** Sizes in blocks (cuboid, prism, pyramid, tetra, curved solids); a cube ignores them. */
  readonly dims?: SolidDims;
  /** Quarter turns; each brings the face on the right to the front. */
  readonly turn?: number;
  /** Px box, a square side or `{ w, h }` (default 360). */
  readonly size?: Box;
  readonly pad?: number;
  /** Block seams on the faces she sees (a cuboid of Klötze). */
  readonly blocks?: boolean;
  /** Fit this turn alone, for a picture that never turns. */
  readonly still?: boolean;
  readonly color?: string;
  /** Its name for a screen reader; without one the picture is hidden from it. */
  readonly label?: Bi;
  /** Parts drawn gold: face ids, edge and corner indices as in `solidLayout`. */
  readonly lit?: { readonly faces?: readonly string[]; readonly edges?: readonly number[]; readonly corners?: readonly number[] };
  /** Runs once a turn is over, also in calm mode. */
  readonly onTurned?: () => void;
  /** The turn locks the board as a show (default true). */
  readonly watch?: boolean;
  /** Extra drawing on top, in px (targets' rings, a paper square). */
  readonly children?: (layout: SolidLayout) => ReactNode;
}

const pts = (ps: readonly Pt[]) => ps.map((p) => `${p.x},${p.y}`).join(" ");

/** Half an ellipse: the front half is the lower one on screen. */
function arcPath(a: SolidArc): string {
  const l = `${a.cx - a.rx} ${a.cy}`;
  const r = `${a.cx + a.rx} ${a.cy}`;
  if (a.half === "full") return `M${l} A${a.rx} ${a.ry} 0 1 0 ${r} A${a.rx} ${a.ry} 0 1 0 ${l}`;
  return `M${l} A${a.rx} ${a.ry} 0 0 ${a.half === "front" ? 0 : 1} ${r}`;
}

/** The turn under way, followed by a motion value so only this picture re-renders per frame. */
function useTurn(turn: number, calm: boolean, watch: boolean, onTurned?: () => void): number {
  const angle = useMotionValue(turn);
  const [shown, setShown] = useState(turn);
  useMotionValueEvent(angle, "change", setShown);
  const [turning, setTurning] = useState(false);
  useWatch(turning && watch);
  const done = useRef(onTurned);
  done.current = onTurned;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // The nearest way round: from 3 to 0 is one quarter on, not three back.
    const from = angle.get();
    const target = from + ((((turn - from) % 4) + 6) % 4) - 2;
    const goal = Math.abs(target - from) < 1e-9 ? from : target;
    let controls: { stop(): void } | undefined;
    if (calm) angle.set(goal);
    else controls = animate(angle, goal, FLY);
    setTurning(true);
    const timer = window.setTimeout(
      () => {
        controls?.stop();
        angle.set(goal);
        setTurning(false);
        done.current?.();
      },
      calm ? FADE.duration * 1000 : FLY_MS,
    );
    return () => {
      window.clearTimeout(timer);
      controls?.stop();
    };
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps -- a turn starts only on a new `turn`
  return shown;
}

export function SolidSvg({
  kind,
  dims,
  turn = 0,
  size = 360,
  pad,
  blocks = false,
  still = false,
  color = "#cfe8ff",
  label,
  lit = {},
  onTurned,
  watch = true,
  children,
}: SolidSvgProps) {
  const { lang, calm } = useKitty();
  const shown = useTurn(turn, calm, watch, onTurned);
  const l = solidLayout(kind, { box: size, turn: shown, blocks, still, ...(dims ? { dims } : {}), ...(pad === undefined ? {} : { pad }) });
  const litFace = new Set(lit.faces ?? []);
  const litEdge = new Set(lit.edges ?? []);
  return (
    <svg
      width={l.w}
      height={l.h}
      viewBox={`0 0 ${l.w} ${l.h}`}
      {...(label ? { role: "img", "aria-label": label[lang] } : { "aria-hidden": true })}
      style={{ overflow: "visible" }}
    >
      {kind === "sphere" || kind === "cylinder" || kind === "cone" ? (
        <Curved l={l} color={color} lit={litFace} />
      ) : (
        <>
          {l.faces.map((f) =>
            f.hidden ? (
              <polygon key={f.id} data-face={f.id} data-hidden="true" points={pts(f.points)} fill="none" />
            ) : (
              <polygon key={f.id} data-face={f.id} data-hidden="false" points={pts(f.points)} fill={litFace.has(f.id) ? GLOW.gold : color} fillOpacity={0.85} />
            ),
          )}
          {l.seams.map((s, i) => (
            <line key={`s${i}`} x1={s.from.x} y1={s.from.y} x2={s.to.x} y2={s.to.y} stroke={INK} strokeOpacity={0.35} strokeWidth={2} />
          ))}
          {l.edges.map((e, i) => (
            <line
              key={`e${i}`}
              data-edge={i}
              data-hidden={e.hidden}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={litEdge.has(i) ? GLOW.gold : INK}
              strokeOpacity={e.hidden ? 0.55 : 1}
              strokeWidth={litEdge.has(i) ? 8 : e.hidden ? 3 : 4.5}
              strokeDasharray={e.hidden ? DASH : undefined}
              strokeLinecap="round"
            />
          ))}
          {(lit.corners ?? []).map((i) => {
            const v = l.vertices[i];
            return v ? <circle key={`c${i}`} cx={v.x} cy={v.y} r={10} fill={GLOW.gold} stroke={INK} strokeWidth={2.5} /> : null;
          })}
        </>
      )}
      {children?.(l)}
    </svg>
  );
}

function Curved({ l, color, lit }: { l: SolidLayout; color: string; lit: ReadonlySet<string> }) {
  const side = lit.has("side") || lit.has("surface") ? GLOW.gold : color;
  const rim = l.arcs[0];
  // The body: for a sphere its circle, otherwise the outline from the front rim up the two lines.
  const body =
    rim === undefined
      ? ""
      : l.apex
        ? `${arcPath(rim)} L${l.apex.x} ${l.apex.y} Z`
        : l.lines.length === 2
          ? `${arcPath(rim)} L${rim.cx + rim.rx} ${(l.lines[1]?.to.y ?? rim.cy)} A${rim.rx} ${rim.ry} 0 0 0 ${rim.cx - rim.rx} ${(l.lines[0]?.to.y ?? rim.cy)} Z`
          : "";
  const full = l.arcs.filter((a) => a.half === "full");
  return (
    <>
      {body && <path d={body} fill={side} fillOpacity={0.85} />}
      {full.map((a, i) => (
        <path
          key={`f${i}`}
          data-arc="full"
          d={arcPath(a)}
          fill={l.lines.length === 2 ? (lit.has("top") ? GLOW.gold : color) : side}
          fillOpacity={0.85}
          stroke={INK}
          strokeWidth={4.5}
        />
      ))}
      {l.arcs
        .filter((a) => a.half !== "full")
        .map((a, i) => (
          <path
            key={`a${i}`}
            data-arc={a.half}
            d={arcPath(a)}
            fill="none"
            stroke={INK}
            strokeOpacity={a.hidden ? 0.55 : 1}
            strokeWidth={a.hidden ? 3 : 4.5}
            strokeDasharray={a.hidden ? DASH : undefined}
          />
        ))}
      {l.lines.map((s, i) => (
        <line key={`l${i}`} x1={s.from.x} y1={s.from.y} x2={s.to.x} y2={s.to.y} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
      ))}
    </>
  );
}
