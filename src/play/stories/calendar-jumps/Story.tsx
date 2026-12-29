import { useState } from "react";
import { at, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { ClaimBoard, HopBoard, IdeaBoard, IntroBoard, TenBoard, WeekBoard, WhyBoard } from "./boards.tsx";
import { EXAMPLES, ExampleBoard } from "./examples.tsx";
import { CalendarJumpsLook } from "./parts.tsx";
import { SPEC } from "./draws.ts";
import { PracticeStep } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The December sheet, hopping day by day to Oma, a week as one row down, Woche and 1 Tag, KI-tty's claim
 * about 30 days, the WHY, the idea (whole weeks turn the wheel round, only the rest counts), examples, practice.
 */
type Step = "intro" | "hop" | "week" | "ten" | "claim" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "hop", kind: "show", line: T.hopDo, help: T.helpHop },
  // The week guess is a tap on the sheet, not a Decision, so the step stays `show` (B8 kind rule).
  { id: "week", kind: "show", line: T.weekAsk, help: T.helpWeek },
  { id: "ten", kind: "show", line: T.tenDo, help: T.helpFill },
  { id: "claim", kind: "decide", mood: "proud", help: T.helpJudge }, // onEnter: the claim and its question
  { id: "why", kind: "why", help: T.helpWhy }, // the WhyChooser asks whyAsk
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its lines
  { id: "examples", kind: "examples", help: T.helpEx }, // onEnter or the example buttons say the example
  { id: "practice", kind: "practice" }, // every round says its own line
];

export function CalendarJumpsStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [exIdx, setExIdx] = useState(0);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk) });
      if (id === "idea") {
        k.say(T.idea, { mood: "proud" });
        k.say(T.ideaClock, { queue: true });
        k.say(T.ideaUse, { queue: true });
      }
      if (id === "examples") {
        setExIdx(0);
        k.say(at(EXAMPLES, 0, "calendar example").line, { mood: "curious" });
      }
      if (id === "practice") practice.next();
    },
  });
  const openExample = (i: number) => {
    k.cut();
    setExIdx(i);
    k.say(at(EXAMPLES, i, "calendar example").line, { mood: "curious" });
  };

  const key = `${s.step}-${s.visit}`;
  const scope = `cj-${key}`;
  let board;
  switch (s.step) {
    case "intro":
      board = <IntroBoard key={key} onStart={() => s.go("hop")} />;
      break;
    case "hop":
      board = <HopBoard key={key} scope={scope} onNext={() => s.go("week")} />;
      break;
    case "week":
      board = <WeekBoard key={key} scope={scope} onNext={() => s.go("ten")} />;
      break;
    case "ten":
      board = <TenBoard key={key} scope={scope} onNext={() => s.go("claim")} />;
      break;
    case "claim":
      board = <ClaimBoard key={key} scope={scope} onNext={() => s.go("why")} />;
      break;
    case "why":
      board = <WhyBoard key={key} scope={scope} onNext={() => s.go("idea")} />;
      break;
    case "idea":
      board = <IdeaBoard key={key} onExamples={() => s.go("examples")} onPractise={() => s.go("practice")} />;
      break;
    case "examples":
      board = (
        <ExampleBoard
          key={`${key}-${exIdx}`}
          ex={at(EXAMPLES, exIdx, "calendar example")}
          first={exIdx === 0}
          last={exIdx === EXAMPLES.length - 1}
          onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
          onMore={() => openExample(exIdx + 1)}
          onPractise={() => s.go("practice")}
        />
      );
      break;
    default:
      board = <PracticeStep key={key} practice={practice} onBack={() => s.go("idea")} />;
  }

  return (
    <>
      {board}
      <CalendarJumpsLook />
    </>
  );
}
