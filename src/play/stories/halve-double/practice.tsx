import { useEffect, useState } from "react";
import { BAR_PX, KIT, PracticeBar, fitPitch, shuffle, useKitty } from "../../kit/index.ts";
import type { Band, Draw, FitShape, Pitch, Practice, PracticeSpec } from "../../kit/index.ts";
import { HandleBoard } from "./handles.tsx";
import type { HandleConfig, Moment } from "./handles.tsx";
import { T } from "./text.ts";
import type { Kind } from "./text.ts";
import type { Tray } from "./tray.ts";

/** One key: an index into the round list of the band. */
export type K = "i";
export const SPEC: PracticeSpec<K> = { normal: { i: [0, 13] }, steep: { i: [0, 15] } };

interface RoundDef {
  readonly r: number;
  readonly L: number;
  readonly kind: Kind;
}
const bread = (r: number, L: number): RoundDef => ({ r, L, kind: "bread" });

// No round has both numbers 10 or less, so none is a times-table fact that skips the idea.
// Normal: rows {2, 4, 6, 8} x length {15, 25, 50} up to 200, and 12 to 18 rows of 5 Guetzli.
const NORMAL: readonly RoundDef[] = [
  bread(2, 15), bread(2, 25), bread(2, 50), bread(4, 15), bread(4, 25), bread(4, 50), bread(6, 15),
  bread(6, 25), bread(8, 15), bread(8, 25),
  ...[12, 14, 16, 18].map((r) => ({ r, L: 5, kind: "guetzli" as const })),
];
// Steep: A {12, 16} x {15, 25}; B 12 to 18 rows of 50 (halve the rows, the 50 becomes 100);
// C {3, 5} x {12, 14, 16, 18} seed trays, where only the length halves.
const STEEP: readonly RoundDef[] = [
  bread(12, 15), bread(12, 25), bread(16, 15), bread(16, 25),
  ...[12, 14, 16, 18].map((r) => bread(r, 50)),
  ...[3, 5].flatMap((r) => [12, 14, 16, 18].map((L) => ({ r, L, kind: "pot" as const }))),
];

export const roundOf = (band: Band, i: number): RoundDef => (band === "steep" ? STEEP : NORMAL)[i];

// Handles show only while 3 or more rows are left: at 2 rows the last doubling is hers (2 x 15, 2 x 25, 2 x 50,
// and 2 x 30 after a slide). A length handle there would only turn 2 x 50 back into 4 x 25.
// Length also only while the doubled rows stay drawable.
const rowsShown = (t: { r: number }): boolean => t.r >= 3;
const lenShown = (t: { r: number; L: number }): boolean => rowsShown(t) && t.L >= 2 && 2 * t.r <= 24;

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

type Slot = 0 | 1 | 2;
// Where the right number sits (0 smallest, 1 middle, 2 largest): each once in every three rounds, never the
// same twice in a row, also across cycles. Kept per round so StrictMode's second initializer gets the same.
// One cycle per story mount (the story holds it): round numbers start again at 1 when the story reopens.
export interface SlotCycle {
  list: Slot[];
  last: Slot | -1;
  readonly memo: Map<number, Slot>;
}
export const newSlotCycle = (): SlotCycle => ({ list: [], last: -1, memo: new Map() });
function slotFor(cycle: SlotCycle, round: number): Slot {
  const hit = cycle.memo.get(round);
  if (hit !== undefined) return hit;
  const pos = (((round - 1) % 3) + 3) % 3;
  if (pos === 0 || cycle.list.length === 0) {
    const l = shuffle<Slot>([0, 1, 2]);
    if (l[0] === cycle.last) [l[0], l[1]] = [l[1], l[0]];
    cycle.list = l;
  }
  const s = cycle.list[pos];
  cycle.last = s;
  cycle.memo.set(round, s);
  return s;
}

/** Three numbers: the product and two tempting ones, "halve both" (ab / 4) among them whenever it is whole. */
export function productOptions(ab: number, slot: Slot): number[] {
  const uniq = (xs: (number | null)[]) => [...new Set(xs.filter((x): x is number => x !== null && Number.isInteger(x) && x > 0 && x !== ab))];
  const below = uniq([ab % 4 === 0 ? ab / 4 : null, ab / 2, ab - 10]).slice(0, 2);
  const above = uniq([2 * ab <= 1000 ? 2 * ab : null, ab + 10, ab + 100 <= 1000 ? ab + 100 : null]).slice(0, 2);
  const two = slot === 0 ? above : slot === 2 ? below : [shuffle(below)[0], shuffle(above)[0]];
  return [ab, ...two].sort((a, b) => a - b);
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
  const { r, L, kind } = roundOf(band, draw.i);
  const ab = r * L;
  // Built once per round (the story keys this component by round).
  const [options] = useState(() => productOptions(ab, slotFor(slots, round)));
  const hasHandle = rowsShown({ r }) || lenShown({ r, L });

  useEffect(() => {
    k.say(T.pScene(r, L, kind, hasHandle), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const slideAxis = (m: Moment) => (m.tray.phase.kind === "slide" ? m.tray.phase.axis : null);
  const cfg: HandleConfig = {
    r,
    L,
    kind,
    pitchOf: practicePitch,
    barsOf: isBars,
    handles: (t) => ({ rows: rowsShown(t), len: lenShown(t) }),
    guide: (t, slides) => (slides > 0 ? null : t.r % 2 === 0 && rowsShown(t) ? "rows" : t.L % 2 === 0 && lenShown(t) ? "len" : null),
    options,
    choicesAtOnce: !hasHandle,
    roomAbove: true,
    practice: true,
    oddLine: (axis, t) => (axis === "rows" ? T.pOddRows(t.r, kind) : T.pOddLen(t.L, kind)),
    cutLine: (axis) => (axis === "rows" ? T.pRowCut : T.pLenCut),
    slidLine: (m) => T.afterSlide(m.r, m.L, kind, variant(m)),
    onRight: (m) => {
      // Picked before any slide (2 x 15): name the one halving that shows it, 1 x 30.
      const same = m.r === r && m.L === L;
      const [r2, L2] = !same ? [m.r, m.L] : r % 2 === 0 ? [r / 2, 2 * L] : [2 * r, L / 2];
      k.say(T.pRight(ab, r, L, r2, L2, kind), { mood: "proud" });
      k.say(T.pNext, { queue: true });
    },
    missLine: (x) =>
      x * 4 === ab ? T.missQuarter(x, kind) : x * 2 === ab ? T.missHalf(x, kind) : x === 2 * ab ? T.missDouble(x, kind) : T.missNear,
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
