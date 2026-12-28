// The scale table of steps 2 to 9: the 452 px scale, 12 px gap, a 172 px side column (weights box, shelf, cards).
// One layout on both landscape screens, centred at 1280 (UX ruling for this story). The side column keeps its
// place even when empty, so the scale never jumps sideways between steps.
import type { CSSProperties, ReactNode } from "react";
import { BalanceScale, PickPlace, Piece, Spot, useKitty } from "../../kit/index.ts";
import type { Bi, OnPlace, Tilt } from "../../kit/index.ts";
import { WeightSvg } from "./art.tsx";
import { GRAMS_OF } from "./draws.ts";
import type { WeightId } from "./draws.ts";
import { T } from "./text.ts";

export const SCALE_W = 452;

export const LOOK = `
/* The table block sits at the top of the scene, not centred: hint, Actions and table heights differ per step,
   and centring moved the table up to 78 px between steps (UX S2). */
.pl-scene:has(.ks-table) { justify-content: flex-start; }
.ks-wrap { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ks-table { display: flex; gap: 12px; justify-content: center; align-items: flex-start; width: 636px; max-width: 100%; }
.ks-table .pl-scale-load { position: relative; height: var(--ks-load, 172px); min-height: 0; }
.ks-table .pl-scale-load > .pl-spot.ks-pan { position: absolute; inset: 0; z-index: 0; border-radius: 14px; }
.ks-table .pl-scale-load > :not(.ks-pan) { position: relative; z-index: 1; }
.ks-scale-col { display: flex; flex-direction: column; align-items: center; }
.ks-side { width: 172px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.ks-box { position: relative; width: 172px; height: 244px; display: grid; grid-template-columns: repeat(3, 52px); grid-template-rows: 64px repeat(3, 52px); gap: 8px; justify-content: center; align-content: start; }
.ks-box > .pl-spot.ks-box-back { position: absolute; inset: -4px; z-index: 0; border-radius: 14px; }
.ks-box > :not(.ks-box-back) { position: relative; z-index: 1; }
.ks-box .ks-kilo { grid-column: 1 / 4; justify-self: center; }
.ks-slot { width: 52px; height: 52px; box-sizing: border-box; border: 2px dashed #c9c2b4; border-radius: 10px; }
.ks-slot.ks-kilo { width: 64px; height: 64px; }
.pl-piece.ks-w { padding: 0; min-width: 52px; min-height: 52px; }
.pl-piece.ks-w.ks-kilo { min-width: 64px; min-height: 64px; }
.ks-still { display: inline-grid; place-items: center; }
.ks-zettel { min-width: 96px; height: 36px; padding: 0 10px; box-sizing: border-box; display: inline-grid; place-items: center; background: #fff; border: 2px solid #b9a67a; border-radius: 8px; font-size: 20px; font-weight: 700; color: #3b2f2f; }
.ks-zettel[data-hidden] { background: #f1ece0; color: #8b7d5c; }
.ks-zettel[data-lit] { background: #fff3a8; border-color: #e0a812; }
.ks-shelf { width: 172px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.ks-card { width: 172px; min-height: 56px; box-sizing: border-box; padding: 6px 8px; display: grid; place-items: center; text-align: center; background: #fff; border: 3px solid #e0b84b; border-radius: 12px; font-size: 20px; font-weight: 700; color: #3b2f2f; }
.ks-sign { margin-top: -4px; font-size: 22px; font-weight: 700; color: #3b2f2f; background: #fff; border-radius: 10px; padding: 4px 14px; }
.ks-sign[data-pulse] { animation: ks-sign-pulse 0.7s ease-in-out; }
@keyframes ks-sign-pulse { 50% { scale: 1.12; } }
@media (prefers-reduced-motion: reduce) { .ks-sign[data-pulse] { animation: none; outline: 3px solid #ff9f1c; outline-offset: 2px; } }
.ks-hint-row { display: flex; justify-content: center; min-height: 52px; }
.ks-claim .pl-decision[data-size="compact"] { display: grid; grid-template-columns: repeat(3, 190px); gap: 8px; }
.ks-claim .pl-decision[data-size="compact"] .pl-big { justify-content: center; }
.ks-idea { display: flex; gap: 12px; align-items: center; justify-content: center; }
.ks-cards { display: flex; flex-direction: column; gap: 10px; align-items: center; }
.ks-cards .pl-math { font-size: 30px; }
.ks-title-box { display: grid; grid-template-columns: repeat(3, 40px); gap: 4px; padding: 8px; background: #c9a26b; border-radius: 10px; }
.ks-idea-pic { display: flex; gap: 8px; align-items: flex-end; justify-content: center; }
`;

export interface PanSpot {
  readonly accepts: boolean;
  /** A drop still reaches onPlace (to refuse it with a line), with no ring. */
  readonly unmarked?: boolean;
  readonly guide?: boolean;
}

export interface TableProps {
  readonly onPlace: OnPlace;
  readonly left: ReactNode;
  readonly right: ReactNode;
  readonly tilt: Tilt;
  readonly leftSpot?: PanSpot | null;
  readonly rightSpot?: PanSpot | null;
  /** The chip under the right pan, or nothing. */
  readonly zettel?: ReactNode;
  readonly side?: ReactNode;
  /** A lower load (the why step), so the cards fit below. */
  readonly load?: number;
  /** A sign under the scale ("1 kg = 1 kg"). */
  readonly sign?: ReactNode;
  readonly round?: string;
  readonly data?: Readonly<Record<string, string | number>>;
}

