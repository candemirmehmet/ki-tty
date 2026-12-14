import { motion } from "motion/react";
import type { ReactNode } from "react";
import { BasketSvg, Card, CountBadge, Person, Piece, PlateSvg, Spot, Txt, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { ClothBagSvg, FivePackSvg, WalnutSvg } from "./art.tsx";
import { T } from "./text.ts";
import { groups, guideSpot, isBag, mark, movable, nextPiece, onPlate, rowIds, rowUnits, sumUnits, twinIds, unitIds } from "./trick.ts";
import type { Chip, Mark, Play, Unit } from "./trick.ts";

const POP = { type: "spring", stiffness: 320, damping: 14 } as const;
/** The faint two-bags mark of an empty twin spot: it shows what "Zwillingsplatz" means. */
const TWIN_ICON = (
  <span className="bt-twin-icon">
    <ClothBagSvg size={26} />
    <ClothBagSvg size={26} />
  </span>
);

/** The card strip: done cards fade, the active one has the yellow ring, null is an empty dashed card. */
export function TrickCards({ cards, active, pics }: { cards: readonly (Bi | null)[]; active: number; pics?: Readonly<Record<number, ReactNode>> }) {
  return (
    <div className="bt-cards">
      {cards.map((c, i) =>
        c === null ? (
          <div key={i} className="bt-card-empty" />
        ) : (
          <div key={i} className="bt-card-wrap" data-done={i < active}>
            <Card active={i === active} className="bt-card">
              <Txt line={c} />
              {pics?.[i]}
            </Card>
          </div>
        ),
      )}
    </div>
  );
}

function ChipView({ chip }: { chip: Chip }) {
  if (chip.bags === 0) return <span className="bt-chip">{chip.plus}</span>;
  return (
    <span className="bt-chip">
      {Array.from({ length: chip.bags }, (_, i) => (
        <ClothBagSvg key={i} size={20} />
      ))}
      {chip.plus > 0 && <span>+ {chip.plus}</span>}
    </span>
  );
}

/**
 * Two trail rows: the open numbers on top (and the tip chip at its right end), the picture trail with
 * mini bags below. `ask` ends the picture trail with an empty dashed chip.
 */
export function Trails({
  numbers,
  pictures,
  tip = null,
  ask = false,
  muted = false,
}: {
  numbers: readonly number[] | null;
  pictures: readonly (Chip | number)[] | null;
  tip?: number | null;
  ask?: boolean;
  muted?: boolean;
}) {
  const arrows = (items: ReactNode[]) =>
    items.flatMap((it, i) => (i === 0 ? [it] : [<span key={`a${i}`} className="bt-arrow">→</span>, it]));
  return (
    <div className="bt-trails" aria-live="polite">
      <div className="bt-trail" data-muted={muted}>
        {numbers && arrows(numbers.map((v, i) => <span key={i} className="bt-chip">{v}</span>))}
        {tip !== null && (
          <span className="bt-chip bt-tip">
            <Txt line={T.label.tip(tip)} />
          </span>
        )}
      </div>
      <div className="bt-trail">
        {pictures &&
          arrows([
            ...pictures.map((c, i) => (typeof c === "number" ? <span key={i} className="bt-chip">{c}</span> : <ChipView key={i} chip={c} />)),
            ...(ask ? [<span key="q" className="bt-chip bt-ask" />] : []),
          ])}
      </div>
    </div>
  );
}

/**
 * n walnuts in a small grid, the first `shown` with count badges from `from + 1` on. A row that gets
 * counted is `spaced`, so each 20 px badge has room next to its neighbour.
 */
export function NutRow({ n, shown = 0, from = 0, size = 18, cols = 5, spaced = false }: { n: number; shown?: number; from?: number; size?: number; cols?: number; spaced?: boolean }) {
  return (
    <span className={spaced ? "bt-nutrow bt-spaced" : "bt-nutrow"} style={{ gridTemplateColumns: `repeat(${Math.min(cols, Math.max(n, 1))}, ${size}px)` }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="bt-nut">
          <WalnutSvg size={size} />
          {i < shown && <CountBadge n={from + i + 1} />}
        </span>
      ))}
    </span>
  );
}

/** An open pile with its number. */
export function PilePic({ n, size = 15 }: { n: number; size?: number }) {
  return (
    <span className="bt-pile">
      <NutRow n={n} size={size} cols={3} />
      <span className="bt-pile-n">{n}</span>
    </span>
  );
}

