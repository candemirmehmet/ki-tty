// The bed board and its pieces: the 3 x 3 bed on the shared grid with a line chip at the end of every line,
// the bag row under it, the Mitte-Liste, and the basket and heap of the practice rounds.
import type { ReactNode } from "react";
import { BAR_PX, CountBadge, Decision, Grid, GridAt, GridPiece, GridSpot, Piece, PickPlace, Spot, fitPitch, nudgeWatch, sfx, showMe, useGrid, useKitty, useWatching } from "../../kit/index.ts";
import type { Bi, GridCell, GridFly, OnPlace } from "../../kit/index.ts";
import { BagBasketSvg, BulbSvg, CentreCardSvg, CentreMarkSvg, HeapSvg, PatchSvg, TulipBagSvg } from "./art.tsx";
import { CENTRE, CENTRE_LINES, LINES, lineGlows, lineSum } from "./logic.ts";
import type { Bed } from "./logic.ts";
import { T } from "./text.ts";

export const BED_PITCH = 98;
export const BED_GAP = 8;
export const BAG_PX = 56;
const CHIP = 48;
const CHIP_OFF = 12;
/** Room around a square for its chips: right for the rows, below for the columns and both diagonals, left for one diagonal. */
export const CHIP_RESERVE = { left: CHIP + CHIP_OFF + 4, right: CHIP + CHIP_OFF + 4, bottom: CHIP + CHIP_OFF + 4 } as const;

/** Bi lines joined with a comma, for a label that names a place and what lies there. */
export const joinBi = (a: Bi, b: Bi): Bi => ({ de: `${a.de}, ${b.de}`, tr: `${a.tr}, ${b.tr}` });

/**
 * The chips at the line ends of an n x n square, in the order of LINES: rows (right), columns (below), the
 * diagonal from top left (bottom right), the diagonal from top right (bottom left). Inside a Grid only.
 */
export function LineChips({ n, sums, glow, shown, labels }: { n: number; sums: readonly (number | null)[]; glow: readonly boolean[]; shown?: readonly number[]; labels?: (li: number) => Bi }) {
  const g = useGrid();
  const { lang, calm } = useKitty();
  const cell = g.px - g.gap;
  const at = (li: number): { left: number; top: number } => {
    if (li < n) return { left: g.w + CHIP_OFF, top: li * g.py + cell / 2 - CHIP / 2 };
    if (li < 2 * n) return { left: (li - n) * g.px + cell / 2 - CHIP / 2, top: g.h + CHIP_OFF };
    if (li === 2 * n) return { left: g.w + CHIP_OFF, top: g.h + CHIP_OFF };
    return { left: -CHIP_OFF - CHIP, top: g.h + CHIP_OFF };
  };
  return (
    <>
      {sums.map((sum, li) => {
        if (shown && !shown.includes(li)) return null;
        const label = labels?.(li);
        return (
          <div
            key={li}
            className="magic-square-chip"
            data-glow={glow[li] || undefined}
            data-calm={calm || undefined}
            data-diag={li >= 2 * n || undefined}
            style={at(li)}
            role={label ? "img" : undefined}
            aria-label={label?.[lang]}
            aria-hidden={label ? undefined : true}
          >
            {sum ?? ""}
          </div>
        );
      })}
    </>
  );
}

/** The four lines through the centre as faint bands that turn gold when the line glows. */
export function centreBands(bed: Bed, target: number | null) {
  const ends: Record<number, [[number, number], [number, number]]> = {
    1: [
      [1, 0],
      [1, 2],
    ],
    4: [
      [0, 1],
      [2, 1],
    ],
    6: [
      [0, 0],
      [2, 2],
    ],
    7: [
      [0, 2],
      [2, 0],
    ],
  };
  return CENTRE_LINES.map((li) => ({ id: `band${li}`, from: ends[li][0], to: ends[li][1], lit: lineGlows(bed, li, target) }));
}

/**
 * The bag row: one slot per bag in `order`; a bag elsewhere leaves its slot empty. Behind the slots lies the
 * "Säckli-Reihe" Spot, the way back for a placed bag (it never rings and is never the one-click place).
 */
