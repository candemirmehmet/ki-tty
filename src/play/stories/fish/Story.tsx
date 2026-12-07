import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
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
} from "../../kit/index.ts";
import type { Counting, PracticeSpec } from "../../kit/index.ts";
import { EXAMPLES, Example } from "./Examples.tsx";
import type { ExampleKind } from "./Examples.tsx";
import { T } from "./text.ts";

type Step = "intro" | "seven" | "three" | "decide" | "why" | "done";
type Help = { kind: "compare"; have: number; want: number } | { kind: "left"; total: number; gone: number };

// Two or more each, so German never needs "1 Fische".
const PRACTICE: PracticeSpec<"have" | "want"> = {
  normal: { have: [2, 9], want: [2, 9] },
  steep: { have: [8, 15], want: [8, 15] },
};

export function FishStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [total, setTotal] = useState(7);
  const [eaten, setEaten] = useState<readonly number[]>([]);
  const eatenRef = useRef(eaten);
  eatenRef.current = eaten;
  const [empty, setEmpty] = useState(false);
  const [hatOn, setHatOn] = useState(false);
  const [help, setHelp] = useState<Help | null>(null);
  // NEW: the extra worked examples take turns; `n` remounts the example each time.
  const [example, setExample] = useState<{ kind: ExampleKind; n: number } | null>(null);
  const exampleCount = useRef(0);
  const openExample = () => {
    const n = exampleCount.current++;
    setExample({ kind: EXAMPLES[n % EXAMPLES.length], n });
  };
  const moreButton = (
    <BigButton tone="plain" onClick={openExample}>
      <Txt line={T.more} />
    </BigButton>
  );

  useEffect(() => {
    k.say(T.scene, { mood: "proud" });
    k.react("hop");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const plate = (n: number) => {
    setTotal(n);
    setEaten([]);
    k.setMood("curious");
  };

  const arrive = (i: number) => {
    sfx.chomp();
    k.setMood("happy");
    const next = [...eatenRef.current, i];
    eatenRef.current = next;
    setEaten(next);
    k.later(600, () => k.setMood("curious"));
    if (step === "seven" && next.length === 3) k.later(800, () => k.say(T.left4, { mood: "happy" }));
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
        setStep("decide");
        k.say(T.question);
      });
    }
  };

  const decide = (choice: "same" | "different") => {
    if (choice === "different") {
      sfx.pop();
      setHelp(null);
      setStep("why");
      return;
    }
    setHelp({ kind: "compare", have: 3, want: 7 });
    k.say(T.gentleSame, {
      mood: "happy",
      then: () => {
        k.setMood("confused");
        k.react("search");
      },
    });
    k.later(3800, () => count.run("help", 3, { then: () => count.run("want", 7) }));
  };

  const why = (id: string) => {
    if (id === "a") {
      setHelp(null);
      setHatOn(false);
      k.setHat(null);
      sfx.whoosh();
      k.react("cheer");
      setStep("done");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.setMood("thinking");
    k.react("hop");
    if (id === "b") {
      setHelp({ kind: "left", total: 7, gone: 3 });
      k.say(T.gentleWhyB);
      count.run("help", 4);
    } else {
      setHelp({ kind: "compare", have: 3, want: 7 });
      k.say(T.gentleWhyC);
      count.run("help", 3, { then: () => count.run("want", 7) });
    }
  };

  if (example) {
    return (
      <>
        <Example
          key={example.n}
          kind={example.kind}
          onMore={openExample}
          onPractice={() => {
            setExample(null);
            practice.next();
          }}
        />
        <style href="ki-tty-fish" precedence="default">
          {LOOK}
        </style>
      </>
    );
  }

  if (practice.nums) {
    return (
      <>
        <FishRound key={practice.round} have={practice.nums.have} want={practice.nums.want} />
        <Actions>
          {moreButton}
          <PracticeBar practice={practice} />
        </Actions>
      </>
    );
  }

  const feeding = step === "seven" || step === "three";
  return (
    <>
      <Scene>
        {step === "intro" && (
          <motion.div
            className="fi-claim"
            initial={k.calm ? { opacity: 0 } : { scale: 0, rotate: -8 }}
            animate={k.calm ? { opacity: 1 } : { scale: 1, rotate: -3 }}
            transition={k.calm ? undefined : { type: "spring", stiffness: 320, damping: 13 }}
          >
            <span>7 − 3</span>
            <motion.span
              className="fi-claim-eq"
              animate={k.calm ? { scale: 1 } : { scale: [1, 1.25, 1] }}
              transition={k.calm ? { duration: 0 } : { repeat: Infinity, duration: 1 }}
            >
              =
            </motion.span>
            <span>3 − 7</span>
            <span className="fi-q">?</span>
          </motion.div>
        )}
        {step !== "intro" && (
          <Plate
            total={total}
            eaten={eaten}
            hatOn={hatOn}
            canEat={(n) => feeding && !(step === "seven" && n >= 3)}
            onArrive={arrive}
          />
        )}
        <div className="fi-eq">
          {step === "seven" && eaten.length >= 3 && <MathCard>7 − 3 = 4</MathCard>}
          {(step === "decide" || step === "why" || step === "done" || (step === "three" && empty)) && (
            <MathCard>
              3 − 7 = <span className="fi-q">?</span>
            </MathCard>
          )}
        </div>
        {help && <HelpCard help={help} count={count} />}
      </Scene>
      <Actions>
        {step === "intro" && (
          <BigButton
            onClick={() => {
              setStep("seven");
              plate(7);
              k.say(T.scene1);
            }}
          >
            {k.t(KIT.next)} ▶
          </BigButton>
        )}
        {feeding && !(step === "seven" && eaten.length >= 3) && !empty && <Hint line={T.doIt} />}
        {step === "seven" && eaten.length >= 3 && (
          <BigButton
            onClick={() => {
              setStep("three");
              plate(3);
              k.say(T.scene2);
            }}
          >
            {k.t(KIT.next)} ▶
          </BigButton>
        )}
        {step === "decide" && <SameOrDifferent onPick={decide} />}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "done" && (
          <>
            {moreButton}
            <PracticeBar practice={practice} />
          </>
        )}
      </Actions>
      <style href="ki-tty-fish" precedence="default">
        {LOOK}
      </style>
    </>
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
function FishRound({ have, want }: { have: number; want: number }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<"guess" | "feed" | "result">("guess");
  const [guess, setGuess] = useState<Outcome | null>(null);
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
    if (guess === outcome) {
      k.react("cheer");
      k.say(T.pYes, { mood: "happy", then: () => k.say(result, { mood: outcome === "short" ? "confused" : "happy" }) });
    } else {
      setHelp({ kind: "compare", have, want });
      k.say(T.pLook(have, want), { mood: "thinking", then: () => k.say(result) });
      count.run("help", have, { then: () => count.run("want", want) });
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
            sfx.pop();
            setGuess(id as Outcome);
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
      <style href="ki-tty-fish" precedence="default">
        {LOOK}
      </style>
    </Scene>
  );
}

const LOOK = `
.fi-claim { align-self: center; display: flex; gap: 20px; align-items: center; padding: 28px 44px; font-size: 64px; background: #fff; border-radius: 32px; box-shadow: 0 8px 0 #0001; }
.fi-claim-eq { color: #ff7a6b; }
.fi-q { color: #6c7bd9; font-size: 1.1em; }
.fi-plate-area { position: relative; align-self: center; width: min(100%, 640px); min-height: 150px; }
.fi-row { position: absolute; left: 0; right: 0; top: -16px; z-index: 2; display: flex; justify-content: center; flex-wrap: wrap; gap: 4px 6px; padding: 0 50px; }
.fi-slot { width: 64px; height: 52px; }
.fi-plate { padding-top: 70px; }
.fi-eq { display: flex; justify-content: center; min-height: 70px; }
.fi-help { align-self: center; }
.fi-compare { display: grid; row-gap: 10px; }
.fi-compare-row .pl-pile { justify-content: flex-start; flex-wrap: nowrap; }
`;
