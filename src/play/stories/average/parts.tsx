import { motion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { BigButton, CountBadge, KIT, MountainIcon, Person, PickPlace, Piece, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Counting, OnPlace, Practice } from "../../kit/index.ts";
import { ChestnutSvg, GuetzliSvg, JarSvg, ReadBoxSvg, RibbonSvg, TensRodSvg, TomatoSvg } from "./art.tsx";
import { NOUN, T, placeName } from "./text.ts";
import type { Carrier, ItemKind, Noun } from "./text.ts";

const ROW = 48;
const SPRING = { type: "spring", stiffness: 300, damping: 24 } as const;

/** free: set 1, move anything. place: lay the ribbon. fill: fill the gaps. done: the board only shows. */
export type Phase = "free" | "place" | "fill" | "done";

export const sum = (v: readonly number[]) => v.reduce((a, x) => a + x, 0);
/** How much lies above `v`, and how much is missing below it. */
export function split(piles: readonly number[], v: number): { above: number; below: number } {
  return { above: sum(piles.map((p) => Math.max(0, p - v))), below: sum(piles.map((p) => Math.max(0, v - p))) };
}

export function itemPic(kind: ItemKind, size: number): ReactNode {
  if (kind === "guetzli") return <GuetzliSvg size={size} />;
  if (kind === "box") return <ReadBoxSvg size={size} />;
  if (kind === "tomato") return <TomatoSvg size={size} />;
  return <ChestnutSvg size={size} />;
}

/**
 * The kit's PracticeBar with the show-me mark on "Nochmal" only: the kit bar has no guide option, and a mark
 * around the whole bar made the hand tap between Nochmal and Steiler.
 */
export function Bar<K extends string>({ practice, guide }: { practice: Practice<K>; guide: boolean }) {
  const k = useKitty();
  const steep = practice.band === "steep";
  const next = (band?: Band) => {
    sfx.page();
    k.cut();
    practice.next(band);
  };
  return (
    <div className="pl-practice">
      <BigButton tone="go" quiet guide={guide} onClick={() => next()}>
        <Txt line={KIT.again} />
      </BigButton>
      <button type="button" className="pl-steep" aria-pressed={steep} onClick={() => next(steep ? "normal" : "steep")}>
        <MountainIcon /> <Txt line={KIT.steeper} />
      </button>
    </div>
  );
}

export interface Level {
  readonly piles: readonly number[];
  readonly ribbon: number | null;
  readonly phase: Phase;
  readonly misses: number;
  setPiles(p: readonly number[]): void;
  setRibbon(r: number | null): void;
  setPhase(p: Phase): void;
  setMisses(n: number): void;
  readonly place: OnPlace;
}

/**
 * Place the ribbon on a rung (row r means the top edge of row r; in tens mode that is 10 r), then fill the
 * gaps with what lies above it. KI-tty counts above and below (ones), names the counts and, from the second
 * miss, the direction. `after` is her line after a match; `onLevel` runs when every pile is at the ribbon.
 */
export function useLevel(o: { start: readonly number[]; unit: 1 | 10; item: Noun; count: Counting; after: Bi; onLevel: () => void }): Level {
  const k = useKitty();
  const [piles, setPiles] = useState<readonly number[]>(o.start);
  const [ribbon, setRibbon] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("place");
  const [misses, setMisses] = useState(0);

  const place: OnPlace = (piece, spot) => {
    k.cut();
    if (piece === "ribbon") {
      if (phase !== "place" || !spot.startsWith("rung:")) return false;
      const r = Number(spot.slice(5));
      if (r === ribbon) return false;
      setRibbon(r);
      const { above, below } = split(piles, r * o.unit);
      let line: () => void;
      if (above === below) {
        sfx.group();
        setPhase("fill");
        line = () => k.say(T.match(above, o.item), { mood: "happy", then: () => k.say(o.after, { mood: "curious" }) });
      } else {
        const m = misses + 1;
        setMisses(m);
        k.setMood("thinking");
        if (o.unit === 10) {
          // Whole rods above or whole layers missing: one short line, no counting.
          k.say(above > below ? T.bigLow : T.bigHigh);
          return true;
        }
        line = () =>
          k.say(T.aboveBelow(above, below, o.item), {
            then: () => k.say(m === 1 ? T.missAsk : above > below ? T.moveUp : T.moveDown),
          });
      }
      o.count.run("above", above, { speak: true, then: () => o.count.run("below", below, { speak: true, then: line }) });
      return true;
    }
    if (phase !== "fill" || ribbon === null || !spot.startsWith("to:")) return false;
    const i = Number(piece.split(":")[1]);
    const j = Number(spot.split(":")[1]);
    const v = ribbon * o.unit;
    if (i === j || piles[i] <= v) return false;
    if (piles[j] >= v) {
      k.say(T.noGap);
      return false;
    }
    const next = piles.map((p, x) => (x === i ? p - 1 : x === j ? p + 1 : p));
    setPiles(next);
    // Ten loose chestnuts in a layer become a rod.
    if (o.unit === 10 && next[j] % 10 === 0) sfx.group();
    if (next.every((p) => p === v)) {
      setPhase("done");
      o.onLevel();
    }
    return true;
  };

  return { piles, ribbon, phase, misses, setPiles, setRibbon, setPhase, setMisses, place };
}

interface BoardProps {
  readonly piles: readonly number[];
  readonly unit: 1 | 10;
  /** Rows (ones) or layers of ten (tens) on the board, at most 9. */
  readonly rows: number;
  readonly carriers: readonly Carrier[];
  readonly item: ItemKind;
  readonly ladder: boolean;
  readonly ribbon: number | null;
  readonly phase: Phase;
  readonly count: Counting;
  readonly onPlace?: OnPlace;
  /** Set 1 counts by columns: the badge on column i's top item says step * (i + 1). */
  readonly colsStep?: number;
  /** Takeable pieces stay still (no wiggle): set 1 while KI-tty has not yet said her plan. */
  readonly still?: boolean;
}

/**
 * Columns of items, one per carrier, with a ladder of rung spots on the left when the ribbon is in play.
 * The top item of a column is a Piece laid over the column's Spot (a sibling, never inside it).
 */
export function LevelBoard({ piles, unit, rows, carriers, item, ladder, ribbon, phase, count, onPlace = () => false, colsStep = 0, still = false }: BoardProps) {
  const { calm } = useKitty();
  const tens = unit === 10;
  const v = ribbon === null ? null : ribbon * unit;
  const shade = v !== null && phase !== "free";
  const noun = NOUN[item];
  const tallest = piles.indexOf(Math.max(...piles));
  const shortest = piles.indexOf(Math.min(...piles));
  const shown = { all: count.shown("all"), cols: count.shown("cols"), above: count.shown("above"), below: count.shown("below") };
  // Badges in reading order: left column first, bottom to top.
  const seen = { all: 0, above: 0, below: 0 };
  const badge = (key: "all" | "above" | "below") => {
    seen[key] += 1;
    return seen[key] <= shown[key] ? <CountBadge n={seen[key]} /> : null;
  };

  const canTake = (p: number) => (phase === "free" ? p > 0 : phase === "fill" && v !== null && p > v);
  const spotRules = (i: number, p: number) => {
    if (phase === "free") return { accepts: true, unmarked: p >= rows - 1, guide: i === shortest };
    if (phase === "fill" && v !== null) return { accepts: true, unmarked: p >= v, guide: p < v };
    return { accepts: false, unmarked: false, guide: false };
  };

  const column = (p: number, i: number) => {
    const place = placeName(carriers[i]);
    const rules = spotRules(i, p);
    const piece = phase !== "done";
    const take = canTake(p);
    const top = (cell: ReactNode, l: number) =>
      piece ? (
        <Piece
          key={`top${l}`}
          id={`nut:${i}`}
          label={T.pieceLabel(place, noun)}
          disabled={!take}
          wiggle={take && !still}
          guide={take && (phase === "fill" || i === tallest)}
          className="average-top"
          style={{ bottom: (l - 1) * ROW }}
        >
          {cell}
        </Piece>
      ) : (
        <span key={`top${l}`} className="average-cell" style={{ bottom: (l - 1) * ROW }}>
          {cell}
        </span>
      );

    const cells: ReactNode[] = [];
    if (!tens) {
      for (let r = 1; r <= rows; r++) {
        const filled = r <= p;
        const above = shade && filled && r > (ribbon ?? 0);
        const gap = shade && !filled && r <= (ribbon ?? 0);
        if (!filled && !gap) continue;
        let b: ReactNode = null;
        if (filled) b = badge("all");
        if (above) b = badge("above") ?? b;
        if (gap) b = badge("below");
        if (filled && r === p && i < shown.cols) b = <CountBadge n={colsStep * (i + 1)} />;
        const cell = (
          <span className="average-slot" data-above={above || undefined}>
            {filled ? itemPic(item, 40) : <span className="average-gap" />}
            {b}
          </span>
        );
        if (filled && r === p) cells.push(top(cell, r));
        else
          cells.push(
            <span key={r} className="average-cell" style={{ bottom: (r - 1) * ROW }}>
              {cell}
            </span>,
          );
      }
    } else {
      for (let l = 1; l <= rows; l++) {
        const f = Math.min(10, Math.max(0, p - 10 * (l - 1)));
        const above = shade && l > (ribbon ?? 0);
        const below = shade && l <= (ribbon ?? 0);
        if (f === 10) {
          cells.push(
            <span key={l} className="average-cell average-rod" data-above={above || undefined} data-dim={(phase === "fill" || phase === "done") && below ? "" : undefined} style={{ bottom: (l - 1) * ROW }}>
              <TensRodSvg width={120} />
            </span>,
          );
          continue;
        }
        if (f === 0 && !below) continue;
        const grid = (
          <span className="average-loose">
            {Array.from({ length: 10 }, (_, s) =>
              s < f ? (
                <span key={s} className="average-slot average-small" data-above={above || undefined}>
                  <ChestnutSvg size={22} />
                  {above ? badge("above") : null}
                </span>
              ) : below ? (
                <span key={s} className="average-slot average-small">
                  <span className="average-gap" />
                  {badge("below")}
                </span>
              ) : (
                <span key={s} className="average-slot average-small" />
              ),
            )}
          </span>
        );
        if (f > 0 && 10 * (l - 1) + f === p) cells.push(top(grid, l));
        else
          cells.push(
            <span key={l} className="average-cell" style={{ bottom: (l - 1) * ROW }}>
              {grid}
            </span>,
          );
      }
    }

    const c = carriers[i];
    return (
      <div key={i} className="average-col">
        <div className="average-stack" style={{ height: rows * ROW }}>
          {item === "guetzli" && <JarSvg />}
          <Spot id={`to:${i}`} label={T.pileLabel(place, p, noun)} accepts={rules.accepts} unmarked={rules.unmarked} guide={rules.guide} className="average-colspot" />
          {cells}
        </div>
        <div className="average-foot">
          {"who" in c ? (
            <Person who={c.who} size={36} />
          ) : (
            <span className="average-day">
              <b>
                <Txt line={T.dayTag(c.day)} />
              </b>
              <small>
                <Txt line={T.minutes(5 * p)} />
              </small>
            </span>
          )}
          <span className="average-n">{p}</span>
        </div>
      </div>
    );
  };

  const rungs = Array.from({ length: rows }, (_, x) => x + 1);
  return (
    <PickPlace onPlace={onPlace}>
      <div className="average-board" data-mode={tens ? "tens" : "ones"} data-read={carriers.some((c) => "day" in c) || undefined}>
        {ladder && (
          <div className="average-side">
            <div className="average-ladder" style={{ height: rows * ROW }} data-guide={phase === "place" ? "to" : undefined}>
              {rungs.map((r) => (
                <Spot key={r} id={`rung:${r}`} label={T.rung(r * unit)} accepts={phase === "place"} className="average-rung" style={{ bottom: (r - 1) * ROW }}>
                  <span className="average-rung-n">{r * unit}</span>
                </Spot>
              ))}
            </div>
            <div className="average-tray" />
            {phase === "place" || phase === "fill" ? (
              <Piece
                id="ribbon"
                label={T.ribbon}
                disabled={phase !== "place"}
                wiggle={phase === "place" && ribbon === null}
                guide={phase === "place"}
                className="average-ribbon"
                style={{ bottom: ribbon === null ? 0 : ROW + ribbon * ROW - 24 }}
              >
                <RibbonSvg size={42} />
              </Piece>
            ) : (
              ribbon !== null && (
                <span className="average-ribbon average-ribbon-still" style={{ bottom: ROW + ribbon * ROW - 24 }}>
                  <RibbonSvg size={42} />
                </span>
              )
            )}
          </div>
        )}
        <div className="average-cols">
          {piles.map(column)}
          {ribbon !== null &&
            (calm ? (
              <motion.div key={ribbon} className="average-band" style={{ bottom: ROW + ribbon * ROW - 4 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
            ) : (
              <motion.div className="average-band" initial={false} animate={{ bottom: ROW + ribbon * ROW - 4 }} transition={SPRING} />
            ))}
        </div>
      </div>
    </PickPlace>
  );
}

/** The story's CSS, once per screen. */
export function AverageLook() {
  return (
    <style href="ki-tty-average" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.average-row { display: flex; align-items: flex-end; justify-content: center; gap: 24px; }
.average-aside { display: flex; flex-direction: column; align-items: center; gap: 16px; min-width: 120px; }
.average-sack { position: relative; display: grid; place-items: center; }
.average-sack b { position: absolute; top: 30px; font-size: 26px; color: #4a2e14; }
.average-board { position: relative; display: flex; align-items: flex-end; gap: 12px; padding: 4px 10px 2px; background: #fffdf5; border-radius: 24px; box-shadow: 0 6px 0 #0001; }
.average-side { position: relative; flex: none; width: 64px; }
.average-ladder { position: relative; box-sizing: border-box; width: 64px; border-left: 5px solid #c8a27a; border-right: 5px solid #c8a27a; }
.average-ladder .pl-spot.average-rung { position: absolute; left: 0; width: 100%; height: 48px; min-height: 48px; min-width: 48px; border-radius: 0; box-shadow: inset 0 4px 0 #c8a27a; }
.average-ladder .pl-spot.average-rung[data-open="true"]:not(.is-ready) { outline: none; }
.average-rung-n { position: absolute; right: 4px; top: 5px; font-size: 16px; font-weight: 700; color: #4a4a5a; }
.average-tray { height: 48px; }
/* Left of the rung numbers, so the chosen rung's number stays readable. */
.average-side .average-ribbon { position: absolute; left: -8px; z-index: 5; width: 48px; height: 48px; min-width: 48px; min-height: 48px; padding: 0; }
/* Held: a tap where the ribbon lies lands on the rung under it, so every rung keeps its full 48 px. */
.average-side .pl-piece.average-ribbon.is-held { pointer-events: none; }
.average-ribbon-still { display: grid; place-items: center; }
.average-cols { position: relative; display: flex; gap: 12px; }
.average-col { display: flex; flex-direction: column; width: 72px; }
.average-board[data-mode="tens"] .average-col { width: 128px; }
.average-board[data-read] .average-col { width: 84px; }
.average-under { display: flex; justify-content: center; }
.average-row .pl-math, .average-under .pl-math { padding: 4px 16px; font-size: 32px; white-space: nowrap; }
.average-stack { position: relative; }
.average-stack .pl-spot.average-colspot { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 14px; background: #f6f1e4; }
.average-stack .pl-spot.average-colspot:hover { background: #fff3c4; }
.average-jar { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.average-cell { position: absolute; left: 0; z-index: 2; display: grid; place-items: center; width: 100%; height: 48px; pointer-events: none; }
.average-stack .pl-piece.average-top { position: absolute; left: 0; z-index: 4; width: 100%; height: 48px; min-width: 48px; min-height: 48px; padding: 0; border-radius: 12px; }
/* While a chestnut is held, a tap on another pile's top lands on that pile's Spot (put it there), not on its Piece. */
.average-board:has(.average-top.is-held) .pl-piece.average-top:not(.is-held) { pointer-events: none; }
.average-slot { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; }
.average-slot[data-above] { box-shadow: 0 0 0 3px #ff9f1c, 0 0 12px 3px #ffb347; background: #fff4dc; }
.average-gap { box-sizing: border-box; width: 36px; height: 36px; border: 3px dashed #6c7bd9; border-radius: 50%; }
.average-loose { display: grid; grid-template-columns: repeat(5, 22px); grid-auto-rows: 22px; gap: 2px 2px; width: 120px; transform: scaleY(-1); }
.average-loose > * { transform: scaleY(-1); }
.average-slot.average-small { width: 22px; height: 22px; }
.average-slot.average-small[data-above] { box-shadow: 0 0 0 2px #ff9f1c, 0 0 6px 2px #ffb347; }
.average-small .average-gap { width: 18px; height: 18px; border-width: 2px; }
.average-board[data-mode="tens"] .pl-badge { width: 20px; height: 20px; font-size: 13px; top: -8px; right: -6px; }
.average-rod[data-above] { filter: drop-shadow(0 0 4px #ff9f1c) drop-shadow(0 0 3px #ff9f1c); }
.average-rod[data-dim] { opacity: 0.7; }
.average-band { position: absolute; left: -66px; right: -6px; z-index: 3; height: 8px; background: #E63946; border-radius: 4px; pointer-events: none; box-shadow: 0 2px 0 #0002; }
.average-foot { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 4px; height: 48px; border-top: 4px solid #8fc97a; }
.average-n { min-width: 24px; padding: 0 6px; font-size: 18px; font-weight: 700; text-align: center; color: #4a2e14; background: #f3e3c8; border-radius: 999px; }
.average-day { display: flex; flex-direction: column; align-items: center; line-height: 20px; font-size: 16px; }
.average-day small { font-size: 14px; }
.average-recount { display: inline-flex; }
.average-recount .pl-big { min-height: 48px; padding: 6px 18px; font-size: 20px; }
`;
