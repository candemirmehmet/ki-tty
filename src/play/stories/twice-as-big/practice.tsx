import { useEffect, useState } from "react";
import { Actions, Grid, GridSpot, Hint, KIT, NumberChoices, PickPlace, PracticeBar, Scene, fitPitch, pick as pickLine, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, GridCell, GridOutline, Practice, PracticeSpec } from "../../kit/index.ts";
import { CakePieceSvg } from "./art.tsx";
import {
  Chip,
  GridCarry,
  Label,
  MamaTray,
  NAIL_RESERVE,
  NailSpot,
  SlotBadge,
  Spool,
  TrayBodySpot,
  TwiceLook,
  cakeCells,
  copyOptions,
  nailRect,
  pieceOptions,
  rimOutline,
  slotsOf,
  stringLines,
} from "./parts.tsx";
import { T, pairKey } from "./text.ts";

// Mama's small tray: r rows (1 to 3) x c columns (2 to 4), 2 to 12 pieces. `pair` picks [a along, d down]:
// normal from NORMAL_PAIRS (copies 4, 9, 2, 2; big tray up to 9 x 12, 4 to 108 pieces), steep from STEEP_PAIRS
// (copies 16, 6, 6; big tray up to 12 x 16, 12 to 192 pieces). rev 2 (steep only, about 1 round in 3) gives
// the big tray by its sides alone. Every draw is valid, so no `where`.
export type K = "r" | "c" | "pair" | "rev";
const NORMAL_PAIRS = [
  [2, 2],
  [3, 3],
  [2, 1],
  [1, 2],
] as const;
const STEEP_PAIRS = [
  [4, 4],
  [2, 3],
  [3, 2],
] as const;
export const SPEC: PracticeSpec<K> = {
  normal: { r: [1, 3], c: [2, 4], pair: [0, 3], rev: [0, 0] },
  steep: { r: [1, 3], c: [2, 4], pair: [0, 2], rev: [0, 2] },
};

/** Pieces are asked only up to this many; above it KI-tty says the total. */
const ASK_PIECES = 72;

/**
 * One pitch for both trays: the big tray in 384 x 300, both trays side by side in about 656 px with the
 * nails, and Mama's tray with the copy stack and the spool under it in the left column's height.
 */
export function pitchFor(r: number, c: number, R: number, C: number): number {
  const fit = fitPitch({ rows: R, cols: C }, { w: 384, h: 300 }, { max: 48 });
  // 556 = 656 minus rim and stack shadow (28), the gap (16) and the nail reserve with the rim (56).
  return Math.min(fit, Math.floor(556 / (c + C)), Math.floor(112 / r));
}

// Options are drawn once per draw (StrictMode renders twice; the draw object stays the same).
const drawn = new WeakMap<object, { copies?: number[]; pieces?: number[] }>();
function once(d: object, kind: "copies" | "pieces", make: () => number[]): number[] {
  const entry = drawn.get(d) ?? {};
  const v = entry[kind] ?? make();
  drawn.set(d, { ...entry, [kind]: v });
  return v;
}

type Phase = "predict" | "check" | "pieces" | "done";
/** The tool she touched last in a fill round: the other tool's targets lose their ring while it is in hand. */
type Tool = "copy" | "spool" | null;

