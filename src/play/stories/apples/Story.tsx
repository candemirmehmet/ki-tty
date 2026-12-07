import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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
  useSteps,
} from "../../kit/index.ts";
import type { PracticeSpec, StepDef } from "../../kit/index.ts";
import { ApplesExample, EXAMPLE_LOOK } from "./Example.tsx";
import type { ExampleId } from "./Example.tsx";
import { T } from "./text.ts";

type Step = "intro" | "a" | "b" | "decide" | "why" | "idea" | "examples" | "practice";
type Giver = "papa" | "mama";
type PanelId = "left" | "right";
type Baskets = Readonly<Record<PanelId, readonly string[]>>;

// In story order: the title, the two parts of the scene, the decision, the why, the idea, the extra examples, practice.
// Steps without a line speak from onEnter or from their own screen (WhyChooser, the example, the round).
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "a", line: T.scene1 },
  { id: "b", line: T.scene2 },
  { id: "decide", line: T.question, mood: "thinking" },
  { id: "why" },
  { id: "idea", mood: "proud" },
  { id: "examples" },
  { id: "practice" },
];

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
// The apples in the order she places them, for setting up a later step as if the earlier ones were done.
const LEFT_ORDER = ["p0", "p1", "m0", "m1", "m2"] as const;
const RIGHT_ORDER = ["m0", "m1", "m2", "p0", "p1"] as const;
const EMPTY: Baskets = { left: [], right: [] };
const LEFT_FULL: Baskets = { left: LEFT_ORDER, right: [] };
const FULL: Baskets = { left: LEFT_ORDER, right: RIGHT_ORDER };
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
  const [placed, setPlaced] = useState<Baskets>(EMPTY);
  const [exIndex, setExIndex] = useState(0);
  // Back from practice lands on the example she came from; any other way in starts with the first one.
  const keepExample = useRef(false);

  const sayIdea = () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      setPlaced(id === "intro" || id === "a" ? EMPTY : id === "b" ? LEFT_FULL : FULL);
      if (id === "idea") sayIdea();
      if (id === "examples" && !keepExample.current) setExIndex(0);
      keepExample.current = false;
      if (id === "practice") practice.next();
    },
  });
  const step = s.step;

  const place = (piece: string, spot: string): boolean => {
    const panel = spot as PanelId;
    const [from, appleId] = piece.split(":") as [PanelId, string];
    const activeStep = panel === "left" ? "a" : "b";
    if (from !== panel || step !== activeStep) return false;
    const list = placed[panel];
    const apple = APPLES.find((x) => x.id === appleId);
    if (!apple || list.includes(appleId)) return false;
    const expected = SEQ[panel][list.length];
    if (apple.giver !== expected) {
      k.react("hop");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return false;
    }
    const next = [...list, appleId];
    setPlaced((p) => ({ ...p, [panel]: next }));
    const nextGiver = SEQ[panel][next.length];
    if (nextGiver && nextGiver !== apple.giver) k.say(T.turn[nextGiver]);
    if (next.length === 5) {
      k.later(300, () => sfx.group());
      k.later(900, () => {
        sfx.page();
        if (panel === "left") {
          s.to("b");
          k.say(T.scene2);
        } else {
          s.to("decide");
          k.say(T.question, { mood: "thinking" });
        }
      });
    }
    return true;
  };

  const countBasket = (panel: PanelId) => {
    const n = placed[panel].length;
    if (n > 0) count.run(panel, n, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    if (choice === "same") {
      sfx.page();
      s.to("why");
    } else {
      sfx.lookAgain();
      // Her line counts the first basket aloud while the badges come up; then the other basket, number by number.
      count.run("left", 5, { step: 700 });
      k.say(T.gentleSame, { mood: "thinking", then: () => count.run("right", 5, { speak: true }) });
    }
  };

  const why = (id: string) => {
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble");
    if (id === "b") {
      k.say(T.gentleWhyB, { then: () => count.run("left", 5, { speak: true, then: () => k.setMood("curious") }) });
    } else {
      k.say(T.gentleWhyC, {
        then: () => count.run("left", 5, { speak: true, then: () => count.run("right", 5, { speak: true, then: () => k.setMood("curious") }) }),
      });
    }
  };

  const toExample = (i: number) => {
    sfx.page();
    setExIndex(i);
  };
  const toPractice = () => s.go("practice");

  const look = (
    <style href="ki-tty-apples" precedence="default">
      {LOOK + EXAMPLE_LOOK}
    </style>
  );

  if (step === "practice" && practice.nums) {
    return (
      <>
        <ApplesRound key={`${s.visit}-${practice.round}`} a={practice.nums.a} b={practice.nums.b} steep={practice.band === "steep"} />
        <Actions>
          <BigButton tone="plain" onClick={() => {
            keepExample.current = true;
            s.go("examples");
          }}>
            ◀ <Txt line={T.toExamples} />
          </BigButton>
          <PracticeBar practice={practice} />
        </Actions>
        {look}
      </>
    );
  }

  if (step === "examples") {
    const exId = EXAMPLE_ORDER[exIndex];
    const last = exIndex === EXAMPLE_ORDER.length - 1;
    const back =
      exIndex === 0 ? (
        <BigButton tone="plain" onClick={() => s.go("idea")}>
          ◀ <Txt line={T.backToIdea} />
        </BigButton>
      ) : (
        <BigButton tone="plain" onClick={() => toExample(exIndex - 1)}>
          ◀ <Txt line={T.prevExample} />
        </BigButton>
      );
    const forward = (
      <>
        {!last && (
          <BigButton tone="sun" onClick={() => toExample(exIndex + 1)}>
            <Txt line={T.nextExample} /> ▶
          </BigButton>
        )}
        <BigButton tone="go" onClick={toPractice}>
          <Txt line={T.toPractice} /> ▶
        </BigButton>
      </>
    );
    return (
      <>
        <ApplesExample key={`${exId}-${s.visit}`} id={exId} back={back} menu={forward} />
        {look}
      </>
    );
  }

  const full = (panel: PanelId) => placed[panel].length === 5;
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
            <div className="ap-panels" key={s.visit}>
              {(["left", "right"] as const).map((panel) => {
                const active = (panel === "left" && step === "a") || (panel === "right" && step === "b");
                const dim = panel === "right" && step === "a";
                const list = placed[panel];
                const expected = SEQ[panel][list.length];
                return (
                  <motion.div key={panel} animate={{ opacity: dim ? 0.4 : 1 }} transition={k.calm ? { duration: 0 } : undefined}>
                    <Card active={active}>
                      <h3>
                        <Txt line={panel === "left" ? T.papaFirst : T.mamaFirst} />
                      </h3>
                      <div className="ap-givers" data-done={full(panel)}>
                        {GIVERS[panel].map((g, gi) => (
                          <div key={g} className="ap-giver" data-turn={active && expected === g}>
                            <div className="ap-avatar">
                              <span className="ap-order">{gi + 1}</span>
                              <Person who={g} size={full(panel) ? 36 : 46} />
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
                                  <AppleSvg size={42} />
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
                            <motion.div key={id} layoutId={`${panel}-${id}`} className="ap-in" transition={k.calm ? { duration: 0 } : SPRING}>
                              <AppleSvg size={42} />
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
        {step === "idea" && (
          <div className="ap-equations">
            <MathCard delay={0.3}>2 + 3 = 5</MathCard>
            <MathCard delay={0.9}>=</MathCard>
            <MathCard delay={0.6}>3 + 2 = 5</MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <BigButton
            onClick={() => {
              sfx.meow();
              s.go("a");
            }}
          >
            {k.t(KIT.start)} ▶
          </BigButton>
        )}
        {(step === "a" || step === "b") && <Hint key={`${step}-${s.visit}`} line={T.doIt} />}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <Hint key={s.visit} line={T.countHint} />
          </>
        )}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "idea" && (
          <>
            <BigButton tone="sun" onClick={() => s.go("examples")}>
              <Txt line={T.nextExample} /> ▶
            </BigButton>
            <BigButton tone="go" onClick={toPractice}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </>
        )}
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

  const place = (piece: string, spot: string): boolean => {
    const [panel, giver] = piece.split(":") as [PanelId, Giver];
    if (panel !== spot || phase !== "fill") return false;
    const list = inside[panel];
    if (list.includes(giver)) return false;
    const expected = GIVERS[panel][list.length];
    if (giver !== expected) {
      k.react("hop");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return false;
    }
    const next = { ...inside, [panel]: [...list, giver] };
    setInside(next);
    if (next[panel].length === 1) k.say(T.turn[GIVERS[panel][1]]);
    if (next[panel].length === 2) k.later(300, () => sfx.group());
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
    if (choice === "same") {
      setPhase("done");
      setGroups(true);
      k.react("cheer");
      if (steep) k.say(T.pDoubtFixed, { mood: "happy", then: () => k.say(T.pRight(a, b)) });
      else k.say(T.pRight(a, b), { mood: "happy" });
    } else {
      sfx.lookAgain();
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
                      <motion.div key={g} layoutId={`r-${panel}-${g}`} className="ap-group" data-giver={g} transition={k.calm ? { duration: 0 } : SPRING}>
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
.ap-giver { display: flex; align-items: center; gap: 10px; padding: 4px 10px; border-radius: 20px; min-height: 60px; }
.ap-givers[data-done="true"] { grid-template-columns: 1fr 1fr; gap: 6px; }
.ap-givers[data-done="true"] .ap-giver { min-height: 0; padding: 2px 6px; justify-content: center; }
.ap-givers[data-done="true"] .ap-apples { display: none; }
.ap-giver[data-turn="true"] { background: #fff7d1; }
.ap-avatar { position: relative; display: flex; flex-direction: column; align-items: center; width: 60px; }
.ap-name { font-size: 15px; }
.ap-order { position: absolute; top: -6px; left: -4px; z-index: 1; display: grid; place-items: center; width: 22px; height: 22px; font-size: 13px; color: #fff; background: #6c7bd9; border-radius: 50%; }
.ap-apples { display: flex; flex-wrap: wrap; gap: 6px; }
.ap-basket { display: block; width: 100%; max-width: 300px; margin: 4px auto 0; padding: 50px 20px 0; }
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
.ap-equations { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; margin-top: 6px; }
.ap-round-actions { display: flex; justify-content: center; gap: 24px; }
`;
