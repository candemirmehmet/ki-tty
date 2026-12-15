import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MathCard,
  Person,
  PracticeBar,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, PracticeSpec, StepDef } from "../../kit/index.ts";
import { DigitStreet } from "./Digits.tsx";
import { EXAMPLES, TimesExample } from "./Example.tsx";
import { BackButton, CoinSvg, LOOK, PieceArt } from "./parts.tsx";
import { TimesRound } from "./Round.tsx";
import { Street } from "./Street.tsx";
import { T } from "./text.ts";

type Step = "intro" | "street" | "again" | "decide" | "why" | "idea" | "examples" | "practice";

// Title, the two moves on the street (23 to 230, 230 to 2300), KI-tty's pocket money claim, the why,
// the idea (and back with divided by ten), the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "street", line: T.scene }, // the street explains each move itself (useHelp)
  { id: "again", line: T.again },
  { id: "decide", help: T.helpDecide }, // the claim and the question come from onEnter
  { id: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "idea", line: T.ideaIntro, help: T.helpIdea },
  { id: "examples" }, // the example says its own opening line
  { id: "practice" }, // the round says its own opening line
];

const START_23 = [1, 1, 0, 0, 0]; // 2 sticks, 3 cubes
const START_230 = [2, 2, 1, 1, 1]; // 2 plates, 3 sticks

// op 0: n times 10, 1: n times 100, 2: n0 divided by 10. Steep op 3: n times 20, 4: n times m0 (n up to 9).
export const PRACTICE: PracticeSpec<"op" | "n" | "m"> = {
  normal: { op: [0, 2], n: [2, 99], m: [1, 1] },
  steep: { op: [3, 4], n: [3, 49], m: [2, 9] },
  where: (d, band) => band === "normal" || d.op === 3 || d.n <= 9,
};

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
    k.cut();
    if (!agree) {
      k.react("hop");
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
    sfx.lookAgain();
    k.setMood("thinking");
    k.say(T.agreeHelp, { then: () => countFives(() => k.say(T.countedFive, { mood: "curious", queue: true })) });
  };

  const why = (id: string) => {
    k.cut();
    run.current += 1;
    setMoving(false);
    if (id === "a") {
      setSolved(true);
      k.react("cheer");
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
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble", { item: <CoinSvg size={40} text="5" /> });
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      setFrancs(5);
      k.say(T.gentleB, {
        then: () => {
          const mine = run.current;
          setMoving(true);
          sfx.whoosh();
          setFrancs(50);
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

  const practiceFrom = (back: PBack | undefined): Practice<"op" | "n" | "m"> => ({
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
        <TimesExample key={s.visit} ex={ex} back={<BackButton onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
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
    const { op, n, m } = practice.nums;
    return (
      <TimesRound key={`${s.visit}-${practice.round}`} op={op} n={n} m={m}>
        <BackButton onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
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
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "decide" && !fixed && (
          <>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.agree} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.disagree} />
            </BigButton>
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
          />
        )}
        {step === "idea" && <Hint line={ideaSaid ? T.hintIdeaFree : T.hintIdea} />}
        {step === "idea" && ideaSaid && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
