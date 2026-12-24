// Practice: a card of two neighbours of the side t, its square, the leftover and the product. Every card has a
// factor above 10, so the times table never answers it: the square minus the leftover is the short way.
// The draws and the option sets live in draws.ts (node tests).
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { Actions, KIT, MathCard, NumberChoices, PickPlace, PracticeBar, Scene, pick as pickLine, randInt, sfx, shuffle, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { isOtherSquare, productOptions, sideOf, squareOptions } from "./draws.ts";
import type { K } from "./draws.ts";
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

/** KI-tty's line for a product that is not sq - left. */
export function missLine(x: number, { sq, left }: { sq: number; left: number }): Bi {
  if (x === sq) return T.pIsSquare;
  if (isOtherSquare(x, { sq, left })) return T.pOtherSquare;
  if (x === sq + left) return T.pPlus;
  if (x === sq - 1 && left > 1) return T.pMinusOne;
  return T.pOtherMinus;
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
  // Warm-up 9 × 11 (normal d is 1); a first steep round's k is in steep's tens.
  const t = practice.band === "normal" && warm.current.round === round ? 10 : sl.k !== null ? 10 * sl.k : sideOf(nums, practice.band);
  return <Round key={round} t={t} d={nums.d} o={nums.o} sqSlot={sl.sq} prodSlot={sl.prod} onDone={() => setDoneRound(round)} actions={bar} />;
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
    k.say(d === 1 ? (g === 1 ? T.resultHit : T.resultMiss) : pickLine(g === left ? T.pAHit : T.pAMiss, d));
    k.say(T.pProductAsk, { queue: true });
    setPhase("product");
  });

  useEffect(() => {
    k.say(grid ? T.pScene : T.pBScene, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const help = useMemo(
    () =>
      phase === "square"
        ? T.helpSquare
        : phase === "guess"
          ? T.helpGuess
          : phase === "move"
            ? d === 1
              ? T.helpStrip
              : T.helpCols
            : phase === "product"
              ? T.helpProduct
              : T.helpPDone,
    [phase], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useHelp(help);

  const pickSquare = (v: number) => {
    k.cut();
    if (v !== t) {
      setPick(v);
      k.react("wrongPick");
      k.say(T.squareMid);
      return;
    }
    setPick(null);
    setPhase("guess");
    k.say(grid ? T.pSideRight : T.pBSquareRight, { mood: "happy" });
  };

  const setTip = () => {
    k.cut();
    const v = tips.commit();
    if (grid) {
      setPhase("move");
      k.say(d === 1 ? T.guessSet : T.guessSetCols);
      return;
    }
    // Head round: the d by d corner appears on the plate at once.
    sfx.group();
    setPhase("product");
    k.say(d === 1 ? (v === 1 ? T.pB1Hit : T.pB1Miss) : pickLine(v === left ? T.pBHit : T.pBMiss, d));
    k.say(T.pProductAsk, { queue: true });
  };

  const pickProduct = (v: number) => {
    k.cut();
    if (v !== answer) {
      setPick(v);
      k.react("wrongPick");
      k.say(missLine(v, { sq, left }));
      return;
    }
    sfx.done();
    k.react("cheer");
    setPick(null);
    setPhase("done");
    k.say(T.pRight, { mood: "proud" });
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
