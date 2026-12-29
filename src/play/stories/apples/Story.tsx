import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Actions,
  AppleSvg,
  BasketSvg,
  BigButton,
  Card,
  CountBadge,
  FLY,
  Hint,
  KIT,
  MathCard,
  MoreExamples,
  Person,
  PickPlace,
  Piece,
  PracticeBar,
  PractiseButton,
  SHOW_BEAT,
  SameOrDifferent,
  Scene,
  Spot,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  at,
  calmMotion,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Practice, StepDef } from "../../kit/index.ts";
import { PRACTICE } from "./draws.ts";
import { ApplesExample, EXAMPLE_LOOK } from "./Example.tsx";
import type { ExampleId } from "./Example.tsx";
import { LOOK } from "./look.ts";
import { ApplesRound, GIVERS } from "./Round.tsx";
import type { Giver, PanelId } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "a" | "b" | "decide" | "why" | "idea" | "examples" | "practice";
type Baskets = Readonly<Record<PanelId, readonly string[]>>;

// In story order: the title, the two parts of the scene, the decision, the why, the idea, the extra examples, practice.
// Steps without a line speak from onEnter or from their own screen (WhyChooser, the example, the round).
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "a", kind: "show" },
  { id: "b", kind: "show" },
  { id: "decide", kind: "decide", line: T.question, mood: "thinking", help: T.helpDecide },
  { id: "why", kind: "why", help: T.helpWhy },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea },
  { id: "examples", kind: "examples" },
  { id: "practice", kind: "practice" },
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
const EXAMPLE_ORDER: readonly ExampleId[] = ["walnuts", "strawberries"];

