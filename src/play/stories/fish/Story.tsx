import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  EMPH,
  FishSvg,
  GLOW,
  Hint,
  MathCard,
  NextButton,
  POP,
  PlateSvg,
  PracticeBar,
  PractiseButton,
  SHOW_BEAT,
  SameOrDifferent,
  Scene,
  Txt,
  WhyChooser,
  at,
  calmMotion,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, StepDef } from "../../kit/index.ts";
import { BigRound } from "./BigRound.tsx";
import { PRACTICE } from "./draws.ts";
import { EXAMPLES, Example } from "./Examples.tsx";
import type { ExampleKind } from "./Examples.tsx";
import { FishRound, HelpCard, Plate } from "./Round.tsx";
import type { Help } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "seven" | "three" | "decide" | "why" | "idea" | "examples" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.scene, mood: "proud", help: T.helpIntro },
  { id: "seven", kind: "show" }, // onEnter: the scene line, then what to do
  { id: "three", kind: "show" },
  { id: "decide", kind: "decide", line: T.question, mood: "thinking", help: T.helpDecide },
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser says its prompt
  { id: "idea", kind: "show", help: T.helpChoose }, // onEnter chains the idea, what it is good for, the choice
  { id: "examples", kind: "examples" }, // the example says its own first line
  { id: "practice", kind: "practice" }, // the round says its own first line
];
const ORDER: readonly Step[] = STEPS.map((s) => s.id);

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
    const e = { kind: at(EXAMPLES, n % EXAMPLES.length, "fish example"), n };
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: her first mood when the story opens

  const arrive = (i: number) => {
    sfx.chomp();
    k.setMood("happy");
    const next = [...eatenRef.current, i];
    eatenRef.current = next;
    setEaten(next);
    k.later(SHOW_BEAT.beat, () => k.setMood("curious"));
    if (step === "seven" && next.length === 3)
      k.later(800, () => {
        sfx.group();
        k.say(T.left4, { mood: "happy", then: () => k.say(T.toNext) });
      });
    // The empty plate show: plate gone (800 ms, after the last chomp), the plate on her head while she hears
    // T.empty (2100 ms into it), the question when T.empty is over (B5: `then`, not a guess at its length).
    if (step === "three" && next.length === 3) {
      k.later(800, () => {
        setEmpty(true);
        k.react("search");
        k.say(T.empty, {
          mood: "confused",
          then: () =>
            k.later(SHOW_BEAT.short, () => {
              sfx.page();
              s.to("decide");
              k.say(T.question, { mood: "thinking" });
            }),
        });
        k.later(2100, () => {
          setHatOn(true);
          k.setHat(<PlateSvg />);
          k.react("squash");
        });
      });
    }
  };

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "different") {
      s.go("why");
      return;
    }
    k.react("wrongPick");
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
      // KI-tty owns her mistake here ("Da habe ich mich vertan"), so this is the catch (B18), not the verdict.
      k.react("tumble", { item: <FishSvg size={40} /> });
      s.to("idea");
      k.say(T.right, {
        mood: "happy",
        then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.choose) }) }),
      });
      return;
    }
    k.react("wrongPick");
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
    // «Noch ein Beispiel» stays out of the practice row (one row); the examples stay reachable by Zurück and the dots.
    const bar = <PracticeBar practice={newRound} />;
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
            <NextButton quiet onClick={() => s.go("seven")} />
            <Hint line={T.toNext} />
          </>
        )}
        {feeding && !fedSeven && !empty && <Hint key={step} line={T.doIt} />}
        {fedSeven && (
          <>
            <NextButton quiet onClick={() => s.go("three")} />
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
            right="a"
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
            <PractiseButton onClick={() => s.go("practice")} />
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
      transition={calmMotion(calm, POP)}
    >
      <span>7 − 3</span>
      <motion.span
        className="fi-claim-eq"
        animate={calm ? { scale: 1 } : { scale: [1, EMPH.peak, 1] }}
        transition={calmMotion(calm, { repeat: Infinity, duration: GLOW.periodS })}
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
.fi-claim-eq { color: #c9483a; }
.fi-q { color: var(--violet); font-size: 1.1em; }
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
