import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  Actions,
  AppleSvg,
  BasketSvg,
  BigButton,
  Card,
  CountBadge,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  Pile,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Spot,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
} from "../../kit/index.ts";
import type { PracticeSpec } from "../../kit/index.ts";
import { ApplesExample, EXAMPLE_LOOK } from "./Example.tsx";
import type { ExampleId } from "./Example.tsx";
import { T } from "./text.ts";

type Step = "intro" | "a" | "b" | "decide" | "why" | "done";
type Giver = "papa" | "mama";
type PanelId = "left" | "right";

const SEQ: Readonly<Record<PanelId, readonly Giver[]>> = {
  left: ["papa", "papa", "mama", "mama", "mama"],
  right: ["mama", "mama", "mama", "papa", "papa"],
};
const APPLES: readonly { id: string; giver: Giver }[] = [
  { id: "p0", giver: "papa" },
  { id: "p1", giver: "papa" },
  { id: "m0", giver: "mama" },
  { id: "m1", giver: "mama" },
  { id: "m2", giver: "mama" },
];
const GIVERS: Readonly<Record<PanelId, readonly Giver[]>> = { left: ["papa", "mama"], right: ["mama", "papa"] };
const EXAMPLE_ORDER: readonly ExampleId[] = ["walnuts", "strawberries"];
const SPRING = { type: "spring", stiffness: 320, damping: 13 } as const;

// Two or more apples each, so German never needs "1 Apfel" in the shared lines.
const PRACTICE: PracticeSpec<"a" | "b"> = {
  normal: { a: [2, 6], b: [2, 6] },
  steep: { a: [7, 15], b: [7, 15] },
  where: (n) => n.a !== n.b,
};

