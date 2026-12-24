// The story's own parts on the shared grid: the cake board (Oma's square cake in Mama's dashed tray, the
// sticking-out strips, the empty rows and the plate), the tip pile and the tip row, the plate for head
// rounds, the legend chips and the stage that places everything at the scripted px.
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, CountBadge, Grid, GridPiece, GridSpot, Hint, Person, Piece, Spot, ToKitty, Txt, fitPitch, sfx, useKitty } from "../../kit/index.ts";
import type { Bi, GridCell, GridFly, GridOutline } from "../../kit/index.ts";
import { CakePieceSvg, PlateBoardSvg, TipPieceSvg } from "./art.tsx";
import { T } from "./text.ts";

/** The grid's top-left in the 660 x 556 stage. */
export const BOARD_X = 118;
export const BOARD_Y = 56;
const PILE_X = 506;
const PILE_Y = 56;
const PILE_CELL = 52;
/** The plate of the head rounds and of the 29 x 31 guess: no grid, the plate alone. */
const HEAD_PLATE = { left: 270, top: 200, size: 120 } as const;
const OLD_TRAY = "#C77DDB";
const NEW_TRAY = "#FF7A6B";

/** KI-tty's plate below the sticking-out strips: a d by d corner fits with a margin. */
export const plateSize = (d: number, p: number): number => Math.max(96, d * p + 16);
const overOf = (d: number, p: number): number => Math.max(0, plateSize(d, p) - d * p);

/**
 * The pitch rule: the largest whole pitch up to 40 with (n + d) rows plus the plate's overflow in 416 px and
 * n columns plus the overflow in 400 px. 8x8 d1: 40; 5x5: 40; 10x10 d1, d2: 32; 10x10 d3: 30; 20x20: 16;
 * 30x30: 10 (bars).
 */
export function cakePitch(n: number, d: number): number {
  return fitPitch({ rows: n + d, cols: n }, { w: 400, h: 416 }, { max: 40, extra: (p) => ({ w: overOf(d, p), h: overOf(d, p) }) });
}

/** A piece's id is where it lay in Oma's square cake. */
export const pid = (r: number, c: number): string => `c${r}-${c}`;
const flyGap = (p: number): number => (p >= 30 ? 120 : 60);

/**
 * Every piece of the n x n cake where it lies after `moved` strips. Strip j is column n - d + j. A moved
 * strip's top n - d pieces lie in the new row n + j (piece r at column r); its bottom d pieces dropped d
 * rows into the corner, centred on the plate. `skip`: the strip that is a Piece now (its cells live there).
 */
function cakeCells(n: number, d: number, moved: number, o: { p: number; skip: number | null; corner: boolean; bars: boolean }): GridCell[] {
  const off = (plateSize(d, o.p) - d * o.p) / (2 * o.p);
  const out: GridCell[] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const id = pid(r, c);
      const j = c - (n - d);
      if (j >= 0 && j === o.skip) continue;
      if (j < 0 || j >= moved) out.push(o.bars ? { id, r, c, run: `r${r}` } : { id, r, c });
      else if (r < n - d) out.push(o.bars ? { id, r: n + j, c: r, run: `n${j}` } : { id, r: n + j, c: r });
      else if (o.corner && !o.bars) out.push({ id, r: r + d + off, c: c + off });
    }
  return out;
}

const stripOrder = (n: number, d: number, j: number): string[] => Array.from({ length: n }, (_, r) => pid(r, n - d + j));

/**
 * The strips of one board. `place(j)` moves strip j (only the strip whose turn it is): its pieces fly one by
 * one, the board's watch runs, and when the last strip has landed `onAll` comes (from the grid's flight end).
 */
export function useStrips(n: number, d: number, p: number, onAll: () => void) {
  const [moved, setMoved] = useState(0);
  const [fly, setFly] = useState<GridFly | null>(null);
  const all = useRef(onAll);
  all.current = onAll;
  const place = (j: number): boolean => {
    if (j !== moved || j >= d) return false;
    setMoved(j + 1);
    setFly({ key: j, order: stripOrder(n, d, j), stagger: flyGap(p), onDone: j + 1 === d ? () => all.current() : () => sfx.group() });
    return true;
  };
  return { moved, fly, place };
}

let boards = 0;

