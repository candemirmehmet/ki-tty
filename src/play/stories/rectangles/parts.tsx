import { motion } from "motion/react";
import type { ReactNode } from "react";
import { BAR_PX, Decision, Grid, GridPiece, Person, Piece, Spot, Txt, fitPitch, useKitty } from "../../kit/index.ts";
import type { GridCell, GridFly } from "../../kit/index.ts";
import { CardMarkSvg, FlagSvg, LeftMarkSvg, MarkerSvg, MiniRect, StoneSvg, TwinSvg } from "./art.tsx";
import { TICKS, layoutOf } from "./logic.ts";
import { T } from "./text.ts";

export type TickResult = "new" | "copy" | "left";

/** A card in Papa's plan book: drawn in the orientation first filed, named a x b with a <= b. */
export interface PlanCardData {
  readonly a: number;
  readonly b: number;
  readonly rows: number;
  readonly cols: number;
  /** The filing that made it (its picture flies in under that id); -1 for the pinned long path. */
  readonly seq: number;
  /** The filing of the last turned copy that landed on it. */
  readonly twinSeq?: number;
}

/** The stones of n in rows of L (null: the long path). `waiting`: the whole frame is one Piece to file. */
export function StoneField({
  n,
  L,
  box,
  scope,
  flyKey,
  stagger,
  onFlown,
  waiting,
  pieceGuide,
  pieceId,
}: {
  n: number;
  L: number | null;
  box: { w: number; h: number };
  scope: string;
  flyKey: number;
  /** Ms between stones; Papa's slower show passes more. */
  stagger?: number;
  onFlown?: () => void;
  waiting: boolean;
  pieceGuide?: boolean;
  /** The layoutId the frame flies into its card with. */
  pieceId?: string;
}) {
  const { calm } = useKitty();
  const cols = L ?? n;
  const { full, rest } = layoutOf(n, cols);
  const shape = { rows: full + (rest > 0 ? 1 : 0), cols, padH: rest > 0 ? 8 : 0 };
  let p = fitPitch(shape, box, { max: 40 });
  const bars = p < BAR_PX;
  if (bars) p = fitPitch(shape, { w: box.w, h: box.h - 26 }, { max: 40 });
  const rows = full + (rest > 0 ? 1 + 8 / p : 0);
  const ids = Array.from({ length: n }, (_, i) => `s${i}`);
  const inFrame = full * cols;
  const cells: GridCell[] = ids.map((id, i) =>
    i < inFrame ? { id, r: Math.floor(i / cols), c: i % cols } : { id, r: full + 8 / p, c: i - inFrame, glow: true },
  );
  const frame = { id: "frame", at: { r: 0, c: 0, rows: full, cols }, pad: 2, width: 3 };
  // No kit watch: her own reflow must not end in "Du bist dran"; Papa's show holds its own useWatch.
  const fly: GridFly | null = flyKey > 0 ? { key: flyKey, order: ids, stagger: stagger ?? Math.min(30, Math.floor(300 / n)), onDone: onFlown, watch: false } : null;
  const pic = <StoneSvg size={p - 2} />;
  return (
    <div className="rect-field">
      <Grid
        rows={rows}
        cols={cols}
        pitch={p}
        scope={scope}
        cells={waiting ? cells.slice(inFrame) : cells}
        pic={pic}
        label={T.stonesAria(n, full, cols, rest)}
        outlines={waiting ? [] : [frame]}
        bars={bars ? { shape: `${full} × ${cols}` } : undefined}
        reserve={bars ? { top: 26 } : undefined}
        fly={fly}
      >
        {waiting && (
          <GridPiece
            id="rect"
            at={{ r: 0, c: 0, rows: full, cols }}
            label={T.stonesAria(n, full, cols, 0)}
            layoutId={calm ? undefined : pieceId}
            guide={pieceGuide}
          >
            <Grid rows={full} cols={cols} pitch={p} cells={cells.slice(0, inFrame)} pic={pic} outlines={[frame]} bars={bars || undefined} />
          </GridPiece>
        )}
      </Grid>
    </div>
  );
}

