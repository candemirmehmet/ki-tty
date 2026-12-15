// Opa's scissors on a bed: choose a cut line, then (parallelograms) slide the cut piece to the other end, or
// (steep rounds) see each corner bed get its copy. A straight-up cut makes whole squares; any other cut is
// shown honestly and she cuts again.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, GridPiece, GridSpot, Hint, PickPlace, Piece, Txt, nudgeWatch, sfx, showMe, useCounting, useGrid, useHelp, useKitty, useWatch, useWatching } from "../../kit/index.ts";
import type { Bi, GridLine, GridOutline, Mood, Who } from "../../kit/index.ts";
import { BED_LINE, ChipIcon, PAPER_EDGE, SOIL, ScissorsSvg, pathOf } from "./art.tsx";
import type { Look } from "./art.tsx";
import { bbox, ccw, complement, cutApart } from "./geom.ts";
import type { CutLine, Poly, Pt } from "./geom.ts";
import { BedGrid, CHIP, CHIP_GAP, CHIP_RESERVE, Column, Top, chipXs, freshScope, leaderLines, polyLines } from "./parts.tsx";
import type { Shape } from "./parts.tsx";
import { RowTaps, useRowCount } from "./rows.tsx";
import { T } from "./text.ts";

type Phase = "choose" | "piece" | "wrong" | "rows" | "done";

export interface CutExtra {
  readonly below?: ReactNode;
  /** Below while she cuts, slides and counts (the retry button takes the band after a wrong cut). */
  readonly keep?: ReactNode;
  readonly hint?: Bi;
  readonly help?: Bi | null;
}

export interface CutBoardProps {
  /** Layout ids of the cells; put the visit or round in it so a fresh board starts fresh. */
  readonly scope: string;
  readonly bed: Poly;
  readonly cols: number;
  readonly rows: number;
  readonly pitch: number;
  readonly lines: readonly CutLine[];
  /** Columns the cut piece slides (the base of a parallelogram); null: the cut makes corner beds (steep rounds). */
  readonly slide: number | null;
  readonly fence?: readonly (readonly [Pt, Pt])[];
  readonly look?: Look;
  readonly topLeft?: ReactNode;
  readonly people?: readonly Who[];
  /** False: the scissors wait (a tap reads the help) and the knobs take nothing yet. */
  readonly armed?: boolean;
  /** The bed leans over from this shape when the board appears (calm: it is just there). */
  readonly morphFrom?: Poly;
  readonly chooseHelp: Bi;
  readonly wrongLine: (l: CutLine) => Bi;
  /** Said when the rectangle stands, or the copies lie at the corner beds. */
  readonly rightLine: Bi;
  readonly onRight?: () => void;
  /** Rows to tap after the rectangle stands; the line returned is said after the counting. */
  readonly countRows?: { readonly onDone: () => { line: Bi; mood?: Mood } };
  /** Below, hint and help while not armed and once everything is done. */
  readonly extra?: CutExtra;
}