export function ApplesStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [placed, setPlaced] = useState<Baskets>(EMPTY);
  const [exIndex, setExIndex] = useState(0);
  // The practice round is over (her right answer): the show-me hand points at "Nochmal" (B13).
  const [roundDone, setRoundDone] = useState(false);
  // Back from practice lands on the example she came from; any other way in starts with the first one.
  const keepExample = useRef(false);

  const sayIdea = () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.ideaNext) }) });
  // The scene first, then what to do with her hands.
  const sayA = () => k.say(T.scene1, { then: () => k.say(T.howA) });
  const sayB = () => k.say(T.scene2, { then: () => k.say(T.howB) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      setPlaced(id === "intro" || id === "a" ? EMPTY : id === "b" ? LEFT_FULL : FULL);
      if (id === "a") sayA();
      if (id === "b") sayB();
      if (id === "idea") sayIdea();
      if (id === "examples" && !keepExample.current) setExIndex(0);
      keepExample.current = false;
      if (id === "practice") {
        setRoundDone(false);
        practice.next();
      }
    },
  });
  const step = s.step;

  // Whose apples are next in the basket she is filling; null outside the two filling steps.
  const fillPanel: PanelId | null = step === "a" ? "left" : step === "b" ? "right" : null;
  const nextGiver: Giver | null = fillPanel ? (SEQ[fillPanel][placed[fillPanel].length] ?? null) : null;
  useHelp(nextGiver ? T.helpDo[nextGiver] : null);

  const place = (piece: string, spot: string): boolean => {
    const panel = spot as PanelId;
    const [from, appleId] = piece.split(":") as [PanelId, string];
    if (from !== panel || panel !== fillPanel) return false;
    const list = placed[panel];
    const apple = APPLES.find((x) => x.id === appleId);
    if (!apple || list.includes(appleId)) return false;
    k.cut();
    const expected = SEQ[panel][list.length];
    if (apple.giver !== expected) {
      k.react("wrongPick");
      k.say(expected === "papa" ? T.waitPapa : T.waitMama);
      return false;
    }
    const next = [...list, appleId];
    setPlaced((p) => ({ ...p, [panel]: next }));
    const after = SEQ[panel][next.length];
    if (after && after !== apple.giver) k.say(T.turnDo[after]);
    if (next.length === 5) {
      k.later(SHOW_BEAT.short, () => sfx.group());
      k.later(SHOW_BEAT.long, () => {
        sfx.page();
        if (panel === "left") {
          s.to("b");
          sayB();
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
    k.cut();
    if (choice === "same") {
      sfx.page();
      s.to("why");
    } else {
      k.react("wrongPick");
      // Her line counts the first basket aloud while the badges come up; then the other basket, number by number.
      count.run("left", 5, { step: 700 });
      k.say(T.gentleSame, {
        mood: "thinking",
        then: () => count.run("right", 5, { speak: true, then: () => k.say(T.askAgain) }),
      });
    }
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    k.react("wrongPick");
    const again = () => k.say(T.whyAgain, { mood: "curious" });
    if (id === "b") {
      k.say(T.gentleWhyB, { then: () => count.run("left", 5, { speak: true, then: again }) });
    } else {
      k.say(T.gentleWhyC, {
        then: () => count.run("left", 5, { speak: true, then: () => count.run("right", 5, { speak: true, then: again }) }),
      });
    }
  };

  const toExample = (i: number) => {
    k.cut();
    sfx.page();
    setExIndex(i);
  };
  const toPractice = () => s.go("practice");
  // A new round must not hear the last round's pending lines.
  const newRound: Practice<"a" | "b"> = {
    ...practice,
    next: (band) => {
      k.cut();
      setRoundDone(false);
      practice.next(band);
    },
  };

  const look = (
    <style href="ki-tty-apples" precedence="default">
      {LOOK + EXAMPLE_LOOK}
    </style>
  );

  if (step === "practice" && practice.nums) {
    return (
      <>
        <ApplesRound
          key={`${s.visit}-${practice.round}`}
          a={practice.nums.a}
          b={practice.nums.b}
          steep={practice.band === "steep"}
          onDone={() => setRoundDone(true)}
        />
        <Actions>
          {/* Not a BigButton: the show-me hand must not take the way back for the one thing to do. Navigation: never
              locked by a show and it turns the page, like the kit's BackPill (its own words, so not a BackPill). */}
          <button
            type="button"
            className="ap-back"
            onClick={() => {
              sfx.page();
              keepExample.current = true;
              s.go("examples");
            }}
          >
            ◀ <Txt line={T.toExamples} />
          </button>
          <PracticeBar practice={newRound} guide={roundDone} />
        </Actions>
        {look}
      </>
    );
  }

  if (step === "examples") {
    const exId = at(EXAMPLE_ORDER, exIndex, "apples example");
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
    const forward = last ? (
      <PractiseButton guide onClick={toPractice} />
    ) : (
      <>
        <MoreExamples line={T.nextExample} onClick={() => toExample(exIndex + 1)} />
        <PractiseButton onClick={toPractice} />
      </>
    );
    return (
      <>
        <ApplesExample key={`${exId}-${s.visit}`} id={exId} last={last} back={back} menu={forward} />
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
                const active = panel === fillPanel;
                const dim = panel === "right" && step === "a";
                const list = placed[panel];
                const expected = SEQ[panel][list.length];
                return (
                  <motion.div key={panel} animate={{ opacity: dim ? 0.4 : 1 }} transition={calmMotion(k.calm, undefined)}>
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
                                  disabled={!active || expected !== g}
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
                            <motion.div key={id} layoutId={`${panel}-${id}`} className="ap-in" transition={calmMotion(k.calm, FLY)}>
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
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("a");
            }}
          />
        )}
        {nextGiver && <Hint line={T.hintDo[nextGiver]} silent />}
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
            right="a"
          />
        )}
        {step === "idea" && (
          <>
            <MoreExamples line={T.nextExample} onClick={() => s.go("examples")} />
            <PractiseButton onClick={toPractice} />
            <Hint line={T.ideaHint} silent />
          </>
        )}
      </Actions>
      {look}
    </>
  );
}