/** Row lengths 1 to 12, each a Spot for the marker and the flag. */
export function Ruler({
  n,
  tested,
  at,
  flag,
  wash,
  active,
  marked,
  guide,
  only,
}: {
  n: number;
  tested: Readonly<Record<number, TickResult>>;
  at: number | null;
  flag: number | null;
  wash: readonly [number, number] | null;
  active: boolean;
  marked: boolean;
  guide: number | null;
  /** Only these ticks take part (the hunt: 2 to 5). */
  only?: readonly number[];
}) {
  return (
    <div className="rect-ruler">
      {TICKS.map((L) => {
        const on = L <= n && (!only || only.includes(L));
        const washed = wash !== null && L >= wash[0] && L <= wash[1];
        const r = tested[L];
        return (
          <Spot
            key={L}
            id={`tick-${L}`}
            label={T.tickAria(L)}
            accepts={active && on}
            unmarked={!marked}
            guide={guide === L}
            className={`rect-tick${on ? "" : " is-dim"}${washed ? " is-wash" : ""}${at === L ? " is-at" : ""}`}
          >
            <span className="rect-tick-n">{L}</span>
            <span className="rect-tick-icons" aria-hidden="true">
              {r === "new" && <CardMarkSvg size={16} />}
              {r === "copy" && <TwinSvg size={16} />}
              {r === "left" && <LeftMarkSvg size={16} />}
              {at === L && <MarkerSvg size={20} />}
              {flag === L && <FlagSvg size={18} />}
            </span>
          </Spot>
        );
      })}
    </div>
  );
}

/** A card: the mini terrace and "a × b"; a twin mark once a turned copy landed on it. */
export function PlanCard({ card, glow = false, ring = false, flown = null, small = false }: { card: PlanCardData; glow?: boolean; ring?: boolean; flown?: string | null; small?: boolean }) {
  const { lang, calm } = useKitty();
  const fly = (seq: number | undefined) => (!calm && flown !== null && seq !== undefined && seq >= 0 ? `${flown}-${seq}` : undefined);
  return (
    <div className={`rect-plan${glow ? " rect-glow" : ""}${ring ? " rect-ring" : ""}`} data-small={small || undefined} role="img" aria-label={T.cardAria(card.a, card.b)[lang]}>
      <motion.div layoutId={fly(card.seq)} className="rect-plan-pic">
        <MiniRect rows={card.rows} cols={card.cols} w={small ? 48 : 84} h={small ? 22 : 44} />
      </motion.div>
      <span className="rect-plan-name">
        {card.a} × {card.b}
      </span>
      {card.twinSeq !== undefined && (
        <motion.span layoutId={fly(card.twinSeq)} className="rect-plan-twin">
          <TwinSvg size={small ? 12 : 18} />
        </motion.span>
      )}
    </div>
  );
}

/** A card under a sack (steep C): a text chip "a×b", big enough to count its row lengths. */
export function MiniCard({ card }: { card: PlanCardData }) {
  const { lang } = useKitty();
  return (
    <span className="rect-mini" role="img" aria-label={T.cardAria(card.a, card.b)[lang]}>
      {card.a}×{card.b}
    </span>
  );
}

/** The cards KI-tty's claim is judged by, each with its number of stones. */
export function ProofShelf({ items }: { items: readonly { n: number; card: PlanCardData }[] }) {
  return (
    <div className="rect-shelf">
      {items.map(({ n, card }) => (
        <span key={n} className="rect-shelf-item">
          <span className="rect-numchip">{n}</span>
          <PlanCard card={card} small />
        </span>
      ))}
    </div>
  );
}

/**
 * Papa's plan book: six slots, the cards first, then the one open page. Where the waiting terrace goes is her
 * decision: every slot is marked alike and the hand rings the book whole, never a slot.
 */
export function PlanBook({
  cards,
  waiting,
  decision,
  glow,
  flown,
}: {
  cards: readonly PlanCardData[];
  waiting: boolean;
  /**
   * False once the board is done: the slots stay buttons, so a Decision would keep counting as waiting and the hand
   * would ring the book instead of the 36 question. The switch comes with the flag, focus is not in the book then.
   */
  decision: boolean;
  glow: number | null;
  /** The layoutId prefix of the last filing (its picture flies in). */
  flown: string | null;
}) {
  const { lang } = useKitty();
  const slots = (
    <div className="rect-book" role="group" aria-label={T.bookLabel[lang]}>
      {Array.from({ length: 6 }, (_, i) => {
        const card = cards[i];
        if (card)
          return (
            <Spot key={i} id={`card-${i}`} label={T.cardAria(card.a, card.b)} accepts={waiting} className="rect-slot">
              <PlanCard card={card} glow={glow === i} flown={flown} />
            </Spot>
          );
        if (i === cards.length)
          return (
            <Spot key={i} id="page" label={T.pageLabel} accepts={waiting} className="rect-slot rect-page">
              <span className="rect-page-txt">
                <span className="rect-page-plus" aria-hidden="true">
                  +
                </span>
                <Txt line={T.pageLabel} />
              </span>
            </Spot>
          );
        return <div key={i} className="rect-slot rect-empty" aria-hidden="true" />;
      })}
    </div>
  );
  return decision ? <Decision className="rect-bookdec">{slots}</Decision> : <div className="rect-bookdec">{slots}</div>;
}

