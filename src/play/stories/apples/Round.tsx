import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  AppleSvg,
  BasketSvg,
  Card,
  Hint,
  MathCard,
  Person,
  PickPlace,
  Piece,
  Pile,
  SameOrDifferent,
  Scene,
  Spot,
  Txt,
  sfx,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import { LOOK } from "./look.ts";
import { T } from "./text.ts";

export type Giver = "papa" | "mama";
export type PanelId = "left" | "right";
export const GIVERS: Readonly<Record<PanelId, readonly Giver[]>> = { left: ["papa", "mama"], right: ["mama", "papa"] };
export const SPRING = { type: "spring", stiffness: 320, damping: 13 } as const;

/**
 * A practice round: each giver hands over one sack, into both baskets in the two orders.
 * Left basket first, then right, one sack at a time: only the sack that is next can be taken.
 */
export function ApplesRound({ a, b, steep }: { a: number; b: number; steep: boolean }) {
  const k = useKitty();
  const [inside, setInside] = useState<Readonly<Record<PanelId, readonly Giver[]>>>({ left: [], right: [] });
  const [phase, setPhase] = useState<"fill" | "decide" | "done">("fill");
  const [groups, setGroups] = useState(false);
  const amount = (g: Giver) => (g === "papa" ? a : b);

  const cur: PanelId | null = phase !== "fill" ? null : inside.left.length < 2 ? "left" : inside.right.length < 2 ? "right" : null;
  const expected: Giver | null = cur ? GIVERS[cur][inside[cur].length] : null;
  useHelp(phase === "fill" ? T.pHelp : phase === "decide" ? T.pDecideHelp : T.pNext);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(a, b), { mood: "curious", then: () => k.say(T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string): boolean => {
    const [panel, giver] = piece.split(":") as [PanelId, Giver];
    if (panel !== spot || panel !== cur) return false;
    k.cut();
    if (giver !== expected) {
      k.react("hop");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return false;
    }
    const next = { ...inside, [panel]: [...inside[panel], giver] };
    setInside(next);
    if (panel === "left" && next.left.length === 1) k.say(T.pNow.leftmama);
    if (panel === "right" && next.right.length === 1) k.say(T.pNow.rightpapa);
    if (next[panel].length === 2) k.later(300, () => sfx.group());
    if (panel === "left" && next.left.length === 2) k.say(T.pNow.rightmama);
    if (next.left.length === 2 && next.right.length === 2) {
      k.later(700, () => {
        setPhase("decide");
        sfx.page();
        k.say(steep ? T.pDoubt : T.pQuestion, { mood: steep ? "proud" : "thinking" });
      });
    }
    return true;
  };

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "same") {
      setPhase("done");
      setGroups(true);
      k.react("cheer");
      const next = () => k.say(T.pNext);
      if (steep) k.say(T.pDoubtFixed, { mood: "happy", then: () => k.say(T.pRight(a, b), { then: next }) });
      else k.say(T.pRight(a, b), { mood: "happy", then: next });
    } else {
      sfx.lookAgain();
      setGroups(true);
      k.say(T.pGentle(a, b), { mood: "thinking", then: () => k.say(T.askAgain) });
    }
  };

  const small = a + b > 14 ? 18 : 24;
  return (
    <Scene>
      <div className="ap-panels">
        {(["left", "right"] as const).map((panel) => {
          const list = inside[panel];
          const here = panel === cur;
          return (
            <PickPlace key={panel} onPlace={place}>
              <motion.div animate={{ opacity: phase === "fill" && !here ? 0.45 : 1 }} transition={k.calm ? { duration: 0 } : undefined}>
                <Card active={here}>
                  <h3>
                    <Txt line={panel === "left" ? T.papaFirst : T.mamaFirst} />
                  </h3>
                  <div className="ap-bags">
                    {GIVERS[panel].map((g) =>
                      list.includes(g) ? (
                        <div key={g} className="ap-bag-slot" />
                      ) : (
                        <Piece
                          key={g}
                          id={`${panel}:${g}`}
                          label={g === "papa" ? T.papaBag(a) : T.mamaBag(b)}
                          layoutId={`r-${panel}-${g}`}
                          wiggle={here && expected === g}
                          disabled={!here || expected !== g}
                          className="ap-bag"
                        >
                          <Person who={g} size={40} />
                          <Pile n={amount(g)} item={<AppleSvg size={small} />} />
                        </Piece>
                      ),
                    )}
                  </div>
                  <Spot id={panel} label={T.basket(list.reduce((s, g) => s + amount(g), 0))} accepts={here} className="ap-basket">
                    <div className="ap-pile ap-pile-groups">
                      {list.map((g) => (
                        <motion.div key={g} layoutId={`r-${panel}-${g}`} className="ap-group" data-giver={g} transition={k.calm ? { duration: 0 } : SPRING}>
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
      {cur && expected && <Hint line={T.pHint[`${cur}${expected}`]} silent />}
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
