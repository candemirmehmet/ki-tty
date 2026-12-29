import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  Hint,
  JudgeButtons,
  MathCard,
  Person,
  PracticeBar,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { DigitStreet } from "./Digits.tsx";
import { PRACTICE, roundOf } from "./draws.ts";
import type { K } from "./draws.ts";
import { EXAMPLES, TimesExample } from "./Example.tsx";
import { CoinSvg, LOOK, PieceArt } from "./parts.tsx";
import { TimesRound } from "./Round.tsx";
import { Street } from "./Street.tsx";
import { T } from "./text.ts";

type Step = "intro" | "street" | "again" | "decide" | "why" | "idea" | "examples" | "practice";

// Title, the two moves on the street (23 to 230, 230 to 2300), KI-tty's pocket money claim, the why,
// the idea (and back with divided by ten), the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "street", kind: "show", line: T.scene }, // the street explains each move itself (useHelp)
  { id: "again", kind: "show", line: T.again },
  { id: "decide", kind: "decide", help: T.helpDecide }, // the claim and the question come from onEnter
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "idea", kind: "show", line: T.ideaIntro, help: T.helpIdea },
  { id: "examples", kind: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];

const START_23 = [1, 1, 0, 0, 0]; // 2 sticks, 3 cubes
const START_230 = [2, 2, 1, 1, 1]; // 2 plates, 3 sticks

/** Where an example run started: `seq` is the example on screen, `start` the first of this run. */
interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };

