import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  KIT,
  MathCard,
  PlateSvg,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, PracticeSpec, StepDef } from "../../kit/index.ts";
import { BigRound } from "./BigRound.tsx";
import { EXAMPLES, Example } from "./Examples.tsx";
import type { ExampleKind } from "./Examples.tsx";
import { FishRound, HelpCard, Plate } from "./Round.tsx";
import type { Help } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "seven" | "three" | "decide" | "why" | "idea" | "examples" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.scene, mood: "proud", help: T.helpIntro },
  { id: "seven" }, // onEnter: the scene line, then what to do
  { id: "three" },
  { id: "decide", line: T.question, mood: "thinking", help: T.helpDecide },
  { id: "why", help: T.helpWhy }, // WhyChooser says its prompt
  { id: "idea", help: T.helpChoose }, // onEnter chains the idea, what it is good for, the choice
  { id: "examples" }, // the example says its own first line
  { id: "practice" }, // the round says its own first line
];
const ORDER: readonly Step[] = STEPS.map((s) => s.id);

// Normal: two or more each, so German never needs "1 Fische". Steep: big minus small where the ones
// run short, so a bundle has to be opened (123 - 14); the round then swaps them.
const PRACTICE: PracticeSpec<"have" | "want"> = {
  normal: { have: [2, 9], want: [2, 9] },
  steep: { have: [101, 199], want: [11, 99] },
  where: (n, band) => band === "normal" || n.have % 10 < n.want % 10,
};

