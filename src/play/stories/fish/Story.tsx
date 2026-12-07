import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Card,
  FishSvg,
  Hint,
  KIT,
  MathCard,
  Pile,
  PlateSvg,
  PracticeBar,
  SameOrDifferent,
  Scene,
  ToKitty,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Counting, PracticeSpec, StepDef } from "../../kit/index.ts";
import { BigRound } from "./BigRound.tsx";
import { BackButton, EXAMPLES, Example } from "./Examples.tsx";
import type { ExampleKind } from "./Examples.tsx";
import { T } from "./text.ts";

type Step = "intro" | "seven" | "three" | "decide" | "why" | "idea" | "examples" | "practice";
type Help = { kind: "compare"; have: number; want: number } | { kind: "left"; total: number; gone: number };

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.scene, mood: "proud" },
  { id: "seven", line: T.scene1 },
  { id: "three", line: T.scene2 },
  { id: "decide", line: T.question, mood: "thinking" },
  { id: "why" }, // WhyChooser says its prompt
  { id: "idea" }, // onEnter chains the idea and what it is good for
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
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) });
      if (id === "examples" && !exampleRef.current) nextExample();
      if (id === "practice") practice.next();
    },
  });
  stepRef.current = s.step;
  const step = s.step;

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
        k.say(T.left4, { mood: "happy" });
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
        count.run("help", 3, { speak: true, then: () => count.run("want", 7, { speak: true }) });
      },
    });
  };

  const why = (id: string) => {
    if (id === "a") {
      setHelp(null);
      setHatOn(false);
      k.setHat(null);
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    k.react("hop");
    if (id === "b") {
      setHelp({ kind: "left", total: 7, gone: 3 });
      k.say(T.gentleWhyB, { then: () => count.run("help", 4, { speak: true }) });
    } else {
      setHelp({ kind: "compare", have: 3, want: 7 });
      k.say(T.gentleWhyC, { then: () => count.run("help", 3, { speak: true, then: () => count.run("want", 7, { speak: true }) }) });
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
    const bar = (
      <>
        {moreButton}
        <PracticeBar practice={practice} />
      </>
    );
    return (
      <>
        {practice.band === "steep" ? (
          <BigRound key={`big${practice.round}`} have={practice.nums.have} want={practice.nums.want} onBack={back} bar={bar} />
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
          <BigButton quiet onClick={() => s.go("seven")}>
            {k.t(KIT.next)} ▶
          </BigButton>
        )}
        {feeding && !(step === "seven" && eaten.length >= 3) && !empty && <Hint key={step} line={T.doIt} />}
        {step === "seven" && eaten.length >= 3 && (
          <BigButton quiet onClick={() => s.go("three")}>
            {k.t(KIT.next)} ▶
          </BigButton>
        )}
        {step === "decide" && <SameOrDifferent onPick={decide} />}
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
        {step === "idea" && (
          <>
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

function Plate({
  total,
  eaten,
  hatOn,
  canEat,
  onArrive,
}: {
  total: number;
  eaten: readonly number[];
  hatOn: boolean;
  canEat: (eatenSoFar: number) => boolean;
  onArrive: (i: number) => void;
}) {
  const { calm } = useKitty();
  return (
    <div className="fi-plate-area">
      <div className="fi-row">
        {Array.from({ length: total }, (_, i) =>
          eaten.includes(i) ? (
            <span key={`${total}-${i}`} className="fi-slot" />
          ) : (
            <ToKitty key={`${total}-${i}`} label={T.fish} disabled={!canEat(eaten.length)} onArrive={() => onArrive(i)}>
              <FishSvg size={total > 10 ? 52 : 64} />
            </ToKitty>
          ),
        )}
      </div>
      <AnimatePresence>
        {!hatOn && (
          <motion.div className="fi-plate" exit={calm ? { opacity: 0 } : { y: -300, rotate: -60, opacity: 0 }} transition={{ duration: 0.6 }}>
            <PlateSvg />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The visual counting help: fish on the plate against the fish she wants, or what is left after eating. */
function HelpCard({ help, count }: { help: Help; count: Counting }) {
  return (
    <Card className="fi-help">
      {help.kind === "compare" ? (
        <div className="fi-compare" style={{ gridTemplateColumns: `repeat(${Math.max(help.have, help.want)}, auto)` }}>
          <div className="fi-compare-row" style={{ gridColumn: `1 / span ${help.have}` }}>
            <Pile n={help.have} item={<FishSvg size={44} />} shown={count.shown("help")} />
          </div>
          <div className="fi-compare-row" style={{ gridColumn: `1 / span ${help.want}` }}>
            <Pile n={help.want} item={<FishSvg size={44} ghost />} shown={count.shown("want")} />
          </div>
        </div>
      ) : (
        <Pile n={help.total} item={<FishSvg size={44} />} faded={help.gone} shown={count.shown("help")} />
      )}
    </Card>
  );
}

type Outcome = "left" | "exact" | "short";

/** A practice round: guess first, then feed her and see. */
function FishRound({ have, want, onBack, bar }: { have: number; want: number; onBack: () => void; bar: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<"guess" | "feed" | "result">("guess");
  const guessRef = useRef<Outcome | null>(null);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const eatenRef = useRef(eaten);
  eatenRef.current = eaten;
  const [hatOn, setHatOn] = useState(false);
  const [help, setHelp] = useState<Help | null>(null);
  const outcome: Outcome = have > want ? "left" : have === want ? "exact" : "short";
  const stop = Math.min(have, want);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(have, want), { mood: "thinking" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const result = outcome === "left" ? T.pLeft(have, want) : outcome === "exact" ? T.pExact(have) : T.pShort(have, want);

  const resolve = () => {
    setPhase("result");
    if (outcome === "short") {
      setHatOn(true);
      k.setHat(<PlateSvg />);
      k.react("squash");
    }
    if (guessRef.current === outcome) {
      k.react("cheer");
      k.say(T.pYes, { mood: "happy", then: () => k.say(result, { mood: outcome === "short" ? "confused" : "happy" }) });
    } else {
      sfx.lookAgain();
      setHelp({ kind: "compare", have, want });
      k.say(T.pLook(have, want), {
        mood: "thinking",
        then: () => count.run("help", have, { speak: true, then: () => count.run("want", want, { speak: true, then: () => k.say(result) }) }),
      });
    }
  };

  const arrive = (i: number) => {
    sfx.chomp();
    k.setMood("happy");
    const next = [...eatenRef.current, i];
    eatenRef.current = next;
    setEaten(next);
    k.later(500, () => k.setMood("curious"));
    if (next.length === stop) k.later(700, resolve);
  };

  return (
    <>
      <Scene>
        <Plate total={have} eaten={eaten} hatOn={hatOn} canEat={(n) => phase === "feed" && n < stop} onArrive={arrive} />
        {phase === "guess" && (
          <WhyChooser
            prompt={null}
            reasons={[
              { id: "left", text: T.guessLeft },
              { id: "exact", text: T.guessExact },
              { id: "short", text: T.guessShort },
            ]}
            onPick={(id) => {
              sfx.page();
              guessRef.current = id as Outcome;
              setPhase("feed");
              k.say(T.pFeed, { mood: "curious" });
            }}
          />
        )}
        {phase === "feed" && <Hint line={T.doIt} />}
        {phase === "result" && (
          <div className="fi-eq">
            <MathCard>
              {have} − {want} = {outcome === "short" ? <span className="fi-q">?</span> : have - want}
            </MathCard>
          </div>
        )}
        {help && <HelpCard help={help} count={count} />}
      </Scene>
      <Actions>
        <BackButton onClick={onBack} />
        {bar}
      </Actions>
    </>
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