export interface CakeBoardProps {
  readonly n: number;
  readonly d: number;
  /** Default: the pitch rule. */
  readonly p?: number;
  readonly moved: number;
  /** The next strip as a Piece: "on" hers to move, "off" not yet (a tap reads the help), null scenery. */
  readonly live?: "on" | "off" | null;
  /** The topmost open new row is a Spot. */
  readonly row?: boolean;
  readonly fly?: GridFly | null;
  /** The leftover corner on the plate is drawn (false once it is fed to KI-tty or eaten). */
  readonly corner?: boolean;
  /** Draw the plate (false in the why step: the leftover was eaten). */
  readonly plate?: boolean;
  readonly bars?: boolean;
  /** Per-cell changes (glow, badge), by the cell where it lies now. */
  readonly mod?: (cell: GridCell) => Partial<GridCell> | undefined;
  readonly extra?: readonly GridCell[];
  readonly extraOutlines?: readonly GridOutline[];
  /** Grid overlay: GridTap, GridAt. */
  readonly children?: ReactNode;
  /** On top of the plate: its Spot, tip pieces, the leftover for KI-tty. */
  readonly plateLayer?: ReactNode;
}

/** Oma's n x n cake in Mama's dashed (n - d) x (n + d) tray, with the plate in the corner below the strips. */
export function CakeBoard({ n, d, p: pitch, moved, live = null, row = false, fly = null, corner = true, plate = true, bars = false, mod, extra, extraOutlines, children, plateLayer }: CakeBoardProps) {
  const [scope] = useState(() => `square-neighbours-${++boards}`);
  const p = pitch ?? cakePitch(n, d);
  const P = plateSize(d, p);
  const ov = plate ? overOf(d, p) : 0;
  const skip = live !== null && moved < d ? moved : null;
  const pic = <CakePieceSvg size={Math.max(4, p - 2)} />;
  const cells = cakeCells(n, d, moved, { p, skip, corner, bars }).map((cell) => {
    const m = mod?.(cell);
    return m ? { ...cell, ...m } : cell;
  });
  const slots: GridOutline[] = [];
  for (let j = moved; j < d; j++) {
    if (p >= 20) for (let c = 0; c < n - d; c++) slots.push({ id: `slot-${j}-${c}`, at: { r: n + j, c }, look: "dashed", color: NEW_TRAY, width: 1.5, pad: -3, radius: 4 });
    else slots.push({ id: `slot-${j}`, at: { r: n + j, c: 0, cols: n - d }, look: "dashed", color: NEW_TRAY, width: 1.5, pad: -2, radius: 4 });
  }
  const outlines: GridOutline[] = [
    ...slots,
    { id: "old", at: { r: 0, c: 0, rows: n, cols: n }, color: OLD_TRAY, width: 3, pad: 2 },
    { id: "new", at: { r: 0, c: 0, rows: n + d, cols: n - d }, look: "dashed", color: NEW_TRAY, width: 3.5, pad: 5 },
    ...(extraOutlines ?? []),
  ];
  return (
    <div className="square-neighbours-board" style={{ left: BOARD_X, top: BOARD_Y }}>
      {plate && (
        <div className="square-neighbours-plate-pic" style={{ left: (n - d) * p, top: n * p, width: P, height: P }}>
          <PlateBoardSvg size={P} />
        </div>
      )}
      <Grid
        rows={n + d}
        cols={n}
        pitch={p}
        cells={[...cells, ...(extra ?? [])]}
        pic={pic}
        label={T.gridAria(n, n - d, n + d)}
        scope={scope}
        outlines={outlines}
        fly={fly}
        bars={bars ? { color: "#E9B44C" } : undefined}
        reserve={{ right: ov, bottom: ov }}
      >
        {skip !== null && (
          <GridPiece
            key={`strip-${skip}`}
            at={{ r: 0, c: n - d + skip, rows: n, cols: 1 }}
            id={`strip-${skip}`}
            label={T.stripAria(n)}
            disabled={live === "off"}
            wiggle={live === "on"}
            guide={live === "on"}
          >
            {/* The live strip glows: with 2 or 3 strips sticking out, it is the one to take. */}
            <Grid rows={n} cols={1} pitch={p} scope={scope} pic={pic} cells={Array.from({ length: n }, (_, r) => ({ id: pid(r, n - d + skip), r, c: 0, glow: live === "on" }))} />
          </GridPiece>
        )}
        {row && moved < d && <GridSpot at={{ r: n + moved, c: 0, cols: n - d }} id="row" label={d === 1 ? T.rowSpotAria : T.rowNextAria} guide />}
        {children}
      </Grid>
      {plate && plateLayer && (
        <div className="square-neighbours-plate-layer" style={{ left: (n - d) * p, top: n * p, width: P, height: P }}>
          {plateLayer}
        </div>
      )}
    </div>
  );
}

