// NetFold: a net of paper faces lying on a tilted table; every flap in `folded` stands up on its hinge (a quarter
// turn toward her), carrying the flaps beyond it. Built on Hinge (fold.tsx) and the tree in net-math.ts. A change of
// `folded` runs as a show and ends with `onFolded`; in calm mode the flaps jump.
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { FADE } from "../../ui/calm.tsx";
import { Hinge } from "./fold.tsx";
import { hingeAxis } from "./fold-math.ts";
import { useKitty } from "./kitty.tsx";
import { netTree } from "./net-math.ts";
import type { HingeSide, NetFace } from "./net-math.ts";
import type { Pt } from "./shape-math.ts";
import { rovingNext } from "./roving.ts";
import { useRoving, useTapGate } from "./targets.tsx";
import { FLY_MS } from "./tuning.ts";
import { useWatch, useWatching } from "./turn.tsx";
import type { Bi } from "./types.ts";

const INK = "#3b2f2f";
/** How far the table leans back, so standing flaps read as walls. */
const TILT_DEG = 48;
/** The least `unit` whose tilted faces are still 48 px tall on screen (48 / cos 48 degrees). */
export const NET_TAP_UNIT = Math.ceil(48 / Math.cos((TILT_DEG * Math.PI) / 180));

export interface NetFoldProps {
  readonly net: readonly NetFace[];
  /** Px per grid unit. Tapped faces: at least 48, and NET_TAP_UNIT (72) on the tilted table, which shortens them. */
  readonly unit: number;
  /** Flaps standing up. The root never moves. */
  readonly folded: readonly string[];
  /** The face that lies still (default the first). */
  readonly root?: string;
  /** Lean the table back (default true); flat shows the net from straight above. */
  readonly tilt?: boolean;
  /** The whole net's name for a screen reader; without one the picture is hidden from it. */
  readonly label?: Bi;
  /** Drawing inside a face (a die's dots). */
  readonly face?: (id: string) => ReactNode;
  readonly faceColor?: (id: string) => string;
  /** Faces become buttons under the kit's tap rule: one tab stop, the arrows go face by face in `net` order. */
  readonly onFaceTap?: (id: string) => void;
  /** A face button's name (default the net's label); give one of the two with `onFaceTap`. */
  readonly faceLabel?: (id: string) => Bi;
  /** Not yet: a tap reads the help and shows the hand. */
  readonly notYet?: boolean;
  /** Once a change of `folded` is over, also in calm mode. */
  readonly onFolded?: () => void;
  /** A fold locks the board as a show (default true). */
  readonly watch?: boolean;
}

/** Where the hinge sits in the flap's own box, and its axis. */
function hingeOf(side: HingeSide, w: number, h: number): { origin: Pt; axis: Pt } {
  const [p1, p2, inside]: [Pt, Pt, Pt] =
    side === "top"
      ? [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w / 2, y: h / 2 }]
      : side === "bottom"
        ? [{ x: 0, y: h }, { x: w, y: h }, { x: w / 2, y: h / 2 }]
        : side === "left"
          ? [{ x: 0, y: 0 }, { x: 0, y: h }, { x: w / 2, y: h / 2 }]
          : [{ x: w, y: 0 }, { x: w, y: h }, { x: w / 2, y: h / 2 }];
  return { origin: p1, axis: hingeAxis(p1, p2, inside) };
}

