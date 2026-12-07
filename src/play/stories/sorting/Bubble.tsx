// Comparing neighbours on a shelf, walk after walk, until a whole walk swaps nothing (bubble sort).
// Each walk stops one place earlier: the biggest of that walk has arrived at the end and stays.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import { LookIcon, Shelf } from "./parts.tsx";
import type { Item } from "./parts.tsx";
import { T } from "./text.ts";
import type { Kind } from "./text.ts";

type Phase = "pick" | "compare" | "done";

/**
 * `pick`: she chooses the glowing pair herself; otherwise KI-tty frames the next pair at once.
 * `walk` is the walk to start in (0 is the first, over the whole shelf). `stopAfterFirst` ends after that walk.
 */
export function BubbleBoard({
  kind,
  start,
  walk = 0,
  pick = false,
  scale = 1,
  stopAfterFirst = false,
  queueFirst = false,
  onWalkEnd,
  onSorted,
  side,
  extra,
}: {
  kind: Kind;
  start: readonly Item[];
  walk?: number;
  pick?: boolean;
  scale?: number;
  stopAfterFirst?: boolean;
  queueFirst?: boolean;
  onWalkEnd?: (row: readonly Item[]) => void;
  onSorted?: (row: readonly Item[]) => void;
  side?: ReactNode;
  extra?: ReactNode;
}) {
  const k = useKitty();
  const n = start.length;
  const [row, setRow] = useState<readonly Item[]>(start);
  const [pos, setPos] = useState(0);
  const [end, setEnd] = useState(Math.max(0, n - 2 - walk));
  const [swaps, setSwaps] = useState(0);
  const [phase, setPhase] = useState<Phase>(pick ? "pick" : "compare");
  const [steps, setSteps] = useState(0);

  const ask = (r: readonly Item[], p: number, queue = false) => {
    const a = r[p];
    const b = r[p + 1];
    if (a && b) k.say(T.cmpAsk(kind, a.v, b.v), { mood: "thinking", queue });
  };

  useEffect(() => {
    if (!pick) ask(start, 0, queueFirst);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choosePair = (i: number) => {
    if (phase !== "pick") return;
    if (i !== pos) {
      sfx.lookAgain();
      k.say(T.inOrder, { mood: "thinking" });
      return;
    }
    sfx.clack();
    setPhase("compare");
    ask(row, pos);
  };

  const advance = (r: readonly Item[], sw: number) => {
    setSteps((x) => x + 1);
    if (pos < end) {
      const np = pos + 1;
      setPos(np);
      if (pick) setPhase("pick");
      else ask(r, np);
      return;
    }
    sfx.group();
    if (stopAfterFirst) {
      setPhase("done");
      setEnd(end - 1);
      onWalkEnd?.(r);
      return;
    }
    if (sw === 0 || end === 0) {
      setPhase("done");
      setEnd(-1);
      onSorted?.(r);
      return;
    }
    setEnd(end - 1);
    setPos(0);
    setSwaps(0);
    k.react("hop");
    k.say(T.newWalk, { mood: "happy" });
    if (pick) setPhase("pick");
    else {
      setPhase("compare");
      ask(r, 0, true);
    }
  };

  /** True when the choice keeps the rule; otherwise KI-tty explains and nothing changes. */
  const decide = (action: "swap" | "leave"): boolean => {
    const a = row[pos];
    const b = row[pos + 1];
    if (phase !== "compare" || !a || !b) return false;
    if (action === "swap") {
      if (a.v < b.v) {
        k.say(T.noNeed(kind), { mood: "thinking" });
        return false;
      }
      const next = [...row];
      next[pos] = b;
      next[pos + 1] = a;
      setRow(next);
      setSwaps(swaps + 1);
      advance(next, swaps + 1);
      return true;
    }
    if (a.v > b.v) {
      k.say(T.mustSwap(kind), { mood: "thinking" });
      return false;
    }
    advance(row, swaps);
    return true;
  };

  const byButton = (action: "swap" | "leave") => {
    if (decide(action)) {
      if (action === "swap") sfx.place();
    } else sfx.lookAgain();
  };

  const comparing = phase === "compare";
  const settled = (i: number) => phase === "done" || i > end + 1;

  return (
    <>
      <Scene>
        <PickPlace onPlace={(piece, spot) => piece === "so-left" && spot === "so-right" && decide("swap")}>
          <div className="so-board">
            {side}
            <Shelf
              items={row}
              kind={kind}
              scale={scale}
              on={(i) => comparing && (i === pos || i === pos + 1)}
              done={settled}
              cell={
                comparing
                  ? (it, i, pic) => {
                      if (i === pos)
                        return (
                          <Piece id="so-left" label={T.thing(kind, it.v)} className="so-cellbtn" wiggle={steps === 0}>
                            {pic}
                          </Piece>
                        );
                      if (i === pos + 1)
                        return (
                          <Spot id="so-right" label={T.swapSpot} className="so-cellbtn">
                            {pic}
                          </Spot>
                        );
                      return (
                        <span role="img" aria-label={k.t(T.thing(kind, it.v))} className="so-pic">
                          {pic}
                        </span>
                      );
                    }
                  : undefined
              }
              under={
                pick
                  ? (i) => (
                      <button
                        type="button"
                        className="so-pair"
                        data-next={phase === "pick" && i === pos}
                        data-calm={k.calm}
                        aria-label={k.t(T.pairLabel(i + 1, i + 2))}
                        disabled={phase === "done" || i > end}
                        onClick={() => {
                          sfx.tap();
                          choosePair(i);
                        }}
                      >
                        <LookIcon />
                      </button>
                    )
                  : undefined
              }
            />
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {extra}
        {phase === "pick" && <Hint line={T.doPick} silent={steps > 0} />}
        {comparing && (
          <>
            <BigButton tone="sun" quiet onClick={() => byButton("swap")}>
              ⇄ <Txt line={T.swapBtn} />
            </BigButton>
            <BigButton tone="plain" onClick={() => byButton("leave")}>
              <Txt line={T.leaveBtn} />
            </BigButton>
            <Hint line={T.doSwap} silent={steps > 0} />
          </>
        )}
      </Actions>
    </>
  );
}
