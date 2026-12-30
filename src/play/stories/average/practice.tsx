import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, MathCard, Scene, celebrate, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw } from "../../kit/index.ts";
import { layout, sum } from "./draws.ts";
import type { K, Layout } from "./draws.ts";
import { LevelBoard, useLevel } from "./parts.tsx";
import { NOUN, PEOPLE, T } from "./text.ts";
import type { Carrier } from "./text.ts";

const family = (n: number): Carrier[] => PEOPLE.slice(0, n).map((who) => ({ who }));
const carriersOf = (g: Layout): readonly Carrier[] => (g.kind === "read" ? g.piles.map((_, day) => ({ day })) : family(g.piles.length));

function sceneLine(g: Layout): Bi {
  if (g.kind === "tens") return T.pSceneTens;
  if (g.kind === "read") return T.pSceneRead;
  return g.item === "guetzli" ? T.pSceneJars : T.pSceneNuts;
}

/**
 * A practice round: lay the ribbon where what lies above fills the gaps below, then fill them. The round
 * number is never shown and nothing tallies her answers.
 */
export function Round({ draw, band, onDone, bar }: { draw: Draw<K>; band: Band; onDone: () => void; bar: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [g] = useState(() => layout(draw, band) as Layout);
  const [carriers] = useState(() => carriersOf(g));
  const read = g.kind === "read";
  const n = g.piles.length;
  const total = sum(g.piles);
  const L = g.level * g.unit;
  const lv = useLevel({ start: g.piles, unit: g.unit, item: NOUN[g.item], count, after: T.hintFill, onLevel: finish });

  function finish() {
    celebrate(k, "step");
    k.react("hop");
    onDone();
    const done = g.kind === "read" ? T.pDoneRead : g.kind === "tens" ? T.pDoneTens : g.kind === "outlier" ? T.pDoneOutlier : T.pDone;
    k.say(done, { mood: "proud", then: () => k.say(T.pCheck, { then: () => k.say(T.pNextDo, { mood: "curious" }) }) });
  }

  const tens = g.unit === 10;
  useHelp(lv.phase === "done" ? T.helpPDone : lv.phase === "fill" ? T.helpFill : tens ? T.helpBig : T.helpP);

  useEffect(() => {
    k.setHat(null);
    k.say(sceneLine(g), { mood: "curious", then: () => k.say(T.pHow) });
    // Mount only: the round's opening lines, once per round (a new round is a new mount; g is fixed for it).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening lines (g is fixed for the round)

  // The check sits under the board, so a wide tens board never has to share its row and nothing jumps sideways.
  return (
    <>
      <Scene>
        <div className="average-row">
          <LevelBoard
            piles={lv.piles}
            unit={g.unit}
            rows={g.rows}
            carriers={carriers}
            item={g.item}
            ladder
            ribbon={lv.ribbon}
            phase={lv.phase}
            count={count}
            onPlace={lv.place}
          />
        </div>
        {lv.phase === "done" && (
          <div className="average-under">
            <MathCard>
              {read ? 5 * total : total} : {n} = {read ? 5 * L : L}
            </MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {bar}
        {lv.phase === "place" && <Hint line={tens ? T.hintBig : T.hintRibbon} />}
        {lv.phase === "fill" && <Hint line={T.hintFill} silent />}
        {lv.phase === "done" && <Hint line={T.pNextDo} silent />}
      </Actions>
    </>
  );
}