/** A frame row as one block: packs, then the singles in two rows. */
export function RowPic({ units }: { units: readonly Unit[] }) {
  const fives = units.filter((u) => u === "five").length;
  const ones = units.length - fives;
  return (
    <span className="bt-rowpic">
      {Array.from({ length: fives }, (_, i) => (
        <FivePackSvg key={i} width={70} height={42} />
      ))}
      {ones > 0 && (
        <span className="bt-ones" style={{ gridTemplateColumns: `repeat(${Math.ceil(ones / 2)}, 20px)` }}>
          {Array.from({ length: ones }, (_, i) => (
            <WalnutSvg key={i} size={20} />
          ))}
        </span>
      )}
    </span>
  );
}

/** An opened bag with the number that was in it. */
export function OpenBag({ n, size = 40 }: { n: number; size?: number }) {
  return (
    <span className="bt-openbag">
      <ClothBagSvg size={size} open />
      <span className="bt-pile-n">{n}</span>
    </span>
  );
}

/** A spot with things lying on it: the pictures sit above the spot (a Piece cannot sit inside a Spot button). */
function Slot({
  id,
  label,
  m,
  guide,
  className,
  base,
  children,
}: {
  id: string;
  label: Bi;
  m: Mark;
  guide: boolean;
  className: string;
  /** Drawn inside the spot, under the things (a plate, the basket). */
  base?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={`bt-slot ${className}`}>
      <Spot id={id} label={label} accepts={m !== "no"} unmarked={m === "wrong"} guide={guide && m === "right"} className="bt-spot">
        {base}
      </Spot>
      <div className="bt-on">{children}</div>
    </div>
  );
}

export interface TableProps {
  readonly play: Play | null;
  /** Makes the layoutIds unique to this board. */
  readonly prefix: string;
  /** The left column (the story's shelf). Absent in examples and practice. */
  readonly shelf?: ReactNode;
  /** Schale content instead of the play's units (the bag fill). */
  readonly bowl?: ReactNode;
  /** The own spot takes a pile (the open play's first move). */
  readonly ownMark?: Mark;
  /** The left end of the bottom band: the person of the round. */
  readonly left?: ReactNode;
  /** Who gets the other plates. */
  readonly plateTo: "papa" | "kitty";
  readonly shown: (key: string) => number;
  /** After the end the bags show what is in them: a number, or (Steiler C) the nuts. */
  readonly open?: "bag" | "pile";
  readonly korbExtra?: ReactNode;
  /** Every piece waits: something else comes first (the tip). */
  readonly locked?: boolean;
  /** How many nuts `bowl` shows, for the Schale's label. */
  readonly bowlCount?: number;
  /** Only the plates, the person and the Korb: for the decision, the WHY and the idea. */
  readonly compact?: boolean;
}

