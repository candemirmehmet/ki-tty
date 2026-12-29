// B01 Franken und Rappen (TR lira ve kuruş): nine steps, then practice. Each step is its own component, keyed by the
// step's visit (a dot jump opens it fresh) and by the language (the purse, plates and tags are per language; KI-tty
// reads her current line again in the new voice).
import { useEffect, useRef, useState } from "react";
import { Actions, Hint, KIT, MoreExamples, PracticeBar, PractiseButton, Scene, useFocusRecovery, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { Practice, StepDef } from "../../kit/index.ts";
import { usePiggyCheck, usePourCheck } from "./Examples.tsx";
import type { CheckView } from "./Examples.tsx";
import { EX1, EX1_TOTAL, PIGGY_EX, ex1Options, ex2Options } from "./draws.ts";
import { FOCUS, STORY, useOnce } from "./parts.tsx";
import { PracticeRound, ROUND_SPEC } from "./Practice.tsx";
import { ClaimStep, drawClaimOrder, drawTagsOrder, IdeaStep, IntroStep, PayStep, TagsStep, TenStep, WhyStep } from "./Steps.tsx";
import type { TagsOrder } from "./Steps.tsx";
import { T } from "./text.ts";
import { MP_CSS } from "./style.ts";

type Step = "intro" | "pay" | "ten" | "tags" | "claim" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", help: T.intro.help }, // IntroStep says intro, then wonder
  { id: "pay", kind: "show", line: T.pay.scene, help: T.pay.help },
  { id: "ten", kind: "show", line: T.ten.scene, help: T.ten.help },
  { id: "tags", kind: "show", line: T.tags.scene, help: T.tags.help },
  { id: "claim", kind: "decide", help: T.claim.help }, // onEnter: scene, then the claim
  { id: "why", kind: "why", line: T.why.ask, mood: "thinking", help: T.why.help },
  { id: "idea", kind: "show", mood: "proud", help: T.idea.help }, // onEnter: idea, say, useful
  { id: "examples", kind: "examples" }, // each example says its own scene and help
  { id: "practice", kind: "practice" }, // each round says its own first line and help
];

export function MoneyPointStory() {
  const k = useKitty();
  const practice = usePractice(ROUND_SPEC);
  const [exIdx, setExIdx] = useState(0);
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const from = useRef<"idea" | "examples">("examples");
  const [doneRound, setDoneRound] = useState(-1);

  const sayClaim = () => k.say(T.claim.scene, { then: () => k.say(T.claim.claim, { mood: "proud" }) });
  const sayIdea = () => k.say(T.idea.idea, { mood: "proud", then: () => k.say(T.idea.say, { then: () => k.say(T.idea.useful) }) });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") sayClaim();
      if (id === "idea") sayIdea();
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") practice.next();
    },
  });
  const step = s.step;
  const key = `${s.visit}-${k.lang}`;
  const tagsKept = useRef<{ visit: number; order: TagsOrder } | null>(null);
  const tagsOrder = (): TagsOrder => {
    if (tagsKept.current?.visit !== s.visit) tagsKept.current = { visit: s.visit, order: drawTagsOrder() };
    return tagsKept.current.order;
  };
  const claimKept = useRef<{ visit: number; order: readonly number[] } | null>(null);
  const claimOrder = (): readonly number[] => {
    if (claimKept.current?.visit !== s.visit) claimKept.current = { visit: s.visit, order: drawClaimOrder() };
    return claimKept.current.order;
  };

  // A language switch opens the step fresh (its key; the why step keeps its cards, K6) and restarts it with its first line: the cut drops every line of
  // the old state (the kit would run their thens after its re-said line), and the first line comes after that re-said
  // line. Practice cuts and restarts its own round (PracticeRound).
  const seenLang = useRef(k.lang);
  useEffect(() => {
    if (seenLang.current === k.lang) return;
    seenLang.current = k.lang;
    if (step === "practice") return;
    k.cut();
    k.later(0, () => {
      if (step === "intro") k.say(T.intro.intro, { mood: "curious", then: () => k.say(T.intro.wonder) });
      else if (step === "claim") sayClaim();
      else if (step === "idea") sayIdea();
      else if (step === "examples") k.say(exIdx === 0 ? T.examples.ex1Scene : T.examples.ex2Scene);
      else {
        const def = STEPS.find((d) => d.id === step);
        if (def?.line) k.say(def.line, def.mood ? { mood: def.mood } : undefined);
      }
    });
  }, [k.lang]); // eslint-disable-line react-hooks/exhaustive-deps -- runs on a language switch only and reads the step of that moment

  const openExample = (i: number) => {
    exStart.current = i;
    s.go("examples");
  };
  const toPractice = (where: "idea" | "examples") => {
    from.current = where;
    lastEx.current = exIdx;
    s.go("practice");
  };
  const newRound: Practice<"n"> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };

  let body;
  if (step === "pay") body = <PayStep key={key} onNext={() => s.go("ten")} />;
  else if (step === "ten") body = <TenStep key={key} onNext={() => s.go("tags")} />;
  else if (step === "tags") body = <TagsStep key={key} order={tagsOrder()} onNext={() => s.go("claim")} />;
  else if (step === "claim") body = <ClaimStep key={key} order={claimOrder()} onNext={() => s.go("why")} />;
  else if (step === "why") body = <WhyStep key={s.visit} onNext={() => s.go("idea")} />;
  else if (step === "idea") body = <IdeaStep key={key} onMore={() => openExample(0)} onPractise={() => toPractice("idea")} />;
  else if (step === "examples")
    body = (
      <Example
        key={`${key}-${exIdx}`}
        idx={exIdx}
        onMore={() => {
          k.cut();
          setExIdx(exIdx + 1);
        }}
        onPractise={() => toPractice("examples")}
      />
    );
  else if (step === "practice")
    body =
      practice.round === 0 ? (
        <Scene>{null}</Scene>
      ) : (
        <PracticeRound
          key={practice.round}
          band={practice.band}
          onDone={() => setDoneRound(practice.round)}
          bar={
            <PracticeBar
              practice={newRound}
              guide={doneRound === practice.round}
              back={{
                label: KIT.back,
                onClick: () => (from.current === "idea" ? s.go("idea") : openExample(lastEx.current)),
              }}
            />
          }
        />
      );
  else body = <IntroStep onStart={() => s.go("pay")} />;

  return (
    <>
      <style href="ki-tty-money-point" precedence="default">
        {MP_CSS}
      </style>
      {body}
    </>
  );
}