export function BagRow({
  order,
  away,
  accepts = false,
  disabled = false,
  guide = null,
  size = BAG_PX,
  hidden = false,
}: {
  order: readonly number[];
  away: (n: number) => boolean;
  accepts?: boolean;
  disabled?: boolean;
  guide?: number | null;
  size?: number;
  hidden?: boolean;
}) {
  const { calm } = useKitty();
  const width = order.length * size + (order.length - 1) * 8 + 16;
  return (
    <div className="magic-square-row" style={{ width, height: size + 16 }}>
      <Spot id="row" label={T.rowBack} accepts={accepts} unmarked className="magic-square-row-spot" />
      <div className="magic-square-slots">
        {order.map((n) => (
          <div key={n} className="magic-square-slot" style={{ width: size, height: size }}>
            {!away(n) && !hidden && (
              <Piece id={`b${n}`} label={T.bagAria(n)} layoutId={calm ? undefined : `ms:bag-${n}`} disabled={disabled} guide={guide === n} className="magic-square-bag">
                <TulipBagSvg n={n} size={size} />
              </Piece>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface PatchRule {
  readonly accepts: boolean;
  readonly unmarked?: boolean;
}

export interface BedBoardProps {
  readonly bed: Bed;
  /** Every bag of the round, in the order of the bag row. */
  readonly order: readonly number[];
  readonly onPlace: OnPlace;
  readonly patch: (i: number) => PatchRule;
  /** Which chips: all 8, or the 4 lines through the centre (with their bands). */
  readonly chips: "all" | "centre";
  /** A full line with this sum glows; null: no line glows. */
  readonly target: number | null;
  /** The try step: the centre bag is a piece like the others. Otherwise it is scenery. */
  readonly free?: boolean;
  /** Every bag on the bed is scenery (the why step). */
  readonly still?: boolean;
  readonly rowAccepts?: boolean;
  readonly rowDisabled?: boolean;
  readonly rowHidden?: boolean;
  /** Shown in place of the bag row (a NumberChoices). */
  readonly under?: ReactNode;
  readonly guideBag?: number | null;
  readonly guidePatch?: number | null;
  /** The hand rings only this patch, with no bag. A tap on it says `tapHelp` and shows the hand. */
  readonly tapPatch?: number | null;
  readonly tapHelp?: Bi;
  /** The bed's pitch; smaller where the actions below need the room (the why step). */
  readonly pitch?: number;
  readonly fly?: GridFly | null;
  readonly scope: string;
  readonly panel: ReactNode;
  /**
   * The bed is her decision (a full bed she is to judge or swap): it sits in a Decision, so the hand never ends
   * on a bag or a patch there and help rings the bed or the Hint. Toggling it mounts the bed afresh, so pass no
   * `fly` you do not want replayed.
   */
  readonly decide?: boolean;
}

/** The bed, its chips, the right panel and the bag row, in one PickPlace. */
export function BedBoard(p: BedBoardProps) {
  const k = useKitty();
  const { calm } = k;
  const watching = useWatching();
  const tapHelp = p.tapHelp;
  // The marked patch with nothing held: KI-tty says what goes there and shows the hand, so the tap does something.
  const onTapPatch = tapHelp
    ? () => {
        if (watching) {
          nudgeWatch();
          return;
        }
        sfx.tap();
        k.cut();
        k.say(tapHelp, { mood: "curious" });
        showMe();
      }
    : undefined;
  const cells: GridCell[] = [];
  p.bed.forEach((n, i) => {
    if (n === null) return;
    if (p.still || (!p.free && i === CENTRE)) cells.push({ id: `bag-${n}`, r: Math.floor(i / 3), c: i % 3, pic: <TulipBagSvg n={n} size={BAG_PX} /> });
  });
  const sums = LINES.map((_, li) => lineSum(p.bed, li));
  const glow = LINES.map((_, li) => lineGlows(p.bed, li, p.target));
  const grid = (
    <Grid
      rows={3}
      cols={3}
      pitch={p.pitch ?? BED_PITCH}
      gap={BED_GAP}
      cells={cells}
      scope={p.scope}
      ground={<PatchSvg />}
      reserve={CHIP_RESERVE}
      bands={p.chips === "centre" ? centreBands(p.bed, p.target) : undefined}
      fly={p.fly ?? null}
      className="magic-square-pass"
    >
      {p.bed.map((_, i) => {
        const rule = p.patch(i);
        const n = p.bed[i];
        return (
          <GridSpot
            key={`s${i}`}
            at={{ r: Math.floor(i / 3), c: i % 3 }}
            id={`p${i}`}
            label={n === null ? T.patchAria(i) : joinBi(T.patchAria(i), T.bagAria(n))}
            accepts={rule.accepts}
            unmarked={rule.unmarked}
            guide={p.guidePatch === i}
            onClick={p.tapPatch === i ? onTapPatch : undefined}
          />
        );
      })}
      {p.bed.map((n, i) =>
        n === null || p.still || (!p.free && i === CENTRE) ? null : (
          <GridPiece
            key={`b${n}`}
            at={{ r: Math.floor(i / 3), c: i % 3 }}
            id={`b${n}`}
            label={T.bagAria(n)}
            layoutId={calm ? undefined : `ms:bag-${n}`}
            guide={p.guideBag === n}
            className="magic-square-bag"
          >
            <TulipBagSvg n={n} size={BAG_PX} />
          </GridPiece>
        ),
      )}
      {p.tapPatch !== undefined && p.tapPatch !== null && (
        <GridAt at={{ r: Math.floor(p.tapPatch / 3), c: p.tapPatch % 3 }}>
          <div className="magic-square-fill" data-guide="tap" />
        </GridAt>
      )}
      <LineChips n={3} sums={sums} glow={glow} shown={p.chips === "centre" ? CENTRE_LINES : undefined} labels={(li) => T.lineAria(li, sums[li])} />
    </Grid>
  );
  return (
    <PickPlace onPlace={p.onPlace}>
      <div className="magic-square-board">
        <div className="magic-square-top">
          {p.decide ? <Decision>{grid}</Decision> : grid}
          <div className="magic-square-panel">{p.panel}</div>
        </div>
        {p.under ?? (
          <BagRow
            order={p.order}
            away={(n) => p.bed.includes(n)}
            accepts={p.rowAccepts}
            disabled={p.rowDisabled}
            guide={p.guideBag !== undefined && p.guideBag !== null && !p.bed.includes(p.guideBag) ? p.guideBag : null}
            hidden={p.rowHidden}
          />
        )}
      </div>
    </PickPlace>
  );
}

export interface CentreCard {
  readonly c: number;
  readonly lit: number;
}

/** The Mitte-Liste: one card per centre she tried, with how many lines lit. */
export function CentreList({ cards }: { cards: readonly CentreCard[] }) {
  const { lang } = useKitty();
  return (
    <div className="magic-square-list">
      <div className="magic-square-list-head">
        <CentreMarkSvg size={36} />
      </div>
      <div className="magic-square-cards">
        {cards.map((card) => (
          <div key={card.c} className="magic-square-card" role="img" aria-label={T.listAria(card.c, card.lit)[lang]}>
            <CentreCardSvg c={card.c} lit={card.lit} size={48} />
            <span className="magic-square-card-n" aria-hidden="true">
              {card.lit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Rows of five in one or two columns, filling in order; ids u0, u1, ... and one bar run per row of five. */
export function heapCells(total: number, box: { w: number; h: number }) {
  const rowsOf5 = Math.ceil(total / 5);
  const two = rowsOf5 > 5;
  const perCol = two ? Math.ceil(rowsOf5 / 2) : rowsOf5;
  const cols = two ? 11 : 5;
  const pitch = fitPitch({ rows: perCol, cols }, box, { max: 28 });
  const cells = Array.from({ length: total }, (_, i) => {
    const j = Math.floor(i / 5);
    const col = two && j >= perCol ? 1 : 0;
    return { id: `u${i}`, r: j - col * perCol, c: col * 6 + (i % 5), run: `j${j}` };
  });
  return { rows: perCol, cols, pitch, cells, bars: pitch < BAR_PX };
}

/**
 * The practice corner: the basket with every bag (a Piece) and the heap (a Spot). Dropped on the heap, the
 * bulbs arrive in rows of five (bars when they are small); then they go back into the bags and the heap
 * keeps the total on its badge.
 */
export function BasketHeap({
  total,
  phase,
  onPoured,
  scope,
  heap,
}: {
  total: number;
  /** full: the basket waits; pouring: the bulbs arrive; done: only the badge stays. */
  phase: "full" | "pouring" | "done";
  onPoured: () => void;
  scope: string;
  heap: { w: number; h: number };
}) {
  const box = { w: heap.w - 20, h: heap.h - 40 };
  const lay = heapCells(total, box);
  const fly: GridFly | null = phase === "pouring" ? { key: `${scope}-pour`, order: lay.cells.map((c) => c.id), stagger: Math.max(6, Math.floor(900 / total)), onDone: onPoured } : null;
  return (
    <div className="magic-square-corner">
      <div className="magic-square-basket">
        {phase === "full" && (
          <Piece id="basket" label={T.basketAria} className="magic-square-basket-piece">
            <BagBasketSvg size={96} />
          </Piece>
        )}
      </div>
      <div className="magic-square-heap" style={{ width: heap.w, height: heap.h }}>
        <Spot id="heap" label={T.heapAria(phase === "full" ? 0 : total)} accepts={phase === "full"} className="magic-square-heap-spot">
          <HeapSvg />
        </Spot>
        {phase === "pouring" && (
          <div className="magic-square-heap-bulbs">
            <Grid
              rows={lay.rows}
              cols={lay.cols}
              pitch={lay.pitch}
              cells={lay.cells}
              scope={scope}
              pic={<BulbSvg size={Math.max(8, lay.pitch - 4)} />}
              bars={lay.bars ? { markEvery: 1, color: "#c98b4f" } : undefined}
              fly={fly}
            />
          </div>
        )}
        {phase !== "full" && <CountBadge n={total} />}
      </div>
    </div>
  );
}

export function MagicLook() {
  return (
    <style href="ki-tty-magic-square" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.magic-square-board { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.magic-square-top { display: flex; align-items: flex-start; justify-content: center; gap: 12px; }
.magic-square-pass { pointer-events: none; }
.magic-square-panel { display: flex; flex-direction: column; align-items: center; justify-content: flex-start; width: 220px; min-height: 120px; }
.magic-square-chip {
  position: absolute; box-sizing: border-box; display: grid; place-items: center; width: 48px; height: 48px;
  font-size: 22px; font-weight: 700; color: #3b2f2f; background: #fff; border: 3px solid #d8cbb5; border-radius: 50%;
}
.magic-square-chip[data-diag] { border-style: dashed; }
.magic-square-chip[data-glow] { background: #ffd23f; border-color: #f2a20c; animation: magic-square-pulse 1.6s ease-in-out infinite; }
.magic-square-chip[data-glow][data-calm] { animation: none; box-shadow: 0 0 0 4px #ff9f1c66; }
@keyframes magic-square-pulse { 0%, 100% { box-shadow: 0 0 0 0 #ffd23f00; } 50% { box-shadow: 0 0 12px 5px #ffd23fcc; } }
.magic-square-fill { width: 100%; height: 100%; border-radius: 12px; }
.pl-piece.magic-square-bag { min-width: 56px; min-height: 56px; }
.magic-square-row { position: relative; flex: none; }
.magic-square-row .pl-spot.magic-square-row-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 18px; background: #f4ead9; }
.magic-square-slots { position: absolute; inset: 8px; display: flex; gap: 8px; pointer-events: none; }
.magic-square-slot { display: grid; place-items: center; flex: none; border-radius: 14px; outline: 2px dashed #d8cbb5; outline-offset: -2px; }
.magic-square-slot .pl-piece { pointer-events: auto; }
.magic-square-list { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 220px; }
.magic-square-list-head { display: grid; place-items: center; width: 52px; height: 44px; background: #fff; border-radius: 12px; }
.magic-square-cards { display: grid; grid-template-columns: repeat(2, 100px); gap: 8px; }
.magic-square-card { box-sizing: border-box; display: flex; align-items: center; justify-content: space-around; width: 100px; height: 56px; background: #fff; border-radius: 12px; box-shadow: 0 2px 0 #0001; }
.magic-square-card-n { font-size: 24px; font-weight: 700; color: #b7860b; }
.magic-square-corner { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.magic-square-basket { display: grid; place-items: center; width: 110px; height: 88px; }
.magic-square-heap { position: relative; flex: none; }
.magic-square-heap .pl-spot.magic-square-heap-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 24px; }
.magic-square-heap-bulbs { position: absolute; inset: 30px 10px 10px; display: grid; place-items: center; pointer-events: none; }
.magic-square-heap > .pl-badge { top: 4px; right: 4px; width: 44px; height: 44px; font-size: 20px; }
.magic-square-navrow { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; max-width: 100%; }
.magic-square-hintwrap { display: inline-flex; }
.magic-square-heapboard { position: relative; width: 656px; height: 384px; }
.magic-square-heapboard > .magic-square-row { position: absolute; left: 40px; top: 0; }
.magic-square-bigheap { position: absolute; left: 12px; top: 88px; width: 312px; height: 290px; }
.magic-square-bigheap .pl-spot.magic-square-heap-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 28px; }
.magic-square-bigheap-grid { position: absolute; left: 8px; top: 10px; }
.magic-square-bigheap > .pl-badge { top: 2px; right: 2px; width: 48px; height: 48px; font-size: 22px; }
.magic-square-trays { position: absolute; left: 340px; top: 88px; display: flex; gap: 12px; }
.magic-square-tray { position: relative; width: 92px; height: 290px; }
.magic-square-tray .pl-spot { position: absolute; inset: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 10px; padding-top: 8px; border-radius: 16px; background: #fbf3e4; border: 3px solid #d8cbb5; box-sizing: border-box; }
.magic-square-tray .pl-badge { position: static; margin-top: auto; margin-bottom: 8px; width: 40px; height: 40px; font-size: 19px; }
.magic-square-idea { display: flex; align-items: flex-start; justify-content: center; gap: 12px; }
.magic-square-idea-side { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.magic-square-idea-share { display: flex; align-items: flex-end; gap: 6px; font-weight: 700; }
.magic-square-idea-share span { display: grid; place-items: center; min-width: 40px; height: 34px; padding: 0 6px; background: #fff; border-radius: 10px; box-shadow: 0 2px 0 #0001; }
.magic-square-idea-share span[data-glow] { background: #ffd23f; }
.magic-square-thumbs { display: flex; gap: 8px; justify-content: center; margin-top: 8px; }
.magic-square-thumb { display: grid; grid-template-columns: repeat(3, 14px); gap: 1px; padding: 3px; background: #8a5a3b; border-radius: 5px; }
.magic-square-thumb span { display: grid; place-items: center; width: 14px; height: 14px; font-size: 10px; font-weight: 700; background: #fbf3e4; border-radius: 2px; }
.magic-square-thumb span[data-c] { background: #ffd23f; }
.magic-square-ex { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.magic-square-ex-things { position: relative; display: flex; gap: 6px; padding: 10px 14px; background: #fbf3e4; border-radius: 18px; }
.magic-square-ex-things > .pl-badge { top: -14px; right: -14px; width: 44px; height: 44px; font-size: 20px; }
.magic-square-practice { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.magic-square-choices { display: flex; align-items: center; justify-content: center; min-height: 72px; }
.magic-square-tri { position: relative; width: 660px; height: 452px; }
.magic-square-tri-svg { position: absolute; inset: 0; pointer-events: none; }
.magic-square-tri .magic-square-tri-at { position: absolute; display: grid; place-items: center; }
.magic-square-tri .pl-spot.magic-square-tri-spot { width: 100%; height: 100%; background: #8a5a3b; border: 3px solid #6e4329; box-sizing: border-box; }
.magic-square-tri .magic-square-tri-bag { position: absolute; display: grid; place-items: center; pointer-events: none; }
.magic-square-tri .magic-square-chip { position: absolute; }
.magic-square-tri-basket { position: absolute; left: 16px; top: 8px; }
.magic-square-tri-heap { position: absolute; right: 8px; top: 8px; }
.magic-square-tri-row { position: absolute; left: 50%; top: 384px; translate: -50% 0; }
.magic-square-tri-choices { position: absolute; left: 50%; top: 384px; translate: -50% 0; }
`;
