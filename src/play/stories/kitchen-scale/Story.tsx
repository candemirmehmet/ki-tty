import { useRef, useState } from "react";
import { usePractice, useKitty, useSteps } from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { KitchenScaleIcon, WeightSvg } from "./art.tsx";
import { PRACTICE } from "./draws.ts";
import type { PKey } from "./draws.ts";
import { PracticeStep } from "./Practice.tsx";
import { ClaimStep, ExampleOne, ExampleTwo, GramStep, HeavyStep, IdeaStep, IntroStep, KiloStep, WhyStep } from "./Steps.tsx";
import type { Nav } from "./Steps.tsx";
import { LOOK } from "./Table.tsx";
import { T } from "./text.ts";

type Step = "intro" | "heavy" | "gram" | "kilo" | "claim" | "why" | "idea" | "examples" | "practice";

// The intro says its two lines itself (once per mount), so it has no step line.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", help: T.intro.help },
  { id: "heavy", kind: "decide", help: T.heavy.help },
  { id: "gram", kind: "show", help: T.common.help },
  { id: "kilo", kind: "show", help: T.common.help },
  { id: "claim", kind: "decide", help: T.claim.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "idea", kind: "show", help: T.idea.help },
  { id: "examples", kind: "examples", help: T.common.help },
  { id: "practice", kind: "practice", help: T.practice.doneHelp },
];

export function KitchenScaleStory() {
  const k = useKitty();
  const practice = usePractice(PRACTICE);
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | undefined>(undefined);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "heavy") {
        k.say(T.heavy.scene);
        k.say(T.heavy.claim, { queue: true, mood: "proud" });
      }
      if (id === "gram") {
        k.say(T.gram.scene);
        k.say(T.gram.weights, { queue: true });
      }
      if (id === "kilo") k.say(T.kilo.scene);
      if (id === "claim") {
        k.say(T.claim.scene);
        k.say(T.claim.claim, { queue: true, mood: "proud" });
      }
      if (id === "idea") {
        k.say(T.idea.idea, { mood: "proud" });
        k.say(T.idea.big, { queue: true });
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
    goWhy: () => s.go("why"),
    goIdea: () => s.go("idea"),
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
      body = (
        <IntroStep
          key={key}
          nav={nav}
          pics={[<KitchenScaleIcon key="scale" size={150} />, <WeightSvg key="kilo" g={1000} size={90} />]}
        />
      );
      break;
    case "heavy":
      body = <HeavyStep key={key} nav={nav} />;
      break;
    case "gram":
      body = <GramStep key={key} nav={nav} />;
      break;
    case "kilo":
      body = <KiloStep key={key} nav={nav} />;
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
      <style href="ki-tty-kitchen-scale" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
