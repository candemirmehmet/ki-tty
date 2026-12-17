// Practice. Normal: a new bed of bags k + 1 to k + 9: pour, the line total, the centre by its 4 pairs, then
// the pairs. Steiler: Opa's triangle (sides of 9, then 12) or Dürer's 4 x 4 square, where she lays the corners.
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Grid, GridAt, GridSpot, Hint, NumberChoices, PickPlace, Scene, Spot, nudgeWatch, pick as pickLine, sfx, showMe, shuffle, useHelp, useKitty, useWatching } from "../../kit/index.ts";
import type { Bi, GridFly, GridOutline, PracticeSpec } from "../../kit/index.ts";
import { PatchSvg, TulipBagSvg } from "./art.tsx";
import { CENTRE, DUERER, DUERER_CORNERS, EMPTY, LINES4, pairsFor, range, withCentre } from "./logic.ts";
import type { Bed } from "./logic.ts";
import { usePairs } from "./pairs.ts";
import { BagRow, BasketHeap, BedBoard, CHIP_RESERVE, LineChips } from "./parts.tsx";
import { T } from "./text.ts";

export type K = "k" | "mode";
// Normal: mode 0 with k from 1 to 10. Steiler: mode 1 (triangle, sides 9), 2 (triangle, sides 12), 3 (Dürer).
export const SPEC: PracticeSpec<K> = {
  normal: { k: [1, 10], mode: [0, 0] },
  steep: { k: [0, 0], mode: [1, 3] },
  where: (d, band) => (band === "normal" ? d.mode === 0 : d.mode >= 1),
};

/** What every round gets from the story: options in the visit's slot cycle, and values fixed for the round. */
export interface RoundKit {
  /** Three options with the right one in the next slot of the visit's cycle; the same on every render of the round. */
  options(key: string, right: number, small: readonly number[], large: readonly number[]): number[];
  /** A value made once per round (a shuffled row). */
  once<V>(key: string, make: () => V): V;
  readonly scope: string;
  readonly onDone: () => void;
  readonly bar: ReactNode;
}

type Pour = "full" | "pouring" | "done";
const SPACER = <div className="magic-square-choices" />;

