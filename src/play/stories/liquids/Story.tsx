import { useRef, useState } from "react";
import { usePractice, useKitty, useSteps } from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { PRACTICE } from "./draws.ts";
import type { PKey } from "./draws.ts";
import { PracticeStep } from "./Practice.tsx";
import { ExampleOne, ExampleTwo, FillStep, GuessStep, HalfStep, IdeaStep, IntroStep, TallStep, WhyStep } from "./Steps.tsx";
import type { Guess, Nav } from "./Steps.tsx";
import { T } from "./text.ts";

type Step = "intro" | "tall" | "guess" | "fill" | "why" | "half" | "idea" | "examples" | "practice";

// The intro says its two lines itself (once per mount), so it has no step line.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", help: T.intro.help },
  { id: "tall", kind: "decide", help: T.tall.help },
  { id: "guess", kind: "decide", help: T.guess.help },
  { id: "fill", kind: "show", help: T.fill.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "half", kind: "show", help: T.half.help },
  { id: "idea", kind: "show", help: T.idea.help },
  { id: "examples", kind: "examples", help: T.ex.done },
  { id: "practice", kind: "practice", help: T.practice.doneHelp },
];

export function LiquidsStory() {
  const k = useKitty();
  const practice = usePractice(PRACTICE);
  // Her verdict on KI-tty's 100 glasses, for the fill step. A dot jump or a resume into the fill step has none.
  const [guess, setGuess] = useState<Guess | null>(null);
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | undefined>(undefined);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "tall") {
        k.say(T.tall.scene);
        k.say(T.tall.claim, { queue: true, mood: "proud" });
      }
      if (id === "guess") {
        k.say(T.guess.scene);
        k.say(T.guess.claim, { queue: true, mood: "proud" });
      }
      if (id === "fill") k.say(T.fill.scene);
      if (id === "half") k.say(T.half.scene);
      if (id === "idea") {
        k.say(T.idea.idea, { mood: "proud" });
        k.say(T.idea.tall, { queue: true });
        k.say(T.idea.useful, { queue: true });
      }
      if (id === "examples") {
        const seq = pendEx.current;
        pendEx.current = 0;
        setExSeq(seq);
        k.say(seq === 0 ? T.ex.ex1 : T.ex.ex2);
      }
      if (id === "practice") {
        practice.next(pendBand.current);
        pendBand.current = undefined;
      }
    },
  });

  const nav: Nav = {
    next: s.next,
    goExamples: () => {
      pendEx.current = 0;
      s.go("examples");
    },
    goPractice: () => s.go("practice"),
  };
  const practiceFrom: Practice<PKey> = {
    ...practice,
    next: (band) => {
      pendBand.current = band;
      s.go("practice");
    },
  };

  const key = `${s.step}-${s.visit}`;
  let body;
  switch (s.step) {
    case "intro":
      body = <IntroStep key={key} nav={nav} />;
      break;
    case "tall":
      body = <TallStep key={key} nav={nav} />;
      break;
    case "guess":
      body = (
        <GuessStep
          key={key}
          onGuess={(g) => {
            setGuess(g);
            s.next();
          }}
        />
      );
      break;
    case "fill":
      body = <FillStep key={key} nav={nav} guess={guess} />;
      break;
    case "why":
      body = <WhyStep key={key} nav={nav} />;
      break;
    case "half":
      body = <HalfStep key={key} nav={nav} />;
      break;
    case "idea":
      body = <IdeaStep key={key} nav={nav} />;
      break;
    case "examples":
      body =
        exSeq === 0 ? (
          <ExampleOne
            key={key}
            nav={nav}
            onMore={() => {
              pendEx.current = 1;
              s.go("examples");
            }}
          />
        ) : (
          <ExampleTwo key={`${key}-2`} nav={nav} />
        );
      break;
    default:
      body = <PracticeStep key={key} practice={practiceFrom} onBack={() => s.go("idea")} />;
  }
  return (
    <>
      {body}
      <style href="ki-tty-liquids" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

const LOOK = `
.lq-wrap { width: 100%; max-width: 660px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.lq-act { display: contents; }
.lq-hint-row { min-height: 40px; display: flex; justify-content: center; }
.lq-board { display: flex; align-items: flex-end; justify-content: center; gap: 24px; flex-wrap: wrap; }
.lq-col { flex-direction: column; align-items: center; }
.lq-tray { display: grid; grid-template-columns: repeat(5, auto); gap: 6px; align-content: end; min-height: 72px; }
.lq-cups { display: flex; align-items: flex-end; gap: 20px; min-height: 180px; }
.lq-cup-gap { width: 48px; }
.lq-jugs { display: flex; align-items: flex-end; gap: 16px; }
.lq-glasses { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; max-width: 420px; }
.lq-bottle { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
.lq-tag { font-size: 22px; font-weight: 800; }
.lq-zettel { align-self: center; background: #fffaf0; border: 3px solid #d8c7a8; border-radius: 16px; padding: 8px 18px; font-size: 28px; font-weight: 800; }
.lq-side { min-width: 180px; text-align: center; font-size: 34px; }
.lq-idea { display: flex; align-items: center; gap: 24px; }
.lq-idea-cards { display: flex; flex-direction: column; gap: 12px; }
.lq-idea-cups { display: flex; align-items: flex-end; gap: 10px; }
`;