export function Round({
  draw,
  band,
  scope,
  practice,
  onBack,
}: {
  draw: Draw<K>;
  band: Band;
  scope: string;
  practice: Practice<K>;
  onBack: () => void;
}) {
  const k = useKitty();
  const cnt = useCounting();
  const { r, c } = draw;
  const [a, d] = band === "steep" ? STEEP_PAIRS[draw.pair] : NORMAL_PAIRS[draw.pair];
  const judged = band === "steep";
  const reverse = judged && draw.rev === 2;
  const R = r * d;
  const C = c * a;
  const rc = r * c;
  const n = a * d;
  const total = rc * n;
  const ask = total <= ASK_PIECES;
  const p = pitchFor(r, c, R, C);
  const fill = band === "normal" && c * p >= 48 && r * p >= 48;
  const strings = a - 1 + (d - 1);
  const slots = slotsOf(r, c, a, d);
  const copyOpts = once(draw, "copies", () => copyOptions(a, d));
  // Drawn only in rounds that ask, so the slot rotation follows the questions she sees.
  const pieceOpts = ask ? once(draw, "pieces", () => pieceOptions(rc, a, d)) : [];

  const [phase, setPhase] = useState<Phase>("predict");
  const [pick, setPick] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [laid, setLaid] = useState(0);
  const [placed, setPlaced] = useState<Readonly<Record<number, number>>>({});
  const [copyNo, setCopyNo] = useState(0);
  const [usedCopy, setUsedCopy] = useState(false);
  const [tool, setTool] = useState<Tool>(null);

  const help: Bi =
    phase === "predict" ? T.helpP : phase === "check" ? (fill ? T.helpCheck : T.helpCheckStrings) : phase === "pieces" ? T.helpPieces : T.helpPDone;
  useHelp(help);

  useEffect(() => {
    k.say(reverse ? T.pRevScene : pickLine(T.pScene, pairKey(a, d)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseCopies = (x: number) => {
    k.cut();
    setPicked(x);
    if (!judged) {
      setPick(x);
      setPhase("check");
      k.say(fill ? T.pCheck : T.pCheckStrings, { mood: "curious" });
      return;
    }
    if (x === n) {
      sfx.done();
      setPick(x);
      setPhase("check");
      k.say(T.pCopyRight, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(x === a + d ? T.pCopyPlus : x === a || x === d ? T.pCopyOne : T.pCopyOther, { mood: "thinking" });
  };

  const finish = () => {
    k.cut();
    sfx.group();
    setPhase(ask ? "pieces" : "done");
    setPicked(null);
    const said = pick;
    cnt.run("copies", n, {
      speak: true,
      then: () => {
        k.say(pickLine(T.pCopies, pairKey(a, d)), { mood: "happy" });
        k.say(said === null || said === n ? T.pRight : T.pOther, { queue: true });
        if (ask) k.say(T.pPiecesAsk, { queue: true });
        else {
          k.say(pickLine(T.pBigPieces, 100 * n + rc), { mood: "proud", queue: true });
          k.say(T.pNextDo, { queue: true });
        }
      },
    });
  };

  const choosePieces = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === total) {
      sfx.done();
      k.react("cheer");
      setPhase("done");
      k.say(T.pPiecesRight, { mood: "proud" });
      k.say(T.pNextDo, { queue: true });
      return;
    }
    sfx.lookAgain();
    // rc is one small cake; rc * a one row of copies (only with more rows); rc * d one column (only with more columns).
    const line =
      x === rc * (a + d)
        ? T.pPiecesPlus
        : x === rc
          ? T.pPiecesOne
          : x === rc * a && d > 1
            ? T.pPiecesAlong
            : x === rc * d && a > 1
              ? T.pPiecesDown
              : x === 2 * rc
                ? T.pPiecesTwice
                : x === total - rc || x === total + rc
                  ? T.pPiecesNear
                  : T.pPiecesCount;
    k.say(line, { mood: "thinking" });
  };

  const onPlace = (piece: string, spot: string): boolean => {
    if (phase !== "check") return false;
    if (piece === "spool") {
      if (spot === "nail") {
        const m = laid + 1;
        setLaid(m);
        if (m === strings) finish();
        return true;
      }
      if (spot === "tray" || spot.startsWith("s")) {
        k.cut();
        k.say(T.stringOnTray, { mood: "thinking" });
      }
      return false;
    }
    if (piece.startsWith("cp") && spot === "nail") {
      k.cut();
      k.say(T.copyOnNail, { mood: "thinking" });
      return false;
    }
    if (!piece.startsWith("cp") || !spot.startsWith("s")) return false;
    const i = Number(spot.slice(1));
    if (placed[i] !== undefined) {
      k.cut();
      k.say(T.takenCake, { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [i]: copyNo };
    setPlaced(next);
    setCopyNo(copyNo + 1);
    setUsedCopy(true);
    if (Object.keys(next).length === n) finish();
    return true;
  };

  const checking = phase === "check";
  const shown = phase === "pieces" || phase === "done";
  const counted = cnt.shown("copies");
  const firstEmpty = slots.findIndex((_, i) => placed[i] === undefined);
  // The show-me hand follows the copies once she has taken or placed one, else the spool.
  const copyWay = usedCopy || tool === "copy";

  // Copies she placed stay; once checked, every slot gets a dashed line and the empty ones a faded copy.
  const cells: GridCell[] = slots.flatMap((at, i) =>
    placed[i] !== undefined ? cakeCells(`cp${placed[i]}`, r, c, at.r, at.c) : shown ? cakeCells(`g${i}`, r, c, at.r, at.c, true) : [],
  );
  const outlines: GridOutline[] = [rimOutline(R, C)];
  slots.forEach((at, i) => {
    if (shown) outlines.push({ id: `slot${i}`, at, look: "dashed", color: "#6C7BD9", width: 2, radius: 4 });
    else if (placed[i] !== undefined) outlines.push({ id: `b${i}`, at, color: "#8A5A2E", width: 2, radius: 4 });
  });

  const hint: Bi =
    phase === "predict"
      ? T.hintPredict
      : phase === "pieces"
        ? T.hintPieces
        : checking
          ? fill
            ? usedCopy
              ? T.hintFill
              : T.hintCheck
            : T.hintString
          : T.hintPDone;
  const leftW = Math.max(c * p + 28, 160);
  // As wide as the tray with its reserve, so the label row wraps under it; 232 keeps "Babaannenin tepsisi" on one line.
  const rightW = Math.max(C * p + 56, 232);

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="twice-board">
            <div className="twice-col" style={{ width: leftW }}>
              <Label line={T.labelMama} />
              <MamaTray r={r} c={c} p={p} />
              <div className="twice-chips">
                <Chip line={T.sideLen(c)} />
                <Chip line={T.sideWid(r)} />
              </div>
              {checking && fill && (
                <div className="twice-tool" onPointerDownCapture={() => setTool("copy")} onKeyDownCapture={() => setTool("copy")}>
                  <GridCarry
                    key={copyNo}
                    id={`cp${copyNo}`}
                    label={T.ariaCopy}
                    rows={r}
                    cols={c}
                    p={p}
                    scope={scope}
                    cells={cakeCells(`cp${copyNo}`, r, c)}
                    pic={<CakePieceSvg size={p - 2} />}
                    guide={copyWay}
                    stack
                  />
                  <Label line={T.labelStack} />
                </div>
              )}
              {checking && (
                <div onPointerDownCapture={() => setTool("spool")} onKeyDownCapture={() => setTool("spool")}>
                  <Spool guide={!copyWay} />
                </div>
              )}
            </div>
            <div className="twice-col" style={{ width: rightW }}>
              <Grid
                rows={R}
                cols={C}
                pitch={p}
                scope={scope}
                cells={cells}
                pic={<CakePieceSvg size={p - 2} />}
                label={T.labelOma}
                ground="lines"
                outlines={outlines}
                lines={stringLines(laid, r, c, a, R, C, p)}
                reserve={{ top: NAIL_RESERVE, right: NAIL_RESERVE, bottom: 8, left: 8 }}
                className="twice-tray"
              >
                {checking && !fill && <TrayBodySpot rows={R} cols={C} />}
                {checking &&
                  fill &&
                  slots.map((at, i) => (
                    <GridSpot
                      key={i}
                      at={at}
                      id={`s${i}`}
                      label={T.ariaSlot(i + 1)}
                      unmarked={placed[i] !== undefined || tool === "spool"}
                      guide={copyWay && i === firstEmpty}
                    />
                  ))}
                {checking && laid < strings && <NailSpot at={nailRect(laid, r, c, a, C, p)} unmarked={fill && tool === "copy"} guide={!copyWay} />}
                {slots.slice(0, counted).map((at, i) => (
                  <SlotBadge key={i} at={at} n={i + 1} />
                ))}
              </Grid>
              <div className="twice-row" style={{ paddingLeft: 8 }}>
                <Label line={T.labelOma} />
                <Chip line={T.sideLen(C)} />
                <Chip line={T.sideWid(R)} />
              </div>
            </div>
          </div>
        </PickPlace>
        <Hint key={`${phase}:${hint.de}`} line={hint} />
      </Scene>
      <Actions compact>
        {phase === "predict" && <NumberChoices key="copies" options={copyOpts} picked={judged ? picked : null} onPick={chooseCopies} guide />}
        {phase === "pieces" && <NumberChoices key="pieces" options={pieceOpts} picked={picked} onPick={choosePieces} guide />}
        {phase === "done" && <PracticeBar practice={practice} guide back={{ label: KIT.back, onClick: onBack }} />}
      </Actions>
      <TwiceLook />
    </>
  );
}