/** The top strip: Papa, the stone count, something in the middle, the marker and the flag. */
export function TopStrip({
  n,
  mid,
  marker,
  flag,
}: {
  n: number | null;
  mid?: ReactNode;
  marker?: { guide: boolean; disabled: boolean } | null;
  flag?: { guide: boolean; disabled: boolean } | null;
}) {
  const { lang } = useKitty();
  return (
    <div className="rect-top">
      <Person who="papa" size={44} />
      {n !== null && (
        <span className="rect-count" role="img" aria-label={T.stonesCount(n)[lang]}>
          <StoneSvg size={26} />
          {n}
        </span>
      )}
      <div className="rect-top-mid">{mid}</div>
      <div className="rect-pocket">
        {marker && (
          <Piece id="marker" label={T.markerLabel} guide={marker.guide} disabled={marker.disabled}>
            <span className="rect-marker-face">
              <MarkerSvg size={34} />
              <Txt line={T.markerLabel} />
            </span>
          </Piece>
        )}
        {flag && (
          <Piece id="flag" label={T.flagLabel} guide={flag.guide} disabled={flag.disabled}>
            <span className="rect-flag-face">
              <FlagSvg size={30} />
              <Txt line={T.flagLabel} />
            </span>
          </Piece>
        )}
      </div>
    </div>
  );
}

/** A row of number chips (the row lengths of 36), some ringed. */
export function ChipRow({ values, ring = [] }: { values: readonly number[]; ring?: readonly number[] }) {
  return (
    <div className="rect-chips">
      {values.map((v) => (
        <span key={v} className="rect-chip" data-ring={ring.includes(v) || undefined}>
          {v}
        </span>
      ))}
    </div>
  );
}

