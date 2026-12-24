import { useState } from "react";
import { Actions, KIT, PracticeBar, Scene, shuffle, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { DoubleBoard } from "./double.tsx";
import { IdeaScene } from "./examples.tsx";
import { SPEC, claimOptions, threeOptions } from "./draws.ts";
import { PizzaBoard } from "./pizza.tsx";
import { Round } from "./practice.tsx";
import { ThreeBoard } from "./three.tsx";
import { T } from "./text.ts";

/**
 * In story order: the two trays, counting Mama's cake, KI-tty's claim and her prediction, filling Oma's tray,
 * the WHY, three times as long and wide with strings, the pizza deal, the idea with the cube box and
 * examples, practice.
 */
type Step = "intro" | "small" | "claim" | "fill" | "why" | "three" | "pizza" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "small", kind: "show", line: T.smallGo, help: T.helpSmall },
  { id: "claim", kind: "decide", mood: "proud", help: T.helpClaim }, // onEnter: the claim, then the question
  { id: "fill", kind: "show", line: T.fillGo, help: T.helpFill },
  { id: "why", kind: "why", line: KIT.whyPrompt, help: T.helpWhy },
  // three and pizza open with a pick, but the step is the strings or the pizzas laid out: show (B8 kind rule).
  { id: "three", kind: "show", line: T.threeIntro, mood: "curious", help: T.helpThreePredict },
  { id: "pizza", kind: "show", line: T.pizzaIntro, help: T.helpPizza },
  { id: "idea", kind: "examples", mood: "proud", help: T.helpIdea }, // onEnter: the idea, the cube box and what it is good for
  { id: "practice", kind: "practice", help: T.helpP }, // each round says its own line
];

export function TwiceStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  // Drawn in onEnter (a handler), so the right answer's place changes on every visit.
  const [claimOpts, setClaimOpts] = useState<readonly number[]>([2, 3, 4]);
  const [threeOpts, setThreeOpts] = useState<readonly number[]>([3, 6, 9]);
  const [bigFirst, setBigFirst] = useState(false);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") {
        setClaimOpts(claimOptions());
        k.say(T.claim, { mood: "proud" });
        k.say(T.predictAsk, { queue: true });
      }
      if (id === "three") setThreeOpts(threeOptions());
      if (id === "pizza") setBigFirst(shuffle([true, false])[0]);
      if (id === "idea") {
        // cubeShow first: the cubes fly in from mount, so the narration runs with the show.
        k.say(T.cubeShow, { mood: "proud" });
        k.say(T.cubeIdea, { queue: true });
        k.say(T.idea, { queue: true });
        k.say(T.useful, { queue: true });
      }
      // No band given: back from a steep round, she gets a fresh round of the same band (Review Focus 4).
      if (id === "practice") practice.next();
    },
  });
  const step = s.step;

  if (step === "practice") {
    const back = { label: KIT.back, onClick: () => s.go("idea") };
    return practice.nums ? (
      <Round key={practice.round} draw={practice.nums} band={practice.band} scope={`twice-p${practice.round}`} practice={practice} onBack={back.onClick} />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions compact>
          <PracticeBar practice={practice} back={back} />
        </Actions>
      </>
    );
  }
  if (step === "idea") return <IdeaScene key={s.visit} onPractise={() => s.go("practice")} />;
  if (step === "pizza") return <PizzaBoard key={s.visit} bigFirst={bigFirst} scope={`twice-z${s.visit}`} onNext={() => s.go("idea")} />;
  if (step === "three") return <ThreeBoard key={s.visit} options={threeOpts} onNext={() => s.go("pizza")} />;
  return (
    <DoubleBoard
      key={s.visit}
      step={step}
      options={claimOpts}
      scope={`twice-d${s.visit}`}
      onStart={() => s.go("small")}
      onNext={() => s.go(step === "small" ? "claim" : step === "fill" ? "why" : "three")}
      toFill={() => s.to("fill")}
    />
  );
}
