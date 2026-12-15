// Practice: a card of two neighbours of a ten, its square, the leftover and the product. Every card has a
// factor above 10, so the times table never answers it: the square minus the leftover is the short way.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { Actions, KIT, MathCard, NumberChoices, PickPlace, PracticeBar, Scene, randInt, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Practice, PracticeSpec } from "../../kit/index.ts";
import {
  CakeBoard,
  Controls,
  HEAD_PLATE_SIZE,
  HeadPlate,
  Middle,
  PlatePieces,
  PlateSpot,
  ShortHint,
  SquareNeighboursLook,
  Stage,
  TipButton,
  TipPile,
  TipRow,
  TipsOnPlate,
  Top,
  cakePitch,
  plateSize,
  useStrips,
  useTips,
} from "./parts.tsx";
import { T } from "./text.ts";

// k 1..5: t = 10·k is the side of the square. d 1..3: how far the card numbers are from t. a = t - d, b = t + d.
// o 0..1: card order, "{a} × {b}" (o = 0) or "{b} × {a}" (o = 1).
// Grid round when k <= 2 (cake board, she moves the strips); head round when k >= 3 (no grid, plate only).
// Normal (k 2..5, d 1, 8 draws): 19 × 21 = 399 (grid, pitch 16), 29 × 31 = 899, 39 × 41 = 1599, 49 × 51 = 2499 (head). Leftover 1.
// Warm-up, not drawn: the first round of each practice visit is k = 1, d = 1 (9 × 11 = 99, grid, pitch 32), o drawn.
// Steep (k 1..5, d 2..3, 20 draws): grid 8 × 12 = 96 (pitch 32), 7 × 13 = 91 (pitch 30), 18 × 22 = 396, 17 × 23 = 391 (pitch 16);
// head 28 × 32 = 896, 27 × 33 = 891, 38 × 42 = 1596, 37 × 43 = 1591, 48 × 52 = 2496, 47 × 53 = 2491. Leftover 4 or 9.
// The first steep round of a visit is a grid round (a drawn k of 3..5 becomes 1 or 2), set by PracticeStep.
export type K = "k" | "d" | "o";
export const SPEC: PracticeSpec<K> = {
  normal: { k: [2, 5], d: [1, 1], o: [0, 1] },
  steep: { k: [1, 5], d: [2, 3], o: [0, 1] },
};

/**
 * Three squares with the right side t at the smallest (slot 0), middle (1) or largest (2) place. In grid rounds
 * (step 1) the option furthest from t is another ten, so "pick the ten" does not answer it. For t = 10 at the
 * largest place there is no ten below: 8, 9, 10 stay.
 */
export function squareOptions(t: number, step: number, slot: number): number[] {
  if (step === 1) {
    if (slot === 0) return [t, t + 1, t + 10];
    if (slot === 1) return [t - 1, t, t + 10];
    if (t >= 20) return [t - 10, t - 1, t];
  }
  const base = t - slot * step;
  return [base, base + step, base + 2 * step];
}

/**
 * Three products, the right one (sq - left) at the smallest (slot 0), middle (1) or largest (2) place. Above it:
 * the square itself (KI-tty's claim), sq - 1 when the leftover is more than 1, sq + left. Below it: sq - 2·left
 * and sq - left - 10 (which also ends in 9 when left is 1). All distinct and positive: sq >= 100, left <= 9.
 * With left 1, a wrong square's product ((t ± 10)² - 1) is on offer too, so "the one ending in 99" does not
 * answer it. For t = 10 at the largest place there is none below: 98, 89, 99 stay.
 */
export function productOptions(sq: number, left: number, slot: number): number[] {
  const right = sq - left;
  const below = [sq - 2 * left, sq - left - 10];
  if (left === 1) {
    const t = Math.round(Math.sqrt(sq));
    const up = (t + 10) ** 2 - 1;
    const down = t >= 20 ? (t - 10) ** 2 - 1 : null;
    if (slot === 0) return [right, sq, up];
    if (slot === 1) return down === null ? [shuffle(below)[0], right, up] : [down, right, sq];
    return down === null ? [below[0], below[1], right] : [down, shuffle(below)[0], right];
  }
  const above = [sq, sq - 1, sq + left];
  if (slot === 0) return [right, above[0], above[1]];
  if (slot === 1) return [shuffle(below)[0], right, shuffle([sq, sq - 1])[0]];
  return [below[0], below[1], right];
}

