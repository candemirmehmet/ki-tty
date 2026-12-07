// The things, the bathtub and the results table shared by every part of the float-sink story.
import { motion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { PickPlace, Piece, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LevelIcon, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { NAMES, T, nameOf } from "./text.ts";

export type Level = 0 | 1 | 2; // floats high, floats deep, sinks
export type Guess = "float" | "sink";

export interface Thing {
  readonly id: ThingId;
  readonly level: Level;
  readonly big: boolean;
  /** Heavy to lift in the hand, whatever its size. */
  readonly heavy: boolean;
}

const th = (id: ThingId, level: Level, big = false, heavy = false): Thing => ({ id, level, big, heavy });

export const THINGS: Readonly<Record<ThingId, Thing>> = {
  cork: th("cork", 0),
  coin: th("coin", 2),
  apple: th("apple", 1),
  log: th("log", 1, true, true),
  stone: th("stone", 2),
  clay: th("clay", 2),
  boat: th("boat", 0),
  boatFull: th("boatFull", 2),
  leaf: th("leaf", 0),
  duck: th("duck", 0),
  sponge: th("sponge", 0),
  ice: th("ice", 1),
  key: th("key", 2),
  spoon: th("spoon", 2),
  marble: th("marble", 2),
  pencil: th("pencil", 0),
  ball: th("ball", 0, true),
  melon: th("melon", 1, true, true),
  brick: th("brick", 2, true, true),
  orange: th("orange", 0),
  orangePeeled: th("orangePeeled", 2),
  bottleEmpty: th("bottleEmpty", 0),
  bottleFull: th("bottleFull", 2),
};

export const MAIN: readonly Thing[] = (["cork", "coin", "apple", "log", "stone", "clay"] as const).map((id) => THINGS[id]);
export const POOL: readonly Thing[] = (
  ["cork", "coin", "apple", "log", "stone", "leaf", "duck", "sponge", "ice", "key", "spoon", "marble", "pencil", "ball", "melon", "brick"] as const
).map((id) => THINGS[id]);

export const floats = (t: Thing): boolean => t.level < 2;
export const LEVEL_WORD: readonly Bi[] = [T.high, T.deep, T.sinkLevel];

export function Outcome({ level, two = true }: { level: Level; two?: boolean }) {
  const word = two ? (level < 2 ? T.float : T.sink) : LEVEL_WORD[level];
  return (
    <span className="fs-out">
      <LevelIcon level={two && level === 1 ? 0 : level} />
      {word && <Txt line={word} />}
    </span>
  );
}

const TUB_W = 340;
const TUB_H = 200;
const WATER = 70;
const picSize = (t: Thing): number => (t.big ? 60 : 44);

/** The bathtub as a drop target. `order` fixes each thing's place along the tub. */
export function TubView({
  order,
  inTub,
  accepts,
  swap = {},
  highlight = null,
}: {
  order: readonly Thing[];
  inTub: readonly ThingId[];
  accepts: boolean;
  swap?: Readonly<Partial<Record<ThingId, ThingId>>>;
  highlight?: ThingId | null;
}) {
  const k = useKitty();
  const lane = (TUB_W - 20) / Math.max(1, order.length);
  return (
    <Spot id="tub" label={T.tub} accepts={accepts} className="fs-tub">
      <svg className="fs-tubbg" width={TUB_W} height={TUB_H} viewBox={`0 0 ${TUB_W} ${TUB_H}`} aria-hidden="true">
        <rect x="2" y="12" width={TUB_W - 4} height={TUB_H - 14} rx="40" fill="#FFFFFF" stroke="#B9C3CC" strokeWidth="4" />
        <rect x="10" y={WATER} width={TUB_W - 20} height={TUB_H - WATER - 10} rx="30" fill="#BFE3F7" />
        <path d={`M10 ${WATER} Q 50 ${WATER - 6} 90 ${WATER} T 170 ${WATER} T 250 ${WATER} T 330 ${WATER}`} stroke="#4FA3E0" strokeWidth="3" fill="none" />
      </svg>
      {order.map((t, i) => {
        if (!inTub.includes(t.id)) return null;
        const shown = THINGS[swap[t.id] ?? t.id];
        const s = picSize(shown);
        const top = shown.level === 0 ? WATER - s * 0.72 : shown.level === 1 ? WATER - s * 0.3 : TUB_H - 12 - s;
        const left = 10 + i * lane + (lane - s) / 2;
        return (
          <motion.span
            key={t.id}
            className={`fs-intub${highlight === t.id ? " is-hi" : ""}`}
            style={{ left, width: s, height: s }}
            initial={k.calm ? { opacity: 0, top } : { top: -s }}
            animate={k.calm ? { opacity: 1, top } : { top }}
            transition={k.calm ? { duration: 0.3 } : { type: "spring", stiffness: 90, damping: 12 }}
          >
            <ThingPic id={shown.id} size={s} />
          </motion.span>
        );
      })}
    </Spot>
  );
}

export interface Row {
  readonly t: Thing;
  readonly pic: ReactNode;
  readonly tip: ReactNode;
  readonly got: ReactNode;
  readonly hi?: boolean;
}

/** Her guesses next to what the water did. Stays on screen; nothing is marked. */
export function ResultTable({ rows, tipHead }: { rows: readonly Row[]; tipHead: Bi }) {
  return (
    <div className="fs-table" role="table">
      <div className="fs-tr fs-th" role="row">
        <span role="columnheader">
          <Txt line={T.thing} />
        </span>
        <span role="columnheader" />
        <span role="columnheader">
          <Txt line={tipHead} />
        </span>
        <span role="columnheader">
          <Txt line={T.inWater} />
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.t.id} className={`fs-tr${r.hi ? " is-hi" : ""}`} role="row">
          <span role="cell" className="fs-picc">
            {r.pic}
          </span>
          <span role="cell" className="fs-name">
            <Txt line={nameOf(r.t.id)} />
          </span>
          <span role="cell">{r.tip}</span>
          <span role="cell">{r.got}</span>
        </div>
      ))}
    </div>
  );
}

