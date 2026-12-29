import { useEffect, useState } from "react";
import { PracticeBar, at, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { DaysBoard } from "./days.tsx";
import { EXAMPLES, ExampleScene, IdeaBoard } from "./examples.tsx";
import { FistsStepBoard, WhyBoard } from "./fists.tsx";
import { YearLook } from "./parts.tsx";
import { SPEC } from "./draws.ts";
import { Round } from "./practice.tsx";
import { BirthdaysBoard, RingBoard, WeekBoard } from "./rings.tsx";
import { SheetsBoard } from "./sheets.tsx";
import { T } from "./text.ts";

/** The week ring, the year ring, birthdays, month lengths and KI-tty's pattern, the fists, WHY, 365 and the leap day, the idea, practice. */
type Step = "week" | "ring" | "birthdays" | "sheets" | "fists" | "why" | "year" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "week", kind: "intro", mood: "curious", help: T.helpWeek }, // onEnter and mount: intro, then weekDo
  { id: "ring", kind: "show", help: T.helpRing }, // onEnter: ringIntro, then ringDo
  { id: "birthdays", kind: "show", line: T.bdIntro, help: T.helpBd },
  { id: "sheets", kind: "decide", line: T.sheetsIntro, help: T.helpSheetTap },
  { id: "fists", kind: "show", line: T.fistsIntro, help: T.helpFists },
  { id: "why", kind: "why", line: T.whyAsk, help: T.helpWhy },
  { id: "year", kind: "show", line: T.yearIntro, help: T.help360 },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: idea, ideaHands, useful
  { id: "practice", kind: "practice", line: T.practice },
];

export function YearStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [you, setYou] = useState<number | null>(null);
  const [exIdx, setExIdx] = useState(-1);
  const [doneRound, setDoneRound] = useState(-1);
  // The idea card's sweep plays once per visit of the step, not again on the way back from an example.
  const [ideaSwept, setIdeaSwept] = useState(false);

  const sayWeek = () => k.say(T.intro, { mood: "curious", then: () => k.say(T.weekDo) });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "week") sayWeek();
      if (id === "ring") k.say(T.ringIntro, { then: () => k.say(T.ringDo) });
      // Her month is chosen fresh on every visit of the birthdays step.
      if (id === "birthdays") setYou(null);
      if (id === "idea") {
        setIdeaSwept(false);
        setExIdx(-1);
        k.say(T.idea, { mood: "proud" });
        k.say(T.ideaHands, { queue: true });
        k.say(T.useful, { queue: true });
      }
      if (id === "practice") practice.next();
    },
  });
  useEffect(() => {
    sayWeek();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the week's opening lines, once per visit

  const openEx = (i: number) => {
    k.cut();
    setIdeaSwept(true);
    setExIdx(i);
    k.say(at(EXAMPLES, i, "year example").line, { mood: "curious" });
  };
  const toPractice = () => s.go("practice");
  const key = `${s.visit}-${s.step}`;

  let body;
  switch (s.step) {
    case "week":
      body = <WeekBoard key={key} onNext={() => s.go("ring")} />;
      break;
    case "ring":
      body = <RingBoard key={key} onNext={() => s.go("birthdays")} />;
      break;
    case "birthdays":
      body = <BirthdaysBoard key={key} onNext={() => s.go("sheets")} onYou={setYou} />;
      break;
    case "sheets":
      body = <SheetsBoard key={key} you={you} onNext={() => s.go("fists")} />;
      break;
    case "fists":
      body = (
        <FistsStepBoard
          key={key}
          onDone={() => {
            s.to("why");
            k.say(T.whyAsk, { queue: true, mood: "curious" });
          }}
        />
      );
      break;
    case "why":
      body = (
        <WhyBoard
          key={key}
          onRight={() => {
            s.to("year");
            k.say(T.yearIntro, { queue: true });
          }}
        />
      );
      break;
    case "year":
      body = <DaysBoard key={key} onNext={() => s.go("idea")} />;
      break;
    case "idea":
      body =
        exIdx < 0 ? (
          <IdeaBoard key={key} you={you} sweep={!ideaSwept} onMore={() => openEx(0)} onPractise={toPractice} />
        ) : (
          <ExampleScene
            key={`${key}-${exIdx}`}
            idx={exIdx}
            onBack={() => {
              k.cut();
              if (exIdx === 0) setExIdx(-1);
              else openEx(exIdx - 1);
            }}
            onMore={exIdx < EXAMPLES.length - 1 ? () => openEx(exIdx + 1) : undefined}
            onPractise={toPractice}
          />
        );
      break;
    case "practice": {
      const round = practice.round;
      const bar = <PracticeBar practice={practice} back={{ label: T.toIdea, onClick: () => s.go("idea") }} guide={doneRound === round} />;
      body = practice.nums ? <Round key={round} n={practice.nums} onDone={() => setDoneRound(round)} bar={bar} /> : null;
      break;
    }
  }

  return (
    <>
      {body}
      <YearLook />
    </>
  );
}