/** The bed as it morphs from one lean to the next. */
function Morph({ from, to, rows, onDone }: { from: Poly; to: Poly; rows: number; onDone: () => void }) {
  const g = useGrid();
  const d = (p: Poly) => pathOf(p, (v) => v * g.px, (v) => (rows - v) * g.py);
  return (
    <svg className="slanted-bed-morph" aria-hidden="true">
      <motion.path
        initial={{ d: d(from) }}
        animate={{ d: d(to) }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        onAnimationComplete={onDone}
        fill={SOIL}
        stroke={BED_LINE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CutBoard(p: CutBoardProps) {
  const k = useKitty();
  const counting = useCounting();
  const armed = p.armed ?? true;
  const H = p.rows;
  const [phase, setPhase] = useState<Phase>("choose");
  const [line, setLine] = useState<CutLine | null>(null);
  const [tried, setTried] = useState<readonly string[]>([]);
  const [wrongOnce, setWrongOnce] = useState(false);
  const [morphing, setMorphing] = useState(() => p.morphFrom !== undefined && !k.calm);
  // KI-tty moves the bed herself: the kit locks pieces, chips and numbers until the lean stands.
  useWatch(morphing);
  const watching = useWatching();
  const [scope] = useState(() => freshScope(p.scope));
  // Whether the scissors are held (the kit marks the Piece aria-pressed); the tap hand must not put them down again.
  const toolRef = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const el = toolRef.current;
    if (!el) return;
    const read = () => setHeld(el.querySelector('[aria-pressed="true"]') !== null);
    const mo = new MutationObserver(read);
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed"] });
    read();
    return () => mo.disconnect();
  }, []);

  const parts = line ? cutApart(p.bed, line.bx, line.tx, H) : null;
  const left = parts ? ccw(parts.left) : null;
  const right = parts ? ccw(parts.right) : null;
  const slid = p.slide !== null && (phase === "wrong" || phase === "rows" || phase === "done");
  const rectC0 = line?.bx ?? 0;
  const rc = useRowCount({
    rows: H,
    width: p.slide ?? 0,
    c0: rectC0,
    counting,
    onDone: () => {
      setPhase("done");
      return p.countRows?.onDone() ?? { line: T.hintNext };
    },
  });

  const finishRight = () => {
    setPhase(p.countRows ? "rows" : "done");
    k.say(p.rightLine, { mood: "happy" });
    p.onRight?.();
  };
  const wrong = (l: CutLine) => {
    setPhase("wrong");
    k.say(p.wrongLine(l), { mood: "thinking" });
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "scissors" && spot.startsWith("chip:")) {
      const l = p.lines.find((x) => `chip:${x.id}` === spot);
      if (!l || phase !== "choose" || !armed) return false;
      k.cut();
      sfx.snip();
      setLine(l);
      if (p.slide !== null) {
        setPhase("piece");
        k.say(T.snip);
      } else if (l.straight) finishRight();
      else wrong(l);
      return;
    }
    if (piece === "piece" && spot === "end" && line) {
      k.cut();
      if (line.straight) finishRight();
      else wrong(line);
      return true;
    }
    return false;
  };

  const retry = () => {
    k.cut();
    if (line) setTried((t) => (t.includes(line.id) ? t : [...t, line.id]));
    setLine(null);
    setWrongOnce(true);
    setPhase("choose");
    k.say(T.hintCut);
  };

  // What the board shows in this phase.
  const look = p.look ?? "soil";
  const rowMark = phase === "rows" || phase === "done" ? (c: number, r: number) => rc.mark(c, r) : undefined;
  let shapes: Shape[] = [{ id: "bed", poly: p.bed, look }];
  let outlines: Poly[] = [p.bed];
  const extraLines: GridLine[] = [];
  const rects: GridOutline[] = [];
  if (p.slide !== null && left && right && phase === "piece") {
    shapes = [{ id: "bed", poly: right, look }];
    outlines = [right];
  } else if (slid && left && right && line) {
    shapes = [
      { id: "bed", poly: right, look, mark: rowMark },
      { id: "piece", poly: left, dx: p.slide ?? 0, look, mark: rowMark },
    ];
    const b = p.slide ?? 0;
    outlines = [
      [
        [line.bx, 0],
        [b + line.bx, 0],
        [b + line.tx, H],
        [line.tx, H],
      ],
    ];
  } else if (p.slide === null && parts && (phase === "done" || phase === "rows")) {
    // Each corner bed gets its turned copy and the dashed rectangle the two make.
    [parts.left, parts.right].forEach((half, i) => {
      const comp = complement(ccw(half));
      if (!comp) return;
      shapes.push({ id: `copy${i}`, poly: comp, look: "paper" });
      extraLines.push(...polyLines(`copy${i}`, comp, H, PAPER_EDGE, 2));
      const bb = bbox(half);
      rects.push({ id: `rect${i}`, at: { r: H - bb.y1, c: bb.x0, rows: bb.y1 - bb.y0, cols: bb.x1 - bb.x0 }, look: "dashed", color: "#6C7BD9", pad: 3 });
    });
  }

  const showChips = phase === "choose" || phase === "piece";
  const xs = chipXs(p.lines, p.pitch, p.cols * p.pitch);
  const cutLines: GridLine[] = [];
  if (phase === "choose") {
    p.lines.forEach((l) => cutLines.push({ id: `cut-${l.id}`, x1: l.bx, y1: H, x2: l.tx, y2: 0, look: tried.includes(l.id) ? "faint" : "dashed" }));
  } else if (line && !slid) {
    cutLines.push({ id: `cut-${line.id}`, x1: line.bx, y1: H, x2: line.tx, y2: 0, look: "solid", color: "#444" });
  }
  if (showChips) cutLines.push(...leaderLines(p.lines, xs, H, p.pitch));

  // Words for this phase.
  const quiet = !armed || phase === "done";
  const hint: Bi =
    quiet ? (p.extra?.hint ?? T.hintNext) : phase === "choose" ? T.hintCut : phase === "piece" ? T.hintSlide : phase === "wrong" ? T.hintRetry : T.hintRow;
  const help: Bi | null =
    quiet ? (p.extra?.help ?? null) : phase === "choose" ? p.chooseHelp : phase === "piece" ? T.helpSlide : phase === "wrong" ? T.helpRetry : T.helpRows;
  useHelp(help);

  const canCut = armed && phase === "choose";
  // A tap on a chip cuts there with Opa's scissors; before that is possible it reads the help.
  const tapChip = (l: CutLine) => {
    if (watching) {
      nudgeWatch();
      return;
    }
    if (canCut) {
      onPlace("scissors", `chip:${l.id}`);
      return;
    }
    k.cut();
    sfx.lookAgain();
    if (help) k.say(help);
    showMe();
  };
  const tool = (
    <div ref={toolRef} className="slanted-bed-tool-hand" data-guide={canCut && !wrongOnce && !held ? "tap" : undefined}>
      <Piece id="scissors" label={T.ariaScissors} disabled={!canCut} guide={canCut && wrongOnce}>
        <ScissorsSvg size={56} />
      </Piece>
    </div>
  );

  const pieceCols = left ? Math.ceil(bbox(left).x1) : 1;
  const board = (
    <BedGrid
      cols={p.cols}
      rows={H}
      pitch={p.pitch}
      shapes={shapes}
      outlines={morphing ? [] : outlines}
      lines={[...extraLines, ...cutLines]}
      rects={rects}
      fence={morphing ? undefined : p.fence}
      scope={scope}
      label={T.ariaBed(p.slide ?? p.cols, H)}
      reserve={{ bottom: CHIP_RESERVE }}
      className={morphing ? "slanted-bed-hide" : undefined}
    >
      {morphing && p.morphFrom && <Morph from={p.morphFrom} to={p.bed} rows={H} onDone={() => setMorphing(false)} />}
      {showChips &&
        p.lines.map((l, i) => (
          <GridSpot
            key={l.id}
            id={`chip:${l.id}`}
            label={T.ariaLine(l.straight)}
            accepts={canCut}
            unmarked
            guide={canCut && wrongOnce && l.straight}
            onClick={() => tapChip(l)}
            at={{ r: H + CHIP_GAP / p.pitch, c: (xs[i] - CHIP / 2) / p.pitch, rows: CHIP / p.pitch, cols: CHIP / p.pitch }}
            className={`slanted-bed-chip${tried.includes(l.id) ? " is-tried" : ""}${line?.id === l.id ? " is-cut" : ""}`}
          >
            <ChipIcon />
          </GridSpot>
        ))}
      {phase === "piece" && left && p.slide !== null && (
        <>
          {/* Right of the piece, so the two targets never share space; the piece still lands at p.slide. */}
          <GridSpot
            id="end"
            label={T.ariaEnd}
            guide
            at={{ r: 0, c: Math.max(p.slide, pieceCols), rows: H, cols: p.cols - Math.max(p.slide, pieceCols) }}
            onClick={() => {
              if (watching) nudgeWatch();
              else if (onPlace("piece", "end") === true) sfx.place();
            }}
          />
          <GridPiece id="piece" label={T.ariaPiece} guide at={{ r: 0, c: 0, rows: H, cols: pieceCols }} className="slanted-bed-piece">
            <BedGrid cols={pieceCols} rows={H} pitch={p.pitch} shapes={[{ id: "piece", poly: left, look }]} outlines={[left]} scope={scope} ground={false} />
          </GridPiece>
        </>
      )}
      {phase === "rows" && p.slide !== null && <RowTaps rc={rc} rows={H} c0={rectC0} width={p.slide} />}
    </BedGrid>
  );

  const below =
    phase === "wrong" ? (
      <BigButton pop guide onClick={retry}>
        <Txt line={T.btnRetry} />
      </BigButton>
    ) : quiet ? (
      p.extra?.below
    ) : (
      (p.extra?.keep ?? null)
    );

  return (
    <PickPlace onPlace={onPlace}>
      <Column
        top={<Top left={p.topLeft} tool={tool} people={p.people ?? ["dede"]} />}
        board={board}
        below={below}
        hint={<Hint key={`${phase}-${armed}`} line={hint} />}
      />
    </PickPlace>
  );
}