/**
 * The plate as a place to put things: tip pieces while she guesses (a click with nothing held takes one back),
 * a refused strip while she moves.
 */
export function PlateSpot({ unmarked = false, onClick }: { unmarked?: boolean; onClick?: () => void }) {
  return <Spot id="plate" label={T.plateAria} unmarked={unmarked} onClick={onClick} className="square-neighbours-plate" />;
}

/** The leftover on the plate, for KI-tty (click it or drag it to her). */
export function Leftover({ size, onArrive }: { size: number; onArrive: () => void }) {
  return (
    <div className="square-neighbours-center">
      <ToKitty label={T.leftoverAria} onArrive={onArrive}>
        <CakePieceSvg size={size} />
      </ToKitty>
    </div>
  );
}

/** Real pieces on a plate, a d by d corner: they pop in (calm: fade). */
export function PlatePieces({ d, size }: { d: number; size: number }) {
  const { calm } = useKitty();
  const cell = Math.min(40, Math.floor((size - 20) / d));
  return (
    <div className="square-neighbours-center">
      <div className="square-neighbours-corner" style={{ gridTemplateColumns: `repeat(${d}, ${cell}px)` }}>
        {Array.from({ length: d * d }, (_, i) => (
          <motion.span
            key={i}
            initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
            animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
            transition={calm ? { duration: 0.3 } : { type: "spring", stiffness: 320, damping: 14, delay: i * 0.06 }}
          >
            <CakePieceSvg size={cell - 2} />
          </motion.span>
        ))}
      </div>
    </div>
  );
}

/** The plate of the head rounds: no grid, the plate alone in the middle. */
export function HeadPlate({ children }: { children?: ReactNode }) {
  const s = HEAD_PLATE.size;
  return (
    <div className="square-neighbours-head" style={{ left: HEAD_PLATE.left, top: HEAD_PLATE.top, width: s, height: s }}>
      <PlateBoardSvg size={s} />
      <div className="square-neighbours-plate-layer" style={{ left: 0, top: 0, width: s, height: s }}>
        {children}
      </div>
    </div>
  );
}
export const HEAD_PLATE_SIZE = HEAD_PLATE.size;

/**
 * Her tip: pale pieces from the pile onto the plate. On the plate they are a still picture (up to 10 would
 * overlap as 52 px targets); a click on the plate, with nothing held, takes the last one back.
 */
export function useTips(total: number) {
  const [on, setOn] = useState<readonly boolean[]>(() => Array.from({ length: total }, () => false));
  const [set, setSet] = useState<number | null>(null);
  const g = on.filter(Boolean).length;
  return {
    total,
    on,
    g,
    /** Her tip once she pressed "Mein Tipp steht", else null. */
    set,
    place(piece: string, spot: string): boolean | undefined {
      if (!piece.startsWith("tip-") || set !== null) return undefined;
      const i = Number(piece.slice(4));
      if (spot === "plate" || spot === "pile") {
        setOn((a) => a.map((v, k) => (k === i ? spot === "plate" : v)));
        return true;
      }
      return undefined;
    },
    /** One tip piece from the plate back to the pile. */
    back(): void {
      if (set !== null || g === 0) return;
      const last = on.lastIndexOf(true);
      setOn((a) => a.map((v, k) => (k === last ? false : v)));
      sfx.place();
    },
    commit(): number {
      setSet(g);
      return g;
    },
  };
}
export type Tips = ReturnType<typeof useTips>;

const pileRows = (total: number): number => Math.ceil(total / 2);

/** The tip pieces right of the board, 2 by 2 or 2 by 5. The pile takes pieces back while she guesses. */
export function TipPile({ tips }: { tips: Tips }) {
  const guessing = tips.set === null;
  return (
    <div className="square-neighbours-pile" style={{ left: PILE_X, top: PILE_Y, width: 2 * PILE_CELL, height: pileRows(tips.total) * PILE_CELL }}>
      {guessing && <Spot id="pile" label={T.pileAria} unmarked className="square-neighbours-pilespot" />}
      {tips.on.map((onPlate, i) => {
        if (onPlate) return null;
        const style = { left: (i % 2) * PILE_CELL, top: Math.floor(i / 2) * PILE_CELL };
        return guessing ? (
          <Piece key={i} id={`tip-${i}`} label={T.spareAria} className="square-neighbours-tip" style={style}>
            <TipPieceSvg size={38} />
          </Piece>
        ) : (
          <span key={i} className="square-neighbours-tip-still" style={style}>
            <TipPieceSvg size={38} />
          </span>
        );
      })}
    </div>
  );
}