/** KI-tty's line for a product that is not sq - left. */
export function missLine(x: number, { sq, left }: { sq: number; left: number }): Bi {
  if (x === sq) return T.pIsSquare(sq);
  if (left === 1 && x % 100 === 99) return T.pOtherSquare(x, Math.round(Math.sqrt(sq)), sq);
  if (x === sq + left) return T.pPlus;
  if (x === sq - 1 && left > 1) return T.pMinusOne(left);
  return T.pOtherMinus(left);
}

/** Slots 0, 1, 2 in a shuffled cycle; a new cycle never starts with the slot the last one ended on. */
function makeCycle(): () => number {
  let queue: number[] = [];
  let last = -1;
  return () => {
    if (queue.length === 0) {
      do queue = shuffle([0, 1, 2]);
      while (queue[0] === last);
    }
    last = queue.shift() ?? 0;
    return last;
  };
}

/** Set by the story on entering practice: the first round of the visit is the 9 × 11 warm-up. */
export interface Warm {
  pending: boolean;
  round: number | null;
}

/** The practice step: picks the round's numbers (warm-up first) and the answer slots, and draws the bar. */
export function PracticeStep({ practice, warm, onBack }: { practice: Practice<K>; warm: RefObject<Warm>; onBack: () => void }) {
  const sqCycle = useRef(makeCycle());
  const prodCycle = useRef(makeCycle());
  const slots = useRef(new Map<number, { sq: number; prod: number; k: number | null }>());
  const steepSeen = useRef(false);
  const [doneRound, setDoneRound] = useState(-1);
  const nums = practice.nums;
  const round = practice.round;
  // The first round after entering is the warm-up; Nochmal and Steiler draw a new round and leave it for good.
  if (warm.current.pending && nums) warm.current = { pending: false, round };
  const bar = <PracticeBar practice={practice} back={{ label: KIT.back, onClick: onBack }} guide={doneRound === round} />;
  if (!nums)
    return (
      <>
        <Scene>{null}</Scene>
        <Actions compact>{bar}</Actions>
      </>
    );
  let sl = slots.current.get(round);
  if (!sl) {
    // The first Steiler round of a visit is a grid round: she sees the d by d corner form before a head round.
    const firstSteep = practice.band === "steep" && !steepSeen.current;
    if (practice.band === "steep") steepSeen.current = true;
    sl = { sq: sqCycle.current(), prod: prodCycle.current(), k: firstSteep && nums.k > 2 ? randInt(1, 2) : null };
    slots.current.set(round, sl);
  }
  const draw = practice.band === "normal" && warm.current.round === round ? { k: 1, d: 1, o: nums.o } : { k: sl.k ?? nums.k, d: nums.d, o: nums.o };
  return <Round key={round} t={10 * draw.k} d={draw.d} o={draw.o} sqSlot={sl.sq} prodSlot={sl.prod} onDone={() => setDoneRound(round)} actions={bar} />;
}

type Phase = "square" | "guess" | "move" | "product" | "done";

