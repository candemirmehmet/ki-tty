import { AnimatePresence, motion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import { Decision, Person, Piece, Spot, Txt, nudgeWatch, sfx, useKitty, useWatching } from "../../kit/index.ts";
import type { Who } from "../../kit/index.ts";
import { CrankSvg, MachineSvg, NumberBall } from "./art.tsx";
import { apply, fitsRow, ruleKey } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";
import { T } from "./text.ts";

const POP = { type: "spring", stiffness: 320, damping: 14 } as const;

/** A card checked in the table; `who` puts a small face on it (the person who suggested it). */
export interface Col {
  readonly rule: Rule;
  readonly who?: Who;
}
export type Slot = Col | null;

/** What she last took: a ball or a card. The kit keeps the held piece to itself, so the Board notes it. */
export type Holding = "ball" | "card" | null;

/** The show-me hand clicks here next (for the kit's PracticeBar, which cannot carry the mark). */
export function Tap({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="machine-tap" data-guide={on ? "tap" : undefined}>
      {children}
    </span>
  );
}

/** A small bubble on a card: what the card makes of the number `n`. No timer: the story removes it. */
function PreviewChip({ value }: { value: number }) {
  const { calm } = useKitty();
  return (
    <motion.span
      className="machine-chip"
      aria-hidden="true"
      initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: calm ? 0 : 0.3 } }}
      transition={calm ? { duration: 0 } : POP}
    >
      {value}
    </motion.span>
  );
}

export type CardSize = "card" | "narrow" | "plate" | "mini";

/** The face of a rule card: "plus 3", "mal 2". */
export function RuleCard({ rule, who, size = "card", chip = null }: { rule: Rule; who?: Who; size?: CardSize; chip?: number | null }) {
  return (
    <span className="machine-card" data-size={size}>
      {who && (
        <span className="machine-face">
          <Person who={who} size={20} />
        </span>
      )}
      <Txt line={T.ruleName(rule)} />
      <AnimatePresence>{chip !== null && <PreviewChip key={chip} value={apply(rule, chip)} />}</AnimatePresence>
    </span>
  );
}

/** A rule card she can drag (from the tray, or from a Vielleicht slot). */
export function CardPiece({
  id,
  col,
  size = "card",
  disabled = false,
  chip = null,
}: {
  id: string;
  col: Col;
  size?: CardSize;
  disabled?: boolean;
  chip?: number | null;
}) {
  return (
    <Piece id={id} label={T.ruleName(col.rule)} disabled={disabled} className="machine-card-piece">
      <RuleCard rule={col.rule} who={col.who} size={size} chip={chip} />
    </Piece>
  );
}

/**
 * The cards on offer, in a 2 x 2 grid under the machine. A card `away` (on the plate or a slot) leaves a gap.
 * Picking a card is her decision: the hand rings the tray as a whole, never one card.
 */
export function CardTray({ rules, away, disabled = false }: { rules: readonly Rule[]; away: readonly Rule[]; disabled?: boolean }) {
  return (
    <Decision className="machine-tray">
      {rules.map((r) =>
        away.some((a) => ruleKey(a) === ruleKey(r)) ? (
          <span key={ruleKey(r)} className="machine-gap" />
        ) : (
          <CardPiece key={ruleKey(r)} id={`card:${ruleKey(r)}`} col={{ rule: r }} disabled={disabled} />
        ),
      )}
    </Decision>
  );
}

/**
 * The Vielleicht slots under the table. "open": empty slots take a card. "pieces": the cards can be dragged
 * (to the plate), so the slots are her decision; the switch to it comes with the crank, where focus moves anyway.
 * "still": the cards only show. `gone` is the slot whose card sits on the plate now.
 */
export function MaybeSlots({
  slots,
  mode,
  gone = null,
  chip = null,
  narrow = false,
}: {
  slots: readonly Slot[];
  mode: "open" | "pieces" | "still";
  gone?: number | null;
  chip?: number | null;
  narrow?: boolean;
}) {
  const size: CardSize = narrow ? "narrow" : "card";
  const cls = narrow ? "machine-slots machine-slots-narrow" : "machine-slots";
  const items = slots.map((s, i) => {
    const card = s && gone !== i ? s : null;
    if (card === null && mode === "open")
      return (
        <Spot key={i} id={`maybe:${i}`} label={T.maybe} className="machine-slot">
          <SlotLabel />
        </Spot>
      );
    return (
      <div key={i} className="machine-slot" data-full={card !== null}>
        {card === null ? (
          <SlotLabel />
        ) : mode === "pieces" ? (
          <CardPiece id={`slot:${i}`} col={card} size={size} chip={chip} />
        ) : (
          <RuleCard rule={card.rule} who={card.who} size={size} chip={chip} />
        )}
      </div>
    );
  });
  return mode === "pieces" ? <Decision className={cls}>{items}</Decision> : <div className={cls}>{items}</div>;
}