/** The normal round: bags k + 1 to k + 9, line 3k + 15, centre k + 5, pairs to 2k + 10. */
export function NormalRound({ off, kit }: { off: number; kit: RoundKit }) {
  const k = useKitty();
  const set = range(off + 1, 9);
  const L = 3 * off + 15;
  const total = 9 * off + 45;
  const c = off + 5;
  const t = 2 * off + 10;
  // Shuffled, so the middle of the row never shows the centre bag.
  const order = kit.once("row", () => shuffle(set));
  const options = kit.options("line", L, [15, off + 5, L - 3], [L + 3, total]);
  const [phase, setPhase] = useState<"pour" | "line" | "centre" | "pairs" | "done">("pour");
  const [pour, setPour] = useState<Pour>("full");
  const [picked, setPicked] = useState<number | null>(null);
  const [refused, setRefused] = useState(0);
  const [bed, setBed] = useState<Bed>(EMPTY);
  const pairs = usePairs({
    bed,
    setBed,
    set,
    t,
    target: L,
    offset: off,
    onSolved: () => {
      sfx.done();
      k.react("cheer");
      setPhase("done");
      k.say(T.pDone, { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      kit.onDone();
    },
  });

  const help = useMemo<Bi>(
    () => (phase === "pour" ? T.helpPPour : phase === "line" ? pickLine(T.helpPLine, 3) : phase === "centre" ? T.helpPCentre : phase === "pairs" ? T.helpFinish : T.pNextDo),
    [phase],
  );
  useHelp(help);

  useMountSay(T.pScene);

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "basket" && spot === "heap") {
      k.cut();
      setPour("pouring");
      return true;
    }
    const n = Number(piece.slice(1));
    if (phase === "centre") {
      if (spot === "row") return undefined;
      k.cut();
      if (spot !== `p${CENTRE}`) {
        k.say(T.pOuterFirst, { mood: "thinking" });
        return false;
      }
      if (n !== c) {
        setRefused(refused + 1);
        k.say(pickLine(T.pCentreWrong, pairsFor(n, set, L).length), { mood: "thinking" });
        return false;
      }
      setBed(withCentre(c));
      setPhase("pairs");
      k.say(T.pCentreRight, { mood: "happy" });
      return true;
    }
    if (phase === "pairs") return pairs.drop(n, spot === "row" ? "row" : Number(spot.slice(1)));
    return undefined;
  };

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === L) {
      setPhase("centre");
      k.say(T.pLineRight, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(x === 15 ? T.exMiss15 : pickLine(T.missShare, 3), { mood: "thinking" });
  };

  const bagsOut = phase !== "pour" && phase !== "line";
  return (
    <>
      <Scene>
        <BedBoard
          bed={bed}
          order={order}
          onPlace={onPlace}
          chips="all"
          target={phase === "pour" || phase === "line" ? null : L}
          patch={(i) =>
            phase === "centre" ? (i === CENTRE ? { accepts: true } : { accepts: true, unmarked: true }) : phase === "pairs" ? { accepts: i !== CENTRE } : { accepts: false }
          }
          still={phase === "done"}
          rowAccepts={phase === "pairs"}
          under={bagsOut ? undefined : phase === "line" ? <div className="magic-square-choices"><NumberChoices options={options} picked={picked} onPick={pick} guide /></div> : SPACER}
          guideBag={phase === "centre" ? (refused > 0 ? c : null) : phase === "pairs" ? (pairs.guide?.bag ?? null) : null}
          guidePatch={phase === "centre" ? (refused > 0 ? CENTRE : null) : phase === "pairs" ? (pairs.guide?.patch ?? null) : null}
          tapPatch={phase === "centre" && refused === 0 ? CENTRE : null}
          tapHelp={T.helpPCentre}
          scope="ms"
          panel={
            <BasketHeap
              total={total}
              phase={pour}
              scope={`${kit.scope}-heap`}
              heap={{ w: 200, h: 160 }}
              onPoured={() => {
                setPour("done");
                setPhase("line");
                k.say(T.pPoured);
              }}
            />
          }
        />
      </Scene>
      <Actions>
        <Hint line={phase === "pour" ? T.hintPPour : phase === "line" ? T.hintPick : phase === "centre" ? T.hintCentre : phase === "pairs" ? T.hintFinish : T.pNextDo} />
        {kit.bar}
      </Actions>
    </>
  );
}

