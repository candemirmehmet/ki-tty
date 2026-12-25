// Comparing neighbours on a shelf, walk after walk, until a whole walk swaps nothing (bubble sort).
// Each walk stops one place earlier: the biggest of that walk has arrived at the end and stays.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Decision, Hint, PickPlace, Piece, Scene, Spot, Txt, pick as pickLine, sfx, showMe, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import { LookIcon, Shelf } from "./parts.tsx";
import type { Item } from "./draws.ts";
import { T, kindKey } from "./text.ts";
import type { Kind } from "./text.ts";

type Phase = "pick" | "compare" | "done";

/**
 * `pick`: she chooses the glowing pair herself; otherwise the next pair is framed at once, with no line.
 * `walk` is the walk to start in (0 is the first, over the whole shelf). `stopAfterFirst` ends after that walk.
 * `demo`: before her first move a "Zeig es mir" button lets KI-tty do the first two pairs herself.
 */
export function BubbleBoard({
  kind,
  start,
  walk = 0,
  pick = false,
  scale = 1,
  stopAfterFirst = false,
  demo = false,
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
  demo?: boolean;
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
  const [demoing, setDemoing] = useState(false);
  // T.decideFirst names no side: said on her first compare of the step visit (the board remounts per visit).
  const said = useRef(false);

  useWatch(demoing);
  useHelp(phase === "pick" ? T.helpPick : phase === "compare" ? T.helpCompare : null);

  const choosePair = (i: number, byKitty = false) => {
    if (demoing && !byKitty) return;
    if (!byKitty) k.cut();
    if (phase === "compare") {
      sfx.lookAgain();
      k.say(T.decideFirst, { mood: "thinking" });
      return;
    }
    if (phase !== "pick") return;
    if (i !== pos) {
      sfx.lookAgain();
      k.say(T.inOrder, { mood: "thinking" });
      return;
    }
    sfx.clack();
    setPhase("compare");
    if (!byKitty && !said.current) {
      said.current = true;
      k.say(T.decideFirst, { mood: "thinking" });
    }
  };

  const advance = (r: readonly Item[], sw: number) => {
    setSteps((x) => x + 1);
    if (pos < end) {
      const np = pos + 1;
      setPos(np);
      if (pick) setPhase("pick");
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
    setPhase(pick ? "pick" : "compare");
  };

  /** True when the choice keeps the rule; otherwise KI-tty explains and nothing changes. */
  const decide = (action: "swap" | "leave", by: "kitty" | "button" | "drag"): boolean => {
    const byKitty = by === "kitty";
    const a = row[pos];
    const b = row[pos + 1];
    if ((demoing && !byKitty) || phase !== "compare" || !a || !b) return false;
    if (!byKitty) k.cut();
    // Her wrong pick: the drag keeps today's silence, only the buttons had sfx.lookAgain (Task 8: add none).
    const wrong = (line: Parameters<typeof k.say>[0]) => {
      if (by === "button") sfx.lookAgain();
      k.react("wrongPick");
      k.say(line);
    };
    if (action === "swap") {
      if (a.v < b.v) {
        wrong(pickLine(T.noNeed, kindKey(kind)));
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
      wrong(pickLine(T.mustSwap, kindKey(kind)));
      return false;
    }
    advance(row, swaps);
    return true;
  };

  const byButton = (action: "swap" | "leave") => {
    if (demoing) return;
    if (decide(action, "button") && action === "swap") sfx.place();
  };

  // The demo runs over several lines: its callbacks always reach the newest state through this ref.
  const live = useRef({ row, pos, choosePair, decide });
  live.current = { row, pos, choosePair, decide };

  /** KI-tty does `left` more pairs herself, saying each move, then hands over. Everything is locked while
   * she shows (useWatch) and the help button is an aside, so no line can drop these `then`s. */
  const demoPair = (left: number) => {
    const L = live.current;
    L.choosePair(L.pos, true);
    const a = L.row[L.pos];
    const b = L.row[L.pos + 1];
    const swap = !!a && !!b && a.v > b.v;
    k.later(400, () => showMe());
    k.say(swap ? T.demoSwap : T.demoLeave, {
      mood: "thinking",
      then: () => {
        live.current.decide(swap ? "swap" : "leave", "kitty");
        if (swap) sfx.place();
        if (left > 1) {
          k.later(500, () => showMe());
          k.say(T.demoNext, { mood: "curious", then: () => demoPair(left - 1) });
          return;
        }
        setDemoing(false);
        k.say(T.demoYou, { mood: "happy" });
      },
    });
  };
  const startDemo = () => {
    k.cut();
    setDemoing(true);
    k.later(300, () => showMe());
    k.say(T.demoStart, { mood: "curious", then: () => demoPair(2) });
  };

  const comparing = phase === "compare";
  const settled = (i: number) => phase === "done" || i > end + 1;
  const a = row[pos];
  const b = row[pos + 1];
  // The hand marks the right move only in KI-tty's own show; in her turn it rings the buttons as a whole.
  const swapIsRight = demoing && comparing && !!a && !!b && a.v > b.v;
  const leaveIsRight = demoing && comparing && !!a && !!b && a.v < b.v;
  // Fixed order, one tone (R-W7): T.decideFirst, T.doCompare and T.helpCompare name Tauschen first.
  const cmpButtons = [
    <BigButton key="swap" tone="plain" quiet onClick={() => byButton("swap")}>
      ⇄ <Txt line={T.swapBtn} />
    </BigButton>,
    <span key="leave" className="so-tapwrap" data-guide={leaveIsRight ? "tap" : undefined}>
      <BigButton tone="plain" onClick={() => byButton("leave")}>
        <Txt line={T.leaveBtn} />
      </BigButton>
    </span>,
  ];

  return (
    <>
      <Scene>
        <PickPlace onPlace={(piece, spot) => piece === "so-left" && spot === "so-right" && decide("swap", "drag")}>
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
                          <Piece
                            id="so-left"
                            label={T.thing(kind, it.v)}
                            className="so-cellbtn"
                            guide={swapIsRight}
                          >
                            {pic}
                          </Piece>
                        );
                      if (i === pos + 1)
                        return (
                          // Unmarked in her turn: the drag still swaps, but the right pot is no open place the hand could pick.
                          <Spot id="so-right" label={T.swapSpot} className="so-cellbtn" unmarked={!demoing} guide={swapIsRight}>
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
                  ? (i) => {
                      const next = phase === "pick" && i === pos;
                      return (
                        <button
                          type="button"
                          className="so-pair"
                          data-next={next}
                          data-calm={k.calm}
                          data-guide={next ? "tap" : undefined}
                          aria-label={k.t(T.pairLabel(i + 1, i + 2))}
                          disabled={phase === "done" || i > end}
                          onClick={() => {
                            sfx.tap();
                            choosePair(i);
                          }}
                        >
                          <LookIcon />
                        </button>
                      );
                    }
                  : undefined
              }
            />
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {extra}
        {demo && steps === 0 && phase === "pick" && !demoing && (
          <BigButton tone="plain" onClick={startDemo}>
            ▶ <Txt line={T.demoBtn} />
          </BigButton>
        )}
        {phase === "pick" && !demoing && <Hint line={T.doPick} silent={steps > 0} />}
        {comparing && (
          <>
            {demoing ? <div className="so-cmp">{cmpButtons}</div> : <Decision className="pl-decision so-cmp">{cmpButtons}</Decision>}
            {!demoing && <Hint line={T.doCompare} silent={steps > 0} />}
          </>
        )}
      </Actions>
    </>
  );
}
