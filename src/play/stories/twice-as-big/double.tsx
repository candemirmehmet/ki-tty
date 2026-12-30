import { useEffect, useState } from "react";
import {
  Actions,
  Grid,
  GridSpot,
  GridTap,
  Hint,
  NumberChoices,
  Person,
  PickPlace,
  SHOW_BEAT,
  Scene,
  StartButton,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, GridCell, GridOutline } from "../../kit/index.ts";
import { BowlSvg, CakePieceSvg } from "./art.tsx";
import { Chip, GridCarry, Label, MamaTray, NextButton, RIM, SlotBadge, TwiceLook, cakeCells, rimOutline, slotsOf } from "./parts.tsx";
import { T } from "./text.ts";

/** The steps that share Mama's tray and Oma's tray twice as long and wide. */
export type DoubleStep = "intro" | "small" | "claim" | "fill" | "why";

const P = 48;
const ROWS = 4;
const COLS = 6;
const SLOTS = slotsOf(2, 3, 2, 2);
const PIECES = 6;
const ALL_COUNTED: readonly number[] = [0, 1, 2, 3, 4, 5];
const REASONS = [
  { id: "a", text: T.whyA },
  { id: "b", text: T.whyB },
  { id: "c", text: T.whyC },
];

/** Slot to copy number: KI-tty's two copies are numbers 0 and 1 in the top row. */
type Placed = Readonly<Record<number, number>>;
const placedAt = (step: DoubleStep): Placed => (step === "fill" ? { 0: 0, 1: 1 } : step === "why" ? { 0: 0, 1: 1, 2: 2, 3: 3 } : {});

/**
 * Intro, counting Mama's 6 pieces, KI-tty's claim with her prediction and KI-tty's 2 copies, filling the rest,
 * and the WHY. Keyed by the step visit: claim and fill share one mount (the claim's demo moves on with s.to).
 */