function useFoldShow(folded: readonly string[], calm: boolean, watch: boolean, onFolded?: () => void): void {
  const [busy, setBusy] = useState(false);
  useWatch(busy && watch);
  const done = useRef(onFolded);
  done.current = onFolded;
  const sig = [...folded].sort().join(" ");
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setBusy(true);
    const timer = window.setTimeout(
      () => {
        setBusy(false);
        done.current?.();
      },
      calm ? FADE.duration * 1000 : FLY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps -- a fold starts only when the folded set changes
}

export function NetFold({
  net,
  unit,
  folded,
  root,
  tilt = true,
  label,
  face,
  faceColor,
  onFaceTap,
  faceLabel,
  notYet = false,
  onFolded,
  watch = true,
}: NetFoldProps) {
  const { lang, calm } = useKitty();
  const tap = useTapGate();
  const watching = useWatching();
  const roving = useRoving({ count: net.length });
  useFoldShow(folded, calm, watch, onFolded);
  const tappable = onFaceTap !== undefined;
  useEffect(() => {
    if (!tappable || !import.meta.env?.DEV) return;
    if (!faceLabel && !label) console.warn("[kit] NetFold: onFaceTap needs faceLabel or label, or the faces have no name");
    if (unit < (tilt ? NET_TAP_UNIT : 48)) console.warn("[kit] NetFold: tapped faces under 48 px on screen at unit", unit);
  }, [tappable, !faceLabel && !label, unit, tilt]); // eslint-disable-line react-hooks/exhaustive-deps -- warns once per change
  const tree = netTree(net, root);
  if (!tree) throw new RangeError("NetFold: every face must touch another one");
  const x0 = Math.min(...net.map((f) => f.x));
  const y0 = Math.min(...net.map((f) => f.y));
  const w = (Math.max(...net.map((f) => f.x + f.w)) - x0) * unit;
  const h = (Math.max(...net.map((f) => f.y + f.h)) - y0) * unit;
  const kids = (id: string) => net.filter((f) => tree.links.get(f.id)?.parent === id);

  const onKey = (i: number) => (e: KeyboardEvent) => {
    // Alt or Cmd with an arrow belongs to the browser (back, forward).
    if (e.altKey || e.metaKey) return;
    const key = e.key === "ArrowUp" ? "ArrowLeft" : e.key === "ArrowDown" ? "ArrowRight" : e.key;
    const next = rovingNext(i, key, { count: net.length });
    if (next === null) return;
    e.preventDefault();
    roving.focus(next);
  };

  const paper = (f: NetFace) => {
    const i = net.indexOf(f);
    const style = { width: f.w * unit, height: f.h * unit, background: faceColor?.(f.id) ?? "#fffdf5", border: `3px solid ${INK}`, borderRadius: 4, boxSizing: "border-box" as const, display: "grid", placeItems: "center", backfaceVisibility: "visible" as const };
    return onFaceTap ? (
      <button
        ref={roving.refOf(i)}
        type="button"
        tabIndex={roving.tabIndexOf(i)}
        onKeyDown={onKey(i)}
        className="pl-net-face"
        aria-label={(faceLabel?.(f.id) ?? label ?? { de: "", tr: "" })[lang]}
        aria-disabled={watching || notYet || undefined}
        style={{ ...style, padding: 0, cursor: "pointer" }}
        onClick={() => tap(() => onFaceTap(f.id), { disabled: notYet })}
      >
        {face?.(f.id)}
      </button>
    ) : (
      <div style={style}>{face?.(f.id)}</div>
    );
  };

  const draw = (f: NetFace, parent: NetFace | null): ReactNode => {
    const box = { position: "absolute" as const, left: (f.x - (parent?.x ?? x0)) * unit, top: (f.y - (parent?.y ?? y0)) * unit, width: f.w * unit, height: f.h * unit };
    const link = tree.links.get(f.id);
    const inner = (
      <>
        {paper(f)}
        {kids(f.id).map((k) => draw(k, f))}
      </>
    );
    if (!link) {
      return (
        <div key={f.id} data-face={f.id} data-folded="false" style={{ ...box, transformStyle: "preserve-3d" }}>
          {inner}
        </div>
      );
    }
    const { origin, axis } = hingeOf(link.hinge, f.w * unit, f.h * unit);
    const up = folded.includes(f.id);
    return (
      <Hinge key={f.id} data-face={f.id} data-folded={up} axis={axis} origin={origin} angle={up ? 90 : 0} jump={calm} style={box}>
        {inner}
      </Hinge>
    );
  };

  const rootFace = net.find((f) => f.id === tree.root) as NetFace;
  return (
    <div
      className="pl-net"
      {...(label && !onFaceTap ? { role: "img", "aria-label": label[lang] } : {})}
      style={{ width: w, height: h, perspective: 1600 }}
    >
      <div style={{ position: "relative", width: w, height: h, transformStyle: "preserve-3d", transform: tilt ? `rotateX(${TILT_DEG}deg)` : undefined }}>
        {draw(rootFace, null)}
      </div>
    </div>
  );
}
