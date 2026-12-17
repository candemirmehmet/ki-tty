// A practice round. Normal: 5 or 6 things sorted pair by pair. Steep: 8 things split into singles and
// merged up (pairs, fours, all), with every comparison she made left as a little picture.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { pick as pickLine, randInt, sfx, shuffle, useKitty } from "../../kit/index.ts";
import { BubbleBoard } from "./Bubble.tsx";
import { MergeTree } from "./Merge.tsx";
import { isSorted, toItems } from "./parts.tsx";
import type { Item } from "./parts.tsx";
import { T, kindKey } from "./text.ts";
import type { Kind } from "./text.ts";

export const KINDS: readonly Kind[] = ["pot", "card", "book"];

let lastRow = "";

/** Distinct values in a mixed order, never already sorted and never the row of the round before. */
function makeRow(n: number, kind: Kind, prefix: string): Item[] {
  for (let tries = 0; tries < 200; tries++) {
    let vals: number[];
    if (kind === "card") {
      const pool = new Set<number>();
      while (pool.size < n) pool.add(randInt(1, 60));
      vals = shuffle([...pool]);
    } else vals = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n);
    const row = toItems(vals, prefix);
    const key = `${kind}:${vals.join(",")}`;
    if (!isSorted(row) && key !== lastRow) {
      lastRow = key;
      return row;
    }
  }
  return toItems([2, 1, 3, 5, 4, 6, 8, 7].slice(0, n), prefix);
}

export function SortRound({ n, kind, steep, children }: { n: number; kind: Kind; steep: boolean; children: ReactNode }) {
  const k = useKitty();
  const [row] = useState(() => makeRow(n, kind, "r"));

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
  return <BubbleBoard kind={kind} start={row} scale={n > 5 ? 0.85 : 0.95} queueFirst onSorted={finish} extra={children} />;
}
