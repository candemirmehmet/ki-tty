// A shorter worked example: give `give` of `have`, then the swap, then one line that it is the same idea.
// Its opening line is the step's line.
import { motion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Card, Hint, KIT, MathCard, Person, PickPlace, Piece, Pile, Scene, Spot, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { ArrowSvg, Thermo } from "./art.tsx";
import { SPRING } from "./look.ts";
import { T } from "./text.ts";

export type ExText = (typeof T)["exTen"];
export type ExDef = {
  have: number;
  give: number;
  who: "mama" | "babaanne";
  item: (size: number) => ReactNode;
  ghost: (size: number) => ReactNode;
  hole: (size: number) => ReactNode;
  bowl: ReactNode;
  t: ExText;
};

export function Example({ def, back, after }: { def: ExDef; back: ReactNode; after: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const { have: big, give: small, t } = def;
  const d = big - small;
  const [phase, setPhase] = useState<"a" | "b" | "done">("a");
  const [gave, setGave] = useState<readonly string[]>([]);
  const [missing, setMissing] = useState(false);
  const lid = (s: string) => (k.calm ? undefined : s);

  const inA = phase === "a";
  const has = inA ? big : small;
  const want = inA ? small : big;
  const ids = Array.from({ length: has }, (_, i) => `${phase === "done" ? "b" : phase}${i}`);
  const left = ids.filter((x) => !gave.includes(x));
  const aReady = inA && gave.length === small;
  const showGhost = phase === "b" && left.length === 0 && !missing;
  const thermo = inA ? big - gave.length : small - gave.length - (missing ? d : 0);
  const locked = aReady || missing;
  const who = def.who;

  useHelp(
    inA ? (aReady ? T.helpNext : t.help) : phase === "done" ? T.helpChoose : missing ? T.helpWait : showGhost ? t.helpGhost : left.length > 0 ? t.helpB : T.helpWait,
  );

  const toB = () => {
    k.cut();
    sfx.page();
    setGave([]);
    setPhase("b");
    k.say(t.swap, { mood: "thinking" });
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "to" || locked) return;
    if (piece === "ghost") {
      if (!showGhost) return false;
      k.cut();
      setMissing(true);
      k.react("tumble", { item: def.ghost(30) });
      count.run("holes", d, {
        speak: true,
        then: () => {
          k.say(t.done, { queue: true, mood: "thinking" });
          // `later`, not `then`: the help button speaks and would stop a `then` chain.
          k.later(4000, () => {
            setPhase("done");
            k.react("cheer");
            k.say(T.sameIdea, { mood: "proud", queue: true });
          });
        },
      });
      return true;
    }
    if (gave.includes(piece) || gave.length >= small) return false;
    k.cut();
    const next = [...gave, piece];
    setGave(next);
    if (next.length < small) return true;
    if (inA) {
      sfx.group();
      k.react("hop");
      k.later(600, () => k.say(t.left, { mood: "happy" }));
    } else {
      k.later(600, () => {
        k.react("search");
        k.say(t.empty, { mood: "confused" });
      });
    }
    return true;
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="aa-table">
            <Card active={!locked && phase !== "done"} className="aa-side">
              <h3>
                <Txt line={t.yours} />
              </h3>
              <div className="aa-basket aa-ex-basket">
                <div className="aa-in">
                  {left.map((id) => (
                    <Piece key={id} id={id} label={t.item} layoutId={lid(`ex-${id}`)} wiggle={!locked} disabled={locked}>
                      {def.item(34)}
                    </Piece>
                  ))}
                  {showGhost && (
                    <Piece id="ghost" label={t.ghost} wiggle className="aa-ghost">
                      {def.ghost(40)}
                    </Piece>
                  )}
                </div>
                {def.bowl}
              </div>
            </Card>
            <ArrowSvg />
            <Card className="aa-side">
              <div className="aa-dede-head">
                <Person who={who} size={60} />
                <span className="aa-needs">
                  <Txt line={t.needs(want)} />
                </span>
              </div>
              <Spot id="to" label={t.spot} accepts={!locked && phase !== "done"} className="aa-dede-spot">
                <div className="aa-slots">
                  {Array.from({ length: want }, (_, i) =>
                    i < gave.length ? (
                      <motion.div key={gave[i]} layoutId={lid(`ex-${gave[i]}`)} transition={SPRING}>
                        {def.item(30)}
                      </motion.div>
                    ) : (
                      <div key={`slot-${i}`} className="aa-slot">
                        {def.ghost(30)}
                      </div>
                    ),
                  )}
                </div>
              </Spot>
            </Card>
            <Thermo top={big} bottom={Math.max(d, 3)} value={thermo} height={200} label={t.thermo} />
          </div>
          <div className="aa-under" data-on={missing}>
            {missing && (
              <>
                <span className="aa-under-label">
                  <Txt line={T.missing} />
                </span>
                <Pile n={d} item={def.hole(36)} shown={count.shown("holes")} />
                {phase === "done" && (
                  <div className="aa-equations">
                    <MathCard delay={0.2}>
                      {big} − {small} = {d}
                    </MathCard>
                    <MathCard delay={0.6}>≠</MathCard>
                    <MathCard delay={0.4}>
                      {small} − {big} = −{d}
                    </MathCard>
                  </div>
                )}
              </>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {/* While KI-tty counts, a lone back button would get the show-me hand. */}
        {!(missing && phase !== "done") && back}
        {inA && !aReady && <Hint line={t.do} silent />}
        {phase === "b" && !showGhost && !missing && <Hint line={t.doB} />}
        {showGhost && <Hint line={t.doGhost} silent />}
        {aReady && (
          <>
            <Hint line={T.pressNext} />
            <span data-guide="tap" className="aa-tap">
              <BigButton onClick={toB}>
                <Txt line={KIT.next} /> ▶
              </BigButton>
            </span>
          </>
        )}
        {phase === "done" && after}
      </Actions>
    </>
  );
}