export function DoubleBoard({
  step,
  options,
  scope,
  onStart,
  onNext,
  toFill,
}: {
  step: DoubleStep;
  options: readonly number[];
  scope: string;
  onStart: () => void;
  onNext: () => void;
  toFill: () => void;
}) {
  const k = useKitty();
  const c = useCounting();
  const [counted, setCounted] = useState<readonly number[]>(() => (step === "intro" || step === "small" ? [] : ALL_COUNTED));
  const [pick, setPick] = useState<number | null>(null);
  const [demo, setDemo] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Placed>(() => placedAt(step));
  const [copyNo, setCopyNo] = useState(() => Object.keys(placedAt(step)).length);
  const [whyDone, setWhyDone] = useState(false);
  useWatch(demo !== null);

  const allCounted = counted.length === PIECES;
  const filled = Object.keys(placed).length;
  const full = filled === SLOTS.length;
  useHelp(step === "small" && allCounted ? T.helpSmallDone : step === "fill" && full ? T.helpFillDone : step === "why" && whyDone ? T.helpWhyDone : null);

  // KI-tty's 2 copies, one after the other; the board changes here, never in a then. A plain timer, cleared on
  // unmount: a k.later would be dropped by k.cut() and leave the watch on.
  useEffect(() => {
    if (demo === null) return;
    const t = window.setTimeout(
      () => {
        if (demo < 2) {
          sfx.place();
          setPlaced((p) => ({ ...p, [demo]: demo }));
          setCopyNo(demo + 1);
          setDemo(demo + 1);
          return;
        }
        setDemo(null);
        toFill();
        k.say(T.claimShown, { mood: "happy", queue: true });
        k.say(T.fillGo, { queue: true });
      },
      demo === 0 ? SHOW_BEAT.beat : SHOW_BEAT.long,
    );
    return () => window.clearTimeout(t);
  }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps -- one run per demo step; k and toFill are read at that step

  const tapPiece = (i: number) => {
    k.cut();
    if (counted.includes(i)) {
      k.react("wrongPick");
      k.say(T.countedTwice, { mood: "thinking" });
      return;
    }
    const next = [...counted, i];
    setCounted(next);
    sfx.ding(next.length);
    if (next.length === PIECES) {
      sfx.group();
      k.say(T.counted, { mood: "happy" });
    }
  };

  const predict = (x: number) => {
    k.cut();
    setPick(x);
    setDemo(0);
    k.say(T.predicted, { mood: "proud" });
  };

  const onPlace = (piece: string, spot: string): boolean => {
    if (step !== "fill" || full || !piece.startsWith("cp") || !spot.startsWith("s")) return false;
    const i = Number(spot.slice(1));
    if (placed[i] !== undefined) {
      k.cut();
      k.say(T.takenCake, { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [i]: copyNo };
    setPlaced(next);
    setCopyNo(copyNo + 1);
    if (Object.keys(next).length === SLOTS.length) {
      k.cut();
      sfx.group();
      celebrate(k, "step");
      const said = pick;
      k.say(T.fillFull, {
        mood: "happy",
        then: () =>
          c.run("copies", SLOTS.length, {
            speak: true,
            then: () => {
              if (said === 4) k.react("tumble");
              k.say(T.fillResult, { mood: "proud" });
              if (said !== null) k.say(said === 4 ? T.fillYouRight : T.fillYouOther, { queue: true });
            },
          }),
      });
    }
    return true;
  };

  const pickWhy = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      setWhyDone(true);
      k.say(T.whyRight, { mood: "happy" });
      return;
    }
    k.react("wrongPick");
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC, {
      then: () => c.run("rows", SLOTS.length, { speak: true, then: () => k.say(T.whyOnce, { mood: "curious" }) }),
    });
  };

  // Mama's 6 pieces: a light rim until counted, then the number she gave it (small step only).
  const mamaCells: GridCell[] = cakeCells("m", 2, 3).map((cell, i) => {
    const at = counted.indexOf(i);
    return { ...cell, pic: <CakePieceSvg size={P - 2} lit={step === "small" && at < 0} />, badge: step === "small" && at >= 0 ? at + 1 : undefined };
  });
  const firstOpen = ALL_COUNTED.find((i) => !counted.includes(i));

  // Oma's tray: the copies in their slots, a thin border per copy, a glow on the row being counted.
  const rows = c.shown("rows");
  const copies = c.shown("copies");
  const cells = SLOTS.flatMap((at, i) => (placed[i] === undefined ? [] : cakeCells(`cp${placed[i]}`, 2, 3, at.r, at.c)));
  const outlines: GridOutline[] = [rimOutline(ROWS, COLS)];
  SLOTS.forEach((at, i) => {
    if (placed[i] !== undefined) outlines.push({ id: `b${i}`, at, color: "#8A5A2E", width: 2, radius: 4 });
    const lit = rows > 0 && (i < 2 ? rows <= 2 : rows > 2);
    if (lit) outlines.push({ id: `g${i}`, at, color: "#FFB000", width: 5, radius: 4, glow: true });
  });
  const badges = Math.max(rows, copies);
  const firstEmpty = SLOTS.findIndex((_, i) => placed[i] === undefined);
  const filling = step === "fill" && !full;
  const showStack = (step === "claim" || step === "fill") && !full;
  const chips = step !== "intro" && (step !== "small" || allCounted);

  const hint: Bi | null =
    step === "small"
      ? allCounted
        ? T.hintNext
        : T.hintCount
      : step === "claim"
        ? pick === null
          ? T.hintPredict
          : null
        : step === "fill"
          ? full
            ? T.hintNext
            : T.hintFill
          : step === "why"
            ? whyDone
              ? T.hintNext
              : T.hintWhy
            : T.hintIntro;

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="twice-board">
            <div className="twice-col" style={{ width: 176 }}>
              <Label line={T.labelMama} />
              <MamaTray r={2} c={3} p={P} cells={mamaCells}>
                {step === "small" &&
                  !allCounted &&
                  mamaCells.map((cell, i) => (
                    <GridTap key={cell.id} at={{ r: cell.r, c: cell.c }} label={T.ariaPiece} guide={i === firstOpen} onTap={() => tapPiece(i)} />
                  ))}
              </MamaTray>
              {chips && (
                <div className="twice-chips">
                  <Chip line={T.sideLen(3)} />
                  <Chip line={T.sideWid(2)} />
                </div>
              )}
              {step !== "intro" && (
                <div className="twice-bowl">
                  <BowlSvg size={48} />
                  <Txt line={T.bowlOne} />
                </div>
              )}
              {showStack ? (
                <div className="twice-tool">
                  <GridCarry
                    key={copyNo}
                    id={`cp${copyNo}`}
                    label={T.ariaCopy}
                    rows={2}
                    cols={3}
                    p={P}
                    scope={scope}
                    cells={cakeCells(`cp${copyNo}`, 2, 3)}
                    pic={<CakePieceSvg size={P - 2} />}
                    disabled={step === "claim"}
                    guide={filling}
                    stack
                  />
                  <Label line={T.labelStack} />
                </div>
              ) : (
                <Person who="mama" size={64} />
              )}
            </div>
            <div className="twice-col">
              <Label line={T.labelOma} />
              <Grid
                rows={ROWS}
                cols={COLS}
                pitch={P}
                scope={scope}
                cells={cells}
                pic={<CakePieceSvg size={P - 2} />}
                label={T.labelOma}
                ground="lines"
                outlines={outlines}
                reserve={RIM}
                className="twice-tray"
              >
                {filling &&
                  SLOTS.map((at, i) => (
                    <GridSpot key={i} at={at} id={`s${i}`} label={T.ariaSlot(i + 1)} unmarked={placed[i] !== undefined} guide={i === firstEmpty} />
                  ))}
                {SLOTS.slice(0, badges).map((at, i) => (
                  <SlotBadge key={i} at={at} n={i + 1} />
                ))}
              </Grid>
              {chips && <Chip line={T.sideLen(COLS)} />}
            </div>
            <div className="twice-side">
              <Person who="babaanne" size={64} />
              {chips && <Chip line={T.sideWid(ROWS)} />}
            </div>
          </div>
        </PickPlace>
        {hint && <Hint key={`${step}:${hint.de}`} line={hint} />}
      </Scene>
      <Actions compact={step !== "why" || whyDone}>
        {step === "intro" && <StartButton pop onClick={onStart} />}
        {step === "claim" && pick === null && <NumberChoices options={options} onPick={predict} />}
        {step === "why" && !whyDone && (
          <div className="twice-why">
            <WhyChooser reasons={REASONS} onPick={pickWhy} prompt={null} right="a" />
          </div>
        )}
        {((step === "small" && allCounted) || (step === "fill" && full) || (step === "why" && whyDone)) && <NextButton onClick={onNext} />}
      </Actions>
      <TwiceLook />
    </>
  );
}
