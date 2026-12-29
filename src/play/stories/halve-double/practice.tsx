import { useEffect, useState } from "react";
import { BAR_PX, KIT, PracticeBar, fitPitch, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, FitShape, Pitch, Practice } from "../../kit/index.ts";
import { lenShown, missKind, productOptions, roundOf, rowsShown, slotFor } from "./draws.ts";
import type { K, Miss, SlotCycle } from "./draws.ts";
import { HandleBoard } from "./handles.tsx";
import type { HandleConfig, Moment } from "./handles.tsx";
import { T } from "./text.ts";
import type { Tray } from "./tray.ts";

const MISS_LINE: Readonly<Record<Miss, Bi>> = { quarter: T.missQuarter, half: T.missHalf, double: T.missDouble, near: T.missNear };

const BOX = { w: 552, h: 296 };
function shapesOf(t: { r: number; L: number }): FitShape[] {
  const s: FitShape[] = [{ rows: t.r, cols: t.L }];
  if (t.r % 2 === 0 && rowsShown(t)) s.push({ rows: t.r, cols: 2 * t.L, padH: 16 });
  if (t.L % 2 === 0 && lenShown(t)) s.push({ rows: 2 * t.r, cols: t.L, padW: 16, padH: 16 });
  return s;
}
const squareP = (t: Tray): number => fitPitch(shapesOf(t), BOX, { max: 40 });
const isBars = (t: Tray): boolean => squareP(t) < BAR_PX || t.r * t.L > 200;

/** Square cells; bars get their own pitch per axis, so long thin trays keep rows tall enough to read. */
function practicePitch(t: Tray): Pitch {
  const p = squareP(t);
  if (!isBars(t)) return { x: p, y: p };
  const s = shapesOf(t);
  return {
    x: fitPitch(s.map((x) => ({ rows: 0, cols: x.cols, padW: x.padW })), BOX, { max: 40 }),
    y: fitPitch(s.map((x) => ({ rows: x.rows, cols: 0, padH: x.padH })), BOX, { max: 28 }),
  };
}

const variant = (t: Tray): "more" | "last" => (t.r % 2 === 0 && t.r >= 4 ? "more" : "last");

export function PracticeRound({
  draw,
  band,
  round,
  practice,
  slots,
  scope,
  onBack,
}: {
  draw: Draw<K>;
  band: Band;
  round: number;
  practice: Practice<K>;
  slots: SlotCycle;
  scope: string;
  onBack: () => void;
}) {
  const k = useKitty();
  const { r, L, kind } = roundOf(draw.i, band);
  const ab = r * L;
  // Built once per round (the story keys this component by round).
  const [options] = useState(() => productOptions(ab, slotFor(slots, round)));
  const hasHandle = rowsShown({ r }) || lenShown({ r, L });

  useEffect(() => {
    k.say(hasHandle ? T.pScene[kind] : T.pSceneNoHandle, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the story keys this component by round

  const slideAxis = (m: Moment) => (m.tray.phase.kind === "slide" ? m.tray.phase.axis : null);
  const cfg: HandleConfig = {
    r,
    L,
    kind,
    pitchOf: practicePitch,
    barsOf: isBars,
    handles: (t) => ({ rows: rowsShown(t), len: lenShown(t) }),
    // The even handle is the answer: the hand shows it only after a try on the odd one (as on Opa's seed tray).
    guide: (t, slides, tried) =>
      slides > 0 || !tried ? null : t.r % 2 === 0 && rowsShown(t) ? "rows" : t.L % 2 === 0 && lenShown(t) ? "len" : null,
    options,
    choicesAtOnce: !hasHandle,
    roomAbove: true,
    practice: true,
    oddLine: (axis) => (axis === "rows" ? T.pOddRows[kind] : T.pOddLen[kind]),
    cutLine: (axis) => (axis === "rows" ? T.pRowCut : T.pLenCut),
    slidLine: (m) => T.afterSlide[variant(m)],
    onRight: () => {
      k.say(T.pRight, { mood: "proud" });
      k.say(T.pNext, { queue: true });
    },
    missLine: (x) => MISS_LINE[missKind(x, ab)],
    hint: (m) => {
      const ax = slideAxis(m);
      if (m.done) return null;
      if (ax) return ax === "rows" ? T.hintSlide : T.hintPotSlide;
      if (!hasHandle) return T.hintPickOnly;
      if (m.slides === 0) return T.hintP;
      return variant(m.tray) === "more" ? T.hintPick : T.hintPickOnly;
    },
    help: (m) => {
      const ax = slideAxis(m);
      if (m.done) return T.pNext;
      if (ax) return ax === "rows" ? T.helpSlide : T.helpPotSlide;
      if (!hasHandle) return T.helpPickOnly;
      if (m.slides === 0) return T.helpP;
      return variant(m.tray) === "more" ? T.helpPick : T.helpPickOnly;
    },
  };
  return (
    <HandleBoard
      cfg={cfg}
      scope={scope}
      actions={(done) => <PracticeBar practice={practice} back={{ label: KIT.back, onClick: onBack }} guide={done} />}
    />
  );
}