export function RectLook() {
  return (
    <style href="ki-tty-rectangles" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
/* The book sits 20 px lower in a 108 px row: the hand's ring round a ruler tick then ends above its cards. */
.rect-board { display: grid; grid-template-rows: 52px 268px 56px 108px 48px; gap: 4px; width: 100%; max-width: 664px; margin: 0 auto; }
.rect-board[data-c] { grid-template-rows: 52px 128px 216px 56px 48px; }
.rect-board[data-hunt] { grid-template-rows: 52px 228px 56px 96px 48px; }
.rect-board[data-sieve] { grid-template-rows: 52px auto 72px; justify-items: center; gap: 10px; }
.rect-board > .rect-row-q { display: flex; justify-content: center; align-items: center; }
.rect-num { box-sizing: border-box; display: grid; place-items: center; width: 100%; height: 100%; font-size: 24px; font-weight: 700; background: #fffdf6; border: 2px solid #e2dccb; border-radius: 10px; }
.rect-num.is-empty { background: #f4f1ea; border-style: dashed; opacity: 0.6; }
.rect-numcard { display: grid; place-items: center; width: 54px; height: 52px; font-size: 24px; font-weight: 700; background: #fffdf6; border: 2px solid #e2dccb; border-radius: 10px; }
.rect-numcard.is-on { border: 3px solid var(--violet); }
.rect-cards { display: flex; gap: 8px; }
.pl-spot.rect-path { position: relative; display: grid; place-items: center; width: 100%; height: 100%; padding: 0; background: #e9f5e3; border: 3px dashed #b7d7a8; border-radius: 14px; }
.rect-baskets { display: flex; justify-content: center; gap: 40px; }
.pl-spot.rect-basket { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; width: 200px; height: 96px; padding: 0 0 4px; background: transparent; border-radius: 14px; font-size: 16px; font-weight: 700; }
.pl-spot.rect-basket svg { width: 140px; height: 48px; }
.rect-basket-in { display: flex; gap: 4px; min-height: 24px; }
.rect-basket-in span { padding: 0 6px; font-size: 16px; background: #fff; border-radius: 6px; }
.rect-sack-face { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; height: 100%; font-size: 22px; font-weight: 700; }
.pl-grid-tap.rect-sack { background: #fff8ec; border-radius: 14px; box-shadow: inset 0 -3px 0 #0001; }
.rect-sack-ready { display: flex; align-items: center; justify-content: center; gap: 6px; height: 100%; font-size: 22px; font-weight: 700; background: #f4efe4; border-radius: 14px; }
.rect-minis { display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 3px; height: 100%; }
.rect-mini { box-sizing: border-box; display: inline-grid; place-items: center; min-width: 46px; height: 30px; padding: 0 3px; font-size: 16px; font-weight: 700; background: #fffdf6; border: 1.5px solid #e2dccb; border-radius: 6px; }
.rect-empty-field { width: 100%; height: 100%; }
.rect-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.rect-top-mid { flex: 1; display: flex; justify-content: center; align-items: center; gap: 6px; min-width: 0; }
.rect-count { display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 12px; font-size: 22px; font-weight: 700; background: #fff; border-radius: 22px; box-shadow: 0 3px 0 #0001; }
.rect-pocket { display: flex; gap: 6px; }
.rect-marker-face, .rect-flag-face { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; height: 52px; font-size: 13px; font-weight: 700; line-height: 1; border-radius: 12px; }
.rect-marker-face { width: 72px; background: #eef0ff; }
.rect-flag-face { width: 60px; background: #fff1df; }
.rect-field { position: relative; display: grid; place-items: center; min-height: 0; }
.rect-ruler { display: flex; justify-content: center; gap: 3px; }
.pl-spot.rect-tick { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 52px; height: 56px; padding: 0; font: inherit; font-size: 22px; font-weight: 700; line-height: 1; background: #fff; border-radius: 10px; box-shadow: inset 0 -3px 0 #0001; }
.pl-spot.rect-tick.is-dim { opacity: 0.35; }
.pl-spot.rect-tick.is-wash { background: #e4e4e4; }
.pl-spot.rect-tick.is-at { box-shadow: inset 0 0 0 3px var(--violet); }
.rect-tick-icons { display: flex; align-items: center; gap: 1px; height: 20px; }
.rect-board .rect-bookdec { display: flex; justify-content: center; align-items: flex-end; min-height: 0; }
.rect-book { display: flex; justify-content: center; gap: 4px; }
.rect-slot, .pl-spot.rect-slot { box-sizing: border-box; width: 100px; height: 88px; padding: 0; border-radius: 12px; }
.rect-empty { border: 2px dashed #e6e1d4; opacity: 0.6; }
.pl-spot.rect-page { display: grid; place-items: center; background: #fffdf6; border: 3px dashed #b9bff0; }
.rect-page-txt { display: flex; flex-direction: column; align-items: center; font-size: 17px; font-weight: 700; line-height: 1.1; text-align: center; color: #4b58b8; }
.rect-page-plus { font-size: 30px; line-height: 1; }
.rect-plan { position: relative; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; width: 100%; height: 100%; font-size: 18px; font-weight: 700; background: #fffdf6; border: 2px solid #e2dccb; border-radius: 12px; }
.rect-plan[data-small] { width: 64px; height: 48px; gap: 1px; font-size: 12px; border-radius: 8px; }
.rect-plan-pic { display: grid; place-items: center; }
.rect-plan-twin { position: absolute; top: 3px; right: 3px; display: grid; }
.rect-glow { outline: 4px solid #6c7bd9; outline-offset: 1px; animation: rect-pulse 1.1s ease-in-out infinite; }
.pl-frame[data-calm="true"] .rect-glow { animation: none; outline-color: #ff9f1c; }
@keyframes rect-pulse { 50% { outline-color: #ffd23f; } }
.rect-ring { outline: 3px solid var(--violet); outline-offset: 2px; }
.rect-hint { display: grid; place-items: center; min-height: 48px; }
.rect-hint .pl-hint { font-size: 20px; padding: 8px 18px; }
.rect-chips { display: flex; gap: 3px; }
.rect-chip { display: grid; place-items: center; width: 34px; height: 34px; font-size: 17px; font-weight: 700; background: #fff; border: 2px solid #c9cde8; border-radius: 8px; }
.rect-chip[data-ring] { outline: 3px solid var(--violet); outline-offset: 1px; }
.rect-shelf { display: flex; gap: 6px; }
.rect-shelf-item { display: flex; align-items: center; gap: 4px; font-size: 18px; font-weight: 700; }
/* border-box: the card's padding stays inside the 660 px story (it scrolled sideways by 44 px). */
.rect-col { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; max-width: 664px; margin: 0 auto; }
.rect-row { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
.rect-numchip { display: inline-grid; place-items: center; min-width: 40px; height: 40px; padding: 0 8px; font-size: 22px; font-weight: 700; background: #fff; border: 3px solid #c9cde8; border-radius: 12px; }
`;
