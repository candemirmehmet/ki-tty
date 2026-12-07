import { useEffect, useState } from "react";
import {
  Actions,
  BigButton,
  Card as Panel,
  Hint,
  KIT,
  MathCard,
  SameOrDifferent,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  shuffle,
  useKitty,
  usePractice,
} from "../../kit/index.ts";
import type { PracticeSpec } from "../../kit/index.ts";
import { Board, Kitchen, LOOK, RecipeBar, simulate, useRunner } from "./Board.tsx";
import type { Card, Layer } from "./Board.tsx";
import { PRACTICE_ROUTINES, SANDWICH, SandwichSvg } from "./routines.tsx";
import { RecipeRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "run" | "claim" | "demo" | "fixed" | "why" | "swap" | "swapGo" | "swapRun" | "compare" | "done";

const CARDS: readonly Card[] = SANDWICH.steps.map((s) => ({ id: s.id, step: s }));
const byIds = (ids: readonly (string | null)[]) => ids.map((id) => CARDS.find((c) => c.id === id));

// One number: which practice routine. The kit never draws the same one twice in a row.
export const PRACTICE: PracticeSpec<"r"> = {
  normal: { r: [0, PRACTICE_ROUTINES.length - 1] },
  steep: { r: [0, PRACTICE_ROUTINES.length - 1] },
};

export function RecipeStory() {
  const k = useKitty();
  const runner = useRunner();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [tray] = useState(() => shuffle(CARDS));
  const [slots, setSlots] = useState<readonly (string | null)[]>(() => CARDS.map(() => null));
  const [good, setGood] = useState<{ slots: readonly (string | null)[]; layers: readonly Layer[] } | null>(null);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("build");
    k.say(T.scene1, { mood: "curious" });
  };

  const place = (cardId: string, slot: number) => {
    if (step !== "build" || slot >= slots.length || slots[slot] || slots.includes(cardId)) return;
    sfx.pop();
    const next = slots.map((s, i) => (i === slot ? cardId : s));
    setSlots(next);
    if (next.every((s) => s !== null)) k.say(T.full, { mood: "happy" });
  };

  const takeBack = (slot: number) => {
    if (step !== "build") return;
    sfx.whoosh();
    setSlots(slots.map((s, i) => (i === slot ? null : s)));
  };

  const go = () => {
    const sim = simulate(SANDWICH, byIds(slots));
    setStep("run");
    runner.run(sim, () => {
      if (!sim.success) {
        setStep("build");
        k.say(T.sandwichOops, { mood: "curious" });
        return;
      }
      setGood({ slots, layers: sim.final });
      setStep("claim");
      k.react("cheer");
      k.say(T.sandwichDone, {
        mood: "happy",
        then: () => k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) }),
      });
    });
  };

  // KI-tty claims the order never matters. "Yes" gets the reversed run as a funny test.
  const decide = (agree: boolean) => {
    if (!good) return;
    if (agree) {
      setStep("demo");
      const reversed = [...good.slots].reverse();
      setSlots(reversed);
      k.say(T.letsTry, {
        mood: "proud",
        then: () =>
          runner.run(simulate(SANDWICH, byIds(reversed)), () => {
            setStep("claim");
            k.say(T.whatNow, { mood: "thinking", then: () => k.say(T.question, { mood: "curious" }) });
          }),
      });
      return;
    }
    sfx.pop();
    setStep("fixed");
    setSlots(good.slots);
    runner.show(good.layers);
    k.say(T.fixedMe, { mood: "happy", then: () => setStep("why") });
  };

  const replay = (ids: readonly string[], intro: typeof T.gentleB, end: typeof T.gentleB, pause: number) => {
    k.setMood("confused");
    k.say(intro, {
      then: () => runner.run(simulate(SANDWICH, byIds(ids)), () => k.say(end, { mood: "curious" }), pause),
    });
  };

  const why = (id: string) => {
    if (!good) return;
    if (id === "a") {
      k.react("cheer");
      runner.show(good.layers);
      setStep("swap");
      k.say(T.whyRight, { mood: "happy", then: () => k.say(T.swapIntro, { mood: "curious" }) });
    } else if (id === "b") replay(["butter", "bread"], T.gentleB, T.gentleBEnd, 1300);
    else replay(["bread", "plate"], T.gentleC, T.gentleCEnd, 600);
  };

  const swap = () => {
    const c = slots.indexOf("cheese");
    const t = slots.indexOf("tomato");
    if (c < 0 || t < 0) return;
    sfx.whoosh();
    setSlots(slots.map((s, i) => (i === c ? "tomato" : i === t ? "cheese" : s)));
    setStep("swapGo");
    k.say(T.swapped, { mood: "curious" });
  };

  const goSwap = () => {
    setStep("swapRun");
    runner.run(simulate(SANDWICH, byIds(slots)), () => {
      setStep("compare");
      k.say(T.compareAsk, { mood: "curious" });
    });
  };

  const compare = (choice: "same" | "different") => {
    if (choice === "different") {
      k.setMood("thinking");
      k.say(T.compareGentle, { then: () => k.say(T.compareAsk, { mood: "curious" }) });
      return;
    }
    k.react("cheer");
    setStep("done");
    k.say(T.compareRight, {
      mood: "happy",
      then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) }),
    });
  };

  if (practice.nums) {
    const routine = PRACTICE_ROUTINES[practice.nums.r] ?? PRACTICE_ROUTINES[0];
    if (routine)
      return (
        <RecipeRound key={practice.round} routine={routine} steep={practice.band === "steep"}>
          <RecipeBar practice={practice} />
        </RecipeRound>
      );
  }

  const onBoard = step !== "intro" && step !== "compare" && step !== "done";

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <SandwichSvg size={150} />
          </TitleCard>
        )}

        {onBoard && (
          <Board
            routine={SANDWICH}
            cards={tray}
            slots={slots}
            locked={step !== "build"}
            active={runner.active}
            layers={runner.layers}
            onPlace={place}
            onTakeBack={takeBack}
          />
        )}

        {step === "compare" && good && (
          <div className="rc-compare">
            <div className="rc-frame">
              <h3>
                <Txt line={T.before} />
              </h3>
              <Kitchen routine={SANDWICH} layers={good.layers} />
            </div>
            <div className="rc-frame">
              <h3>
                <Txt line={T.after} />
              </h3>
              <Kitchen routine={SANDWICH} layers={runner.layers} />
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="rc-done">
            <Kitchen routine={SANDWICH} layers={runner.layers} />
            <Panel className="rc-idea">
              <Txt line={T.ideaShort} />
            </Panel>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "build" && (
          <>
            <Hint line={T.doBuild} />
            <BigButton tone="sun" onClick={go} disabled={slots.some((s) => s === null)}>
              <Txt line={T.go} /> ▶
            </BigButton>
          </>
        )}
        {step === "claim" && (
          <div className="rc-sum">
            <MathCard>2 + 3 = 3 + 2</MathCard>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.yes} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.no} />
            </BigButton>
          </div>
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
        {step === "swap" && (
          <BigButton tone="sun" onClick={swap}>
            <Txt line={T.swapBtn} />
          </BigButton>
        )}
        {step === "swapGo" && (
          <BigButton tone="sun" onClick={goSwap}>
            <Txt line={T.go} /> ▶
          </BigButton>
        )}
        {step === "compare" && <SameOrDifferent onPick={compare} />}
        {step === "done" && <RecipeBar practice={practice} />}
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
