import { useRef, useState } from "react";
import { usePractice, useKitty, useSteps } from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { PRACTICE } from "./draws.ts";
import type { PKey } from "./draws.ts";
import { PracticeStep } from "./Practice.tsx";
import { AskStep, ClaimStep, EX_LINES, ExampleStep, FitStep, IdeaStep, IntroStep, RefsStep, WhyStep, fitAsk } from "./Steps.tsx";
import type { Nav } from "./Steps.tsx";
import { T } from "./text.ts";

type Step = "intro" | "ask" | "refs" | "fit" | "claim" | "why" | "idea" | "examples" | "practice";

// The intro says its two lines itself (once per mount), so it has no step line.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", help: T.intro.help },
  { id: "ask", kind: "decide", help: T.ask.help },
  { id: "refs", kind: "show", help: T.refs.help },
  { id: "fit", kind: "decide", help: T.fit.help },
  { id: "claim", kind: "decide", help: T.claim.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "idea", kind: "show", help: T.idea.help },
  { id: "examples", kind: "examples", help: T.ex.done },
  { id: "practice", kind: "practice", help: T.practice.doneHelp },
];

export function UnitsStory() {
  const k = useKitty();
  const practice = usePractice(PRACTICE);
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | undefined>(undefined);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "ask") {
        k.say(T.ask.scene);
        k.say(T.ask.do, { queue: true });
      }
      if (id === "refs") k.say(T.refs.scene);
      if (id === "fit") {
        k.say(T.fit.scene);
        k.say(fitAsk(0), { queue: true });
      }
      if (id === "claim") {
        k.say(T.claim.scene);
        k.say(T.claim.claim, { queue: true, mood: "proud" });
      }
      if (id === "idea") {
        k.say(T.idea.idea, { mood: "proud" });
        k.say(T.idea.size, { queue: true });
        k.say(T.idea.useful, { queue: true });
      }
      if (id === "examples") {
        const seq = pendEx.current;
        pendEx.current = 0;
        setExSeq(seq);
        k.say(EX_LINES[seq] ?? T.ex.ex1);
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
    goIdea: () => s.go("idea"),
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
    case "ask":
      body = <AskStep key={key} nav={nav} />;
      break;
    case "refs":
      body = <RefsStep key={key} nav={nav} />;
      break;
    case "fit":
      body = <FitStep key={key} nav={nav} />;
      break;
    case "claim":
      body = <ClaimStep key={key} nav={nav} />;
      break;
    case "why":
      body = <WhyStep key={key} nav={nav} />;
      break;
    case "idea":
      body = <IdeaStep key={key} nav={nav} />;
      break;
    case "examples":
      body = (
        <ExampleStep
          key={`${key}-${exSeq}`}
          nav={nav}
          seq={exSeq}
          onMore={() => {
            pendEx.current = exSeq + 1;
            s.go("examples");
          }}
        />
      );
      break;
    default:
      body = <PracticeStep key={key} practice={practiceFrom} onBack={() => s.go("idea")} />;
  }
  return (
    <>
      {body}
      <style href="ki-tty-units" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

const LOOK = `
.un-wrap { width: 100%; max-width: 660px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.un-act { display: contents; }
/* A compact row is as tall as its 72 px button, so the button's pop overshoot (scale 1.07) would poke 2 px out of the story. */
.pl-actions[data-compact]:has(> .un-act) { padding-bottom: 4px; }
.un-hint-row { min-height: 40px; display: flex; justify-content: center; }
.un-museum { display: inline-flex; flex-direction: column; align-items: center; gap: 8px; font-weight: 800; }
.un-sign { display: inline-flex; align-items: center; gap: 6px; background: #fffaf0; border: 3px solid #d8c7a8; border-radius: 12px; padding: 6px 16px; font-size: 30px; font-weight: 800; }
.un-blank { display: inline-block; width: 52px; height: 32px; border: 3px dashed #b9a98b; border-radius: 8px; }
.un-unit[data-fresh] { animation: un-pop 0.5s ease-out; }
@keyframes un-pop { from { transform: scale(0.3); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .un-unit[data-fresh] { animation: un-fade 0.4s ease-out; } }
.pl-frame[data-calm="true"] .un-unit[data-fresh] { animation: un-fade 0.4s ease-out; }
@keyframes un-fade { from { opacity: 0; } to { opacity: 1; } }
.un-exhibit { display: flex; align-items: center; justify-content: center; gap: 20px; flex-wrap: wrap; min-height: 180px; }
.un-board { display: flex; align-items: center; justify-content: center; gap: 24px; flex-wrap: wrap; }
.un-item-name { font-size: 24px; font-weight: 800; }
.un-onscale { display: inline-flex; flex-direction: column; align-items: center; }
.un-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; min-height: 100px; }
.un-card-gap { width: 88px; height: 88px; }
.un-thing-card { display: inline-flex; align-items: center; justify-content: center; width: 80px; height: 80px; }
.un-shelves { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.un-shelf { width: 200px; min-height: 150px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 6px; padding: 8px; border-radius: 16px; background: #fff8e1; }
.un-shelf-name { font-size: 20px; font-weight: 800; }
.un-shelf-board { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 6px; min-height: 64px; width: 100%; border-bottom: 8px solid #b8763a; }
.un-refs { display: flex; flex-direction: column; gap: 10px; align-items: center; }
.un-ref-row { display: flex; gap: 10px; justify-content: center; }
.un-ref { width: 112px; height: 116px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; border-radius: 16px; border: 3px solid #d8c7a8; background: #fffaf0; font-size: 24px; font-weight: 800; color: var(--ink); cursor: pointer; }
.un-ref[data-turned] { background: #e6f7f5; border-color: #2ec4b6; }
.un-ref-pic { display: flex; align-items: center; justify-content: center; height: 60px; }
.un-ref-face { font-size: 22px; font-weight: 800; }
.un-ref-side { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px; border-radius: 14px; background: #e6f7f5; }
.un-gallery { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.un-gallery .un-exhibit { min-height: 0; flex-direction: column; gap: 6px; }
.un-gallery .un-sign { font-size: 22px; padding: 4px 10px; }
.un-check { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.un-check-row { display: flex; align-items: flex-end; gap: 24px; }
.un-strip { display: flex; gap: 0; border-top: 4px solid #3b2f2f; padding-top: 4px; }
/* minmax(0, 1fr): a plain 1fr column grows to its card's unwrapped width and the grid overflows the story. */
.un-idea { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; width: 100%; }
.un-idea .pl-math { gap: 0; padding: 6px 18px; font-size: 30px; flex-wrap: wrap; justify-content: center; }
.un-idea .pl-math:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; }
.un-idea-kind { margin-right: 10px; }
`;