function GuessButtons({ id, onGuess }: { id: ThingId; onGuess: (g: Guess) => void }) {
  const k = useKitty();
  return (
    <span className="fs-guess">
      {(["float", "sink"] as const).map((g) => (
        <button
          key={g}
          type="button"
          className="fs-gbtn"
          aria-label={k.t(T.guessBtn(id, g))}
          onClick={() => {
            sfx.tap();
            onGuess(g);
          }}
        >
          <LevelIcon level={g === "float" ? 0 : 2} size={20} />
          <Txt line={g === "float" ? T.float : T.sink} />
        </button>
      ))}
    </span>
  );
}

export interface LabProps {
  readonly things: readonly Thing[];
  /** each: guess, then drop, one by one. allFirst: every guess before any test. locked: only show. */
  readonly mode: "each" | "allFirst" | "locked";
  readonly guesses?: Readonly<Partial<Record<ThingId, Guess>>>;
  readonly tested?: readonly ThingId[];
  /** An extra line after a thing's result. */
  readonly after?: (t: Thing) => Bi | undefined;
  readonly onDone?: (g: Readonly<Partial<Record<ThingId, Guess>>>) => void;
  readonly highlight?: ThingId | null;
  readonly swap?: Readonly<Partial<Record<ThingId, ThingId>>>;
  /** Shown in place of the table. */
  readonly side?: ReactNode;
}