function Round({ t, d, o, sqSlot, prodSlot, onDone, actions }: { t: number; d: number; o: number; sqSlot: number; prodSlot: number; onDone: () => void; actions: ReactNode }) {
  const k = useKitty();
  const a = t - d;
  const b = t + d;
  const [x, y] = o === 0 ? [a, b] : [b, a];
  const grid = t <= 20;
  const sq = t * t;
  const left = d * d;
  const answer = sq - left;
  const [phase, setPhase] = useState<Phase>("square");
  const [pick, setPick] = useState<number | null>(null);
  const [sqOpts] = useState(() => squareOptions(t, grid ? 1 : 10, sqSlot));
  const [prodOpts] = useState(() => productOptions(sq, left, prodSlot));
  const tips = useTips(d === 1 ? 4 : 10);
  const p = grid ? cakePitch(t, d) : 40;
  const g = tips.set ?? 0;
  const strips = useStrips(t, d, p, () => {
    sfx.group();
    k.say(d === 1 ? (g === 1 ? T.resultHit(1, t, t - 1) : T.resultMiss(g, 1, t, t - 1)) : g === left ? T.pAHit(left, d) : T.pAMiss(g, left, d));
    k.say(T.pProductAsk(x, y), { queue: true });
    setPhase("product");
  });

  useEffect(() => {
    k.say(grid ? T.pScene(x, y) : T.pBScene(x, y), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const help = useMemo(
    () =>
      phase === "square"
        ? T.helpSquare(x, y)
        : phase === "guess"
          ? T.helpGuess
          : phase === "move"
            ? d === 1
              ? T.helpStrip
              : T.helpCols(d)
            : phase === "product"
              ? T.helpProduct(sq, t, left)
              : T.helpPDone,
    [phase], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useHelp(help);

  const pickSquare = (v: number) => {
    k.cut();
    if (v !== t) {
      setPick(v);
      k.say(T.squareMid(a, b), { mood: "thinking" });
      return;
    }
    setPick(null);
    setPhase("guess");
    k.say(grid ? T.pSideRight(t, a, b) : T.pBSquareRight(t), { mood: "happy" });
  };

  const setTip = () => {
    k.cut();
    const v = tips.commit();
    if (grid) {
      setPhase("move");
      k.say(d === 1 ? T.guessSet(v) : T.guessSetCols(v));
      return;
    }
    // Head round: the d by d corner appears on the plate at once.
    sfx.group();
    setPhase("product");
    k.say(d === 1 ? (v === 1 ? T.pB1Hit(t) : T.pB1Miss(v, t)) : v === left ? T.pBHit(left, d, t) : T.pBMiss(v, left, d, t));
    k.say(T.pProductAsk(x, y), { queue: true });
  };

  const pickProduct = (v: number) => {
    k.cut();
    if (v !== answer) {
      setPick(v);
      k.say(missLine(v, { sq, left }), { mood: "thinking" });
      return;
    }
    sfx.done();
    k.react("cheer");
    setPick(null);
    setPhase("done");
    k.say(T.pRight(x, y, sq, left), { mood: "proud" });
    k.say(T.pNext, { queue: true });
    onDone();
  };

  const onPlace = (piece: string, spot: string): boolean | void => {
    const tip = tips.place(piece, spot);
    if (tip !== undefined) return tip;
    if (!piece.startsWith("strip-")) return;
    k.cut();
    if (spot === "row") return strips.place(Number(piece.slice(6)));
    if (spot === "plate") {
      k.say(T.stripToPlate);
      return false;
    }
  };

  const guessing = phase === "guess";
  const plateLayer = guessing ? (
    <>
      <PlateSpot onClick={tips.back} />
      <TipsOnPlate tips={tips} size={grid ? plateSize(d, p) : HEAD_PLATE_SIZE} />
    </>
  ) : phase === "move" ? (
    <PlateSpot unmarked />
  ) : null;

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <Stage>
            <Top>
              <MathCard key={phase === "done" ? "done" : "card"}>{phase === "done" ? `${x} × ${y} = ${sq} − ${left} = ${answer}` : `${x} × ${y}`}</MathCard>
            </Top>
            {phase !== "square" &&
              (grid ? (
                <CakeBoard
                  n={t}
                  d={d}
                  moved={strips.moved}
                  live={guessing ? "off" : phase === "move" ? "on" : null}
                  row={phase === "move"}
                  fly={strips.fly}
                  plateLayer={plateLayer}
                />
              ) : (
                <HeadPlate>{phase === "product" || phase === "done" ? <PlatePieces d={d} size={HEAD_PLATE_SIZE} /> : plateLayer}</HeadPlate>
              ))}
            {phase !== "square" && <TipPile tips={tips} />}
            <TipRow tips={tips} />
            {phase === "square" && (
              <Middle>
                <ShortHint line={T.hintSquare} guide />
              </Middle>
            )}
            <Controls>
              {phase === "square" && <NumberChoices key="sq" options={sqOpts} onPick={pickSquare} picked={pick} text={T.sqText} label={T.lblSquare} size={48} />}
              {guessing && (
                <>
                  <TipButton onSet={setTip} />
                  <ShortHint line={T.hintGuess} guide />
                </>
              )}
              {phase === "move" && <ShortHint line={d === 1 ? T.hintStrip : T.hintCols} />}
              {phase === "product" && (
                <>
                  <NumberChoices key="prod" options={prodOpts} onPick={pickProduct} picked={pick} label={T.lblProduct} />
                  <ShortHint line={T.hintProduct} guide />
                </>
              )}
            </Controls>
          </Stage>
        </PickPlace>
      </Scene>
      <Actions compact>{actions}</Actions>
      <SquareNeighboursLook />
    </>
  );
}
