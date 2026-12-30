// A practice round. Normal: 5 or 6 things sorted pair by pair. Steep: 8 things split into singles and
// merged up (pairs, fours, all), with every comparison she made left as a little picture.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { celebrate, pick as pickLine, useKitty } from "../../kit/index.ts";
import { BubbleBoard } from "./Bubble.tsx";
import { MergeTree } from "./Merge.tsx";
import { makeRow } from "./draws.ts";
import { T, kindKey } from "./text.ts";
import type { Kind } from "./text.ts";

// The key of the last round's row, so the next round never repeats it.
let lastRow = "";

/** `children(done)`: the round's ways on; `done` once it is sorted (the hand then points at Nochmal, B13). */
export function SortRound({ n, kind, steep, children }: { n: number; kind: Kind; steep: boolean; children: (done: boolean) => ReactNode }) {
  const k = useKitty();
  const [done, setDone] = useState(false);
  const [row] = useState(() => {
    const made = makeRow(n, kind, "r", lastRow);
    lastRow = made.key;
    return made.row;
  });

  useEffect(() => {
    k.setHat(null);
    k.say(pickLine(steep ? T.pSteep : T.pScene, kindKey(kind)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line, once per round

  const finish = () => {
    celebrate(k, "task");
    setDone(true);
    k.say(steep ? T.pDoneSteep : T.pDone, { mood: "proud", then: () => k.say(T.pMore, { mood: "curious" }) });
  };

  if (steep) {
    const scale = kind === "book" ? 0.6 : 0.62;
    return <MergeTree kind={kind} start={row.map((it) => [it])} scale={scale} strip demo onDone={finish} extra={children(done)} />;
  }
  return <BubbleBoard kind={kind} start={row} scale={n > 5 ? 0.85 : 0.95} onSorted={finish} extra={children(done)} />;
}
