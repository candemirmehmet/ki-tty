import { useRef, useState } from "react";
import { Actions, BigButton, KIT, PracticeBar, Scene, TitleCard, sfx, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { Practice, StepDef } from "../../kit/index.ts";
import { DayClockIcon, Nightcap, SkyStrip } from "./art.tsx";
import { DayBoard, FoldBoard, MomentsBoard, WhyBoard } from "./boards.tsx";
import { IdeaBoard } from "./examples.tsx";
import { Look } from "./parts.tsx";
import { Round, SPEC } from "./practice.tsx";
import type { K, PlaceRun } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The slow way first: two rounds of the day on the clock (KI-tty calls it a day after one), the family's
 * moments (school and bed share the 8), the band folded at noon (plus 12), the WHY, the idea, practice.
 */
type Step = "intro" | "round1" | "claim" | "round2" | "moments" | "fold" | "why" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "round1", line: T.round1, help: T.helpTurn },
  { id: "claim", mood: "sleepy", help: T.helpJudge }, // onEnter: the nightcap and the claim
  { id: "round2", line: T.round2, help: T.helpTurn2 },
  { id: "moments", line: T.moments, help: T.helpMoment },
  { id: "fold", line: T.fold, help: T.helpFold },
  { id: "why", help: T.helpWhy }, // onEnter: the question, then "Warum?"
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its lines
  { id: "practice" }, // each round says its own line and help
];

export function ClockDayStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [doneRound, setDoneRound] = useState(-1);
  const [introRound, setIntroRound] = useState(-1);
  const steepSeen = useRef(false);
  const lastPlace = useRef<PlaceRun | null>(null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(id === "claim" ? <Nightcap /> : null);
      if (id === "claim") k.say(T.claim, { mood: "sleepy" });
      if (id === "why") {
        k.say(T.whyAsk);
        k.say(KIT.whyPrompt, { queue: true });
      }
      if (id === "idea") {
        k.say(T.idea, { mood: "proud" });
        k.say(T.innerRing, { queue: true });
        k.say(T.useful, { queue: true });
        k.say(T.midnight, { queue: true });
      }
      if (id === "practice") {
        steepSeen.current = false;
        lastPlace.current = null;
        setDoneRound(-1);
        practice.next("normal");
      }
    },
  });
  const step = s.step;

  // The first steep round of a practice visit opens with how the minutes work.
  const rounds: Practice<K> = {
    ...practice,
    next: (band) => {
      if ((band ?? practice.band) === "steep" && !steepSeen.current) {
        steepSeen.current = true;
        setIntroRound(practice.round + 1);
      }
      practice.next(band);
    },
  };

  if (step === "intro")
    return (
      <>
        <Scene>
          <TitleCard title={T.title}>
            <DayClockIcon size={200} />
          </TitleCard>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <SkyStrip hour={12} w={480} h={64} panorama label={T.skyName[k.lang]} />
          </div>
        </Scene>
        <Actions compact>
          <BigButton
            quiet
            onClick={() => {
              sfx.meow();
              s.go("round1");
            }}
          >
            {k.t(KIT.start)} ▶
          </BigButton>
        </Actions>
        <Look />
      </>
    );

  if (step === "round1" || step === "claim" || step === "round2") return <DayBoard key={s.visit} start={step} step={step} to={(id) => s.to(id)} onNext={() => s.go("moments")} />;
  if (step === "moments") return <MomentsBoard key={s.visit} onNext={() => s.go("fold")} />;
  if (step === "fold") return <FoldBoard key={s.visit} onNext={() => s.go("why")} />;
  if (step === "why") return <WhyBoard key={s.visit} onNext={() => s.go("idea")} />;
  if (step === "idea") return <IdeaBoard key={s.visit} onPractise={() => s.go("practice")} />;

  const round = practice.round;
  return (
    <>
      {practice.nums ? (
        <Round key={round} draw={practice.nums} band={practice.band} intro={introRound === round} lastPlace={lastPlace} onDone={() => setDoneRound(round)} />
      ) : (
        <Scene>{null}</Scene>
      )}
      <Actions compact>
        <PracticeBar practice={rounds} guide={doneRound === round} back={{ label: T.toIdea, onClick: () => s.go("idea") }} />
      </Actions>
    </>
  );
}
