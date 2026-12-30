import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  AppleSvg,
  BasketSvg,
  Card,
  FLY,
  Hint,
  MathCard,
  Person,
  PickPlace,
  Pile,
  SameOrDifferent,
  Scene,
  Spot,
  Txt,
  calmMotion,
  celebrate,
  sfx,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Lang } from "../../kit/index.ts";
import { LOOK } from "./look.ts";
import { T } from "./text.ts";

export type Giver = "papa" | "mama";
export type PanelId = "left" | "right";
export const GIVERS: Readonly<Record<PanelId, readonly Giver[]>> = { left: ["papa", "mama"], right: ["mama", "papa"] };

// Which sack lands where, in order: the left basket first (Papa, then Mama), then the right (Mama, then Papa).
const FILL: readonly (readonly [PanelId, Giver])[] = (["left", "right"] as const).flatMap((p) => GIVERS[p].map((g) => [p, g] as const));
// When each sack lands, in ms from the round's start, so the left card fills during "Links gibt Papa zuerst"
// ("Solda önce baba veriyor") and the right one from "rechts" ("sağda"). Read from the pauses in
// apples.p_scene.mp3 (DE 6.86 s, TR 5.74 s), not from word timing: a new recording of T.pScene needs new tables.
const FILL_AT: Readonly<Record<Lang, readonly number[]>> = { de: [3900, 4700, 5800, 6600], tr: [3150, 3900, 4600, 5400] };
const GROUP_MS = 300;
const DECIDE_MS = 1200;

/**
 * A practice round: Papa and Mama fill both baskets by themselves while KI-tty tells the scene, then she decides.
 * The sacks are pictures, not pieces: nothing to take, so no badge, no lock and no hand during the fill.
 * The fill runs on timers owned by this component (not a `then`, which ends at once with the sound off), so a
 * new round or leaving the step unmounts them. `onDone`: her right answer ended the round.
 */