/** The hands-on part: guess in the table, drop into the tub, see, and the table fills. */
export function Lab({ things, mode, guesses: g0 = {}, tested: t0 = [], after, onDone, highlight = null, swap, side }: LabProps) {
  const k = useKitty();
  const [guesses, setGuesses] = useState<Readonly<Partial<Record<ThingId, Guess>>>>(g0);
  const [tested, setTested] = useState<readonly ThingId[]>(t0);
  const open = things.filter((t) => !tested.includes(t.id));
  const allGuessed = things.every((t) => guesses[t.id]);
  const active = mode === "each" ? open[0] : undefined;
  const canDrop = (t: Thing): boolean =>
    mode !== "locked" && !tested.includes(t.id) && !!guesses[t.id] && (mode === "allFirst" ? allGuessed : t === active);

  const guess = (t: Thing, g: Guess) => {
    const next = { ...guesses, [t.id]: g };
    setGuesses(next);
    if (mode === "each") k.say(T.tipNow(g), { mood: "curious" });
    else if (things.every((x) => next[x.id])) k.say(T.pTest, { mood: "curious" });
  };

  const place = (piece: string, spot: string): boolean => {
    const t = things.find((x) => x.id === piece);
    if (spot !== "tub" || !t || !canDrop(t)) {
      k.say(T.guessFirst, { mood: "thinking" });
      return false;
    }
    const nextTested = [...tested, t.id];
    setTested(nextTested);
    if (floats(t)) {
      sfx.pop();
      k.react("hop");
    } else {
      sfx.tumble();
      k.react("squash");
    }
    const finish = () => {
      if (things.every((x) => nextTested.includes(x.id))) onDone?.(guesses);
    };
    const extra = after?.(t);
    k.say(floats(t) ? T.floats(t.id) : T.sinks(t.id), {
      mood: floats(t) ? "happy" : "curious",
      then: () => (extra ? k.say(extra, { mood: "confused", then: finish }) : finish()),
    });
    return true;
  };

  const rows: Row[] = things.map((t) => {
    const g = guesses[t.id];
    const done = tested.includes(t.id);
    const pic = canDrop(t) ? (
      <Piece id={t.id} label={{ de: NAMES[t.id].de, tr: NAMES[t.id].tr }} wiggle={mode === "each" || t === open[0]} className="fs-piece">
        <ThingPic id={t.id} size={38} />
      </Piece>
    ) : (
      <span className={done || mode === "locked" ? "" : "fs-dim"}>
        <ThingPic id={t.id} size={38} />
      </span>
    );
    const wantsGuess = !g && mode !== "locked" && !done && (mode === "allFirst" || t === active);
    const tip = wantsGuess ? <GuessButtons id={t.id} onGuess={(x) => guess(t, x)} /> : g ? <Outcome level={g === "float" ? 0 : 2} /> : <span className="fs-dash">·</span>;
    return { t, pic, tip, got: done ? <Outcome level={t.level} /> : null, hi: highlight === t.id || t === active };
  });

  return (
    <PickPlace onPlace={place}>
      <div className="fs-lab">
        <TubView order={things} inTub={tested} accepts={mode !== "locked" && things.some(canDrop)} swap={swap} highlight={highlight} />
        {side ?? <ResultTable rows={rows} tipHead={T.yourTip} />}
      </div>
    </PickPlace>
  );
}

export const LOOK = `
.fs-lab { display: flex; align-items: center; justify-content: center; gap: 18px; }
.fs-tub { position: relative; flex: none; width: ${TUB_W}px; height: ${TUB_H}px; padding: 0; background: none; border: 0; border-radius: 40px; }
.fs-tubbg { position: absolute; inset: 0; }
.fs-intub { position: absolute; display: grid; place-items: center; border-radius: 50%; }
.fs-intub.is-hi { box-shadow: 0 0 0 4px #F4B942; background: #fff6d6aa; }
.fs-table { display: grid; gap: 2px; min-width: 380px; font-size: 16px; }
.fs-tr { display: grid; grid-template-columns: 54px 1fr 132px 112px; align-items: center; gap: 6px; min-height: 50px; padding: 0 6px; background: #fffaf0; border-radius: 12px; }
.fs-tr.is-hi { background: #fff0c2; box-shadow: inset 0 0 0 3px #F4B942; }
.fs-th { min-height: 26px; background: none; font-size: 14px; font-weight: 700; }
.fs-picc { display: grid; place-items: center; }
.fs-name { line-height: 1.1; }
.fs-piece { display: grid; place-items: center; width: 50px; height: 50px; padding: 0; }
.fs-dim { opacity: 0.45; }
.fs-dash { color: #aaa; }
.fs-out { display: inline-flex; align-items: center; gap: 4px; }
.fs-guess { display: flex; gap: 4px; }
.fs-gbtn { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; min-width: 62px; min-height: 48px; padding: 2px 4px; font: inherit; font-size: 13px; background: #fff; border: 2px solid #cfd8e0; border-radius: 12px; cursor: pointer; }
.fs-gbtn:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.fs-side { display: flex; flex-direction: column; align-items: center; gap: 14px; min-width: 340px; }
.fs-card { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 18px; }
.fs-card h3 { margin: 0; min-width: 70px; font-size: 18px; }
.fs-lumps { position: relative; display: flex; gap: 4px; }
.fs-lump { position: relative; display: inline-flex; }
.fs-idea { display: flex; align-items: center; justify-content: center; gap: 24px; }
.fs-rule { max-width: 380px; padding: 16px 20px; font-size: 21px; line-height: 1.3; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.fs-order { display: flex; flex-direction: column; gap: 6px; }
.fs-slot { display: grid; grid-template-columns: 56px 1fr; align-items: center; gap: 8px; width: 230px; min-height: 58px; padding: 4px 10px; font: inherit; font-size: 17px; text-align: left; background: #fffaf0; border: 3px dashed #cfd8e0; border-radius: 16px; }
.fs-pile { display: flex; gap: 8px; justify-content: center; min-height: 58px; }
.fs-col { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.fs-title { display: flex; gap: 14px; }
`;
