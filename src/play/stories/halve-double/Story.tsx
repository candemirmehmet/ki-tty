import { useState } from "react";
import { Actions, Scene, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { ClaimBoard, IntroScene, WhyBoard } from "./claim.tsx";
import { IdeaStep, PotsStep } from "./examples.tsx";
import { HdLook } from "./parts.tsx";
import { SPEC, newSlotCycle } from "./draws.ts";
import { PracticeRound } from "./practice.tsx";
import { ScraperBoard } from "./scraper.tsx";
import { T } from "./text.ts";

/**
 * Story order: the title, the slow way (count 8 rows of 15), the scraper (cut and slide), KI-tty's claim
 * (halve both), the WHY, the party tray, Opa's seed tray (which number to halve), Oma's Guetzli with the idea
 * and what it is good for, practice.
 */
type Step = "intro" | "slow" | "cut" | "claim" | "why" | "party" | "pots" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "slow", kind: "show", line: T.slow, help: T.helpSlow },
  { id: "cut", kind: "show", line: T.cutDo, help: T.helpCut },
  { id: "claim", kind: "decide", line: T.claim, mood: "proud", help: T.helpShow },
  { id: "why", kind: "why", line: T.whyAsk, help: T.helpWhy },
  { id: "party", kind: "show", line: T.party, help: T.helpParty },
  { id: "pots", kind: "show", line: T.pots, help: T.helpPots },
  { id: "idea", kind: "show", line: T.ideaScene, help: T.helpIdea },
  { id: "practice", kind: "practice" }, // each round says its own line
];

export function HalveDoubleStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [slots] = useState(newSlotCycle);
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // The current band: back from practice and in again keeps «Steiler»; the first round is normal (usePractice starts there).
      if (id === "practice") practice.next();
    },
  });
  const step = s.step;
  const scope = `hd-${s.visit}`;

  if (step === "intro") return <IntroScene onStart={() => s.go("slow")} />;

  // One board for the slow way and the cut: after the 8th row the scraper appears on the same tray.
  if (step === "slow" || step === "cut")
    return <ScraperBoard key={`cut-${s.visit}`} mode="cut" start={step === "slow" ? "count" : "cut"} scope={scope} onCounted={() => s.to("cut")} onNext={() => s.go("claim")} />;

  if (step === "claim")
    return (
      <ClaimBoard
        key={s.visit}
        onFewer={() => {
          s.to("why");
          k.say(T.claimRight, { mood: "happy" });
          k.say(T.whyAsk, { queue: true });
        }}
      />
    );

  if (step === "why") return <WhyBoard key={s.visit} onNext={() => s.go("party")} />;

  if (step === "party") return <ScraperBoard key={`party-${s.visit}`} mode="party" start="cut" scope={scope} onNext={() => s.go("pots")} />;

  if (step === "pots") return <PotsStep key={s.visit} scope={scope} onNext={() => s.go("idea")} />;

  if (step === "idea") return <IdeaStep key={s.visit} scope={scope} onPractise={() => s.go("practice")} />;

  return practice.nums ? (
    <PracticeRound
      key={practice.round}
      draw={practice.nums}
      band={practice.band}
      round={practice.round}
      practice={practice}
      slots={slots}
      scope={`hd-p${practice.round}`}
      onBack={() => s.go("idea")}
    />
  ) : (
    <>
      <Scene>{null}</Scene>
      <Actions />
      <HdLook />
    </>
  );
}