export function scaleLabel(tilt: Tilt): Bi {
  return tilt > 0 ? T.L.scaleLeft : tilt < 0 ? T.L.scaleRight : T.L.scaleLevel;
}

export function Table({ onPlace, left, right, tilt, leftSpot, rightSpot, zettel, side, load, sign, round, data }: TableProps) {
  const pan = (id: "pan-L" | "pan-R", label: Bi, s: PanSpot | null | undefined) =>
    s ? <Spot id={id} label={label} accepts={s.accepts} unmarked={s.unmarked} guide={s.guide} className="ks-pan" /> : null;
  const style = (load ? { "--ks-load": `${load}px` } : undefined) as CSSProperties | undefined;
  const attrs: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(data ?? {})) attrs[`data-${k}`] = v;
  return (
    <PickPlace onPlace={onPlace}>
      <div className={`ks-table${round ? ` kitchen-scale-round-${round}` : ""}`} style={style} {...attrs}>
        <div className="ks-scale-col">
          <BalanceScale
            width={SCALE_W}
            tilt={tilt}
            label={scaleLabel(tilt)}
            className="ks-scale"
            left={
              <>
                {pan("pan-L", T.L.leftPan, leftSpot)}
                {left}
              </>
            }
            right={
              <>
                {pan("pan-R", T.L.rightPan, rightSpot)}
                {right}
              </>
            }
            under={zettel !== undefined && zettel !== null ? { right: zettel } : undefined}
          />
          {sign}
        </div>
        <div className="ks-side">{side}</div>
      </div>
    </PickPlace>
  );
}

/** The chip under the right pan: the sum in grams, or "? g" while she has to add it up herself. */
export function Zettel({ grams, hidden = false, lit = false, extra }: { grams: number; hidden?: boolean; lit?: boolean; extra?: string }) {
  const { t } = useKitty();
  return (
    <span className="ks-zettel" role="img" aria-label={t(hidden ? T.L.zettelHidden : T.zettel(grams))} data-hidden={hidden || undefined} data-lit={lit || undefined}>
      {hidden ? "? g" : `${grams} g${extra ? ` ${extra}` : ""}`}
    </span>
  );
}

const ORDER: readonly WeightId[] = ["w1000", "w500", "w200a", "w200b", "w100", "w50", "w20a", "w20b", "w10"];

/**
 * Oma's box: the kilo alone on top, the other eight in three columns. A weight in a pan leaves a dashed slot, so
 * nothing moves. The box is a Spot behind the weights (unmarked): a weight dragged back onto it returns.
 */
export function WeightBox({
  set,
  inPan,
  disabled = false,
  guide = null,
  backAccepts,
  layout,
}: {
  set: readonly WeightId[];
  inPan: readonly WeightId[];
  disabled?: boolean;
  guide?: WeightId | null;
  backAccepts: boolean;
  /** Prefix of the layoutId: a weight flies between the box and the pan. Null in calm mode. */
  layout: string | null;
}) {
  return (
    <div className="ks-box">
      <Spot id="box" label={T.L.box} accepts={backAccepts} unmarked className="ks-box-back" />
      {ORDER.map((id) => {
        const kilo = id === "w1000";
        if (!set.includes(id)) return kilo ? <span key={id} className="ks-kilo" style={{ height: 64 }} aria-hidden="true" /> : null;
        if (inPan.includes(id)) return <span key={id} className={`ks-slot${kilo ? " ks-kilo" : ""}`} aria-hidden="true" />;
        return (
          <Piece
            key={id}
            id={id}
            label={T.weightLabel(GRAMS_OF[id])}
            disabled={disabled}
            guide={guide === id}
            layoutId={layout ? `${layout}-${id}` : undefined}
            className={`ks-w${kilo ? " ks-kilo" : ""}`}
          >
            <WeightSvg g={GRAMS_OF[id]} />
          </Piece>
        );
      })}
    </div>
  );
}

/** Her weights in the right pan: a tap or Enter sends one back to the box. */
export function PanWeights({ ids, onBack, layout, still = false }: { ids: readonly WeightId[]; onBack: (id: WeightId) => void; layout: string | null; still?: boolean }) {
  const { t } = useKitty();
  return (
    <>
      {ids.map((id) =>
        still ? (
          <span key={id} className="ks-still" role="img" aria-label={t(T.weightLabel(GRAMS_OF[id]))}>
            <WeightSvg g={GRAMS_OF[id]} />
          </span>
        ) : (
          <Piece
            key={id}
            id={id}
            label={T.weightLabel(GRAMS_OF[id])}
            layoutId={layout ? `${layout}-${id}` : undefined}
            className={`ks-w${id === "w1000" ? " ks-kilo" : ""}`}
            onTap={() => onBack(id)}
          >
            <WeightSvg g={GRAMS_OF[id]} />
          </Piece>
        ),
      )}
    </>
  );
}

/** A picture lying still in a pan or on the shelf, named for screen readers. */
export function Still({ label, children }: { label: Bi; children: ReactNode }) {
  const { t } = useKitty();
  return (
    <span className="ks-still" role="img" aria-label={t(label)}>
      {children}
    </span>
  );
}
