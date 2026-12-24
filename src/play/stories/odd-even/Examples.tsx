// Two shorter worked examples: 15 children walking two by two, and the shoes at the door with 100 in the
// shop. She predicts first, then sees it. `back` is always shown, `children` (the ways on) once it is done.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { Actions, BigButton, CountBadge, Hint, JudgeButtons, KIT, Person, Scene, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { ChildSvg, LOOK, OddEvenButtons, ShoeSvg } from "./art.tsx";
import { sayThen } from "./sayThen.ts";
import { T } from "./text.ts";

type ExProps = { back: ReactNode; children: ReactNode };
const KIDS = 15;
const JUMBLE = [0, 18, 6, 26, 10, 2, 22, 14, 4, 20, 8, 28, 12, 0, 16] as const;

function WalkExample({ back, children }: ExProps) {
  const k = useKitty();
  const count = useCounting();
  const [pick, setPick] = useState<"all" | "one" | null>(null);
  const [lined, setLined] = useState(false);
  const [mama, setMama] = useState(false);
  const [done, setDone] = useState(false);
  useHelp(!pick ? T.walk.helpPick : !lined ? T.walk.helpLine : done ? T.helpMore : null);

  useEffect(() => {
    k.setHat(null);
    k.say(T.walk.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (c: "all" | "one") => {
    k.cut();
    setPick(c);
    k.say(T.walk.doLine, { mood: "thinking" });
  };
  const line = () => {
    if (lined) return;
    sfx.whoosh();
    setLined(true);
    sayThen(k, T.walk.countIt, { mood: "thinking" }, () =>
      count.run("kp", 7, {
        speak: true,
        then: () => {
          setMama(true);
          if (pick === "one") {
            k.react("cheer");
            sfx.done();
          } else {
            sfx.group();
            k.react("wrongPick");
          }
          // After her wrong pick the line keeps the wrongPick mood (B8 rule: her wrong pick).
          sayThen(k, pick === "one" ? T.walk.resRight : T.walk.resOther, pick === "one" ? { mood: "happy" } : {}, () =>
            sayThen(k, T.walk.tip, { mood: "proud" }, () => {
              setDone(true);
              k.say(T.moreOrPractice, { mood: "curious" });
            }),
          );
        },
      }),
    );
  };

  const shown = count.shown("kp");
  return (
    <>
      <Scene>
        <div className="oe-row">
          <div className="oe-kids" data-lined={lined} role="img" aria-label={k.t(T.walk.kids)}>
            {Array.from({ length: KIDS }, (_, i) => (
              <motion.span
                key={i}
                className="oe-kid"
                layout={!k.calm}
                style={lined ? undefined : { marginTop: JUMBLE[i] }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                <ChildSvg size={34} i={i} />
                {lined && i % 2 === 0 && i < KIDS - 1 && shown > i / 2 && <CountBadge n={i / 2 + 1} />}
              </motion.span>
            ))}
            {mama && (
              <motion.span className="oe-kid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Person who="mama" size={40} />
              </motion.span>
            )}
          </div>
        </div>
      </Scene>
      <Actions>
        {back}
        {!pick && (
          <JudgeButtons
            choices={[
              { id: "all", line: T.walk.all },
              { id: "one", line: T.walk.one },
            ]}
            onPick={choose}
          />
        )}
        {pick && !lined && (
          <BigButton tone="sun" onClick={line}>
            <Txt line={T.walk.lineBtn} />
          </BigButton>
        )}
        {done && children}
        {/* KI-tty has just said each of these, so the hints stay silent. */}
        {!pick && <Hint line={T.walk.doPick} silent />}
        {pick && !lined && <Hint line={T.walk.doLine} silent />}
        {done && <Hint line={T.doMore} silent />}
      </Actions>
      <style href="ki-tty-odd-even" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

const OWNERS = [
  { who: "papa", tint: "#6C7BD9" },
  { who: "mama", tint: "#FF7A6B" },
  { who: "dede", tint: "#A86B3C" },
  { who: "babaanne", tint: "#C77DDB" },
] as const;

type ShoePhase = "door" | "doorCount" | "shop" | "shopCount" | "done";

function ShoesExample({ back, children }: ExProps) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<ShoePhase>("door");
  useHelp(phase === "door" ? T.shoes.helpDoor : phase === "shop" ? T.shoes.helpShop : phase === "done" ? T.helpMore : null);

  useEffect(() => {
    k.setHat(null);
    k.say(T.shoes.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const door = (c: "even" | "odd") => {
    k.cut();
    setPhase("doorCount");
    sayThen(k, T.shoes.countIt, { mood: "thinking" }, () =>
      count.run("shoes", 8, {
        speak: true,
        then: () => {
          if (c === "even") k.react("cheer");
          else {
            sfx.group();
            k.react("wrongPick");
          }
          sayThen(k, T.shoes.counted, c === "even" ? { mood: "happy" } : {}, () => {
            count.clear();
            sfx.page();
            setPhase("shop");
            k.say(T.shoes.shop, { mood: "curious" });
          });
        },
      }),
    );
  };
  const shop = (c: "even" | "odd") => {
    k.cut();
    setPhase("shopCount");
    if (c === "even") k.react("hop");
    else k.react("wrongPick");
    sayThen(k, c === "even" ? T.shoes.hundredRight : T.shoes.hundredOther, c === "even" ? { mood: "happy" } : {}, () =>
      count.run("tens", 10, {
        step: 800,
        say: (i) => String(i * 10),
        then: () => {
          sfx.done();
          if (c === "even") k.react("cheer");
          sayThen(k, T.shoes.tip, { mood: "proud" }, () => {
            setPhase("done");
            k.say(T.moreOrPractice, { mood: "curious" });
          });
        },
      }),
    );
  };

  const atDoor = phase === "door" || phase === "doorCount";
  const shoes = count.shown("shoes");
  const tens = count.shown("tens");
  return (
    <>
      <Scene>
        {atDoor ? (
          <div className="oe-row">
            <div className="oe-mat" role="img" aria-label={k.t(T.shoes.door)}>
              {OWNERS.map((o, p) => (
                <span key={o.who} className="oe-owner">
                  <Person who={o.who} size={46} />
                  <Txt line={KIT[o.who]} />
                  <span className="oe-shoes">
                    {[0, 1].map((side) => (
                      <span key={side} className="oe-shoe">
                        <ShoeSvg size={38} tint={o.tint} flip={side === 0} />
                        {shoes > p * 2 + side && <CountBadge n={p * 2 + side + 1} />}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="oe-row">
            <div className="oe-shelf">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className="oe-box" data-on={tens > i} role="img" aria-label={k.t(T.shoes.ten)}>
                  10
                  <span className="oe-box-pairs" aria-hidden="true">
                    {Array.from({ length: 10 }, (_, j) => (
                      <i key={j} style={{ marginLeft: j % 2 === 0 && j > 0 ? 4 : 0 }} />
                    ))}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </Scene>
      <Actions>
        {back}
        {phase === "door" && <OddEvenButtons onPick={door} />}
        {phase === "shop" && <OddEvenButtons onPick={shop} />}
        {phase === "done" && children}
        {(phase === "door" || phase === "shop") && <Hint line={T.doPick} silent />}
        {phase === "done" && <Hint line={T.doMore} silent />}
      </Actions>
      <style href="ki-tty-odd-even" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

export const EXAMPLES: readonly ComponentType<ExProps>[] = [WalkExample, ShoesExample];