/** The round's opening line, said once on mount (mount effects only say). */
function useMountSay(line: Bi) {
  const k = useKitty();
  useEffect(() => {
    k.say(line, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

// Triangle: corners 0 apex, 1 bottom left, 2 bottom right; sides 3 left, 4 right, 5 bottom.
const TRI_AT: readonly { x: number; y: number }[] = [
  { x: 330, y: 44 },
  { x: 150, y: 288 },
  { x: 510, y: 288 },
  { x: 240, y: 166 },
  { x: 420, y: 166 },
  { x: 330, y: 288 },
];
/** Each side: its two corners and its middle spot. */
const SIDES: readonly (readonly [number, number, number])[] = [
  [0, 1, 3],
  [0, 2, 4],
  [1, 2, 5],
];
const TRI_CHIP: readonly { x: number; y: number }[] = [
  { x: 180, y: 139 },
  { x: 480, y: 139 },
  { x: 330, y: 348 },
];

/** Opa's triangle: bags 1 to 6, every side S. The corners count twice: 3S minus 21. */
export function TriangleRound({ S, kit }: { S: 9 | 12; kit: RoundKit }) {
  const k = useKitty();
  const set = range(1, 6);
  const three = 3 * S;
  const cTotal = three - 21;
  const cornerSet = S === 9 ? [1, 2, 3] : [4, 5, 6];
  const order = kit.once("row", () => shuffle(set));
  const options = kit.options("tri", cTotal, S === 9 ? [3] : [6, 12], S === 9 ? [9, 15, 21, 27] : [21, 36]);
  const [phase, setPhase] = useState<"pour" | "pick" | "place" | "done">("pour");
  const [pour, setPour] = useState<Pour>("full");
  const [picked, setPicked] = useState<number | null>(null);
  const [placed, setPlaced] = useState<readonly (number | null)[]>([null, null, null, null, null, null]);
  const cornersIn = placed.slice(0, 3).every((v) => v !== null);

  const help = useMemo<Bi>(
    () => (phase === "pour" ? T.helpPPour : phase === "pick" ? pickLine(T.helpTriCorners, three) : phase === "place" ? T.helpTriPlace : T.pNextDo),
    [phase, three],
  );
  useHelp(help);
  useMountSay(pickLine(T.triScene, S));

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "basket" && spot === "heap") {
      k.cut();
      setPour("pouring");
      return true;
    }
    if (phase !== "place" || !spot.startsWith("t")) return undefined;
    const n = Number(piece.slice(1));
    const i = Number(spot.slice(1));
    k.cut();
    const next = placed.map((v, j) => (j === i ? n : v));
    if (i < 3) {
      if (next.slice(0, 3).every((v) => v !== null)) {
        const sum = (next[0] ?? 0) + (next[1] ?? 0) + (next[2] ?? 0);
        if (sum !== cTotal) {
          // The three bags go back at once; the line explains.
          setPlaced(placed.map((v, j) => (j < 3 ? null : v)));
          sfx.lookAgain();
          k.say(pickLine(T.triCornersOff, cTotal), { mood: "thinking" });
          return undefined;
        }
        sfx.group();
      }
      setPlaced(next);
      return true;
    }
    if (!cornersIn) {
      k.say(T.helpTriPlace, { mood: "thinking" });
      return false;
    }
    const [a, b] = SIDES[i - 3];
    const sum = (placed[a] ?? 0) + (placed[b] ?? 0) + n;
    if (sum !== S) {
      k.say(pickLine(T.triSideOff, S), { mood: "thinking" });
      return false;
    }
    setPlaced(next);
    sfx.group();
    if (next.every((v) => v !== null)) {
      sfx.done();
      k.react("cheer");
      setPhase("done");
      k.say(pickLine(T.triDone, S), { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      kit.onDone();
    }
    return undefined;
  };

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === cTotal) {
      setPhase("place");
      k.say(pickLine(T.triCornersRight, three), { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(pickLine(T.triMiss, three), { mood: "thinking" });
  };

  // The hand: corners first (the smallest bag of the right set onto the first empty corner), then the bag
  // that completes the first open side.
  let guideBag: number | null = null;
  let guideSpot: number | null = null;
  if (phase === "place") {
    if (!cornersIn) {
      guideBag = cornerSet.find((n) => !placed.includes(n)) ?? null;
      guideSpot = [0, 1, 2].find((i) => placed[i] === null) ?? null;
    } else {
      const side = SIDES.find(([, , m]) => placed[m] === null);
      if (side) {
        guideBag = S - (placed[side[0]] ?? 0) - (placed[side[1]] ?? 0);
        guideSpot = side[2];
      }
    }
  }
  const sideSum = (s: readonly [number, number, number]) => {
    const vals = s.map((i) => placed[i]).filter((v): v is number => v !== null);
    return vals.length === 0 ? null : vals.reduce((x, y) => x + y, 0);
  };
  const pts = TRI_AT.slice(0, 3)
    .map((p) => `${p.x},${p.y}`)
    .join(" ");

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="magic-square-tri">
            <svg className="magic-square-tri-svg" width="660" height="460" aria-hidden="true">
              <polygon points={pts} fill="#b98a5e" stroke="#6e4329" strokeWidth="6" strokeLinejoin="round" />
            </svg>
            {TRI_AT.map((p, i) => {
              const size = i < 3 ? 72 : 64;
              const n = placed[i];
              const open = phase === "place" && n === null;
              return (
                <div key={i} className="magic-square-tri-at" style={{ left: p.x - size / 2, top: p.y - size / 2, width: size, height: size }}>
                  <Spot
                    id={`t${i}`}
                    label={T.triSpotAria(i)}
                    accepts={open}
                    unmarked={open && i >= 3 && !cornersIn}
                    guide={guideSpot === i}
                    className="magic-square-tri-spot"
                    style={{ borderRadius: i < 3 ? "50%" : 14 }}
                  />
                  {n !== null && (
                    <div className="magic-square-tri-bag" style={{ inset: 0 }}>
                      <TulipBagSvg n={n} size={i < 3 ? 60 : 54} />
                    </div>
                  )}
                </div>
              );
            })}
            {SIDES.map((s, j) => {
              const sum = sideSum(s);
              const full = s.every((i) => placed[i] !== null);
              return (
                <div
                  key={j}
                  className="magic-square-chip"
                  data-glow={(full && sum === S) || undefined}
                  data-calm={k.calm || undefined}
                  style={{ left: TRI_CHIP[j].x - 24, top: TRI_CHIP[j].y - 24 }}
                  aria-hidden="true"
                >
                  {sum ?? ""}
                </div>
              );
            })}
            <div className="magic-square-tri-heap">
              <BasketHeap
                total={21}
                phase={pour}
                scope={`${kit.scope}-heap`}
                heap={{ w: 124, h: 140 }}
                onPoured={() => {
                  setPour("done");
                  setPhase("pick");
                  k.say(pickLine(T.triPoured, S));
                }}
              />
            </div>
            {phase === "pick" ? (
              <div className="magic-square-tri-choices">
                <NumberChoices options={options} picked={picked} onPick={pick} guide />
              </div>
            ) : (
              phase !== "pour" && (
                <div className="magic-square-tri-row">
                  <BagRow order={order} away={(n) => placed.includes(n)} guide={guideBag} disabled={phase !== "place"} />
                </div>
              )
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={phase === "pour" ? T.hintPPour : phase === "pick" ? T.hintPick : phase === "place" ? (cornersIn ? T.hintTry : T.hintCorners) : T.pNextDo} />
        {kit.bar}
      </Actions>
    </>
  );
}

const D_PITCH = 70;
const D_GAP = 6;
const D_FILL = range(0, 16).filter((i) => !DUERER_CORNERS.includes(i));
const D_GLOW = "#f2a20c";

/** Dürer's square: pour 136, the line 34, KI-tty lays the 12 inner and edge numbers, she lays the 4 corners. */
export function DuererRound({ kit }: { kit: RoundKit }) {
  const k = useKitty();
  const watching = useWatching();
  const order = kit.once("row", () => shuffle([1, 4, 13, 16]));
  const options = kit.options("duerer", 34, [15, 16, 31], [37, 136]);
  const [phase, setPhase] = useState<"pour" | "pick" | "fill" | "corners" | "done">("pour");
  const [pour, setPour] = useState<Pour>("full");
  const [picked, setPicked] = useState<number | null>(null);
  const [corners, setCorners] = useState<Readonly<Record<number, number>>>({});
  const [refused, setRefused] = useState(0);
  const [fly, setFly] = useState<GridFly | null>(null);

  const help = useMemo<Bi | null>(
    () => (phase === "pour" ? T.helpPPour : phase === "pick" ? pickLine(T.helpPLine, 4) : phase === "corners" ? T.duererCorners : phase === "done" ? T.pNextDo : null),
    [phase],
  );
  useHelp(help);
  useMountSay(T.duererScene);

  const filled = phase === "fill" || phase === "corners" || phase === "done";
  const values: (number | null)[] = range(0, 16).map((i) => (DUERER_CORNERS.includes(i) ? (corners[i] ?? null) : filled ? DUERER[i] : null));
  const sums = LINES4.map((line) => {
    const v = line.map((i) => values[i]).filter((x): x is number => x !== null);
    return v.length === 0 ? null : v.reduce((a, b) => a + b, 0);
  });
  const glow = LINES4.map((line, li) => line.every((i) => values[i] !== null) && sums[li] === 34);
  const cells = range(0, 16)
    .filter((i) => values[i] !== null)
    .map((i) => ({ id: `d${i}`, r: Math.floor(i / 4), c: i % 4, pic: <TulipBagSvg n={values[i] ?? 0} size={52} /> }));
  const outlines: GridOutline[] =
    phase === "done"
      ? [
          ...DUERER_CORNERS.map((i) => ({ id: `o${i}`, at: { r: Math.floor(i / 4), c: i % 4 }, color: D_GLOW, width: 4, pad: 2, glow: true })),
          { id: "mid", at: { r: 1, c: 1, rows: 2, cols: 2 }, color: D_GLOW, width: 4, pad: 2, glow: true },
          { id: "year", at: { r: 3, c: 1, cols: 2 }, color: "#6c7bd9", width: 4, pad: 4, glow: true },
        ]
      : [];

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece === "basket" && spot === "heap") {
      k.cut();
      setPour("pouring");
      return true;
    }
    if (phase !== "corners" || !spot.startsWith("c")) return undefined;
    k.cut();
    const n = Number(piece.slice(1));
    const i = Number(spot.slice(1));
    if (DUERER[i] !== n) {
      setRefused(refused + 1);
      k.say(pickLine(T.duererCornerOff, (i < 4 ? 0 : 2) + (i % 4 === 0 ? 0 : 1)), { mood: "thinking" });
      return false;
    }
    const next = { ...corners, [i]: n };
    setCorners(next);
    if (Object.keys(next).length === 4) {
      sfx.done();
      k.react("cheer");
      setPhase("done");
      k.say(T.duererDone, { mood: "happy" });
      k.say(T.pNextDo, { queue: true });
      kit.onDone();
      return undefined;
    }
    return true;
  };

  const pick = (x: number) => {
    k.cut();
    setPicked(x);
    if (x === 34) {
      setPhase("fill");
      setFly({
        key: "fill",
        order: D_FILL.map((i) => `d${i}`),
        stagger: 140,
        onDone: () => {
          setPhase("corners");
          k.say(T.duererCorners);
        },
      });
      k.say(T.duererRight, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.say(pickLine(T.missShare, 4), { mood: "thinking" });
  };

  const firstEmpty = DUERER_CORNERS.find((i) => corners[i] === undefined);
  const placedBags = Object.values(corners);
  // An empty corner tapped with nothing held: KI-tty says what goes there and shows the hand.
  const tapCorner = () => {
    if (watching) {
      nudgeWatch();
      return;
    }
    sfx.tap();
    k.cut();
    k.say(T.duererCorners, { mood: "curious" });
    showMe();
  };
  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="magic-square-board">
            <div className="magic-square-top">
              <Grid rows={4} cols={4} pitch={D_PITCH} gap={D_GAP} cells={cells} scope={kit.scope} ground={<PatchSvg />} reserve={CHIP_RESERVE} outlines={outlines} fly={fly} className="magic-square-pass">
                {phase === "corners" &&
                  DUERER_CORNERS.map((i) => (
                    <GridSpot
                      key={i}
                      at={{ r: Math.floor(i / 4), c: i % 4 }}
                      id={`c${i}`}
                      label={T.patchAria([0, 2, 6, 8][DUERER_CORNERS.indexOf(i)])}
                      accepts={corners[i] === undefined}
                      guide={refused > 0 && i === firstEmpty}
                      onClick={corners[i] === undefined ? tapCorner : undefined}
                    />
                  ))}
                {phase === "corners" && refused === 0 && firstEmpty !== undefined && (
                  <GridAt at={{ r: Math.floor(firstEmpty / 4), c: firstEmpty % 4 }}>
                    <div className="magic-square-fill" data-guide="tap" />
                  </GridAt>
                )}
                {filled && <LineChips n={4} sums={sums} glow={glow} />}
              </Grid>
              <div className="magic-square-panel">
                <BasketHeap
                  total={136}
                  phase={pour}
                  scope={`${kit.scope}-heap`}
                  heap={{ w: 200, h: 160 }}
                  onPoured={() => {
                    setPour("done");
                    setPhase("pick");
                    k.say(T.duererPoured);
                  }}
                />
              </div>
            </div>
            {phase === "pick" ? (
              <div className="magic-square-choices">
                <NumberChoices options={options} picked={picked} onPick={pick} guide />
              </div>
            ) : phase === "corners" || phase === "done" ? (
              <BagRow
                order={order}
                away={(n) => placedBags.includes(n)}
                guide={refused > 0 && firstEmpty !== undefined ? DUERER[firstEmpty] : null}
              />
            ) : (
              SPACER
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={phase === "pour" ? T.hintPPour : phase === "pick" ? T.hintPick : phase === "done" ? T.pNextDo : T.hintCorners} />
        {kit.bar}
      </Actions>
    </>
  );
}
