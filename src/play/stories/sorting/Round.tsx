// A practice round. Normal: 5 or 6 things sorted pair by pair. Steep: 8 things split into singles and
// merged up (pairs, fours, all), with every comparison she made left as a little picture.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { pick as pickLine, sfx, useKitty } from "../../kit/index.ts";
import { BubbleBoard } from "./Bubble.tsx";
import { MergeTree } from "./Merge.tsx";
import { makeRow } from "./draws.ts";
import { T, kindKey } from "./text.ts";
import type { Kind } from "./text.ts";

// The key of the last round's row, so the next round never repeats it.
let lastRow = "";

export function SortRound({ n, kind, steep, children }: { n: number; kind: Kind; steep: boolean; children: ReactNode }) {
  const k = useKitty();
  const [row] = useState(() => {
    const made = makeRow(n, kind, "r", lastRow);
    lastRow = made.key;
    return made.row;
  });

  useEffect(() => {
    k.setHat(null);
    k.say(pickLine(steep ? T.pSteep : T.pScene, kindKey(kind)), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    sfx.done();
    k.react("cheer");
    k.say(steep ? T.pDoneSteep : T.pDone, { mood: "proud", then: () => k.say(T.pMore, { mood: "curious" }) });
  };

  if (steep) {
    const scale = kind === "book" ? 0.6 : 0.62;
    return <MergeTree kind={kind} start={row.map((it) => [it])} scale={scale} strip demo onDone={finish} extra={children} />;
  }
  return <BubbleBoard kind={kind} start={row} scale={n > 5 ? 0.85 : 0.95} onSorted={finish} extra={children} />;
}
