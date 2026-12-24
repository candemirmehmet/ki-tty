// Practice: one bed per round. Normal: slanted beds to cut and slide, about one round in three a corner bed
// with Mama's copies. Steep: a triangle with its top over the base, or a bed with one slanted side, cut into
// corner beds. She always picks the count from three numbers; the right one changes its place.
import { useEffect, useState } from "react";
import { NumberChoices, drawNumbers, randInt, sfx, shuffle, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw } from "../../kit/index.ts";
import { CornerBoard } from "./corner.tsx";
import { CutBoard } from "./cut.tsx";
import { allSlanted, apexTri, buildOptions, ccw, cutApart, fanLines, parLines, parallelogram, rightTrap } from "./geom.ts";
import type { CutLine, Orient, Poly, Slot } from "./geom.ts";
import { parFence } from "./boards.tsx";
import { COLS, PITCH } from "./parts.tsx";
import { TRAP, TRI, trapOk, triOk } from "./draws.ts";
import type { K } from "./draws.ts";
import { apexPool, parPool, trapPool, triPool } from "./pools.ts";
import type { Pool } from "./pools.ts";
import { T } from "./text.ts";

export type Kind = "par" | "tri" | "apex" | "trap";

/** Items in a shuffled order, again and again; the first of a new pass is never the last of the old one. */
export function cycle<T>(items: readonly T[]): () => T {
  let queue: T[] = [];
  let last: T | undefined;
  return () => {
    if (queue.length === 0) {
      do queue = shuffle(items);
      while (items.length > 1 && queue[0] === last);
    }
    last = queue.shift() as T;
    return last;
  };
}

export interface RoundInfo {
  readonly kind: Kind;
  /** Where the right number sits among the three. */
  readonly slot: Slot;
  /** Where the straight cut sits among the lines: 0 left, 1 middle, 2 right. */
  readonly vslot: number;
  readonly seed: number;
}

/** What the next round is: kinds by turns per band, the right number's place and the straight line's place by cycles. */
export function roundPlanner(): (band: Band) => RoundInfo {
  const normal: Kind[] = ["par", "par", "tri"];
  const steep: Kind[] = ["apex", "trap"];
  let n = randInt(0, 2);
  let m = randInt(0, 1);
  const slots = { normal: cycle<Slot>(["smallest", "middle", "largest"]), steep: cycle<Slot>(["smallest", "middle", "largest"]) };
  const vs = cycle([0, 1, 2]);
  return (band) => {
    const kind = band === "normal" ? normal[n++ % 3] : steep[m++ % 2];
    return { kind, slot: slots[band](), vslot: vs(), seed: Math.random() };
  };
}

const steepPitch = (cols: number, rows: number) => Math.min(PITCH, Math.floor(624 / cols), Math.floor(264 / rows));

interface Setup {
  readonly pool: Pool;
  readonly start: Bi;
  readonly tri?: { a: number; d: number; orient: Orient };
  readonly cut?: { bed: Poly; cols: number; rows: number; pitch: number; lines: CutLine[]; slide: number | null; o?: number };
}

/** A slanted cut from the top point down to `q` only where one piece has no square corner, so pSlantPieces holds. */
const slantKeep = (bed: Poly, top: number, h: number) => (q: number) => {
  const { left, right } = cutApart(bed, q, top, h);
  return allSlanted(ccw(left)) || allSlanted(ccw(right));
};

function setup(kind: Kind, draw: Draw<K>, info: RoundInfo): Setup {
  if (kind === "par") {
    const { b, h, o } = draw;
    return { pool: parPool(b, h, o), start: T.pPar, cut: { bed: parallelogram(b, h, o), cols: COLS, rows: h, pitch: PITCH, lines: parLines(b, o, COLS, info.vslot, info.seed), slide: b, o } };
  }
  if (kind === "apex") {
    const base = 2 * draw.b;
    const bed = apexTri(base, draw.h, draw.o);
    return { pool: apexPool(base, draw.h, draw.o), start: T.pApex, cut: { bed, cols: base, rows: draw.h, pitch: steepPitch(base, draw.h), lines: fanLines(base, draw.o, info.vslot, info.seed, slantKeep(bed, draw.o, draw.h)), slide: null } };
  }
  if (kind === "trap") {
    const { t, w, h } = drawNumbers(TRAP, trapOk);
    const bed = rightTrap(t, w, h);
    return { pool: trapPool(t, w, h), start: T.pTrap, cut: { bed, cols: t + w, rows: h, pitch: steepPitch(t + w, h), lines: fanLines(t + w, t, info.vslot, info.seed, slantKeep(bed, t, h)), slide: null } };
  }
  const { a, d } = drawNumbers(TRI, triOk);
  return { pool: triPool(a, d), start: T.pTri, tri: { a, d, orient: Math.random() < 0.5 ? "bl" : "br" } };
}

export function Round({ draw, info, round, onDone }: { draw: Draw<K>; info: RoundInfo; round: number; onDone: () => void }) {
  const k = useKitty();
  const [su] = useState(() => setup(info.kind, draw, info));
  const [opts] = useState(() => buildOptions(su.pool.right, su.pool.pool, info.slot, info.seed));
  const [pick, setPick] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  useEffect(() => {
    k.say(su.start, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const right = su.pool.right;
  const choose = (n: number) => {
    k.cut();
    setPick(n);
    if (n === right) {
      setWon(true);
      sfx.done();
      k.say(T.right, { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      onDone();
      return;
    }
    k.react("wrongPick");
    k.say(opts.why.get(n) ?? T.pickAgain);
    k.say(T.pickAgain, { queue: true });
  };
  const countHelp = info.kind === "par" ? T.helpPCount : info.kind === "tri" ? T.helpPTriCount : T.helpPSteepCount;
  const extra = {
    below: <NumberChoices options={opts.options} picked={pick} disabled={won} onPick={choose} />,
    hint: won ? T.hintPDone : T.hintPick,
    help: won ? T.pNextDo : countHelp,
  };
  const scope = `slanted-bed-p${round}`;

  if (su.tri) return <CornerBoard scope={scope} a={su.tri.a} d={su.tri.d} orient={su.tri.orient} chooseHelp={T.helpPTri} fitLine={T.pTriCount} extra={extra} />;
  const c = su.cut!;
  const par = c.slide !== null;
  return (
    <CutBoard
      scope={scope}
      bed={c.bed}
      cols={c.cols}
      rows={c.rows}
      pitch={c.pitch}
      lines={c.lines}
      slide={c.slide}
      fence={par && c.o !== undefined ? parFence(c.o, c.rows) : undefined}
      chooseHelp={par ? T.helpPPar : T.helpPSteep}
      wrongLine={(l) => (!par ? T.pSlantPieces : l.tx - l.bx === c.o ? T.sameShape : T.slantedAgain)}
      rightLine={par ? T.pCount : T.pCopies}
      onRight={par ? undefined : () => k.say(T.pSteepCount, { queue: true })}
      extra={extra}
    />
  );
}
