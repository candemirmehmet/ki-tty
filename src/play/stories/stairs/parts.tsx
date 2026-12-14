import { motion } from "motion/react";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, CountBadge, Person, Txt, useKitty } from "../../kit/index.ts";
import { CardSvg, HopCardSvg, JumpCardSvg } from "./art.tsx";
import { keyOf, last, sum } from "./routes.ts";
import type { Card, Route, Rule } from "./routes.ts";
import { T } from "./text.ts";

/** A route pinned on a wall; `fly` is the layoutId it flew in with from the route row. */
export interface Pin {
  readonly r: Route;
  readonly fly?: string;
}
export const pinsOf = (rs: readonly Route[]): Pin[] => rs.map((r) => ({ r }));

const CARD_PX = { row: 40, chip: 32, mini: 18 } as const;
export type StripSize = keyof typeof CARD_PX;

/** The wall width for n steps: n mini cards, a 2 px gap between them, 4 px padding each side. */
export const wallWidth = (n: number) => Math.max(78, 20 * n + 6);

/** One route as a strip of cards. `bold` gives the last card a thick outline. */
export function RouteStrip({
  route,
  size,
  glow = false,
  badge,
  layoutId,
  bold = false,
  delay,
}: {
  route: Route;
  size: StripSize;
  glow?: boolean;
  badge?: number;
  layoutId?: string;
  bold?: boolean;
  delay?: number;
}) {
  const { lang, calm } = useKitty();
  return (
    <motion.div
      layoutId={calm ? undefined : layoutId}
      layout={calm ? false : "position"}
      className={`stairs-strip${glow ? " stairs-glow" : ""}`}
      data-size={size}
      role="img"
      aria-label={T.routeAria(route)[lang]}
      initial={delay === undefined ? false : calm ? { opacity: 0 } : { opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={delay === undefined ? undefined : { delay: calm ? 0 : delay, duration: 0.3 }}
    >
      {route.map((c, i) => (
        <span key={i} className="stairs-card" data-bold={bold && i === route.length - 1}>
          <CardSvg c={c} size={CARD_PX[size]} />
        </span>
      ))}
      {badge !== undefined && <CountBadge n={badge} />}
    </motion.div>
  );
}

/** The cards she has added so far, under the stair. Nothing is dropped here. */
export function RouteRow({ route, fly }: { route: Route; fly: string }) {
  return (
    <div className="stairs-row">
      {route.length > 0 && <RouteStrip route={route} size="row" layoutId={fly} />}
    </div>
  );
}

/** One wall: its title, a count badge, and the pinned routes. */
export function Wall({
  n,
  pins,
  size = "mini",
  glow = null,
  counted = 0,
  width,
  children,
}: {
  n: number;
  pins: readonly Pin[];
  size?: "mini" | "chip";
  glow?: string | null;
  counted?: number;
  width?: number;
  children?: ReactNode;
}) {
  return (
    <div className="stairs-wall" data-size={size} style={{ width: width ?? (size === "mini" ? wallWidth(n) : undefined) }}>
      <div className="stairs-wall-title">
        <Txt line={T.wall(n)} />
        {pins.length > 0 && <CountBadge key={pins.length} n={pins.length} />}
      </div>
      <div className="stairs-wall-list">
        {pins.map((p, i) => (
          <RouteStrip key={keyOf(p.r)} route={p.r} size={size} layoutId={p.fly} glow={glow === keyOf(p.r)} badge={i < counted ? i + 1 : undefined} />
        ))}
      </div>
      {children}
    </div>
  );
}

/**
 * The count of each wall as cards on a little stair. null shows "?"; `blank` cards are empty and solid, so
 * they tell nothing either way; `next` marks the "?" being asked now.
 * `arcs` links each card to the two before it (the idea); `from` lets cards from there on fade in one by one.
 */
export function NumberRow({
  values,
  size = 48,
  glow = [],
  arcs = false,
  from,
  next,
  blank = [],
}: {
  values: readonly (number | null)[];
  size?: number;
  glow?: readonly number[];
  arcs?: boolean;
  from?: number;
  next?: number;
  blank?: readonly number[];
}) {
  const { calm } = useKitty();
  const gap = size >= 52 ? 8 : 6;
  const lift = size >= 52 ? 6 : 3;
  const pad = arcs ? 30 : 0;
  const len = values.length;
  const w = len * (size + gap) - gap;
  const h = pad + size + (len - 1) * lift;
  const top = (i: number) => pad + (len - 1 - i) * lift;
  const cx = (i: number) => i * (size + gap) + size / 2;
  const delay = (i: number) => (from === undefined || calm || i < from ? 0 : (i - from + 1) * 0.45);
  return (
    <div className="stairs-nums" style={{ width: w, height: h }}>
      {arcs && (
        <svg className="stairs-arcs" width={w} height={h} aria-hidden="true">
          {values.map((_, i) =>
            i < 2 ? null : (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay(i) }}>
                <path
                  d={`M${cx(i - 2)} ${top(i - 2)} Q${cx(i - 1)} ${top(i) - 34} ${cx(i)} ${top(i)}`}
                  stroke="#b9bff0"
                  strokeWidth="2"
                  fill="none"
                />
                <text x={cx(i - 1)} y={top(i) - 12} textAnchor="middle" fontSize="15" fontWeight="700" fill="#6c7bd9">
                  +
                </text>
              </motion.g>
            ),
          )}
        </svg>
      )}
      {values.map((v, i) => (
        <motion.div
          key={i}
          className={`stairs-num${glow.includes(i) ? " stairs-glow" : ""}`}
          data-open={v === null && !blank.includes(i)}
          data-next={next === i}
          style={{ left: i * (size + gap), top: top(i), width: size, height: size, fontSize: size * 0.45 }}
          initial={from !== undefined && i >= from ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ delay: delay(i), duration: 0.4 }}
        >
          {blank.includes(i) ? "" : (v ?? "?")}
        </motion.div>
      ))}
    </div>
  );
}

