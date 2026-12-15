// A corner bed (a right triangle) and Mama's two paper copies, already turned: one completes the rectangle,
// the mirrored one overlaps and leaves a gap. The kit cannot turn a piece, so the copies come turned.
import { useState } from "react";
import type { ReactNode } from "react";
import { GridSpot, Hint, PickPlace, Piece, shuffle, useCounting, useGrid, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Mood } from "../../kit/index.ts";
import { PAPER_EDGE, PolyPic, pathOf } from "./art.tsx";
import { clipConvex, mirrorCopy, rightTri, turnedCopy } from "./geom.ts";
import type { Orient, Poly, Pt } from "./geom.ts";
import { BedGrid, Column, Top, freshScope, polyLines } from "./parts.tsx";
import type { Shape } from "./parts.tsx";
import { RowTaps, useRowCount } from "./rows.tsx";
import type { CutExtra } from "./cut.tsx";
import { T } from "./text.ts";

/** The bed's pitch: it must end left of Mama's tray. */
export const triPitch = (a: number, d: number): number => Math.min(48, Math.floor(340 / a), Math.floor(264 / d));
/** The copies' pitch: two of them stacked in the tray with a 16 px gap. The tray's inner box is 238 x 242 px and
 * each Piece adds 4 px of padding, so a copy may be 234 px wide and the two 218 px high together. */
export const copyPitch = (a: number, d: number): number => Math.min(24, Math.floor(234 / a), Math.floor(218 / (2 * d)));

/** The garden fence along the corner bed's upright side and its top. */
export function triFence(a: number, d: number, orient: Orient): (readonly [Pt, Pt])[] {
  const top: readonly [Pt, Pt] = [
    [0, d],
    [a, d],
  ];
  return orient === "bl"
    ? [
        [
          [0, 0],
          [0, d],
        ],
        top,
      ]
    : [
        [
          [a, d],
          [a, 0],
        ],
        top,
      ];
}

/** A see-through dark fill over part of the board (where the copy lies on the bed). */
function Tint({ poly, rows }: { poly: Poly; rows: number }) {
  const g = useGrid();
  return (
    <svg className="slanted-bed-overlay" aria-hidden="true">
      <path d={pathOf(poly, (v) => v * g.px, (v) => (rows - v) * g.py)} fill="rgba(70, 35, 10, 0.45)" stroke="#5a3518" strokeWidth={2} strokeDasharray="6 4" />
    </svg>
  );
}

type Kind = "fit" | "mirror";

export interface CornerBoardProps {
  readonly scope: string;
  readonly a: number;
  readonly d: number;
  readonly orient: Orient;
  readonly chooseHelp: Bi;
  /** Said when the fitting copy lies on the bed. */
  readonly fitLine: Bi;
  readonly onFit?: () => void;
  readonly countRows?: { readonly onDone: () => { line: Bi; mood?: Mood } };
  readonly extra?: CutExtra;
  readonly topLeft?: ReactNode;
}

export function CornerBoard(p: CornerBoardProps) {
  const k = useKitty();
  const counting = useCounting();
  const { a, d, orient } = p;
  const bed = rightTri(a, d, orient);
  const copy: Record<Kind, Poly> = { fit: turnedCopy(a, d, orient), mirror: mirrorCopy(a, d, orient) };
  const bp = triPitch(a, d);
  const cp = copyPitch(a, d);
  const [order] = useState<readonly Kind[]>(() => shuffle<Kind>(["fit", "mirror"]));
  const [scope] = useState(() => freshScope(p.scope));
  const [placed, setPlaced] = useState<Kind | null>(null);
  const [tried, setTried] = useState(false);
  const [phase, setPhase] = useState<"copies" | "rows" | "done">("copies");
  const rc = useRowCount({
    rows: d,
    width: a,
    c0: 0,
    counting,
    onDone: () => {
      setPhase("done");
      return p.countRows?.onDone() ?? { line: T.hintNext };
    },
  });

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (spot !== "bed" || phase !== "copies") return false;
    k.cut();
    if (piece === "fit") {
      setPlaced("fit");
      setPhase(p.countRows ? "rows" : "done");
      k.say(p.fitLine, { mood: "happy" });
      p.onFit?.();
      return true;
    }
    if (piece === "mirror") {
      setPlaced("mirror");
      setTried(true);
      k.say(T.copyOverlap, { mood: "thinking" });
      return true;
    }
    return false;
  };

  const mark = phase === "copies" ? undefined : (c: number, r: number) => rc.mark(c, r);
  const shapes: Shape[] = [{ id: "bed", poly: bed, mark }];
  if (placed) shapes.push({ id: `copy-${placed}`, poly: copy[placed], look: "paper", mark });
  const quiet = phase === "done";
  const hint: Bi = quiet ? (p.extra?.hint ?? T.hintNext) : phase === "rows" ? T.hintRow : T.hintCorner;
  useHelp(quiet ? (p.extra?.help ?? null) : phase === "rows" ? T.helpRows : p.chooseHelp);

  const board = (
    <>
      <BedGrid
        cols={a}
        rows={d}
        pitch={bp}
        shapes={shapes}
        outlines={[bed]}
        lines={placed ? polyLines("copy", copy[placed], d, PAPER_EDGE, 2) : []}
        fence={triFence(a, d, orient)}
        scope={scope}
        label={T.ariaBed(a, d)}
      >
        {placed === "mirror" && <Tint poly={clipConvex(bed, copy.mirror)} rows={d} />}
        {phase === "copies" && <GridSpot id="bed" label={T.ariaBed(a, d)} guide at={{ r: 0, c: 0, rows: d, cols: a }} />}
        {phase === "rows" && <RowTaps rc={rc} rows={d} c0={0} width={a} />}
      </BedGrid>
      <div className="slanted-bed-tray" data-guide={phase === "copies" && !tried ? "from" : undefined}>
        {order.map((kind, i) =>
          kind === placed ? (
            <div key={kind} style={{ width: a * cp, height: d * cp }} />
          ) : (
            <Piece key={kind} id={kind} label={T.ariaCopy(i + 1)} guide={phase === "copies" && tried && kind === "fit"} disabled={phase !== "copies"}>
              <PolyPic poly={copy[kind]} cols={a} rows={d} pitch={cp} look="paper" />
            </Piece>
          ),
        )}
      </div>
    </>
  );

  return (
    <PickPlace onPlace={onPlace}>
      <Column
        top={<Top left={p.topLeft} people={["mama", "dede"]} />}
        board={board}
        below={quiet ? p.extra?.below : null}
        hint={<Hint key={phase} line={hint} />}
      />
    </PickPlace>
  );
}