function Example({ idx, onMore, onPractise }: { idx: number; onMore: () => void; onPractise: () => void }) {
  return idx === 0 ? <PourExample onMore={onMore} onPractise={onPractise} /> : <PiggyExample onPractise={onPractise} />;
}

function ExampleFrame({ v, last, onMore, onPractise }: { v: CheckView; last: boolean; onMore: () => void; onPractise: () => void }) {
  // The tag row leaves with the pressed tag: focus goes to Noch ein Beispiel (example 1) or Jetzt üben (example 2).
  useFocusRecovery(STORY, FOCUS.big, v.done);
  return (
    <>
      <Scene>{v.scene}</Scene>
      <Actions>
        {v.done ? (
          <>
            {!last && <MoreExamples line={T.idea.more} onClick={onMore} guide />}
            <PractiseButton onClick={onPractise} guide={last} />
          </>
        ) : (
          v.actions
        )}
        {v.done && <Hint line={last ? T.examples.doneLast : T.examples.done} silent />}
      </Actions>
    </>
  );
}

function PourExample({ onMore, onPractise }: { onMore: () => void; onPractise: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const [options] = useState(() => ex1Options(lang));
  useOnce(() => k.say(T.examples.ex1Scene));
  const v = usePourCheck({
    plates: EX1[lang].map((p, i) => ({ id: p.id, pieces: p.pieces, good: lang === "de" ? (i === 0 ? "gipfeli" : "weggli") : i === 0 ? "pogaca" : "ayran" })),
    total: EX1_TOTAL[lang],
    options,
    help: T.examples.ex1Help,
    right: T.examples.ex1Right,
    after: T.examples.done,
  });
  return <ExampleFrame v={v} last={false} onMore={onMore} onPractise={onPractise} />;
}

function PiggyExample({ onPractise }: { onPractise: () => void }) {
  const k = useKitty();
  const [options] = useState(() => ex2Options());
  useOnce(() => k.say(T.examples.ex2Scene));
  const v = usePiggyCheck({ amount: PIGGY_EX, options, help: T.examples.ex2Help, right: T.examples.ex2Right, after: T.examples.doneLast });
  return <ExampleFrame v={v} last onMore={() => undefined} onPractise={onPractise} />;
}