/** The whole table: tray with own and twin spots and the nut frame, Papa's Schale, the plates and the Korb. */
export function Table({ play, prefix, shelf, bowl, ownMark = "no", left, plateTo, shown, open, korbExtra, locked = false, bowlCount, compact = false }: TableProps) {
  const { calm, lang } = useKitty();
  const cfg = play?.cfg;
  const copies = cfg?.copies ?? 1;
  const nPlates = cfg ? groups(cfg) : 2;
  const rows = cfg ? groups(cfg) : 2;
  const next = play && !locked ? nextPiece(play) : null;
  const target = play && !locked ? guideSpot(play) : null;
  const lid = (id: string) => (calm ? undefined : `${prefix}-${id === "own" && cfg?.open ? `pile${cfg.n}` : id}`);
  const sm = (id: string): Mark => (locked ? "no" : mark(play, id));

  /** One thing on a spot or plate: a Piece when it can be taken now, else a picture. */
  const thing = (id: string, opts: { pop?: boolean; small?: boolean; count?: { key: string; from: number } } = {}) => {
    if (!play || !cfg) return null;
    const bag = isBag(id);
    const units = bag ? [] : rowUnits(play, Number(id.slice(4)));
    const counted = opts.count ? shown(opts.count.key) : 0;
    const pic = bag ? (
      cfg.open ? (
        <PilePic n={cfg.n} size={opts.small ? 12 : 15} />
      ) : open ? (
        <OpenBag n={cfg.n} size={opts.small ? 30 : 40} />
      ) : (
        <ClothBagSvg size={opts.small ? 36 : 56} />
      )
    ) : counted > 0 && opts.count ? (
      <NutRow n={sumUnits(units)} shown={counted} from={opts.count.from} size={22} spaced />
    ) : (
      <RowPic units={units} />
    );
    const inner = opts.pop ? (
      <motion.span
        className="bt-popin"
        initial={calm ? { opacity: 0 } : { scale: 0 }}
        animate={calm ? { opacity: 1 } : { scale: 1 }}
        transition={calm ? undefined : POP}
      >
        {pic}
      </motion.span>
    ) : (
      pic
    );
    const label = bag ? (cfg.open ? T.label.pile(cfg.n) : T.label.bagClosed) : T.label.row(sumUnits(units));
    if (play.phase !== "end" && movable(play, id)) {
      return (
        <Piece key={id} id={id} label={label} disabled={locked} guide={id === next} layoutId={lid(id)} className={bag ? "bt-thing" : "bt-thing bt-rowpiece"}>
          {inner}
        </Piece>
      );
    }
    return (
      <motion.span key={id} layoutId={counted > 0 ? undefined : lid(id)} className="bt-still">
        {inner}
      </motion.span>
    );
  };

  const twins = cfg ? twinIds(cfg) : ["twin:0"];
  const frameOpen = play && (play.phase === "double" || play.phase === "add");
  const unitPiece = (u: string) => {
    if (!play || !cfg) return null;
    const five = cfg.units[Number(u.slice(2))] === "five";
    return (
      <Piece key={u} id={u} label={five ? T.label.five : T.label.nut} disabled={locked || !movable(play, u)} guide={u === next} className={five ? "bt-unit bt-five" : "bt-unit"}>
        {five ? <FivePackSvg width={74} height={44} /> : <WalnutSvg size={38} />}
      </Piece>
    );
  };
  const inBowl = play && cfg ? unitIds(cfg).filter((u) => play.at[u] === "bowl") : [];
  const leaving = play && (play.phase === "last" || play.phase === "end");
  const korbThings = play ? Object.keys(play.at).filter((id) => play.at[id] === "korb") : [];

  return (
    <div className="bt-table">
      {!compact && (
      <div className="bt-main">
        {shelf !== undefined && <div className="bt-shelf">{shelf}</div>}
        <Card active={!!play && play.phase !== "end" && !locked} className="bt-tray">
          <div className="bt-pair" data-n={copies}>
            <Slot id="own" label={T.label.tray} m={ownMark} guide={ownMark === "right"} className="bt-place">
              {play?.at.own === "own" && thing("own")}
            </Slot>
            {twins.map((t) => (
              <Slot key={t} id={t} label={T.label.twin} m={sm(t)} guide={target === t} className="bt-place bt-twin" base={play?.at[t] === undefined ? TWIN_ICON : undefined}>
                {play?.at[t] === t && thing(t, { pop: true })}
                {play?.at.extra === t && t === "twin:0" && thing("extra", { pop: true })}
              </Slot>
            ))}
          </div>
          {frameOpen || !play ? (
            <Slot id="frame" label={T.label.tray} m={sm("frame")} guide={target === "frame"} className="bt-frame">
              <Frame play={play} rows={rows} />
            </Slot>
          ) : (
            <div className="bt-frame bt-blocks">
              {rowIds(play.cfg).map((r) => (
                <div key={r} className="bt-blockrow">
                  {play.at[r] === "frame" && thing(r)}
                </div>
              ))}
            </div>
          )}
        </Card>
        <div className="bt-bowl" aria-label={T.label.bowl(bowl ? (bowlCount ?? 0) : inBowl.length)[lang]}>
          {bowl ?? inBowl.map(unitPiece)}
        </div>
      </div>
      )}
      <div className="bt-bottom" data-n={nPlates}>
        {left}
        {Array.from({ length: nPlates }, (_, i) => {
          const id = `plate:${i}`;
          const on = play ? onPlate(play, i) : [];
          const gone = i > 0 && leaving;
          const label = i === 0 ? T.label.plateMe : plateTo === "papa" ? T.label.platePapa : T.label.plateKitty;
          const anim = !gone ? { x: 0, opacity: 1, scale: 1 } : plateTo === "papa" ? (calm ? { opacity: 1 } : { x: 18, scale: 0.94 }) : calm ? { opacity: 0 } : { x: -420, opacity: 0 };
          const bags = on.filter(isBag);
          const rowsOn = on.filter((x) => !isBag(x));
          const count = i === 0 ? { key: "plate", from: 0 } : { key: "papaRow", from: 5 };
          return (
            <div key={id} className="bt-plate-wrap">
              <motion.div className="bt-plate-move" animate={anim} transition={calm ? { duration: 0.3 } : { duration: 0.7 }}>
                <Slot id={id} label={label} m={gone ? "no" : sm(id)} guide={target === id} className="bt-plate" base={<PlateSvg />}>
                  <span className="bt-plate-bags">
                    {bags.map((b) =>
                      open === "pile" && cfg ? (
                        <span key={b} className="bt-still">
                          <NutRow n={cfg.n} size={14} cols={4} spaced shown={Math.max(0, Math.min(cfg.n, shown("cBags") - bags.indexOf(b) * cfg.n))} from={bags.indexOf(b) * cfg.n} />
                        </span>
                      ) : (
                        thing(b, { small: true })
                      ),
                    )}
                  </span>
                  <span className="bt-plate-row">{rowsOn.map((r) => thing(r, { small: true, count }))}</span>
                </Slot>
              </motion.div>
              {i === 1 && plateTo === "papa" && <Person who="papa" size={64} />}
            </div>
          );
        })}
        <Slot id="korb" label={T.label.korb} m={sm("korb")} guide={target === "korb"} className="bt-korb" base={<BasketSvg />}>
          <span className="bt-korb-in">
            {korbThings.map((id) =>
              isBag(id) ? (
                <motion.span key={id} layoutId={lid(id)} className="bt-still">
                  {cfg?.open ? <PilePic n={cfg.n} size={9} /> : open && cfg ? <OpenBag n={cfg.n} size={28} /> : <ClothBagSvg size={30} />}
                </motion.span>
              ) : (
                <span key={id} className="bt-still">
                  <NutRow n={sumUnits(rowUnits(play!, Number(id.slice(4))))} shown={shown("korbRow")} size={14} spaced />
                </span>
              ),
            )}
            {korbExtra}
          </span>
        </Slot>
      </div>
    </div>
  );
}

