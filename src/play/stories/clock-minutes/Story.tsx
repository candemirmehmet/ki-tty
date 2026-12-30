import { useRef, useState } from "react";
import {
  Actions,
  ClockFace,
  DigitalClock,
  KIT,
  Person,
  PracticeBar,
  Scene,
  StartButton,
  TitleCard,
  at,
  sfx,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { Oven, RecipeCard } from "./art.tsx";
import { EXAMPLES, ExampleScreen, IdeaScreen } from "./examples.tsx";
import { Fives, Why } from "./fives.tsx";
import { LABELS, Look } from "./parts.tsx";
import { SPEC } from "./draws.ts";
import { Round } from "./practice.tsx";
import { Minute, Quarter } from "./quarter.tsx";
import { T } from "./text.ts";
import { Claim, Walk } from "./walk.tsx";

/** Intro, the slow way (walk), KI-tty's claim, the trick (fives), WHY, quarters, to the minute, examples, practice. */
type Step = "intro" | "walk" | "claim" | "fives" | "why" | "quarter" | "minute" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "walk", kind: "show", line: T.walk, help: T.helpWalk },
  { id: "claim", kind: "decide", mood: "proud" }, // onEnter: the claim and its question
  { id: "fives", kind: "show" }, // onEnter: the step line and the oven
  { id: "why", kind: "why", help: T.helpWhy }, // onEnter: the lead and the WHY prompt
  { id: "quarter", kind: "show", line: T.quarter },
  { id: "minute", kind: "show", line: T.minute }, // the bus read has a right answer, not a prediction
  { id: "examples", kind: "examples", mood: "proud" }, // each screen says its own line
  { id: "practice", kind: "practice" }, // each round says its own line
];

export function ClockMinutesStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [exIdx, setExIdx] = useState(0);
  const exStart = useRef(0);
  const [doneRound, setDoneRound] = useState(-1);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "claim") {
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimAsk, { queue: true });
      }
      if (id === "fives") {
        k.say(T.fives);
        k.say(T.ovenOn, { queue: true });
      }
      if (id === "why") {
        k.say(T.whyLead);
        k.say(KIT.whyPrompt, { queue: true });
      }
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        practice.next();
      }
    },
  });

  const openEx = (i: number) => {
    k.cut();
    setExIdx(i);
  };

  switch (s.step) {
    case "walk":
      return <Walk key={s.visit} onNext={() => s.go("claim")} />;
    case "claim":
      return <Claim key={s.visit} onNext={() => s.go("fives")} />;
    case "fives":
      return <Fives key={s.visit} onNext={() => s.go("why")} />;
    case "why":
      return <Why key={s.visit} onNext={() => s.go("quarter")} />;
    case "quarter":
      return <Quarter key={s.visit} onNext={() => s.go("minute")} />;
    case "minute":
      return <Minute key={s.visit} onNext={() => s.go("examples")} />;
    case "examples": {
      if (exIdx === 0) return <IdeaScreen key={`${s.visit}:0`} onExamples={() => openEx(1)} onPractise={() => s.go("practice")} />;
      const i = exIdx - 1;
      return (
        <ExampleScreen
          key={`${s.visit}:${exIdx}`}
          ex={at(EXAMPLES, i, "clock-minutes example")}
          backLine={i === 0 ? T.toIdea : T.exPrev}
          onBack={() => openEx(exIdx - 1)}
          onMore={i < EXAMPLES.length - 1 ? () => openEx(exIdx + 1) : undefined}
          onPractise={() => s.go("practice")}
        />
      );
    }
    case "practice": {
      const round = practice.round;
      const bar = (
        <PracticeBar
          practice={practice}
          guide={doneRound === round}
          back={{
            label: KIT.back,
            onClick: () => {
              exStart.current = EXAMPLES.length;
              s.go("examples");
            },
          }}
        />
      );
      return practice.nums ? (
        <Round
          key={round}
          draw={practice.nums}
          band={practice.band}
          round={round}
          onDone={() => setDoneRound(round)} bar={bar} />
      ) : (
        <>
          <Scene>{null}</Scene>
          <Actions compact>{bar}</Actions>
        </>
      );
    }
    default:
      return (
        <>
          <Scene>
            <TitleCard title={T.title}>
              <ClockFace size={260} value={180} labels={LABELS} tags={{ short: T.tagShort, long: T.tagLong }} />
              <div className="cm-title-pics">
                <Oven cake="raw" display={<DigitalClock value={null} lit={false} height={40} label={T.displayDark} />} />
                <div className="cm-title-oma">
                  <Person who="babaanne" size={100} />
                  <RecipeCard text={k.t(T.recipeLabel)} />
                </div>
              </div>
            </TitleCard>
          </Scene>
          <Actions>
            <StartButton
              quiet
              onClick={() => {
                sfx.meow();
                s.go("walk");
              }}
            />
          </Actions>
          <Look />
        </>
      );
  }
}