/** Her tip pieces on the plate while she guesses: a still picture over the plate's Spot. */
export function TipsOnPlate({ tips, size }: { tips: Tips; size: number }) {
  const idx = tips.on.flatMap((v, i) => (v ? [i] : []));
  const cols = idx.length <= 1 ? 1 : idx.length <= 4 ? 2 : idx.length <= 9 ? 3 : 4;
  const inner = size - 12;
  const cell = inner / cols;
  const pic = Math.max(14, Math.min(38, Math.floor(cell) - 4));
  const rows = Math.ceil(idx.length / cols);
  const top0 = (size - rows * cell) / 2;
  return (
    <>
      {idx.map((i, k) => (
        <span key={i} className="square-neighbours-tip-on" style={{ left: 6 + (k % cols) * cell, top: top0 + Math.floor(k / cols) * cell, width: cell, height: cell }}>
          <TipPieceSvg size={pic} />
        </span>
      ))}
    </>
  );
}

/** "Dein Tipp" under the pile once she has set her tip. */
export function TipRow({ tips }: { tips: Tips }) {
  if (tips.set === null) return null;
  return (
    <div className="square-neighbours-tiprow" style={{ left: PILE_X - 18, top: PILE_Y + pileRows(tips.total) * PILE_CELL + 8 }}>
      <TipPieceSvg size={26} />
      <Txt line={T.tipRow} />
      <Total n={tips.set} />
    </div>
  );
}

/** "Mein Tipp steht": a valid tip for any count, 0 included. No hand here: it would tell her when to stop. */
export function TipButton({ onSet }: { onSet: () => void }) {
  return (
    <BigButton tone="plain" pop onClick={onSet}>
      <Txt line={T.tipBtn} />
    </BigButton>
  );
}

/** A still number badge (a row total, a chip total, her tip). */
export function Total({ n }: { n: number }) {
  return (
    <span className="square-neighbours-total">
      <CountBadge n={n} />
    </span>
  );
}

/** The two chips above the board: Oma's cake and Mama's tray. */
export function Legend({ n, d, cake, tray }: { n: number; d: number; cake?: number; tray?: number }) {
  return (
    <div className="square-neighbours-top">
      <span className="square-neighbours-chip">
        <Person who="babaanne" size={36} />
        <span className="square-neighbours-swatch" />
        <Txt line={T.lblCake(n)} />
        {cake !== undefined && <Total n={cake} />}
      </span>
      <span className="square-neighbours-chip">
        <Person who="mama" size={36} />
        <span className="square-neighbours-swatch" data-look="dashed" />
        <Txt line={T.lblTray(n - d, n + d)} />
        {tray !== undefined && <Total n={tray} />}
      </span>
    </div>
  );
}

/** The 660 x 556 picture area; children are placed at the scripted px. */
export function Stage({ children }: { children: ReactNode }) {
  return <div className="square-neighbours-stage">{children}</div>;
}

/** The row above the board (legend or task card). */
export function Top({ children }: { children: ReactNode }) {
  return <div className="square-neighbours-top">{children}</div>;
}

/** The control row under the board, y 480 to 556. */
export function Controls({ children }: { children: ReactNode }) {
  return <div className="square-neighbours-row">{children}</div>;
}

/** The middle of an empty board area (a hint while the board is still to come). */
export function Middle({ children }: { children: ReactNode }) {
  return <div className="square-neighbours-mid">{children}</div>;
}

/**
 * A Hint that wraps to two lines, so it fits a row beside a button. `guide`: the show-me hand rests here (a tap
 * reads the line), for a decision or a guess where pointing at an option or a count would give it away.
 */
export function ShortHint({ line, guide = false }: { line: Bi; guide?: boolean }) {
  return (
    <div className="square-neighbours-hint" data-guide={guide ? "tap" : undefined}>
      <Hint line={line} />
    </div>
  );
}