/** The nut frame: two (or three) rows of ten cells; a Fuenferpaeckli fills five cells as one group. */
function Frame({ play, rows }: { play: Play | null; rows: number }) {
  const { calm } = useKitty();
  return (
    <span className="bt-cells">
      {Array.from({ length: rows }, (_, r) => {
        const units = play ? rowUnits(play, r) : [];
        const used = sumUnits(units);
        return (
          <span key={r} className="bt-cellrow">
            {units.map((u, i) => (
              <motion.span
                key={i}
                className={u === "five" ? "bt-cell5" : "bt-cell"}
                initial={calm ? { opacity: 0 } : { scale: 0 }}
                animate={calm ? { opacity: 1 } : { scale: 1 }}
                transition={calm ? undefined : POP}
              >
                {u === "five" ? <FivePackSvg width={114} height={24} /> : <WalnutSvg size={22} />}
              </motion.span>
            ))}
            {Array.from({ length: Math.max(0, 10 - used) }, (_, i) => (
              <span key={`e${i}`} className="bt-cell" />
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** The story's CSS, once per screen. */
export function BagTrickLook() {
  return (
    <style href="ki-tty-bag-trick" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.bt-board { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.bt-cards { display: flex; justify-content: center; gap: 10px; min-height: 56px; }
.bt-card-wrap[data-done="true"] { opacity: 0.5; }
.pl-card.bt-card { display: grid; place-items: center; width: 150px; min-height: 56px; box-sizing: border-box; padding: 4px 8px; font-size: 17px; font-weight: 700; line-height: 1.15; text-align: center; border-radius: 16px; hyphens: auto; }
.bt-card-empty { width: 150px; min-height: 56px; box-sizing: border-box; border: 3px dashed #b9bff0; border-radius: 16px; }
.bt-trails { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 72px; }
.bt-trail { display: flex; align-items: center; gap: 6px; min-height: 34px; }
.bt-trail[data-muted="true"] { opacity: 0.55; }
.bt-chip { display: inline-flex; align-items: center; gap: 2px; min-width: 32px; height: 32px; box-sizing: border-box; padding: 0 8px; font-size: 19px; font-weight: 700; background: #fff; border: 2px solid #d7c3a1; border-radius: 10px; }
.bt-tip { margin-left: 14px; background: #eef0ff; border-color: #6c7bd9; }
.bt-ask { border-style: dashed; border-color: #6c7bd9; }
.bt-arrow { font-size: 18px; color: #8a7a66; }
.bt-table { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.bt-main { display: flex; align-items: stretch; justify-content: center; gap: 10px; }
.bt-shelf { display: flex; align-items: center; justify-content: center; width: 140px; min-height: 230px; }
.bt-piles { display: grid; grid-template-columns: 64px 64px; gap: 6px 12px; }
.bt-piles .pl-piece { width: 64px; height: 52px; min-height: 52px; background: #fff7e6; border: 2px solid #d99a55; border-radius: 12px; }
.pl-card.bt-tray { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 270px; box-sizing: border-box; padding: 8px; border-radius: 22px; }
.bt-pair { display: flex; gap: 10px; }
.bt-slot { position: relative; }
.pl-spot.bt-spot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; }
.bt-on { position: absolute; inset: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px; pointer-events: none; }
.bt-on .pl-piece { pointer-events: auto; }
.bt-place { width: 88px; height: 88px; border: 3px solid #e2d3b8; border-radius: 16px; background: #fffaf0; box-sizing: border-box; }
.bt-pair[data-n="2"] .bt-place { width: 72px; height: 72px; }
.bt-twin { border-style: dashed; }
.bt-twin-icon { display: inline-flex; gap: 2px; opacity: 0.25; pointer-events: none; }
.bt-frame { width: 240px; }
.bt-frame.bt-slot { min-height: 64px; }
.bt-frame .bt-on { position: relative; inset: auto; }
.bt-cells { display: flex; flex-direction: column; gap: 3px; }
.bt-cellrow { display: flex; gap: 0; height: 24px; }
.bt-cell { display: grid; place-items: center; width: 24px; height: 24px; box-sizing: border-box; border: 1px solid #e6dccb; background: #fffdf8; }
.bt-cell5 { display: grid; place-items: center; width: 120px; height: 24px; box-sizing: border-box; border: 1px solid #e6dccb; background: #fff4dc; }
.bt-blocks { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 64px; }
.bt-blockrow { display: flex; justify-content: center; min-height: 50px; }
.bt-thing { min-width: 48px; min-height: 48px; }
.bt-rowpiece { padding: 0 2px; }
.bt-rowpic { display: inline-flex; align-items: center; gap: 3px; max-width: 150px; }
.bt-ones { display: inline-grid; grid-auto-flow: column; grid-template-rows: repeat(2, 20px); gap: 1px; }
.bt-nutrow { position: relative; display: inline-grid; gap: 1px; }
.bt-nutrow.bt-spaced { gap: 6px; }
.bt-nut { position: relative; display: inline-flex; }
.bt-nut .pl-badge { top: -8px; right: -8px; width: 20px; height: 20px; font-size: 12px; }
.bt-pile { position: relative; display: inline-flex; align-items: center; gap: 2px; }
.bt-pile-n { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 4px; font-size: 14px; font-weight: 700; color: #fff; background: #b07a45; border-radius: 10px; }
.bt-openbag { display: inline-flex; align-items: center; gap: 2px; }
.bt-popin, .bt-still { display: inline-flex; align-items: center; }
.bt-bowl { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; gap: 2px; width: 260px; min-height: 110px; align-self: center; padding: 4px; box-sizing: border-box; background: #f0d9b5; border: 4px solid #c98b3a; border-radius: 30px 30px 60px 60px; }
.bt-unit { width: 48px; height: 48px; }
.bt-unit.bt-five { width: 80px; }
.bt-bottom { display: flex; align-items: flex-end; justify-content: center; gap: 10px; min-height: 116px; }
.bt-plate-wrap { display: flex; align-items: flex-end; gap: 4px; }
.bt-plate { width: 150px; height: 112px; }
.bt-bottom[data-n="3"] .bt-plate { width: 130px; }
.bt-plate .bt-on { flex-direction: column; flex-wrap: nowrap; justify-content: flex-end; padding-bottom: 4px; }
.bt-plate .pl-spot svg { position: absolute; left: 0; bottom: 0; width: 100%; }
.bt-plate-bags, .bt-plate-row { display: flex; align-items: center; justify-content: center; gap: 2px; }
.bt-plate-row .bt-rowpic { transform: scale(0.8); }
.bt-korb { width: 104px; height: 88px; }
.bt-korb .pl-spot svg { position: absolute; left: 0; bottom: 0; width: 100%; }
.bt-korb .bt-on { align-items: flex-start; padding-top: 2px; }
.bt-korb > svg { position: absolute; left: 0; bottom: 0; width: 100%; }
.bt-korb-in { display: flex; flex-wrap: wrap; justify-content: center; gap: 2px; }
.bt-person { display: flex; align-items: flex-end; gap: 2px; }
.bt-fill-bag { display: grid; place-items: center; width: 130px; height: 130px; }
.bt-under { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px 16px; min-height: 48px; }
.bt-under:empty { min-height: 0; }
.bt-small .pl-big { min-height: 56px; padding: 8px 16px; font-size: 20px; }
.bt-purse-row { display: flex; align-items: flex-end; justify-content: center; gap: 18px; min-height: 120px; }
.bt-korb-full { display: inline-grid; grid-template-columns: repeat(6, 12px); gap: 1px; }
.bt-pile-big { max-width: 220px; }
`;
