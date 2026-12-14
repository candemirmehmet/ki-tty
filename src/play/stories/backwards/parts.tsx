import { motion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { AppleSvg, BasketSvg, CoinSvg, NoteSvg, Person, Piece, Spot, Txt, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { BowlIcon, GuetzliSvg, MarbleBagSvg, MarbleSvg, MoonSvg, PurseSvg, SchoolSvg, ShoeIcon, SunSvg, TinSvg } from "./art.tsx";
import type { Chain, Ev, SetId } from "./chain.ts";
import { T } from "./text.ts";
import { disp } from "./time.ts";

const POP = { type: "spring", stiffness: 320, damping: 14 } as const;

/** The show-me hand clicks here next (PracticeBar cannot carry the mark itself). */
export function Tap({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="bw-tap" data-guide={on ? "tap" : undefined}>
      {children}
    </span>
  );
}

/** One thing of a setting: a Guetzli, a coin, a marble, an apple. */
export function Item({ set, size = 16 }: { set: SetId; size?: number }) {
  if (set === 0) return <GuetzliSvg size={size} />;
  if (set === 1) return <CoinSvg size={size} />;
  if (set === 2) return <MarbleSvg size={size} />;
  return <AppleSvg size={size} />;
}

/**
 * A container of a setting with its number on a badge. `kind` colours the badge: a guess (hers or
 * KI-tty's, with cat ears) or a forward check.
 */
export function Holder({ set, badge, size, kind, faded = false }: { set: SetId; badge: ReactNode; size: number; kind?: "guess" | "kitty" | "ok"; faded?: boolean }) {
  const pic =
    set === 0 ? (
      <TinSvg size={size} />
    ) : set === 1 ? (
      <PurseSvg size={size} />
    ) : set === 2 ? (
      <MarbleBagSvg size={size} />
    ) : (
      <span className="bw-basket" style={{ width: size }}>
        <span className="bw-apples">
          <AppleSvg size={size * 0.28} />
          <AppleSvg size={size * 0.28} />
          <AppleSvg size={size * 0.28} />
        </span>
        <BasketSvg />
      </span>
    );
  return (
    <span className="bw-holder" data-faded={faded} style={{ width: size }}>
      {pic}
      <span className="bw-badge" data-kind={kind}>
        {kind === "kitty" && <span className="bw-ears" aria-hidden="true" />}
        {badge}
      </span>
    </span>
  );
}

/** Swiss money for an amount: notes of 20 and 10, coins of 5, 2 and 1 Franken. */
function money(n: number): number[] {
  const out: number[] = [];
  let r = n;
  for (const d of [20, 10, 5, 2, 1]) {
    while (r >= d) {
      out.push(d);
      r -= d;
    }
  }
  return out;
}

/** The pictures on a bundle: n things up to 12, the amount in real notes and coins, or one thing above 12. */
export function BundlePic({ set, n, double }: { set: SetId; n: number; double?: "in" | "out" }) {
  if (double) {
    return (
      <span className="bw-bpic">
        <Item set={set} size={20} />
        {double === "in" && <Item set={set} size={20} />}
      </span>
    );
  }
  if (set === 1)
    return (
      <span className="bw-bpic bw-money">
        {money(n).map((d, i) => (d >= 10 ? <NoteSvg key={i} value={d} width={44} /> : <CoinSvg key={i} value={d} size={24} />))}
      </span>
    );
  return (
    <span className="bw-bpic" data-many={n > 5}>
      {n > 12 ? <Item set={set} size={22} /> : Array.from({ length: n }, (_, i) => <Item key={i} set={set} size={14} />)}
    </span>
  );
}

export const caption = (ev: Ev): Bi => (ev.op === "double" ? T.capDouble : ev.op === "take" ? T.capTake(ev.who, ev.n) : T.capAdd(ev.who, ev.n));

/** A card of the day: the event in front, its object on the back. The flip is a turn, in calm mode a crossfade. */
function EventCard({
  i,
  ev,
  set,
  back,
  accepts,
  unmarked,
  guide,
  compact,
  face,
}: {
  i: number;
  ev: Ev;
  set: SetId;
  back: boolean;
  accepts: boolean;
  unmarked: boolean;
  guide: boolean;
  compact: boolean;
  face?: { front: ReactNode; back: ReactNode };
}) {
  const { calm } = useKitty();
  const front = (
    <>
      <Person who={ev.who} size={compact ? 34 : 44} />
      <span className="bw-evpic">{face?.front ?? <Item set={set} size={compact ? 22 : 28} />}</span>
      <span className="bw-cap">
        <Txt line={caption(ev)} />
      </span>
    </>
  );
  const rear = <span className="bw-evpic">{face?.back ?? <Item set={set} size={compact ? 30 : 38} />}</span>;
  return (
    <Spot id={`c${i}`} label={caption(ev)} accepts={accepts} unmarked={unmarked} guide={guide} className="bw-card">
      {calm ? (
        <span className="bw-flip">
          <motion.span className="bw-face" animate={{ opacity: back ? 0 : 1 }}>
            {front}
          </motion.span>
          <motion.span className="bw-face bw-back bw-back-calm" animate={{ opacity: back ? 1 : 0 }}>
            {rear}
          </motion.span>
        </span>
      ) : (
        <span className="bw-flip">
          <motion.span className="bw-turn" animate={{ rotateY: back ? 180 : 0 }} transition={{ duration: 0.4 }}>
            <span className="bw-face">{front}</span>
            <span className="bw-face bw-back">{rear}</span>
          </motion.span>
        </span>
      )}
    </Spot>
  );
}

/** A number on a chip or station that pops in; `delay` staggers a replay (none in calm mode). */
function Pop({ k, delay, children }: { k: string; delay: number; children: ReactNode }) {
  const { calm } = useKitty();
  return (
    <motion.span
      key={k}
      className="bw-pop"
      initial={calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
      animate={calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={calm ? undefined : { ...POP, delay }}
    >
      {children}
    </motion.span>
  );
}

export interface Trial {
  readonly values: readonly number[];
  readonly kitty: boolean;
}

export interface StripProps {
  readonly chain: Chain;
  /** The station the token stands on: 0 the morning, events.length the evening, between them the chips. */
  readonly pos: number;
  /** piece: hers to drag; locked: a piece for later; still: only a picture. */
  readonly token: "piece" | "locked" | "still";
  readonly tokenLabel: Bi;
  /** The card whose back panel is open: its back shows, and no card takes the token now. */
  readonly open?: number | null;
  /** The day played forward after the walk back: fronts, chips refilled from the left, a tick at the evening. */
  readonly forward?: boolean;
  /** A guess played forward (guess step only). */
  readonly trial?: Trial | null;
  readonly faces?: (i: number) => { front: ReactNode; back: ReactNode };
}

/**
 * The day from left to right: morning, cards with chips between them, evening. Every card left of the token
 * that is still front side up listens while the token is hers (to answer a wrong card with a line); only
 * the next one is marked.
 */
export function DayStrip({ chain, pos, token, tokenLabel, open = null, forward = false, trial = null, faces }: StripProps) {
  const { calm } = useKitty();
  const { set, events, values } = chain;
  const len = events.length;
  const compact = len >= 4;
  const st = compact ? 72 : 84;
  const chipTok = compact ? 50 : 58;
  const walking = token === "piece" && open === null;
  // While a card's panel is open the container is the big one in the panel: its old place stays empty, so a
  // drop on the card visibly lands instead of flying back.
  const away = open !== null && !forward;
  const lid = calm ? undefined : "bw-token";
  const step = calm ? 0 : forward ? 0.7 : 0.6;

  const tokenEl = (size: number) => {
    const pic = <Holder set={set} badge={values[pos]} size={size} kind={forward ? "ok" : undefined} />;
    if (token === "still")
      return (
        <motion.span layoutId={lid} className="bw-token bw-still">
          {pic}
        </motion.span>
      );
    return (
      <Piece id="token" label={tokenLabel} disabled={token === "locked"} wiggle={walking} guide={walking} layoutId={lid} className="bw-token">
        {pic}
      </Piece>
    );
  };

  // The morning listens (unmarked) while the token is hers, so a jump straight there gets its own line.
  const morning =
    pos === 0 ? (
      tokenEl(st)
    ) : (
      <Spot id="morning" label={T.morningLabel} accepts={walking} unmarked className="bw-mspot">
        {trial ? (
          <Holder set={set} size={st} kind={trial.kitty ? "kitty" : "guess"} badge={<Pop k={`m${trial.values[0]}${trial.kitty}`} delay={0}>{trial.values[0]}</Pop>} />
        ) : (
          <Holder set={set} size={st} badge="?" />
        )}
      </Spot>
    );

  const chip = (i: number) => {
    if (pos === i) return away ? null : <span className="bw-onchip">{tokenEl(chipTok)}</span>;
    const v = i > pos || forward ? values[i] : trial ? trial.values[i] : null;
    if (v === null) return null;
    const key = `${forward ? "f" : trial ? `t${trial.kitty}` : "w"}${i}${v}`;
    return (
      <Pop k={key} delay={forward || trial ? i * step : 0}>
        <span className={trial && i <= pos ? "bw-guessnum" : undefined}>{v}</span>
      </Pop>
    );
  };

  const items: ReactNode[] = [];
  events.forEach((ev, i) => {
    const flipped = !forward && (i >= pos || i === open);
    items.push(
      <EventCard
        key={`c${i}`}
        i={i}
        ev={ev}
        set={set}
        back={flipped}
        accepts={walking && i < pos}
        unmarked={i !== pos - 1}
        guide={walking && i === pos - 1}
        compact={compact}
        face={faces?.(i)}
      />,
    );
    if (i < len - 1)
      items.push(
        <div key={`h${i + 1}`} className="bw-chip" data-token={pos === i + 1}>
          {chip(i + 1)}
        </div>,
      );
  });

  return (
    <div className="bw-strip" data-size={compact ? "compact" : "normal"}>
      <div className="bw-station">
        <span className="bw-stlabel">
          <SunSvg /> <Txt line={T.morningLabel} />
        </span>
        {morning}
      </div>
      {items}
      <div className="bw-station">
        <span className="bw-stlabel">
          <MoonSvg /> <Txt line={T.eveningLabel} />
        </span>
        {pos === len ? (
          away ? (
            <span className="bw-ghost" style={{ width: st, height: Math.round(st * 0.8) }} />
          ) : (
            tokenEl(st)
          )
        ) : (
          <Holder set={set} size={st} badge={values[len]} faded={!forward} kind={forward ? "ok" : undefined} />
        )}
        {forward && (
          <Pop k="tick" delay={len * step}>
            <span className="bw-tick">✓</span>
          </Pop>
        )}
        {trial && (
          <Pop k={`b${trial.kitty}${trial.values[len]}`} delay={len * step}>
            <span className="bw-bubble" data-kind={trial.kitty ? "kitty" : "guess"}>
              {trial.values[len]}
            </span>
          </Pop>
        )}
      </div>
    </div>
  );
}

/**
 * The back of a flipped card: on the left the object (plate, tray, box or table) with the bundle that goes
 * into the container; on the right the container with the bundle that comes out. Two arrows between them.
 * The panel as a whole is the show-me target, so the hand never picks a direction for her; a tap on the panel
 * itself (outside the bundles and spots) says `help` and wiggles both bundles.
 */
export function BackPanel({
  help,
  obj,
  objLabel,
  box,
  boxLabel,
  inPic,
  inLabel,
  outPic,
  outLabel,
  tryChip,
}: {
  help: Bi;
  obj: ReactNode;
  objLabel: Bi;
  box: ReactNode;
  boxLabel: Bi;
  inPic: ReactNode;
  inLabel: Bi;
  outPic: ReactNode;
  outLabel: Bi;
  tryChip: { v: number; fwd: number } | null;
}) {
  const k = useKitty();
  const { calm } = k;
  const [ask, setAsk] = useState(false);
  return (
    <motion.div
      className="bw-panel"
      data-guide="tap"
      initial={calm ? { opacity: 0 } : { opacity: 0, y: -12 }}
      animate={calm ? { opacity: 1 } : { opacity: 1, y: 0 }}
      onClick={(e) => {
        if ((e.target as Element).closest(".pl-piece, .pl-spot")) return;
        setAsk(true);
        k.say(help);
      }}
    >
      <div className="bw-pcol">
        <Piece id="in" label={inLabel} wiggle={ask} className="bw-bundle">
          {inPic}
          <span className="bw-blabel">
            <span className="bw-bdir" aria-hidden="true">
              →
            </span>
            <Txt line={inLabel} />
          </span>
        </Piece>
        <Spot id="obj" label={objLabel} className="bw-obj">
          {obj}
        </Spot>
        <span className="bw-trybox">{tryChip && <span className="bw-try">{`${tryChip.v} → ${tryChip.fwd}`}</span>}</span>
      </div>
      <Arrows />
      <div className="bw-pcol">
        <Piece id="out" label={outLabel} wiggle={ask} className="bw-bundle">
          {outPic}
          <span className="bw-blabel">
            <span className="bw-bdir" aria-hidden="true">
              ←
            </span>
            <Txt line={outLabel} />
          </span>
        </Piece>
        <Spot id="box" label={boxLabel} className="bw-obj">
          {box}
        </Spot>
        <span className="bw-trybox" />
      </div>
    </motion.div>
  );
}

function Arrows() {
  return (
    <svg className="bw-arrows" width="70" height="90" viewBox="0 0 70 90" aria-hidden="true">
      <path d="M6 30 Q35 6 62 30" fill="none" stroke="#3b2f2f" strokeWidth="4" strokeLinecap="round" />
      <path d="M52 28 L62 30 L60 19" fill="none" stroke="#3b2f2f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M64 60 Q35 84 8 60" fill="none" stroke="#3b2f2f" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 62 L8 60 L10 71" fill="none" stroke="#3b2f2f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Tiles of the school morning, left to right: breakfast, breakfast, walk, walk. 10 minutes each. */
export const TILES = ["breakfast", "breakfast", "walk", "walk"] as const;
/** The time at clock position p: 0 is the first breakfast tile (7:20), 4 the school (8:00). */
export const clockTime = (p: number) => 440 + p * 10;

/**
 * The get-up board: the Aufstehen card, four 10-minute tiles, the school. The clock card walks back below the
 * tiles, one column at a time. While it is hers, every tile it has not passed listens; only the next is marked.
 */
export function TimeStrip({ p, active, ready, checked }: { p: number; active: boolean; ready: boolean; checked: boolean }) {
  const { calm } = useKitty();
  const t = clockTime(p);
  const step = calm ? 0 : 0.6;
  return (
    <div className="bw-time">
      <span className="bw-tlabel" style={{ gridColumn: 1 }}>
        <Txt line={T.getUpLabel} />
      </span>
      <span className="bw-tlabel" style={{ gridColumn: "2 / 4" }}>
        <Txt line={T.blockBreakfast} />
      </span>
      <span className="bw-tlabel" style={{ gridColumn: "4 / 6" }}>
        <Txt line={T.blockWalk} />
      </span>
      <span className="bw-tlabel" style={{ gridColumn: 6 }}>
        <Txt line={T.schoolLabel} />
      </span>
      {/* Listens (unmarked) while the clock is hers, so a jump straight here gets its own line. */}
      <Spot id="up" label={T.getUpLabel} accepts={active} unmarked className="bw-up" style={{ gridColumn: 1 }}>
        {p === 0 ? (
          <Pop k="up" delay={0}>
            {disp(440)}
          </Pop>
        ) : (
          "?"
        )}
      </Spot>
      {TILES.map((kind, j) => (
        <Spot
          key={j}
          id={`t${j}`}
          label={T.tileLabel(kind)}
          accepts={active && j < p}
          unmarked={j !== p - 1}
          guide={active && j === p - 1}
          className="bw-tile"
          style={{ gridColumn: j + 2 }}
        >
          <span data-kind={kind} data-passed={j >= p}>
            {kind === "walk" ? <ShoeIcon /> : <BowlIcon />}
          </span>
        </Spot>
      ))}
      <div className="bw-school" style={{ gridColumn: 6 }}>
        <SchoolSvg size={96} />
      </div>
      <div className="bw-clockslot" style={{ gridColumn: p === 4 ? 6 : p + 2 }}>
        <Piece
          id="clock"
          label={T.clockLabel(t)}
          disabled={!ready || !active}
          wiggle={active}
          guide={active}
          layoutId={calm ? undefined : "bw-clock"}
          className="bw-clock"
        >
          {disp(t)}
        </Piece>
      </div>
      {checked && (
        <>
          <span className="bw-tchip" data-at="start" style={{ gridColumn: 2 }}>
            <Pop k="c1" delay={0}>
              {disp(440)}
            </Pop>
          </span>
          <span className="bw-tchip" data-at="start" style={{ gridColumn: 4 }}>
            <Pop k="c2" delay={step}>
              {disp(460)}
            </Pop>
          </span>
          <span className="bw-tchip" style={{ gridColumn: 6 }}>
            <Pop k="c3" delay={step * 2}>
              {disp(480)} ✓
            </Pop>
          </span>
        </>
      )}
    </div>
  );
}

/** The story's CSS, once per screen. */
export function BackwardsLook() {
  return (
    <style href="ki-tty-backwards" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.bw-strip { --bw-st: 96px; --bw-card: 104px; --bw-cardh: 140px; --bw-chip: 44px; --bw-gap: 10px; display: flex; align-items: center; justify-content: center; gap: var(--bw-gap); }
.bw-strip[data-size="compact"] { --bw-st: 84px; --bw-card: 80px; --bw-cardh: 132px; --bw-chip: 32px; --bw-gap: 8px; }
.pl-spot.bw-mspot { display: inline-flex; justify-content: center; border-radius: 16px; }
.bw-ghost { display: block; box-sizing: border-box; border: 3px dashed #c9cde8; border-radius: 16px; }
.bw-station { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; width: var(--bw-st); min-height: 110px; }
.bw-stlabel { display: inline-flex; align-items: center; gap: 3px; font-size: 15px; font-weight: 700; }
.bw-holder { position: relative; display: inline-flex; justify-content: center; }
.bw-holder[data-faded="true"] { opacity: 0.5; }
.bw-badge { position: absolute; left: 50%; top: 62%; transform: translate(-50%, -50%); min-width: 34px; height: 34px; padding: 0 5px; box-sizing: border-box; display: grid; place-items: center; font-size: 19px; font-weight: 800; color: #3b2f2f; background: #fff; border: 3px solid #3b2f2f; border-radius: 999px; }
.bw-badge[data-kind="guess"], .bw-badge[data-kind="kitty"] { color: #fff; background: #8a5cd6; border-color: #5b3a99; }
.bw-badge[data-kind="ok"] { background: #e7f8e1; border-color: #4a9a3a; }
.bw-ears { position: absolute; top: -9px; left: 50%; width: 26px; height: 10px; transform: translateX(-50%); background: linear-gradient(135deg, transparent 50%, #5b3a99 50%) left / 10px 10px no-repeat, linear-gradient(225deg, transparent 50%, #5b3a99 50%) right / 10px 10px no-repeat; }
.bw-basket { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
.bw-apples { display: flex; margin-bottom: -8px; }
.bw-token { display: inline-flex; padding: 2px; border-radius: 16px; background: transparent; }
.bw-chip { position: relative; display: grid; place-items: center; flex: none; width: var(--bw-chip); height: var(--bw-chip); font-size: 18px; font-weight: 800; background: #fff; border: 3px solid #c9cde8; border-radius: 50%; }
.bw-chip[data-token="true"] { z-index: 2; border-style: dashed; }
.bw-onchip { position: absolute; left: 50%; top: 50%; z-index: 2; transform: translate(-50%, -50%); }
.bw-guessnum { color: #5b3a99; }
.pl-spot.bw-card { flex: none; width: var(--bw-card); height: var(--bw-cardh); padding: 0; background: transparent; border: none; perspective: 600px; }
.bw-flip { position: relative; display: block; width: 100%; height: 100%; }
.bw-turn { position: absolute; inset: 0; display: block; transform-style: preserve-3d; }
.bw-face { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 4px; box-sizing: border-box; background: #fff; border: 3px solid #d99a55; border-radius: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.bw-back { transform: rotateY(180deg); background: #eef0ff; border-color: #8f9bd9; }
.bw-back-calm { transform: none; }
.bw-evpic { display: flex; align-items: center; justify-content: center; gap: 2px; min-height: 30px; }
.bw-cap { font-size: 15px; font-weight: 700; line-height: 1.15; text-align: center; }
.bw-strip[data-size="compact"] .bw-cap { font-size: 14px; }
.bw-pop { display: inline-flex; align-items: center; }
.bw-tick { position: absolute; right: -6px; top: 22px; display: grid; place-items: center; width: 30px; height: 30px; font-size: 20px; font-weight: 800; color: #fff; background: #4a9a3a; border-radius: 50%; }
.bw-bubble { position: absolute; left: -26px; top: 18px; display: grid; place-items: center; min-width: 38px; height: 34px; padding: 0 6px; box-sizing: border-box; font-size: 18px; font-weight: 800; color: #fff; background: #8a5cd6; border-radius: 14px 14px 14px 2px; }
.bw-work { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 10px; min-height: 40px; }
.bw-trail { display: flex; gap: 10px; }
.bw-rec { display: inline-flex; align-items: center; gap: 4px; padding: 4px 12px; font-size: 17px; font-weight: 700; color: #5b3a99; background: #f1ecfb; border-radius: 999px; }
.bw-panel { display: grid; grid-template-columns: 1fr 70px 1fr; align-items: center; gap: 6px; width: min(560px, 100%); padding: 8px 12px; box-sizing: border-box; background: #f7f3ff; border: 3px solid #c9bdf0; border-radius: 20px; }
.bw-pcol { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bw-bundle { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; min-width: 96px; min-height: 56px; padding: 4px 10px; background: #fff7e6; border: 3px solid #d99a55; border-radius: 16px; }
.bw-bpic { display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; max-width: 96px; }
.bw-blabel { display: inline-flex; align-items: center; gap: 4px; font-size: 16px; font-weight: 700; }
.bw-bdir { font-size: 20px; font-weight: 800; color: #3b2f2f; }
.bw-money { align-items: center; gap: 2px; max-width: 110px; }
.pl-spot.bw-obj { display: grid; place-items: center; min-width: 130px; min-height: 72px; padding: 4px 8px; background: #fff; border: 2px solid #e2e4f3; border-radius: 16px; }
.bw-plate { display: inline-flex; flex-direction: column; align-items: center; width: 120px; }
.bw-plate .pl-pile { margin-bottom: -18px; position: relative; z-index: 1; }
.bw-mini { display: flex; flex-wrap: wrap; justify-content: center; gap: 1px; max-width: 64px; }
.bw-plate .bw-mini { position: relative; z-index: 1; margin-bottom: -10px; }
.bw-trybox { min-height: 28px; }
.bw-try { display: inline-block; padding: 2px 12px; font-size: 17px; font-weight: 700; color: #8a5a00; background: #fff1b8; border-radius: 999px; }
.bw-still-panel { display: flex; align-items: flex-end; justify-content: center; gap: 40px; padding: 8px 20px; background: #f7f3ff; border-radius: 20px; }
.bw-cupcol { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; }
.bw-top { display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 4px; }
.bw-top .bw-set { margin-bottom: 0; }
.bw-tip { padding: 2px 12px; font-size: 17px; font-weight: 700; color: #3b2f2f; background: #fff; border: 2px solid #c9cde8; border-radius: 999px; }
.bw-calc { padding: 6px 18px; font-size: 26px; font-weight: 800; background: #fff; border: 3px solid #3b2f2f; border-radius: 14px; }
.bw-ideas { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.bw-idea { display: flex; align-items: center; gap: 12px; }
.bw-idea > span:first-child { min-width: 110px; font-size: 18px; font-weight: 700; text-align: right; }
.bw-set { align-self: center; margin-bottom: 4px; font-size: 20px; font-weight: 800; }
.bw-time { display: grid; grid-template-columns: 96px 80px 80px 80px 80px 110px; column-gap: 10px; row-gap: 4px; align-items: center; justify-items: center; justify-content: center; }
.bw-tlabel { font-size: 15px; font-weight: 700; text-align: center; }
.pl-spot.bw-up { display: grid; place-items: center; width: 96px; height: 96px; font-size: 26px; font-weight: 800; background: #fff; border: 3px solid #d99a55; border-radius: 16px; }
.pl-spot.bw-tile { width: 80px; height: 80px; background: #fff; border: 3px solid #c9cde8; border-radius: 12px; }
.bw-tile [data-kind="breakfast"] { display: grid; place-items: center; }
.bw-tile [data-kind="walk"] { display: grid; place-items: center; }
.bw-tile [data-passed="true"] { opacity: 0.45; }
.pl-spot.bw-tile:has([data-passed="true"]) { background: #eef0ff; }
.bw-school { display: grid; place-items: center; }
.bw-clockslot { min-height: 60px; display: grid; place-items: center; }
.bw-clock { display: grid; place-items: center; width: 72px; height: 56px; font-size: 22px; font-weight: 800; background: #fff; border: 3px solid #3b2f2f; border-radius: 12px; }
.bw-tchip { padding: 2px 10px; font-size: 17px; font-weight: 700; color: #2f6b24; background: #e7f8e1; border-radius: 999px; }
.bw-tchip[data-at="start"] { justify-self: start; transform: translateX(-50%); }
.bw-tap { display: inline-flex; }
`;
