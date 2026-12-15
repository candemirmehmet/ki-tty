import { useRef } from "react";
import { useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { GlassesSvg } from "./art.tsx";
import { ClaimBoard, HalfBoard, HoursBoard, IntroBoard, NamesBoard, TurnBoard, WhyBoard } from "./boards.tsx";
import { IdeaBoard } from "./examples.tsx";
import { ClockHandsLook } from "./parts.tsx";
import { PracticeStep, SPEC } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The scene (Opa's stopped cuckoo clock), the two hands by name, one round by hand and the trick "Eine Runde",
 * KI-tty reading the wrong hand, the half hour, the WHY, the idea with examples, practice.
 */
type Step = "intro" | "names" | "turn" | "hours" | "claim" | "half" | "why" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "names", line: T.namesDo, help: T.helpShort },
  { id: "turn", line: T.turnDo, help: T.helpTurn },
  { id: "hours", line: T.hoursAsk, help: T.helpPredict },
  { id: "claim", mood: "proud", help: T.helpJudge }, // onEnter: the claim and its question
  { id: "half", line: T.halfDo, help: T.helpHalf },
  { id: "why", line: T.whyAsk, help: T.helpWhy },
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea and what it is good for
  { id: "practice" }, // every round says its own line
];

export function ClockHandsStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  // Per visit: which check time (names) and which prediction set (hours) comes next.
  const namesCycle = useRef(0);
  const hoursCycle = useRef(0);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(id === "claim" ? <GlassesSvg /> : null);
      if (id === "names") namesCycle.current += 1;
      if (id === "hours") hoursCycle.current += 1;
      if (id === "claim") {
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimQ, { queue: true });
      }
      if (id === "idea") {
        k.say(T.idea, { mood: "proud" });
        k.say(T.useful, { queue: true });
      }
      if (id === "practice") practice.next();
    },
  });
  const key = `${s.step}-${s.visit}`;
  const step = s.step;

  let board;
  if (step === "intro") board = <IntroBoard key={key} onNext={() => s.go("names")} />;
  else if (step === "names") board = <NamesBoard key={key} cycle={namesCycle.current} onNext={() => s.go("turn")} />;
  else if (step === "turn") board = <TurnBoard key={key} onNext={() => s.go("hours")} />;
  else if (step === "hours") board = <HoursBoard key={key} cycle={hoursCycle.current} onNext={() => s.go("claim")} />;
  else if (step === "claim") board = <ClaimBoard key={key} onNext={() => s.go("half")} />;
  else if (step === "half") board = <HalfBoard key={key} onNext={() => s.go("why")} />;
  else if (step === "why") board = <WhyBoard key={key} onNext={() => s.go("idea")} />;
  else if (step === "idea") board = <IdeaBoard key={key} onPractise={() => s.go("practice")} />;
  else board = <PracticeStep key={key} practice={practice} onBack={() => s.go("idea")} />;

  return (
    <>
      {board}
      <ClockHandsLook />
    </>
  );
}