function SlotLabel() {
  return (
    <span className="machine-slot-label">
      <Txt line={T.maybe} />
    </span>
  );
}

/** The in/out table, with one column per card being checked: its value and a tick or a cross. */
export function IoTable({ rows, cols, flash = null }: { rows: readonly Row[]; cols: readonly Col[]; flash?: number | null }) {
  const { calm } = useKitty();
  const grid = { gridTemplateColumns: `50px 50px${cols.length ? ` repeat(${cols.length}, minmax(0, 1fr))` : ""}` };
  return (
    <div className="machine-table" aria-live="polite">
      <div className="machine-tr machine-th" style={grid}>
        <span>
          <Txt line={T.colIn} />
        </span>
        <span>
          <Txt line={T.colOut} />
        </span>
        {cols.map((c) => (
          <span key={ruleKey(c.rule)}>
            <RuleCard rule={c.rule} size="mini" />
          </span>
        ))}
      </div>
      {rows.map((row) => (
        <motion.div
          key={row.x}
          className="machine-tr"
          data-flash={flash === row.x ? (calm ? "calm" : "on") : undefined}
          style={grid}
          initial={calm ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={calm ? { opacity: 1 } : { opacity: 1, x: 0 }}
          transition={calm ? undefined : POP}
        >
          <span className="machine-in">{row.x}</span>
          <span className="machine-out">{row.y}</span>
          {cols.map((c) => {
            const ok = fitsRow(c.rule, row);
            return (
              <span key={ruleKey(c.rule)} className="machine-check" data-ok={ok}>
                {apply(c.rule, row.x)} <b aria-hidden="true">{ok ? "✓" : "✗"}</b>
              </span>
            );
          })}
        </motion.div>
      ))}
    </div>
  );
}

/** The ball rack: a dispenser, so a fed ball stays in its place. */
export function BallRack({ from, to, two = false, disabled = false, guide = null }: { from: number; to: number; two?: boolean; disabled?: boolean; guide?: number | null }) {
  return (
    <div className="machine-rack" data-two={two}>
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((n) => (
        <Piece key={n} id={`ball:${n}`} label={T.ballLabel(n)} disabled={disabled} guide={guide === n} className="machine-ball">
          <NumberBall n={n} size={46} />
        </Piece>
      ))}
    </div>
  );
}