export function SquareNeighboursLook() {
  return (
    <style href="ki-tty-square-neighbours" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.square-neighbours-stage { position: relative; isolation: isolate; flex: none; align-self: center; width: 660px; height: 556px; }
.square-neighbours-board { position: absolute; pointer-events: none; }
.square-neighbours-board button { pointer-events: auto; }
.square-neighbours-plate-pic { position: absolute; }
.square-neighbours-plate-layer { position: absolute; z-index: 3; }
.square-neighbours-head { position: absolute; }
.square-neighbours-center { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; }
.square-neighbours-center button { pointer-events: auto; }
.square-neighbours-corner { display: grid; gap: 2px; }
.square-neighbours-corner span { display: grid; place-items: center; }
.square-neighbours-top { position: absolute; left: 0; top: 0; width: 660px; height: 48px; display: flex; justify-content: center; align-items: center; gap: 16px; }
.square-neighbours-top .pl-math { padding: 2px 20px; font-size: 30px; }
.square-neighbours-chip { position: relative; display: inline-flex; align-items: center; gap: 8px; height: 48px; padding: 0 14px 0 6px; font-size: 20px; font-weight: 700; background: #fff; border-radius: 999px; box-shadow: 0 3px 0 #0001; }
.square-neighbours-swatch { box-sizing: border-box; width: 24px; height: 18px; border: 3px solid ${OLD_TRAY}; border-radius: 4px; }
.square-neighbours-swatch[data-look="dashed"] { border: 3px dashed ${NEW_TRAY}; }
.square-neighbours-total { display: inline-grid; place-items: center; }
.square-neighbours-total .pl-badge { position: static; }
.square-neighbours-row { position: absolute; left: 0; top: 480px; width: 660px; height: 76px; display: flex; justify-content: center; align-items: center; gap: 14px; }
.square-neighbours-row .pl-big { min-height: 64px; padding: 8px 24px; font-size: 24px; }
.square-neighbours-row .pl-choices { flex-wrap: nowrap; gap: 10px; }
.square-neighbours-mid { position: absolute; left: 0; top: 230px; width: 660px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.square-neighbours-pile { position: absolute; z-index: 2; }
.square-neighbours-pilespot.pl-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; background: #fff8dd; }
.square-neighbours-tip.pl-piece { position: absolute; width: 52px; height: 52px; min-width: 52px; min-height: 52px; padding: 0; }
.square-neighbours-tip-on { position: absolute; display: grid; place-items: center; pointer-events: none; }
.square-neighbours-tip-still { position: absolute; display: grid; place-items: center; width: 52px; height: 52px; opacity: 0.4; }
.square-neighbours-plate.pl-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 18px; background: transparent; }
.square-neighbours-plate.pl-spot.is-ready { background: #fff7d166; }
.square-neighbours-tiprow { position: absolute; z-index: 2; display: flex; align-items: center; gap: 6px; height: 48px; padding: 0 10px; font-size: 18px; font-weight: 700; white-space: nowrap; background: #fff; border: 3px dashed #C98A2B; border-radius: 999px; }
.square-neighbours-hint .pl-hint { max-width: 420px; padding: 6px 16px; font-size: 19px; line-height: 1.25; }
.square-neighbours-row .square-neighbours-hint .pl-hint { max-width: 300px; }
.square-neighbours-why { position: absolute; left: 0; top: 352px; width: 660px; height: 204px; display: flex; justify-content: center; align-items: center; }
.square-neighbours-why .pl-why-card { padding: 12px 14px; font-size: 19px; }
.square-neighbours-why .pl-card { max-width: 520px; font-size: 22px; font-weight: 700; text-align: center; }
.square-neighbours-idea { position: absolute; left: 0; top: 8px; width: 660px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.square-neighbours-idea .pl-math { padding: 4px 22px; font-size: 32px; }
.square-neighbours-excards { position: absolute; left: 0; top: 250px; width: 660px; display: flex; justify-content: center; gap: 16px; }
.square-neighbours-excard { box-sizing: border-box; width: 180px; height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 8px; font: inherit; font-size: 19px; font-weight: 700; background: #fff8dd; border: 0; border-radius: 24px; box-shadow: 0 6px 0 #0001; cursor: pointer; }
.square-neighbours-excard:focus-visible { outline: 4px solid var(--violet); outline-offset: 2px; }
.square-neighbours-expics { display: flex; align-items: flex-end; gap: 6px; }
.square-neighbours-claim { display: flex; gap: 16px; }
/* Ready looks without hover: the pile spot's and the cards' cream fill, the plate's kit outline (data-open). */
@media (hover: hover) {
  .square-neighbours-pilespot.pl-spot:hover { background: #fff1b8; }
  .square-neighbours-plate.pl-spot:hover { background: #fff7d166; }
  .square-neighbours-excard:hover { background: #fff1b8; }
}
`;
