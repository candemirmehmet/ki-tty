// The tool: every bag onto one heap (the bulbs lie in rows of five), then the rows dealt fairly onto three
// trays, one per row of the bed. 45 bulbs, 15 a tray: every line needs 15.
import { useState } from "react";
import { Actions, BigButton, CountBadge, Grid, GridPiece, Hint, KIT, PickPlace, Scene, Spot, Txt, sfx, showMe, useHelp, useKitty } from "../../kit/index.ts";
import type { GridCell, GridFly } from "../../kit/index.ts";
import { BulbSvg, HeapSvg, TrayBedSvg } from "./art.tsx";
import { BagRow } from "./parts.tsx";
import { STORY_SET, range } from "./logic.ts";
import { T } from "./text.ts";

const HEAP_PITCH = { x: 27, y: 54 } as const;
const TRAY_PITCH = { x: 16, y: 20 } as const;
const SCOPE = "ms-heap";

/** Where bulb i of the heap lies: rows of five, rows 1 to 5 in the left column, 6 to 9 in the right. */
function heapAt(i: number): { r: number; c: number } {
  const j = Math.floor(i / 5);
  return { r: j % 5, c: (j < 5 ? 0 : 6) + (i % 5) };
}
const rowIds = (j: number): string[] => range(5 * j, 5).map((i) => `u${i}`);

type Phase = "pour" | "share" | "end";

export function HeapBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [poured, setPoured] = useState<readonly number[]>([]);
  const [heapFly, setHeapFly] = useState<GridFly | null>(null);
  const [dealt, setDealt] = useState<readonly (readonly number[])[]>([[], [], []]);
  const [trayFly, setTrayFly] = useState<readonly (GridFly | null)[]>([null, null, null]);
  const [phase, setPhase] = useState<Phase>("pour");

  useHelp(phase === "pour" ? T.helpHeap : phase === "share" ? T.helpShare : T.helpNext);

  const bulbs = poured.reduce((a, b) => a + b, 0);
  const dealtRows = dealt.flat();
  const counts = dealt.map((d) => d.length);
  const fewest = counts.indexOf(Math.min(...counts));
  const freeRows = range(0, 9).filter((j) => !dealtRows.includes(j));

  const onPlace = (piece: string, spot: string): boolean | void => {
    if (piece.startsWith("b") && spot === "heap") {
      k.cut();
      const n = Number(piece.slice(1));
      const ids = range(bulbs, n).map((i) => `u${i}`);
      const last = poured.length + 1 === STORY_SET.length;
      setPoured([...poured, n]);
      setHeapFly({
        key: poured.length + 1,
        order: ids,
        stagger: 90,
        onDone: last
          ? () => {
              sfx.group();
              setPhase("share");
              k.say(T.heapDone);
            }
          : undefined,
      });
      return true;
    }
    if (piece.startsWith("row") && spot.startsWith("tray")) {
      k.cut();
      const j = Number(piece.slice(3));
      const t = Number(spot.slice(4));
      if (counts[t] > Math.min(...counts)) {
        k.say(T.shareFair, { mood: "thinking" });
        return false;
      }
      const last = dealtRows.length + 1 === 9;
      setDealt(dealt.map((d, i) => (i === t ? [...d, j] : d)));
      setTrayFly(
        trayFly.map((f, i) =>
          i === t
            ? {
                key: dealtRows.length + 1,
                order: rowIds(j),
                stagger: 60,
                onDone: last
                  ? () => {
                      sfx.done();
                      setPhase("end");
                      k.say(T.shareDone, { mood: "happy" });
                      k.say(T.shareAll, { queue: true });
                    }
                  : undefined,
              }
            : f,
        ),
      );
      return true;
    }
    return false;
  };

  // While pouring every bulb lies in the heap; while sharing, each row of five still there is a piece of its own.
  const heapCells: GridCell[] = phase === "pour" ? range(0, bulbs).map((i) => ({ id: `u${i}`, ...heapAt(i) })) : [];
  const notYet = () => {
    sfx.lookAgain();
    k.cut();
    k.say(T.helpHeap);
    showMe();
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={onPlace}>
          <div className="magic-square-heapboard">
            <BagRow order={STORY_SET} away={(n) => poured.includes(n)} guide={phase === "pour" ? STORY_SET.find((n) => !poured.includes(n)) : null} />
            <div className="magic-square-bigheap">
              <Spot id="heap" label={T.heapAria(bulbs)} accepts={phase === "pour"} guide={phase === "pour"} className="magic-square-heap-spot">
                <HeapSvg />
              </Spot>
              <div className="magic-square-bigheap-grid">
                <Grid rows={5} cols={11} pitch={HEAP_PITCH} cells={heapCells} scope={SCOPE} pic={<BulbSvg size={24} />} fly={heapFly} className="magic-square-pass">
                  {phase === "share" &&
                    freeRows.map((j) => (
                      <GridPiece
                        key={j}
                        id={`row${j}`}
                        at={{ ...heapAt(5 * j), cols: 5 }}
                        label={T.rowFive}
                        guide={j === freeRows[freeRows.length - 1]}
                      >
                        <Grid rows={1} cols={5} pitch={HEAP_PITCH} scope={SCOPE} cells={rowIds(j).map((id, m) => ({ id, r: 0, c: m }))} pic={<BulbSvg size={24} />} />
                      </GridPiece>
                    ))}
                </Grid>
              </div>
              {phase !== "pour" && <CountBadge n={bulbs} />}
            </div>
            <div className="magic-square-trays">
              {dealt.map((rows, t) => (
                <div key={t} className="magic-square-tray">
                  <Spot
                    id={`tray${t}`}
                    label={T.trayAria(t, rows.length * 5)}
                    accepts={phase === "share"}
                    // Not a decision: helpShare and shareFair already name the tray with the fewest bulbs; the step is the fair deal.
                    guide={phase === "share" && t === fewest}
                    onClick={phase === "pour" ? notYet : undefined}
                  >
                    <TrayBedSvg row={t} size={28} />
                    <Grid
                      rows={3}
                      cols={5}
                      pitch={TRAY_PITCH}
                      scope={SCOPE}
                      cells={rows.flatMap((j, q) => rowIds(j).map((id, m) => ({ id, r: q, c: m })))}
                      pic={<BulbSvg size={14} />}
                      fly={trayFly[t]}
                    />
                    {rows.length > 0 && <CountBadge key={rows.length} n={rows.length * 5} />}
                  </Spot>
                </div>
              ))}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        <Hint line={phase === "pour" ? T.hintHeap : phase === "share" ? T.hintShare : T.hintNext} />
        {phase === "end" && (
          <BigButton
            tone="go"
            guide
            onClick={() => {
              k.cut();
              onNext();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
    </>
  );
}