/** The output ball rolls out of the chute (calm: it fades in). Give it a new key for every turn. */
export function OutBall({ n, glow = false }: { n: number; glow?: boolean }) {
  const { calm } = useKitty();
  return (
    <motion.span
      className="machine-out-ball"
      data-glow={glow}
      initial={calm ? { opacity: 0 } : { x: -80, rotate: -300, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { x: 0, rotate: 0, opacity: 1 }}
      transition={calm ? undefined : { type: "spring", stiffness: 140, damping: 16 }}
    >
      <NumberBall n={n} size={44} />
    </motion.span>
  );
}

/** The backward round's ball in the chute: the number that came out. */
export function TargetBall({ n }: { n: number }) {
  return (
    <span className="machine-target">
      <small>
        <Txt line={T.target} />
      </small>
      <NumberBall n={n} size={44} />
    </span>
  );
}

export type CrankState = "ready" | "notyet";

/**
 * The crank, a round button. Ready: data-pop, still during a show (nudge), spins one turn per `spin`
 * (calm: no spin). Not yet: drawn as a locked Piece, so a tap reads the help and shows the hand like any
 * locked piece (the kit offers no other way to do that for a story's own button).
 */
function Crank({ state, guide, spin, onTurn }: { state: CrankState; guide: boolean; spin: number; onTurn: () => void }) {
  const { calm } = useKitty();
  const watching = useWatching();
  const art = (
    <motion.span className="machine-crank-art" animate={{ rotate: calm ? 0 : spin * 360 }} transition={calm ? { duration: 0 } : { duration: 0.7, ease: "easeInOut" }}>
      <CrankSvg size={56} />
    </motion.span>
  );
  const caption = (
    <small className="machine-crank-label" aria-hidden="true">
      <Txt line={T.crankShort} />
    </small>
  );
  if (state === "notyet")
    return (
      <>
        <Piece id="crank" label={T.crank} disabled className="machine-crank">
          {art}
        </Piece>
        {caption}
      </>
    );
  return (
    <>
      <CrankButton watching={watching} guide={guide} onTurn={onTurn}>
        {art}
      </CrankButton>
      {caption}
    </>
  );
}

function CrankButton({ watching, guide, onTurn, children }: { watching: boolean; guide: boolean; onTurn: () => void; children: ReactNode }) {
  const { lang } = useKitty();
  return (
    <button
      type="button"
      className="machine-crank"
      data-pop=""
      data-guide={guide && !watching ? "tap" : undefined}
      aria-disabled={watching}
      aria-label={T.crank[lang]}
      onClick={() => {
        if (watching) {
          nudgeWatch();
          return;
        }
        sfx.tap();
        onTurn();
      }}
    >
      {children}
    </button>
  );
}

export interface MachineProps {
  /** The card on the label plate, or null for "?". */
  readonly plate: Rule | null;
  readonly plateChip?: number | null;
  /** The plate takes a card now. */
  readonly plateOpen?: boolean;
  /** She holds a ball: the plate still listens (to say what to do) but shows no ring. */
  readonly plateUnmarked?: boolean;
  readonly plateGuide?: boolean;
  /** The ball in the funnel (shown, never a Piece). */
  readonly funnel: number | null;
  /** The funnel takes a ball now; while it holds one it still listens, unmarked, to say funnelFull. */
  readonly funnelOpen?: boolean;
  /** She holds a card: the funnel still listens but shows no ring. */
  readonly funnelUnmarked?: boolean;
  readonly funnelGuide?: boolean;
  readonly crank?: CrankState;
  readonly crankGuide?: boolean;
  readonly spin?: number;
  readonly onCrank?: () => void;
  /** Blank test balls on the body: how many are left. */
  readonly tests?: number | null;
  readonly chute?: ReactNode;
  /** Only a picture (title and idea cards): no spots, no crank button, no PickPlace needed. */
  readonly still?: boolean;
}

/** Papa's machine with its parts in place: funnel, plate, crank, test balls, chute. */
export function Machine({
  plate,
  plateChip = null,
  plateOpen = false,
  plateUnmarked = false,
  plateGuide = false,
  funnel,
  funnelOpen = false,
  funnelUnmarked = false,
  funnelGuide = false,
  crank = "notyet",
  crankGuide = false,
  spin = 0,
  onCrank = () => {},
  tests = null,
  chute = null,
  still = false,
}: MachineProps) {
  const { calm } = useKitty();
  const ball = (
    <AnimatePresence>
      {funnel !== null && (
        <motion.span
          key={funnel}
          className="machine-funnel-ball"
          initial={calm ? { opacity: 0 } : { y: -24, opacity: 0 }}
          animate={calm ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={calm ? { opacity: 0, transition: { duration: 0 } } : { y: 30, scale: 0.4, opacity: 0 }}
        >
          <NumberBall n={funnel} size={40} />
        </motion.span>
      )}
    </AnimatePresence>
  );
  const face = plate ? <RuleCard rule={plate} size="plate" chip={plateChip} /> : <span className="machine-q">?</span>;
  return (
    <div className="machine-box" data-still={still}>
      <MachineSvg />
      {still ? (
        <>
          <span className="machine-funnel">{ball}</span>
          <span className="machine-plate">{face}</span>
          <span className="machine-crank machine-crank-still">
            <CrankSvg size={56} />
          </span>
        </>
      ) : (
        <>
          <Spot id="funnel" label={T.funnel} accepts={funnelOpen} unmarked={funnel !== null || funnelUnmarked} guide={funnelGuide} className="machine-funnel">
            {ball}
          </Spot>
          <Spot id="plate" label={T.plate} accepts={plateOpen} unmarked={plateUnmarked} guide={plateGuide} className="machine-plate">
            {face}
          </Spot>
          <Crank state={crank} guide={crankGuide} spin={spin} onTurn={onCrank} />
        </>
      )}
      {tests !== null && <TestTray left={tests} still={still} />}
      <span className="machine-chute">{chute}</span>
    </div>
  );
}

/**
 * The blank test balls on the machine's body; a spent one shrinks away (calm: fades). Drawn as a locked
 * Piece, so a tap answers like any "not yet" piece: the step's help, then the hand from a numbered ball.
 */
function TestTray({ left, still }: { left: number; still: boolean }) {
  const { calm, lang } = useKitty();
  const label = { de: `${T.testBalls.de}: ${left}`, tr: `${T.testBalls.tr}: ${left}` };
  const body = (
    <>
      <small>
        <Txt line={T.testBalls} />
      </small>
      <span className="machine-tests-row">
        <AnimatePresence>
          {Array.from({ length: left }, (_, i) => (
            <motion.span key={i} exit={calm ? { opacity: 0, transition: { duration: 0.2 } } : { scale: 0, opacity: 0 }}>
              <NumberBall blank size={36} />
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </>
  );
  if (still)
    return (
      <span className="machine-tests" role="img" aria-label={label[lang]}>
        {body}
      </span>
    );
  return (
    <Piece id="tests" label={label} disabled className="machine-tests">
      {body}
    </Piece>
  );
}

/** The story's layout: machine top left, table top right, tray under the machine, slots under the table, rack at the bottom. */
export function Board({
  machine,
  people,
  table,
  under,
  slots,
  bottom,
  dim = false,
  onHold,
}: {
  machine: ReactNode;
  people?: readonly Who[];
  table: ReactNode;
  under?: ReactNode;
  slots?: ReactNode;
  bottom?: ReactNode;
  dim?: boolean;
  /** Told what she takes (cards sit in the tray and the slots, balls in the rack), before the kit's click runs. */
  onHold?: (h: Holding) => void;
}) {
  const take = (h: Holding) =>
    onHold
      ? {
          onPointerDownCapture: () => onHold(h),
          onKeyDownCapture: (e: KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") onHold(h);
          },
        }
      : {};
  return (
    <div className="machine-board" data-dim={dim}>
      <div className="machine-a">{machine}</div>
      <div className="machine-p">
        {people?.map((w) => (
          <Person key={w} who={w} size={48} />
        ))}
      </div>
      <div className="machine-t" {...take("card")}>
        {table}
        {slots}
      </div>
      <div className="machine-u" {...take("card")}>
        {under}
      </div>
      <div className="machine-b" {...take("ball")}>
        {bottom}
      </div>
    </div>
  );
}

/** The story's CSS, once per screen. */
export function MachineLook() {
  return (
    <style href="ki-tty-machine" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.machine-board { display: grid; grid-template-columns: 230px auto 300px; grid-template-areas: "a p t" "u p t" "b b b"; column-gap: 14px; row-gap: 10px; justify-content: center; align-items: start; }
.machine-board[data-dim="true"] .machine-a, .machine-board[data-dim="true"] .machine-t, .machine-board[data-dim="true"] .machine-b { opacity: 0.6; }
.machine-a { grid-area: a; }
.machine-p { grid-area: p; display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 60px; }
.machine-t { grid-area: t; display: flex; flex-direction: column; gap: 10px; }
.machine-u { grid-area: u; }
.machine-b { grid-area: b; display: flex; justify-content: center; }
.machine-box { position: relative; width: 230px; height: 270px; }
.machine-svg { position: absolute; inset: 0; }
.pl-spot.machine-funnel, .machine-funnel { position: absolute; left: 79px; top: 0; width: 72px; height: 58px; display: grid; place-items: center; border-radius: 18px; }
.machine-funnel-ball { display: grid; place-items: center; }
.pl-spot.machine-plate, .machine-plate { position: absolute; left: 10px; top: 78px; width: 150px; height: 52px; display: grid; place-items: center; background: #fffdf6; border: 4px solid #9c6a35; border-radius: 12px; box-sizing: border-box; }
.machine-q { font-size: 34px; font-weight: 800; color: #6c7bd9; }
.machine-box .machine-crank { position: absolute; left: 164px; top: 70px; width: 64px; height: 64px; min-width: 64px; min-height: 64px; display: grid; place-items: center; padding: 0; background: #fff7e6; border: 3px solid #9c6a35; border-radius: 50%; cursor: pointer; box-shadow: 0 4px 0 #0002; }
.machine-crank[aria-disabled="true"] { opacity: 0.55; cursor: default; }
.machine-crank-still { cursor: default; }
.machine-crank-art { display: grid; place-items: center; }
.machine-box .machine-tests { position: absolute; left: 12px; top: 140px; width: 150px; min-height: 48px; padding: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; border-radius: 12px; }
.pl-piece.machine-tests[aria-disabled="true"] { opacity: 1; }
.machine-tests small, .machine-target small { font-size: 15px; font-weight: 700; color: #5b3d1c; }
.machine-crank-label { position: absolute; left: 164px; top: 136px; width: 64px; text-align: center; font-size: 15px; font-weight: 700; color: #5b3d1c; pointer-events: none; }
.machine-tests-row { display: flex; gap: 6px; min-height: 36px; }
.machine-chute { position: absolute; left: 6px; right: 4px; top: 218px; height: 50px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 8px; padding-right: 6px; }
.machine-out-ball { display: inline-grid; border-radius: 50%; }
.machine-out-ball[data-glow="true"] { box-shadow: 0 0 0 4px #ffe58a, 0 0 16px 4px #ffd23f; }
.machine-target { display: flex; align-items: center; gap: 4px; }
.machine-card { position: relative; display: inline-grid; place-items: center; box-sizing: border-box; width: 112px; height: 52px; padding: 0 6px; font-size: 20px; font-weight: 700; line-height: 1.1; text-align: center; color: #3d4aa8; background: #fff; border: 3px solid #6c7bd9; border-radius: 12px; overflow-wrap: anywhere; hyphens: auto; }
.machine-card[data-size="narrow"] { width: 88px; font-size: 14px; }
.machine-card[data-size="plate"] { width: 138px; height: 40px; border: 0; font-size: 20px; }
.machine-card[data-size="mini"] { width: 100%; height: auto; min-height: 34px; padding: 1px 2px; font-size: 12px; border-width: 2px; border-radius: 8px; word-break: break-word; }
.machine-face { position: absolute; left: -10px; top: -14px; }
.machine-chip { position: absolute; right: -12px; top: -14px; display: grid; place-items: center; min-width: 28px; height: 28px; padding: 0 4px; font-size: 16px; color: #fff; background: #6c7bd9; border-radius: 14px; z-index: 2; }
.machine-tray { display: grid; grid-template-columns: repeat(2, 112px); gap: 6px; justify-content: center; }
.machine-gap { width: 112px; height: 52px; border: 3px dashed #0000001a; border-radius: 12px; box-sizing: border-box; }
.machine-slots { display: flex; justify-content: center; gap: 8px; }
.pl-spot.machine-slot, .machine-slot { position: relative; display: grid; place-items: center; width: 130px; height: 60px; background: #f4f5ff; border: 3px dashed #b9bff0; border-radius: 14px; box-sizing: border-box; }
.machine-slots-narrow .machine-slot { width: 96px; }
.machine-slot[data-full="true"] { border-style: solid; background: #fff; }
.machine-slot-label { font-size: 15px; font-weight: 700; color: #8a90c4; }
.machine-slot[data-full="true"] .machine-slot-label { display: none; }
.machine-table { width: 300px; background: #fff; border: 3px solid #c9cde8; border-radius: 14px; overflow: hidden; font-size: 18px; font-weight: 700; }
.machine-tr { display: grid; align-items: center; min-height: 30px; border-top: 2px solid #eef0ff; }
.machine-tr > span { display: grid; place-items: center; padding: 1px 2px; text-align: center; }
.machine-th { min-height: 40px; background: #eef0ff; border-top: 0; font-size: 15px; }
.machine-tr[data-flash="on"] { animation: machine-flash 0.6s ease-in-out 3; }
.machine-tr[data-flash], .machine-tr[data-flash="calm"] { outline: 3px solid #ffc93c; outline-offset: -3px; }
@keyframes machine-flash { 50% { background: #fff1b8; } }
.machine-out { color: #a8503c; }
.machine-check { font-size: 16px; }
.machine-check b { font-size: 18px; }
.machine-check[data-ok="true"] b { color: #2f9e5b; }
.machine-check[data-ok="false"] { color: #c0392b; }
.machine-rack { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 640px; }
.machine-rack[data-two="true"] { display: grid; grid-template-columns: repeat(10, 48px); gap: 4px 6px; }
.pl-piece.machine-ball { width: 52px; height: 52px; border-radius: 50%; }
.machine-rack[data-two="true"] .pl-piece.machine-ball { width: 48px; height: 48px; min-width: 48px; min-height: 48px; padding: 0; }
.machine-tray-space { height: 110px; }
.pl-piece.machine-card-piece { padding: 0; border-radius: 12px; }
.pl-piece.machine-card-piece[aria-disabled="true"] .machine-card { border-color: #c9cde8; color: #8a90c4; }
.machine-tap { display: inline-flex; }
.machine-idea { display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap; }
`;