export function ApplesStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [placed, setPlaced] = useState<Readonly<Record<PanelId, readonly string[]>>>({ left: [], right: [] });
  // "main" is the first worked scene; examples stay reachable from every later screen.
  const [view, setView] = useState<"main" | "practice" | ExampleId>("main");
  const [exTurn, setExTurn] = useState(0);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("a");
    k.say(T.scene1);
  };

  const place = (piece: string, spot: string) => {
    const panel = spot as PanelId;
    const [from, appleId] = piece.split(":") as [PanelId, string];
    const activeStep = panel === "left" ? "a" : "b";
    if (from !== panel || step !== activeStep) return;
    const list = placed[panel];
    const apple = APPLES.find((x) => x.id === appleId);
    if (!apple || list.includes(appleId)) return;
    const expected = SEQ[panel][list.length];
    if (apple.giver !== expected) {
      sfx.boing();
      k.react("hop");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return;
    }
    sfx.pop();
    const next = [...list, appleId];
    setPlaced((p) => ({ ...p, [panel]: next }));
    if (next.length === 5) {
      k.later(800, () => {
        if (panel === "left") {
          setStep("b");
          k.say(T.scene2);
        } else {
          setStep("decide");
          k.say(T.question, { mood: "thinking" });
        }
      });
    }
  };

  const countBasket = (panel: PanelId) => {
    const n = placed[panel].length;
    if (n > 0) count.run(panel, n, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    if (choice === "same") {
      sfx.pop();
      setStep("why");
    } else {
      k.say(T.gentleSame, { mood: "thinking" });
      k.later(1900, () => count.run("left", 5, { then: () => count.run("right", 5) }));
    }
  };

  const why = (id: string) => {
    if (id === "a") {
      k.react("cheer");
      setStep("done");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.setMood("confused");
    k.react("tumble");
    if (id === "b") {
      k.say(T.gentleWhyB);
      count.run("left", 5);
    } else {
      k.say(T.gentleWhyC);
      count.run("left", 5, { then: () => count.run("right", 5) });
    }
    k.later(2800, () => k.setMood("curious"));
  };

  const nextExample = () => {
    setView(EXAMPLE_ORDER[exTurn % EXAMPLE_ORDER.length]);
    setExTurn((n) => n + 1);
  };
  const menu = (
    <>
      <BigButton tone="sun" onClick={nextExample}>
        <Txt line={T.nextExample} />
      </BigButton>
      <div style={{ display: "contents" }} onClickCapture={() => setView("practice")}>
        <PracticeBar practice={practice} />
      </div>
    </>
  );
  const look = (
    <style href="ki-tty-apples" precedence="default">
      {LOOK + EXAMPLE_LOOK}
    </style>
  );

  if (view === "practice" && practice.nums) {
    return (
      <>
        <ApplesRound key={practice.round} a={practice.nums.a} b={practice.nums.b} steep={practice.band === "steep"} />
        <Actions>
          <PracticeBar practice={practice} />
          <BigButton tone="plain" onClick={nextExample}>
            <Txt line={T.toExamples} />
          </BigButton>
        </Actions>
      </>
    );
  }

  if (view === "walnuts" || view === "strawberries") {
    return (
      <>
        <ApplesExample key={`${view}-${exTurn}`} id={view} menu={menu} />
        {look}
      </>
    );
  }

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <AppleSvg size={64} />
            <AppleSvg size={64} />
            <AppleSvg size={64} />
          </TitleCard>
        ) : (
          <PickPlace onPlace={place}>
            <div className="ap-panels">
              {(["left", "right"] as const).map((panel) => {
                const active = (panel === "left" && step === "a") || (panel === "right" && step === "b");
                const dim = panel === "right" && step === "a";
                const list = placed[panel];
                const expected = SEQ[panel][list.length];
                return (
                  <motion.div key={panel} animate={{ opacity: dim ? 0.4 : 1 }}>
                    <Card active={active}>
                      <h3>
                        <Txt line={panel === "left" ? T.papaFirst : T.mamaFirst} />
                      </h3>
                      <div className="ap-givers">
                        {GIVERS[panel].map((g, gi) => (
                          <div key={g} className="ap-giver" data-turn={active && expected === g}>
                            <div className="ap-avatar">
                              <span className="ap-order">{gi + 1}</span>
                              <Person who={g} size={52} />
                              <span className="ap-name">
                                <Txt line={KIT[g]} />
                              </span>
                            </div>
                            <div className="ap-apples">
                              {APPLES.filter((x) => x.giver === g && !list.includes(x.id)).map((x) => (
                                <Piece
                                  key={x.id}
                                  id={`${panel}:${x.id}`}
                                  label={T.apple}
                                  layoutId={`${panel}-${x.id}`}
                                  disabled={!active}
                                  wiggle={active && expected === g}
                                >
                                  <AppleSvg size={46} />
                                </Piece>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <Spot
                        id={panel}
                        label={list.length ? T.basket(list.length) : T.emptyBasket}
                        accepts={active}
                        onClick={() => countBasket(panel)}
                        className="ap-basket"
                      >
                        <div className="ap-pile">
                          {list.map((id, i) => (
                            <motion.div key={id} layoutId={`${panel}-${id}`} className="ap-in" transition={SPRING}>
                              <AppleSvg size={46} />
                              {count.shown(panel) > i && <CountBadge n={i + 1} />}
                            </motion.div>
                          ))}
                        </div>
                        <BasketSvg />
                      </Spot>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </PickPlace>
        )}
        {step === "done" && (
          <div className="ap-equations">
            <MathCard delay={0.3}>2 + 3 = 5</MathCard>
            <MathCard delay={0.9}>=</MathCard>
            <MathCard delay={0.6}>3 + 2 = 5</MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {(step === "a" || step === "b") && <Hint line={T.doIt} />}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <p className="ap-small">
              <Txt line={T.countHint} />
            </p>
          </>
        )}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "done" && menu}
      </Actions>
      {look}
    </>
  );
}

/** A practice round: each giver hands over one sack, into both baskets in the two orders. */
function ApplesRound({ a, b, steep }: { a: number; b: number; steep: boolean }) {
  const k = useKitty();
  const [inside, setInside] = useState<Readonly<Record<PanelId, readonly Giver[]>>>({ left: [], right: [] });
  const [phase, setPhase] = useState<"fill" | "decide" | "done">("fill");
  const [groups, setGroups] = useState(false);
  const amount = (g: Giver) => (g === "papa" ? a : b);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(a, b), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string) => {
    const [panel, giver] = piece.split(":") as [PanelId, Giver];
    if (panel !== spot || phase !== "fill") return;
    const list = inside[panel];
    const expected = GIVERS[panel][list.length];
    if (giver !== expected) {
      sfx.boing();
      k.react("hop");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return;
    }
    sfx.pop();
    const next = { ...inside, [panel]: [...list, giver] };
    setInside(next);
    if (next.left.length === 2 && next.right.length === 2) {
      k.later(700, () => {
        setPhase("decide");
        k.say(steep ? T.pDoubt : T.pQuestion, { mood: steep ? "proud" : "thinking" });
      });
    }
  };

  const decide = (choice: "same" | "different") => {
    if (choice === "same") {
      setPhase("done");
      setGroups(true);
      k.react("cheer");
      if (steep) k.say(T.pDoubtFixed, { mood: "happy", then: () => k.say(T.pRight(a, b)) });
      else k.say(T.pRight(a, b), { mood: "happy" });
    } else {
      setGroups(true);
      k.say(T.pGentle(a, b), { mood: "thinking" });
    }
  };

  const small = a + b > 14 ? 18 : 24;
  return (
    <Scene>
      <div className="ap-panels">
        {(["left", "right"] as const).map((panel) => {
          const list = inside[panel];
          const expected = GIVERS[panel][list.length];
          return (
            <PickPlace key={panel} onPlace={place}>
              <Card active={phase === "fill" && list.length < 2}>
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
                        wiggle={phase === "fill" && expected === g}
                        disabled={phase !== "fill"}
                        className="ap-bag"
                      >
                        <Person who={g} size={40} />
                        <Pile n={amount(g)} item={<AppleSvg size={small} />} />
                      </Piece>
                    ),
                  )}
                </div>
                <Spot id={panel} label={T.basket(list.reduce((s, g) => s + amount(g), 0))} accepts={phase === "fill"} className="ap-basket">
                  <div className="ap-pile ap-pile-groups">
                    {list.map((g) => (
                      <motion.div key={g} layoutId={`r-${panel}-${g}`} className="ap-group" data-giver={g} transition={SPRING}>
                        <Pile n={amount(g)} item={<AppleSvg size={small} />} />
                        {groups && <span className="ap-group-n">{amount(g)}</span>}
                      </motion.div>
                    ))}
                  </div>
                  <BasketSvg />
                </Spot>
              </Card>
            </PickPlace>
          );
        })}
      </div>
      {phase === "fill" && <Hint line={T.pDo} />}
      {phase === "decide" && (
        <div className="ap-round-actions">
          <SameOrDifferent onPick={decide} />
        </div>
      )}
      {phase === "done" && (
        <div className="ap-equations">
          <MathCard delay={0.2}>
            {a} + {b} = {a + b}
          </MathCard>
          <MathCard delay={0.6}>=</MathCard>
          <MathCard delay={0.4}>
            {b} + {a} = {a + b}
          </MathCard>
        </div>
      )}
      <style href="ki-tty-apples" precedence="default">
        {LOOK}
      </style>
    </Scene>
  );
}

const LOOK = `
.ap-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.ap-givers { display: grid; gap: 8px; }
.ap-giver { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border-radius: 20px; min-height: 70px; }
.ap-giver[data-turn="true"] { background: #fff7d1; }
.ap-avatar { position: relative; display: flex; flex-direction: column; align-items: center; width: 64px; }
.ap-name { font-size: 15px; }
.ap-order { position: absolute; top: -6px; left: -4px; z-index: 1; display: grid; place-items: center; width: 22px; height: 22px; font-size: 13px; color: #fff; background: #6c7bd9; border-radius: 50%; }
.ap-apples { display: flex; flex-wrap: wrap; gap: 6px; }
.ap-basket { display: block; width: 100%; margin-top: 6px; padding: 56px 20px 0; }
.ap-pile { position: absolute; left: 0; right: 0; top: 4px; display: flex; justify-content: center; flex-wrap: wrap-reverse; gap: 0 2px; padding: 0 30px; }
.ap-pile-groups { gap: 4px 14px; align-items: flex-end; }
.ap-in { position: relative; }
.ap-group { position: relative; max-width: 46%; padding: 2px 4px; border-radius: 14px; }
.ap-group[data-giver="papa"] { background: #e6f8f6; }
.ap-group[data-giver="mama"] { background: #ffe9e6; }
.ap-group-n { position: absolute; top: -14px; left: 50%; margin-left: -16px; display: grid; place-items: center; width: 32px; height: 32px; font-size: 18px; color: #fff; background: #6c7bd9; border-radius: 50%; }
.ap-bags { display: flex; justify-content: center; gap: 16px; min-height: 96px; }
.ap-bag { display: flex; flex-direction: column; gap: 4px; padding: 6px 10px; max-width: 46%; background: #fff7e6; border: 3px solid #d99a55; border-radius: 22px; }
.ap-bag-slot { width: 46%; }
.ap-equations { display: flex; justify-content: center; align-items: center; gap: 20px; flex-wrap: wrap; }
.ap-round-actions { display: flex; justify-content: center; gap: 24px; }
.ap-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
`;