export interface BuilderOpts {
  readonly rule?: Rule;
  /** Called for every tap first (the claim step hides its judge buttons). */
  readonly onTap?: () => void;
  /** A finished route of n steps: pin it (true), or refuse it and name the twin to glow. */
  readonly onComplete: (route: Route, fly: string) => { pin: true } | { pin: false; twin: string | null };
  /** A jump with 1 step left. */
  readonly onOvershoot: () => void;
  /** A jump right after a jump under Opa's rule. */
  readonly onRuleRefuse?: () => void;
}

export interface Builder {
  readonly row: Route;
  /** The step the cat stands on. */
  readonly at: number;
  /** The twin on a wall that glows after a refused copy, until the next tap. */
  readonly glow: string | null;
  /** The layoutId of the row: the pinned route flies in with it. */
  readonly fly: string;
  add(c: Card): void;
  undo(): void;
  /** For KI-tty's demo: show these cards in the row, or finish this route. */
  show(row: Route): void;
  finish(route: Route): void;
  reset(): void;
}

/** Buttons append cards to a route row; a route of exactly n steps is complete. No card is dragged. */
export function useRouteBuilder(n: number, opts: BuilderOpts): Builder {
  const [row, setRow] = useState<Route>([]);
  const [glow, setGlow] = useState<string | null>(null);
  const [pins, setPins] = useState(0);
  const id = useId();
  const fly = `stairs-fly-${id}-${pins}`;

  const finish = (route: Route) => {
    const res = opts.onComplete(route, fly);
    setRow([]);
    if (res.pin) setPins((p) => p + 1);
    else setGlow(res.twin);
  };

  return {
    row,
    at: sum(row),
    glow,
    fly,
    add(c) {
      opts.onTap?.();
      setGlow(null);
      if (c === 2 && sum(row) + 2 > n) {
        opts.onOvershoot();
        return;
      }
      if (c === 2 && opts.rule === "opa" && last(row) === 2) {
        opts.onRuleRefuse?.();
        return;
      }
      const next = [...row, c];
      if (sum(next) === n) finish(next);
      else setRow(next);
    },
    undo() {
      opts.onTap?.();
      setGlow(null);
      setRow(row.slice(0, -1));
    },
    show: setRow,
    finish,
    reset() {
      setRow([]);
      setGlow(null);
    },
  };
}