export function FishStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [total, setTotal] = useState(7);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const eatenRef = useRef(eaten);
  eatenRef.current = eaten;
  const [empty, setEmpty] = useState(false);
  const [hatOn, setHatOn] = useState(false);
  const [help, setHelp] = useState<Help | null>(null);
  // NEW: the extra worked examples take turns; `n` remounts the example each time.
  const [example, setExample] = useState<{ kind: ExampleKind; n: number } | null>(null);
  const exampleRef = useRef(example);
  const exampleCount = useRef(0);
  const nextExample = () => {
    const n = exampleCount.current++;
    const e = { kind: EXAMPLES[n % EXAMPLES.length], n };
    exampleRef.current = e;
    setExample(e);
  };
  // Where the in-screen back button of an example or a practice round leads: the earlier step she came from.
  const stepRef = useRef<Step>("intro");
  // Whether KI-tty has already shown how to open a bundle in the steep rounds of this practice visit.
  const taught = useRef(false);
  const from = useRef<Record<"examples" | "practice", Step>>({ examples: "idea", practice: "idea" });

  /** The plate as a step needs it: `gone` fish already eaten, the plate on her head or not. */
  const plateState = (n: number, gone: number, isEmpty: boolean, hat: boolean) => {
    setTotal(n);
    const e = Array.from({ length: gone }, (_, i) => i);
    eatenRef.current = e;
    setEaten(e);
    setEmpty(isEmpty);
    setHatOn(hat);
    k.setHat(hat ? <PlateSvg /> : null);
    setHelp(null);
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const prev = stepRef.current;
      if ((id === "examples" || id === "practice") && ORDER.indexOf(prev) < ORDER.indexOf(id)) from.current[id] = prev;
      if (id === "intro" || id === "seven") plateState(7, 0, false, false);
      if (id === "three") plateState(3, 0, false, false);
      if (id === "decide" || id === "why") plateState(3, 3, true, true);
      if (id === "idea" || id === "examples" || id === "practice") plateState(3, 3, true, false);
      if (id === "seven") k.say(T.scene1, { then: () => k.say(T.feed7) });
      if (id === "three") k.say(T.scene2, { then: () => k.say(T.feed3) });
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.choose) }) });
      if (id === "examples" && !exampleRef.current) nextExample();
      if (id === "practice") {
        taught.current = false;
        practice.next();
      }
    },
  });
  stepRef.current = s.step;
  const step = s.step;
  const fedSeven = step === "seven" && eaten.length >= 3;
  // The feeding steps hold two things in a row (feed, then Weiter); the other steps use StepDef.help.
  useHelp(step === "seven" ? (fedSeven ? T.helpNext : T.helpSeven) : step === "three" ? T.helpThree : null);

  useEffect(() => {
    k.setMood("proud");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const arrive = (i: number) => {
    sfx.chomp();
    k.setMood("happy");
    const next = [...eatenRef.current, i];
    eatenRef.current = next;
    setEaten(next);
    k.later(600, () => k.setMood("curious"));
    if (step === "seven" && next.length === 3)
      k.later(800, () => {
        sfx.group();
        k.say(T.left4, { mood: "happy", then: () => k.say(T.toNext) });
      });
    if (step === "three" && next.length === 3) {
      k.later(800, () => {
        setEmpty(true);
        k.react("search");
        k.say(T.empty, { mood: "confused" });
      });
      k.later(2900, () => {
        setHatOn(true);
        k.setHat(<PlateSvg />);
        k.react("squash");
      });
      k.later(4300, () => {
        sfx.page();
        s.to("decide");
        k.say(T.question, { mood: "thinking" });
      });
    }
  };

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "different") {
      s.go("why");
      return;
    }
    sfx.lookAgain();
    setHelp({ kind: "compare", have: 3, want: 7 });
    k.say(T.gentleSame, {
      mood: "happy",
      then: () => {
        k.setMood("confused");
        k.react("search");
        count.run("help", 3, { speak: true, then: () => count.run("want", 7, { speak: true, then: () => k.say(T.decideAgain, { mood: "thinking" }) }) });
      },
    });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      setHelp(null);
      setHatOn(false);
      k.setHat(null);
      k.react("cheer");
      s.to("idea");
      k.say(T.right, {
        mood: "happy",
        then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.choose) }) }),
      });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    k.react("hop");
    const again = () => k.say(T.whyAgain, { mood: "thinking" });
    if (id === "b") {
      setHelp({ kind: "left", total: 7, gone: 3 });
      k.say(T.gentleWhyB, { then: () => count.run("help", 4, { speak: true, then: again }) });
    } else {
      setHelp({ kind: "compare", have: 3, want: 7 });
      k.say(T.gentleWhyC, { then: () => count.run("help", 3, { speak: true, then: () => count.run("want", 7, { speak: true, then: again }) }) });
    }
  };

  const moreButton = (
    <BigButton
      tone="plain"
      quiet
      onClick={() => {
        nextExample();
        s.go("examples");
      }}
    >
      <Txt line={T.more} />
    </BigButton>
  );
  const look = (
    <style href="ki-tty-fish" precedence="default">
      {LOOK}
    </style>
  );

  if (step === "examples") {
    if (!example) return null;
    return (
      <>
        <Example
          key={`${example.n}-${s.visit}`}
          kind={example.kind}
          onBack={() => s.go(from.current.examples)}
          onMore={() => {
            k.cut();
            sfx.page();
            nextExample();
          }}
          onPractice={() => s.go("practice")}
        />
        {look}
      </>
    );
  }

  if (step === "practice") {
    if (!practice.nums) return null;
    const back = () => s.go(from.current.practice);
    // The kit's bar starts the new round; the old round's lines and laters must stop first.
    const newRound = {
      ...practice,
      next: (b?: Band) => {
        k.cut();
        practice.next(b);
      },
    };
    const bar = (
      <>
        {moreButton}
        <PracticeBar practice={newRound} />
      </>
    );
    return (
      <>
        {practice.band === "steep" ? (
          <BigRound key={`big${practice.round}`} have={practice.nums.have} want={practice.nums.want} onBack={back} bar={bar} taught={taught} />
        ) : (
          <FishRound key={practice.round} have={practice.nums.have} want={practice.nums.want} onBack={back} bar={bar} />
        )}
        {look}
      </>
    );
  }

  const feeding = step === "seven" || step === "three";
  const showSeven = (step === "seven" && eaten.length >= 3) || step === "three" || step === "decide" || step === "why";
  const showThree = step === "decide" || step === "why" || (step === "three" && empty);
  return (
    <>
      <Scene>
        {step === "intro" && <Claim sign="=" />}
        {step === "idea" && (
          <>
            <Claim sign="≠" />
            <Card className="fi-idea">
              <Txt line={T.idea} />
            </Card>
          </>
        )}
        {step !== "intro" && step !== "idea" && (
          <Plate
            key={`${step}-${s.visit}`}
            total={total}
            eaten={eaten}
            hatOn={hatOn}
            canEat={(n) => feeding && !(step === "seven" && n >= 3)}
            onArrive={arrive}
          />
        )}
        <div className="fi-eq">
          {showSeven && <MathCard>7 − 3 = 4</MathCard>}
          {showThree && (
            <MathCard>
              3 − 7 = <span className="fi-q">?</span>
            </MathCard>
          )}
        </div>
        {help && <HelpCard help={help} count={count} />}
      </Scene>
      <Actions>
        {step === "intro" && (
          <>
            <BigButton quiet onClick={() => s.go("seven")}>
              {k.t(KIT.next)} ▶
            </BigButton>
            <Hint line={T.toNext} />
          </>
        )}
        {feeding && !fedSeven && !empty && <Hint key={step} line={T.doIt} />}
        {fedSeven && (
          <>
            <BigButton quiet onClick={() => s.go("three")}>
              {k.t(KIT.next)} ▶
            </BigButton>
            <Hint line={T.toNext} silent />
          </>
        )}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <Hint line={T.decideHint} silent />
          </>
        )}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "why" && <Hint line={T.whyHint} silent />}
        {step === "idea" && (
          <>
            <Hint line={T.chooseHint} silent />
            {moreButton}
            <BigButton quiet onClick={() => s.go("practice")}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </>
        )}
      </Actions>
      {look}
    </>
  );
}

