import { useRef } from "react";
import { usePractice, useKitty, useSteps } from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { STICK_CSS } from "./art.tsx";
import { PRACTICE } from "./draws.ts";
import type { PKey } from "./draws.ts";
import { PracticeStep } from "./Practice.tsx";
import { RULER_CSS } from "./Ruler.tsx";
import { ClaimStep, FitsStep, IdeaStep, IntroStep, MeterStep, MmStep, RulerStep, WhyStep } from "./Steps.tsx";
import type { Nav } from "./Steps.tsx";
import { T } from "./text.ts";

type Step = "intro" | "ruler" | "claim" | "why" | "mm" | "meter" | "fits" | "idea" | "practice";

// The intro says its two lines itself (once per mount), so it has no step line.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", help: T.intro.help },
  { id: "ruler", kind: "show", help: T.ruler.help },
  { id: "claim", kind: "decide", help: T.claim.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "mm", kind: "show", help: T.mm.help },
  { id: "meter", kind: "show", help: T.meter.help },
  { id: "fits", kind: "show", help: T.fits.help },
  { id: "idea", kind: "show", help: T.idea.help },
  { id: "practice", kind: "practice", help: T.p.doneHelp },
];

export function LengthStory() {
  const k = useKitty();
  const practice = usePractice(PRACTICE);
  const pendBand = useRef<Band | undefined>(undefined);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "ruler") {
        k.say(T.ruler.look);
        k.say(T.ruler.do, { queue: true });
      }
      if (id === "claim") {
        k.say(T.claim.scene);
        k.say(T.claim.claim, { queue: true, mood: "proud" });
      }
      // Turkish counts cm here instead (D3); the step picks the same by the language it opens in.
      if (id === "mm" && k.lang === "tr") {
        k.say(T.count.look);
        k.say(T.count.do, { queue: true });
      } else if (id === "mm") {
        k.say(T.mm.zoom);
        k.say(T.mm.idea, { queue: true });
        k.say(T.mm.do, { queue: true });
      }
      if (id === "meter") {
        k.say(T.meter.scene);
        k.say(T.meter.do, { queue: true });
      }
      if (id === "fits") {
        k.say(k.lang === "tr" ? T.fits.scene3 : T.fits.scene);
        k.say(T.fits.km, { queue: true });
        k.say(T.fits.do, { queue: true });
      }
      if (id === "idea") {
        k.say(T.idea.rules, { mood: "proud" });
        k.say(T.idea.body, { queue: true });
        k.say(T.idea.useful, { queue: true });
      }
      if (id === "practice") {
        practice.next(pendBand.current);
        pendBand.current = undefined;
      }
    },
  });

  const nav: Nav = { next: s.next, goPractice: () => s.go("practice") };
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
    case "ruler":
      body = <RulerStep key={key} nav={nav} />;
      break;
    case "claim":
      body = <ClaimStep key={key} nav={nav} />;
      break;
    case "why":
      body = <WhyStep key={key} nav={nav} />;
      break;
    case "mm":
      body = <MmStep key={key} nav={nav} />;
      break;
    case "meter":
      body = <MeterStep key={key} nav={nav} />;
      break;
    case "fits":
      body = <FitsStep key={key} nav={nav} />;
      break;
    case "idea":
      body = <IdeaStep key={key} nav={nav} />;
      break;
    default:
      body = <PracticeStep key={key} practice={practiceFrom} onBack={() => s.go("idea")} />;
  }
  return (
    <>
      {body}
      <style href="ki-tty-length" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

const LOOK = `
${STICK_CSS}
${RULER_CSS}
.ln-wrap { width: 100%; max-width: 660px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.ln-act { display: contents; }
.ln-hint-row { min-height: 40px; display: flex; justify-content: center; }
.ln-card { align-self: flex-end; background: #fffaf0; border: 3px solid #d8c7a8; border-radius: 16px; padding: 6px 16px; font-size: 26px; font-weight: 800; }
.ln-fold-row { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.ln-fold { background: #fff1a8; border-radius: 6px; }
.ln-fold-ends { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; }
.ln-tray { display: grid; grid-template-columns: repeat(5, auto); gap: 8px; min-height: 124px; align-content: start; }
.ln-cards { display: flex; gap: 12px; justify-content: center; min-height: 120px; }
.ln-card-gap { width: 110px; }
.ln-thing-card { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 110px; font-size: 16px; font-weight: 700; }
.ln-boxes-group { width: 100%; }
.ln-boxes { display: grid; grid-template-columns: repeat(var(--ln-boxes, 4), 1fr); gap: 12px; width: 100%; }
.ln-box { min-height: 130px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 6px; padding-top: 8px; border-radius: 16px; background: #fffaf0; border: 3px dashed #c9a227; }
.ln-box-unit { font-size: 30px; font-weight: 800; }
.ln-tumble { display: inline-block; width: 72px; height: 28px; }
.ln-idea { display: flex; align-items: center; gap: 24px; }
.ln-idea-cards { display: flex; flex-direction: column; gap: 12px; }
.ln-ex { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.ln-ex-pic { display: flex; align-items: flex-end; gap: 16px; }
.ln-fit { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.ln-fit-name { font-size: 24px; font-weight: 700; }
`;