/**
 * Hüpfer, Sprung and "Letzte Karte zurück", on a row of their own. `guide` marks what the hand points at.
 * The undo slot is always there (hidden while the row is empty), so the buttons never move under her finger.
 */
export function BuilderButtons({ b, guide }: { b: Builder; guide: Card | "undo" | null }) {
  const empty = b.row.length === 0;
  return (
    <div className="stairs-builder">
      <BigButton tone="go" pop guide={guide === 1} label={T.hopCard} onClick={() => b.add(1)}>
        <HopCardSvg size={36} />
        <Txt line={T.hopBtn} />
      </BigButton>
      <BigButton tone="sun" pop guide={guide === 2} label={T.jumpCard} onClick={() => b.add(2)}>
        <JumpCardSvg size={36} />
        <Txt line={T.jumpBtn} />
      </BigButton>
      <span className="stairs-undo" data-off={empty} aria-hidden={empty || undefined}>
        <BigButton tone="plain" quiet pop guide={!empty && guide === "undo"} onClick={b.undo}>
          ↩ <Txt line={T.undoBtn} />
        </BigButton>
      </span>
    </div>
  );
}

/** Opa's rule on a little sign. */
export function OpaRuleSign() {
  return (
    <div className="stairs-sign">
      <Person who="dede" size={34} />
      <Txt line={T.opaRule} />
    </div>
  );
}

/** The show-me hand clicks here next (for a part that is not a kit button). */
export function Tap({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="stairs-tap" data-guide={on ? "tap" : undefined}>
      {children}
    </span>
  );
}