/** The claim card: "7 − 3 = 3 − 7 ?" at the start, "7 − 3 ≠ 3 − 7" once the idea is found. */
function Claim({ sign }: { sign: "=" | "≠" }) {
  const { calm } = useKitty();
  return (
    <motion.div
      className="fi-claim"
      initial={calm ? { opacity: 0 } : { scale: 0, rotate: -8 }}
      animate={calm ? { opacity: 1 } : { scale: 1, rotate: -3 }}
      transition={calm ? undefined : { type: "spring", stiffness: 320, damping: 13 }}
    >
      <span>7 − 3</span>
      <motion.span
        className="fi-claim-eq"
        animate={calm ? { scale: 1 } : { scale: [1, 1.25, 1] }}
        transition={calm ? { duration: 0 } : { repeat: Infinity, duration: 1 }}
      >
        {sign}
      </motion.span>
      <span>3 − 7</span>
      {sign === "=" && <span className="fi-q">?</span>}
    </motion.div>
  );
}

const LOOK = `
.fi-claim { align-self: center; display: flex; gap: 20px; align-items: center; padding: 28px 44px; font-size: 64px; background: #fff; border-radius: 32px; box-shadow: 0 8px 0 #0001; }
.fi-claim-eq { color: #ff7a6b; }
.fi-q { color: #6c7bd9; font-size: 1.1em; }
.fi-idea { align-self: center; font-size: 28px; }
.fi-plate-area { position: relative; align-self: center; width: min(100%, 640px); min-height: 150px; }
.fi-row { position: absolute; left: 0; right: 0; top: -16px; z-index: 2; display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 6px; padding: 0 50px; }
.fi-slot { width: 64px; height: 52px; }
.fi-plate { padding-top: 70px; }
.fi-eq { display: flex; justify-content: center; gap: 24px; min-height: 70px; }
.fi-help { align-self: center; }
.fi-compare { display: grid; row-gap: 10px; }
.fi-compare-row .pl-pile { justify-content: flex-start; flex-wrap: nowrap; }
`;
