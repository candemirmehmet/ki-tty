// A practice round: left she has a and Opa needs b, right she has b and Opa needs a. Left first, then right.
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
  Piece,
  Pile,
  Scene,
  Spot,
  Txt,
  WhyChooser,
  calmMotion,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import { GhostApple, HoleSvg, Thermo } from "./art.tsx";
import { T } from "./text.ts";

type Panel = "left" | "right";

/** `onDone`: her right answer ended the round. */
export function AwayRound({ a, b, steep, onDone }: { a: number; b: number; steep: boolean; onDone: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const d = a - b;
  const [given, setGiven] = useState<Readonly<Record<Panel, boolean>>>({ left: false, right: false });
  const [phase, setPhase] = useState<"fill" | "ask" | "done">("fill");
  const [holesShown, setHolesShown] = useState(false);
  /** The one panel she works on now: left first, then right. */
  const now: Panel | null = phase !== "fill" ? null : !given.left ? "left" : !given.right ? "right" : null;

  useHelp(now === "left" ? T.helpPLeft : now === "right" ? T.helpPRight : phase === "ask" ? T.helpAsk : phase === "done" ? T.helpPDone : null);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene, { mood: "curious" });
    // Mount only: the round's opening line, once per round (a new round is a new mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line

  const place = (piece: string, spot: string): boolean | void => {
    const panel = piece as Panel;
    if (panel !== spot || panel !== now) return;
    k.cut();
    setGiven({ ...given, [panel]: true });
    // Left always comes first, so the right bundle ends the filling: the cards come at once, the lines follow.
    if (panel === "left") {
      k.react("hop");
      return true;
    }
    sfx.group();
    k.react("search");
    setPhase("ask");
    const choose = () => k.say(T.pChoose, { mood: "curious" });
    if (steep) {
      // No "empty" line first: her doubt that d apples are left would contradict it.
      k.setHat(<AppleSvg size={30} />);
      k.say(T.pDoubt, { mood: "proud", then: choose });
    } else {
      k.say(T.pEmpty, { mood: "confused", then: () => k.say(T.pQuestion, { mood: "thinking", then: choose }) });
    }
    return true;
  };

  const pick = (id: string) => {
    k.cut();
    setHolesShown(true);
    if (id === "d") {
      setPhase("done");
      onDone();
      k.setHat(null);
      celebrate(k, "task");
      const right = () => {
        k.say(T.pRight, { queue: true, mood: "happy" });
        k.say(T.pDoMore, { queue: true, mood: "curious" });
      };
      count.run("holes", d, { speak: true, then: steep ? () => k.say(T.pDoubtFixed, { queue: true, mood: "happy", then: right }) : right });
      return;
    }
    k.react("wrongPick");
    k.say(id === "zero" ? T.pGentleZero : id === "a" ? T.pGentleA : T.pGentleSame, {
      then: () => {
        k.setMood("curious");
        count.run("holes", d, { speak: true });
      },
    });
  };

  const appleSize = a > 12 ? 18 : a > 7 ? 22 : 28;
  const reasons = steep
    ? [
        { id: "d", text: T.pOptD(d) },
        { id: "zero", text: T.pOptZero },
        { id: "same", text: T.pOptSame(d) },
      ]
    : [
        { id: "d", text: T.pOptD(d) },
        { id: "zero", text: T.pOptZero },
        { id: "a", text: T.pOptA(a) },
      ];

  return (
    <Scene>
      <div className="aa-rounds">
        {(["left", "right"] as const).map((panel) => {
          const has = panel === "left" ? a : b;
          const want = panel === "left" ? b : a;
          const gave = given[panel];
          const mine = now === panel;
          const keep = panel === "left" ? a - b : 0;
          const got = gave ? b : 0;
          const value = panel === "left" ? (gave ? d : a) : gave ? (holesShown ? -d : 0) : b;
          return (
            <PickPlace key={panel} onPlace={place}>
              <Card active={mine} className="aa-round">
                <h3 className="aa-round-h">
                  <Txt line={T.pHave(has, want)} />
                </h3>
                <div className="aa-round-row" data-quiet={phase === "fill" && !mine && !gave}>
                  <div className="aa-round-basket">
                    <div className="aa-round-in">
                      {keep > 0 && <Pile n={keep} item={<AppleSvg size={appleSize} />} />}
                      {!gave && (
                        <Piece
                          id={panel}
                          label={panel === "left" ? T.pGive(b) : T.pGiveAll(b)}
                          layoutId={`r-${panel}`}
                          wiggle={mine}
                          disabled={!mine}
                          guide={mine}
                          className="aa-bundle"
                        >
                          <Pile n={b} item={<AppleSvg size={appleSize} />} />
                        </Piece>
                      )}
                    </div>
                    <BasketSvg />
                  </div>
                  <Spot id={panel} label={T.dedeBasket} accepts={mine} guide={mine} className="aa-round-dede">
                    <Person who="dede" size={44} />
                    <div className="aa-round-slots">
                      {gave && (
                        <motion.div layoutId={`r-${panel}`} transition={calmMotion(k.calm, FLY)} className="aa-bundle-in">
                          <Pile n={got} item={<AppleSvg size={appleSize} />} />
                        </motion.div>
                      )}
                      {/* Right, after her bundle and before a pick, the ghosts would show the missing d. */}
                      {want - got > 0 && !(panel === "right" && gave && !holesShown) && <Pile n={want - got} item={<GhostApple size={appleSize} />} />}
                    </div>
                  </Spot>
                  {/* One bottom per band (the largest d it draws, draws.ts): a bottom of d labelled the answer. */}
                  <Thermo top={a} bottom={steep ? 9 : 6} value={value} height={150} />
                </div>
                <div className="aa-round-under">
                  {panel === "right" && holesShown && <Pile n={d} item={<HoleSvg size={d > 6 ? 30 : 38} />} shown={count.shown("holes")} />}
                </div>
              </Card>
            </PickPlace>
          );
        })}
      </div>
      {now && <Hint line={now === "left" ? T.pDoLeft : T.pDoRight} />}
      {phase === "ask" && <WhyChooser reasons={reasons} onPick={pick} prompt={null} right="d" />}
      {phase === "ask" && <Hint line={T.pChoose} silent />}
      {phase === "done" && <Hint line={T.pDoMore} silent />}
      {phase === "done" && (
        <div className="aa-equations">
          <MathCard delay={0.2}>
            {a} − {b} = {d}
          </MathCard>
          <MathCard delay={0.6}>≠</MathCard>
          <MathCard delay={0.4}>
            {b} − {a} = −{d}
          </MathCard>
        </div>
      )}
    </Scene>
  );
}