export function StairsLook() {
  return (
    <style href="ki-tty-stairs" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.stairs-two { display: flex; justify-content: center; align-items: flex-start; gap: 8px; }
.pl-card.stairs-treppe { box-sizing: content-box; width: 260px; padding: 8px; }
.pl-card.stairs-waende { box-sizing: content-box; width: auto; padding: 10px; }
.pl-card.stairs-wide { padding: 12px; }
.stairs-row { display: flex; align-items: center; justify-content: flex-start; height: 48px; margin-top: 6px; border-radius: 10px; background: #f4f1ea; }
.stairs-strip { position: relative; display: inline-flex; gap: 4px; align-items: center; border-radius: 8px; }
.stairs-strip[data-size="mini"] { gap: 2px; padding: 0 4px; }
.stairs-strip[data-size="chip"] { box-sizing: border-box; height: 48px; padding: 8px; background: #fff; border-radius: 12px; box-shadow: 0 2px 0 #0001; }
.stairs-card { display: inline-flex; border-radius: 9px; }
.stairs-card[data-bold="true"] { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.stairs-glow { outline: 4px solid #6c7bd9; outline-offset: 1px; animation: stairs-pulse 1.1s ease-in-out infinite; }
.pl-frame[data-calm="true"] .stairs-glow { animation: none; }
@keyframes stairs-pulse { 50% { outline-color: #ffd23f; } }
.stairs-walls { display: flex; gap: 4px; align-items: flex-start; justify-content: center; }
.stairs-wall { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.stairs-wall-title { position: relative; box-sizing: border-box; width: 100%; height: 36px; display: grid; place-items: center; padding: 0 4px; font-size: 13px; line-height: 1.1; text-align: center; font-weight: 700; background: #eef0ff; border-radius: 8px; }
.stairs-wall-list { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.stairs-wall[data-size="chip"] .stairs-wall-list { gap: 8px; align-items: flex-start; }
.stairs-nums { position: relative; margin: 8px auto 0; }
.stairs-arcs { position: absolute; left: 0; top: 0; overflow: visible; }
.stairs-num { position: absolute; box-sizing: border-box; display: grid; place-items: center; font-weight: 700; background: #fff; border: 3px solid #c9cde8; border-radius: 12px; }
.stairs-num[data-open="true"] { color: #8a8fb3; border-style: dashed; }
.stairs-num[data-next="true"] { border: 4px solid #6c7bd9; background: #eef0ff; }
.stairs-builder { flex-basis: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 16px; }
.stairs-builder .pl-big { min-height: 64px; min-width: 112px; padding: 8px 20px; font-size: 24px; }
.stairs-builder .pl-big[data-tone="plain"] { min-height: 48px; padding: 6px 16px; font-size: 18px; }
.stairs-undo { display: inline-flex; }
.stairs-undo[data-off="true"] { visibility: hidden; }
.stairs-judge { flex-basis: 100%; display: flex; justify-content: center; gap: 16px; }
.stairs-judge .pl-big { min-height: 64px; padding: 10px 22px; font-size: 22px; }
.stairs-bar { flex-basis: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; }
.stairs-bar .pl-practice { gap: 12px; }
.stairs-bar .pl-big { min-height: 56px; padding: 8px 18px; font-size: 19px; }
.stairs-bar .pl-steep { min-height: 56px; padding: 8px 16px; font-size: 18px; }
.stairs-sign { display: inline-flex; align-items: center; gap: 8px; align-self: center; padding: 4px 14px; font-size: 17px; font-weight: 700; background: #fff8dd; border: 3px solid #a8743c; border-radius: 12px; }
.stairs-tap { display: inline-flex; }
.stairs-five { display: grid; grid-template-columns: auto auto auto; column-gap: 8px; row-gap: 6px; justify-content: center; align-items: start; }
.stairs-newwall { grid-column: 2; grid-row: 1 / span 2; display: flex; flex-direction: column; gap: 6px; align-items: stretch; }
.stairs-half { display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 60px; padding: 4px 0; border-radius: 10px; }
.stairs-half.pl-spot { background: #f4fbf6; }
.stairs-half-low { background: #fff7e6; }
.stairs-half-label { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; line-height: 1.1; font-weight: 700; }
.stairs-col .stairs-wall-title { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 15px; }
.stairs-wallpiece.pl-piece { padding: 2px; border-radius: 10px; }
.stairs-sort { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.stairs-tray { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 12px; width: 520px; min-height: 108px; align-content: center; }
.stairs-mid { display: flex; gap: 12px; align-items: flex-start; }
.stairs-col { position: relative; box-sizing: border-box; width: 180px; height: 200px; display: flex; flex-direction: column; gap: 4px; background: #f7f8ff; border-radius: 14px; }
.stairs-col-spot.pl-spot { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; border-radius: 14px; background: transparent; }
.stairs-col-spot.pl-spot:hover, .stairs-col-spot.pl-spot.is-ready { background: #fff7d155; }
.stairs-col-list { display: flex; flex-direction: column; gap: 8px; }
.stairs-col-row { display: flex; align-items: center; gap: 4px; height: 48px; }
.stairs-col[data-side="hop"] .stairs-col-row { justify-content: flex-start; }
.stairs-col[data-side="jump"] .stairs-col-row { justify-content: flex-end; }
.stairs-eq { font-size: 26px; font-weight: 700; color: #6c7bd9; width: 16px; text-align: center; }
.stairs-cutpiece.pl-piece { min-width: 48px; min-height: 48px; padding: 0; }
.stairs-box.pl-spot { width: 96px; height: 64px; display: grid; place-items: center; font-size: 14px; font-weight: 700; background: #d9a77a; border: 3px solid #3b2f2f; border-radius: 10px; }
.stairs-idea { display: flex; flex-direction: column; align-items: center; gap: 14px; }
.stairs-nature { display: flex; gap: 40px; justify-content: center; }
.stairs-ex { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.stairs-ex-people { display: flex; gap: 12px; align-items: flex-end; }
.stairs-ex-cards { display: flex; gap: 18px; align-items: flex-end; }
.stairs-ex-card { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.stairs-ex-units { display: flex; gap: 2px; }
.stairs-ex-units span { width: 10px; height: 10px; border-radius: 2px; background: #c9cde8; }
.stairs-ex-num { box-sizing: border-box; display: grid; place-items: center; width: 64px; height: 64px; font-size: 30px; font-weight: 700; background: #fff; border: 3px solid #c9cde8; border-radius: 14px; }
.stairs-ex-num[data-open="true"] { color: #8a8fb3; border-style: dashed; }
`;