export function ApplesRound({ a, b, steep, onDone }: { a: number; b: number; steep: boolean; onDone: () => void }) {
  const k = useKitty();
  const [filled, setFilled] = useState(0);
  const [fillOver, setFillOver] = useState(false);
  const [sceneOver, setSceneOver] = useState(false);
  const [phase, setPhase] = useState<"fill" | "decide" | "done">("fill");
  const [groups, setGroups] = useState(false);
  const amount = (g: Giver) => (g === "papa" ? a : b);
  const inside = (panel: PanelId): readonly Giver[] => FILL.slice(0, filled).filter(([p]) => p === panel).map(([, g]) => g);

  // The card being filled; the right one lights up with the third sack, at "rechts". Null once both are full.
  const cur: PanelId | null = filled <= 2 ? "left" : filled === 3 ? "right" : null;
  useHelp(phase === "fill" ? T.pScene : phase === "decide" ? T.pDecideHelp : T.pNext);

  useEffect(() => {
    k.setHat(null);
    // The flag only: a help press replays the line as an aside, and this `then` waits for the replay to end.
    k.say(T.pScene, { mood: "curious", then: () => setSceneOver(true) });
    // Mount only: the round's opening line, once per round (a new round is a new mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line

  // The next sack. A language switch restarts the pending gap from the new table.
  useEffect(() => {
    if (filled >= FILL.length) return;
    const times = FILL_AT[k.lang];
    const due = times[filled];
    if (due === undefined) return;
    const id = window.setTimeout(() => setFilled((f) => f + 1), due - (times[filled - 1] ?? 0));
    return () => window.clearTimeout(id);
  }, [filled, k.lang]);

  // A full basket rings once, and after the last sack the decision may open. Not on k.lang: a switch must not ring again.
  useEffect(() => {
    const ids: number[] = [];
    if (filled === 2 || filled === 4) ids.push(window.setTimeout(() => sfx.group(), GROUP_MS));
    if (filled === FILL.length) ids.push(window.setTimeout(() => setFillOver(true), DECIDE_MS));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [filled]);

  // The decision opens at the later of the fill timer and the end of T.pScene. The kit always ends a `then`
  // (a help replay parks it, a lost end event is guarded), so no fallback timer.
  const ready = fillOver && sceneOver;
  useEffect(() => {
    if (!ready) return;
    setPhase("decide");
    sfx.page();
    // queue: never cut the scene line or a help reply still sounding.
    k.say(steep ? T.pDoubt : T.pQuestion, { mood: steep ? "proud" : "thinking", queue: true });
    // Only `ready` decides: steep is fixed for the round (a new round is a new mount) and k's actions are stable.
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps -- only ready decides: steep is fixed for the round, k's actions are stable

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "same") {
      setPhase("done");
      setGroups(true);
      onDone();
      celebrate(k, "task");
      const next = () => k.say(T.pNext);
      if (steep) k.say(T.pDoubtFixed, { mood: "happy", then: () => k.say(T.pRight, { then: next }) });
      else k.say(T.pRight, { mood: "happy", then: next });
    } else {
      setGroups(true);
      k.react("wrongPick");
      k.say(T.pGentle, { mood: "thinking", then: () => k.say(T.askAgain) });
    }
  };

  const small = a + b > 14 ? 18 : 24;
  return (
    <Scene>
      <div className="ap-panels">
        {(["left", "right"] as const).map((panel) => {
          const list = inside(panel);
          const here = panel === cur;
          return (
            <PickPlace key={panel} onPlace={() => false}>
              <motion.div animate={{ opacity: cur !== null && !here ? 0.45 : 1 }} transition={calmMotion(k.calm, undefined)}>
                <Card active={here}>
                  <h3>
                    <Txt line={panel === "left" ? T.papaFirst : T.mamaFirst} />
                  </h3>
                  <div className="ap-bags">
                    {GIVERS[panel].map((g) =>
                      list.includes(g) ? (
                        <div key={g} className="ap-bag-slot" />
                      ) : (
                        <motion.div
                          key={g}
                          role="img"
                          aria-label={(g === "papa" ? T.papaBag(a) : T.mamaBag(b))[k.lang]}
                          layoutId={`r-${panel}-${g}`}
                          className="ap-bag"
                          transition={calmMotion(k.calm, FLY)}
                        >
                          <Person who={g} size={40} />
                          <Pile n={amount(g)} item={<AppleSvg size={small} />} />
                        </motion.div>
                      ),
                    )}
                  </div>
                  <Spot id={panel} label={T.basket(list.reduce((s, g) => s + amount(g), 0))} accepts={false} className="ap-basket">
                    <div className="ap-pile ap-pile-groups">
                      {list.map((g) => (
                        <motion.div key={g} layoutId={`r-${panel}-${g}`} className="ap-group" data-giver={g} transition={calmMotion(k.calm, FLY)}>
                          <Pile n={amount(g)} item={<AppleSvg size={small} />} />
                          {groups && <span className="ap-group-n">{amount(g)}</span>}
                        </motion.div>
                      ))}
                    </div>
                    <BasketSvg />
                  </Spot>
                </Card>
              </motion.div>
            </PickPlace>
          );
        })}
      </div>
      {phase === "decide" && (
        <div className="ap-round-actions">
          <div>
            <SameOrDifferent onPick={decide} />
          </div>
          <Hint line={T.pDecideHint} silent />
        </div>
      )}
      {phase === "done" && (
        <>
          <div className="ap-equations">
            <MathCard delay={0.2}>
              {a} + {b} = {a + b}
            </MathCard>
            <MathCard delay={0.6}>=</MathCard>
            <MathCard delay={0.4}>
              {b} + {a} = {a + b}
            </MathCard>
          </div>
          <Hint line={T.pNextHint} silent />
        </>
      )}
      <style href="ki-tty-apples" precedence="default">
        {LOOK}
      </style>
    </Scene>
  );
}