export function TimesTenStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [fixed, setFixed] = useState(false);
  const [francs, setFrancs] = useState(5);
  const [ideaVal, setIdeaVal] = useState(2300);
  const [ideaSaid, setIdeaSaid] = useState(false);
  // The right reason is found: the cards go, so no pick can drop the line that leads on to the idea.
  const [solved, setSolved] = useState(false);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);
  useHelp(ideaSaid ? T.helpIdeaFree : null); // ideaSaid is only true in the idea step
  // In why "b" KI-tty moves the digits herself (her show). It ends when her move is over, with any new pick
  // (`run` moves on, so the old move's `later` does nothing), with onEnter, and on unmount (useWatch).
  const [moving, setMoving] = useState(false);
  const run = useRef(0);
  useWatch(moving);
  // A wrong verdict or card whose reaction still runs: a second tap on it changes nothing (no line said twice).
  const wrongRun = useRef<string | null>(null);

  /** The ten Fünfliber counted in fives, 5 to 50; `count.clear` and `k.cut` stop the voice too. */
  const countFives = (then: () => void) => count.run("five", 10, { step: 700, say: (i) => String(i * 5), then });

  const sayDecide = () => {
    k.react("search");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setFixed(false);
      setFrancs(5);
      setIdeaVal(2300);
      setIdeaSaid(false);
      setSolved(false);
      run.current += 1;
      setMoving(false);
      wrongRun.current = null;
      if (id === "decide") sayDecide();
      if (id === "examples") {
        const nav = pendEx.current ?? EX0;
        pendEx.current = null;
        exNav.current = nav;
        seen.current = Math.max(seen.current, nav.seq + 1);
        setExSeq(nav.seq);
      }
      if (id === "practice") {
        const p = pendP.current;
        pendP.current = null;
        pBack.current = p ? (p.back ?? pBack.current) : PBACK0;
        practice.next(p?.band);
      }
    },
  });

  const showExample = (nav: ExNav) => {
    pendEx.current = nav;
    s.go("examples");
  };
  const goPractice = (back: PBack | undefined, band?: Band) => {
    pendP.current = { back, band };
    s.go("practice");
  };

  const start = () => {
    sfx.meow();
    s.go("street");
  };

  const streetFinished = () => {
    if (s.step === "street") {
      k.say(T.moved1, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("again");
          k.say(T.again, { mood: "curious" });
        },
      });
    } else {
      k.say(T.moved2, {
        mood: "proud",
        then: () => {
          sfx.page();
          s.to("decide");
          sayDecide();
        },
      });
    }
  };

  const decide = (agree: boolean) => {
    if (agree && wrongRun.current === "agree") return;
    k.cut();
    wrongRun.current = null;
    if (!agree) {
      k.react("tumble");
      setFixed(true);
      k.say(T.fixedMe, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("why");
        },
      });
      return;
    }
    k.react("wrongPick");
    wrongRun.current = "agree";
    const over = () => {
      if (wrongRun.current === "agree") wrongRun.current = null;
    };
    k.say(T.agreeHelp, { then: () => countFives(() => k.say(T.countedFive, { mood: "curious", queue: true, then: over })) });
  };

  const why = (id: string) => {
    if (id === wrongRun.current) return;
    k.cut();
    wrongRun.current = null;
    run.current += 1;
    setMoving(false);
    if (id === "a") {
      setSolved(true);
      celebrate(k, "task");
      setFrancs(50);
      k.say(T.right, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("idea");
          k.say(T.ideaIntro, { mood: "curious" });
        },
      });
      return;
    }
    k.react("wrongPick");
    wrongRun.current = id;
    // calmDown is a state reset after the show, not a reaction to her pick.
    const calmDown = () => {
      if (wrongRun.current === id) wrongRun.current = null;
      k.setMood("curious");
    };
    if (id === "b") {
      setFrancs(5);
      k.say(T.gentleB, {
        then: () => {
          const mine = run.current;
          setMoving(true);
          sfx.whoosh();
          setFrancs(50);
          // Waits for the francs to fly over (the moving picture), not a show beat.
          k.later(1100, () => {
            if (run.current !== mine) return;
            setMoving(false);
            k.say(T.gentleBDone, { then: calmDown });
          });
        },
      });
    } else {
      k.say(T.gentleC, { then: () => countFives(() => k.say(T.gentleCDone, { queue: true, then: calmDown })) });
    }
  };

  const moveIdea = (down: boolean) => {
    sfx.whoosh();
    const v = down ? ideaVal / 10 : ideaVal * 10;
    setIdeaVal(v);
    if (down && !ideaSaid) {
      setIdeaSaid(true);
      k.say(T.divided, {
        mood: "happy",
        then: () => {
          sfx.group();
          k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.moreOrPractice) }) });
        },
      });
    } else k.say(down ? T.divLine : T.timesLine, { mood: "happy" });
  };

  const practiceFrom = (back: PBack | undefined): Practice<K> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  // One of several ways on, so the show-me hand must not ring it as "the only big button":
  // the kit's finder skips buttons inside .pl-practice.
  const moreBtn = (onClick: () => void) => (
    <span className="pl-practice">
      <BigButton tone="plain" onClick={onClick}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </span>
  );

  if (s.step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length];
    const nav = exNav.current;
    const back = () => {
      if (nav.seq > nav.start) showExample({ ...nav, seq: nav.seq - 1 });
      else if (nav.from === "practice") goPractice(undefined);
      else s.go("idea");
    };
    if (ex) {
      return (
        <TimesExample key={s.visit} ex={ex} back={<BackPill onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PractiseButton onClick={() => goPractice({ kind: "examples", nav })} />
        </TimesExample>
      );
    }
  }

  if (s.step === "practice" && practice.nums) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    return (
      <TimesRound key={`${s.visit}-${practice.round}`} round={roundOf(practice.nums, practice.band)}>
        {(done) => (
          <>
            <BackPill onClick={back} />
            <PracticeBar practice={practiceFrom(undefined)} guide={done} />
            {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
          </>
        )}
      </TimesRound>
    );
  }

  const step = s.step;
  if (step === "street" || step === "again") {
    return (
      <Street
        key={`${step}-${s.visit}`}
        start={step === "street" ? START_23 : START_230}
        demo={step === "street"}
        onDone={streetFinished}
      />
    );
  }
  const money = step === "decide" || step === "why";

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <PieceArt h={0} />
            <PieceArt h={1} />
            <PieceArt h={2} />
            <PieceArt h={3} />
          </TitleCard>
        )}

        {money && (
          <>
            <div className="tt-money">
              <Person who="babaanne" size={64} />
              <span role="img" aria-label={k.t(T.coin)} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <CoinSvg size={62} text={k.t(T.coinFace)} />
              </span>
              <span className="tt-small">
                <Txt line={T.weekly} />
              </span>
              <MathCard>{k.t(T.claimMath)}</MathCard>
            </div>
            <div className="tt-coinrow">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} role="img" aria-label={k.t(T.fiveFr(i + 1))}>
                  <CoinSvg size={38} text="5" />
                  <b data-on={count.shown("five") > i}>{(i + 1) * 5}</b>
                </span>
              ))}
            </div>
            {step === "why" && (
              <>
                <p className="tt-small">
                  <Txt line={T.inFranken} />
                </p>
                <DigitStreet value={francs} prefix="fr" label={T.inFranken} />
              </>
            )}
          </>
        )}

        {step === "idea" && (
          <>
            <div style={{ height: 24 }} />
            <DigitStreet value={ideaVal} prefix="idea" label={T.title} />
            <div className="tt-btns">
              <span data-guide={ideaSaid ? undefined : "tap"} style={{ display: "inline-flex" }}>
                <BigButton tone="sun" onClick={() => moveIdea(true)} disabled={ideaVal <= 23}>
                  ▶ <Txt line={T.divBtn} />
                </BigButton>
              </span>
              <BigButton tone={ideaSaid ? "sun" : "plain"} onClick={() => moveIdea(false)} disabled={!ideaSaid || ideaVal >= 2300}>
                ◀ <Txt line={T.timesBtn} />
              </BigButton>
            </div>
          </>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <StartButton onClick={start} />}
        {step === "decide" && !fixed && (
          <>
            <JudgeButtons
              choices={[
                { id: "agree", line: T.agree },
                { id: "disagree", line: T.disagree },
              ]}
              onPick={(id) => decide(id === "agree")}
            />
            <Hint line={T.hintDecide} />
          </>
        )}
        {step === "why" && !solved && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
            right="a"
          />
        )}
        {step === "idea" && <Hint line={ideaSaid ? T.hintIdeaFree : T.hintIdea} />}
        {step === "idea" && ideaSaid && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PractiseButton onClick={() => goPractice({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
