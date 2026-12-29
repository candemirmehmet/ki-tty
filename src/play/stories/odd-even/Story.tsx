import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  Hint,
  MathCard,
  PracticeBar,
  SHOW_BEAT,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  useCounting,
  useKitty,
  useHelp,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { LOOK, OddEvenButtons, SockSvg } from "./art.tsx";
import { PRACTICE } from "./draws.ts";
import { EXAMPLES } from "./Examples.tsx";
import { Baskets, PairUp } from "./hands.tsx";
import { OddEvenRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "pair6" | "pair7" | "claim" | "why" | "predict" | "idea" | "examples" | "practice";

// Title, pairing 6 then 7 socks, KI-tty's claim on 3 + 5 and the lonely socks meeting, the why,
// predicting 4 + 3, the idea, the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious" },
  { id: "pair6", kind: "show", help: T.helpPair }, // onEnter says the line, then KI-tty shows the first move
  { id: "pair7", kind: "show", line: T.pair7, help: T.helpPair },
  { id: "claim", kind: "decide", help: T.helpClaim }, // the scene, the claim and the question come from onEnter
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "predict", kind: "decide", line: T.predictScene, help: T.helpPredict },
  // no kind: PracticeBar stays here under FT47 (helpMore text.ts:177-180)
  { id: "idea", help: T.helpMore }, // onEnter says the idea and its use
  // no kind: PracticeBar stays here under FT47 (helpMore text.ts:177-180)
  { id: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];

interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };
type Pick = "even" | "odd" | null;

export function OddEvenStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [pick, setPick] = useState<Pick>(null);
  const [joined, setJoined] = useState(false);
  const [help, setHelp] = useState<readonly [number, number] | null>(null);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);
  // pair6 opens with KI-tty's own first move. "wait": she talks, the board is open; "watch": only while her
  // sock flies in (her show); "over": her move is done, or skipped because the child has already put a sock in.
  const [demo, setDemo] = useState<"wait" | "watch" | "over">("over");
  const [given, setGiven] = useState(false);
  const started = useRef(false);
  const [claimed, setClaimed] = useState(false);

  const showPairing = () => {
    const skip = () => {
      if (!started.current) return false;
      setDemo("over");
      return true;
    };
    k.say(T.pair6, { then: () => {
      if (skip()) return;
      k.say(T.pairShow, { mood: "happy", then: () => {
        if (skip()) return;
        setDemo("watch");
        setGiven(true);
        sfx.place();
        k.later(SHOW_BEAT.long, () => {
          setDemo("over");
          k.say(T.pairYou, { mood: "curious" });
        });
      } });
    } });
  };

  // The answer buttons wait until her claim is said: a quick tap must not skip KI-tty being wrong.
  const sayClaim = () => {
    k.say(T.claimScene, { mood: "curious", then: () => {
      k.react("search");
      k.say(T.claim, { mood: "proud", then: () => {
        setClaimed(true);
        k.say(T.claimAsk, { mood: "thinking" });
      } });
    } });
  };
  const sayIdea = () => {
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.moreOrPractice, { mood: "curious" }) }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setPick(null);
      setHelp(null);
      setJoined(id === "why");
      setDemo(id === "pair6" ? "wait" : "over");
      setGiven(false);
      setClaimed(false);
      started.current = false;
      if (id === "pair6") showPairing();
      if (id === "claim") sayClaim();
      if (id === "idea") sayIdea();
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

  // KI-tty's first sock is her show: the kit locks the board from her move until it has landed.
  // Ends with her `later`; a step change resets `demo` in onEnter, and unmounting drops the watch.
  useWatch(s.step === "pair6" && demo === "watch");
  // The help follows the action on screen where one step holds two in a row; else the step's help.
  useHelp(s.step === "claim" && pick && !joined ? T.helpJoinClaim : s.step === "predict" && pick && !joined ? T.helpJoinPredict : null);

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
    s.go("pair6");
  };

  const pairedSix = () => {
    count.run("pairs", 3, {
      speak: true,
      then: () =>
        k.say(T.even6, { mood: "happy", then: () => {
          count.clear();
          sfx.page();
          s.to("pair7");
          k.say(T.pair7, { mood: "curious" });
        } }),
    });
  };
  const pairedSeven = () => {
    count.run("pairs", 3, {
      speak: true,
      then: () =>
        k.say(T.odd7, { mood: "happy", then: () =>
          k.later(SHOW_BEAT.beat, () => {
            count.clear();
            sfx.page();
            s.to("claim");
            sayClaim();
          }) }),
    });
  };

  const pickClaim = (c: "even" | "odd") => {
    k.cut();
    setPick(c);
    k.say(c === "even" ? T.pickEven : T.pickOdd, { mood: c === "even" ? "curious" : "thinking" });
  };
  const joinClaim = () => {
    k.cut();
    setJoined(true);
    sfx.group();
    k.react("tumble", { item: <SockSvg size={36} /> });
    k.say(T.joined, { mood: "happy", then: () =>
      count.run("pairs", 4, {
        speak: true,
        then: () =>
          k.say(T.fixedMe, { mood: "happy", then: () => {
            sfx.page();
            s.to("why");
          } }),
      }) });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      setHelp(null);
      k.react("cheer");
      k.say(T.whyRight, { mood: "happy", then: () => {
        sfx.page();
        setJoined(false);
        setPick(null);
        s.to("predict");
        k.say(T.predictScene, { mood: "curious" });
      } });
      return;
    }
    k.react("wrongPick");
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      setHelp([2, 1]);
      k.say(T.gentleB, { then: () => count.run("help", 1, { speak: true, then: calmDown }) });
    } else {
      setHelp([7, 1]);
      k.say(T.gentleC, { then: () => count.run("help", 4, { speak: true, then: calmDown }) });
    }
  };

  const pickPredict = (c: "even" | "odd") => {
    k.cut();
    setPick(c);
    k.say(T.predictGo, { mood: "thinking" });
  };
  const joinPredict = () => {
    k.cut();
    setJoined(true);
    const right = pick === "odd";
    if (right) k.react("cheer");
    else k.react("wrongPick");
    // After her wrong pick the line keeps the wrongPick mood (B8 rule: her wrong pick).
    k.say(right ? T.predictOdd : T.predictEven, { ...(right ? { mood: "happy" } : {}), then: () => {
      celebrate(k, "step");
      s.to("idea");
      sayIdea();
    } });
  };

  const practiceFrom = (back: PBack | undefined): Practice<"a" | "b" | "k"> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  // Always one of several ways on, so the show-me hand must not pick it as "the only big button":
  // the kit's finder skips buttons inside .pl-practice.
  const moreBtn = (onClick: () => void) => (
    <span className="pl-practice">
      <BigButton tone="plain" onClick={onClick}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </span>
  );

  if (s.step === "examples") {
    const Ex = EXAMPLES[exSeq % EXAMPLES.length];
    const nav = exNav.current;
    const back = () => {
      if (nav.seq > nav.start) showExample({ ...nav, seq: nav.seq - 1 });
      else if (nav.from === "practice") goPractice(undefined);
      else s.go("idea");
    };
    if (Ex) {
      return (
        <Ex key={`${s.visit}-${exSeq}`} back={<BackPill onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
        </Ex>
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
      <OddEvenRound key={`${s.visit}-${practice.round}`} a={practice.nums.a} b={practice.nums.b} k={practice.nums.k}>
        <BackPill onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
      </OddEvenRound>
    );
  }

  const step = s.step;
  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <span className="oe-title">
              <SockSvg size={50} />
              <SockSvg size={50} flip />
              <SockSvg size={50} />
            </span>
          </TitleCard>
        )}
        {(step === "pair6" || step === "pair7") && (
          <PairUp
            key={`${step}-${s.visit}`}
            n={step === "pair6" ? 6 : 7}
            shown={count.shown("pairs")}
            onDone={step === "pair6" ? pairedSix : pairedSeven}
            first={step === "pair6" && given}
            onPlace={() => {
              started.current = true;
            }}
          />
        )}
        {(step === "claim" || step === "why") && !help && (
          <Baskets a={3} b={5} joined={joined} shown={count.shown("pairs")} drag={step === "claim"} dragOn={pick !== null} onJoin={joinClaim} />
        )}
        {step === "why" && help && (
          <>
            <div className="oe-problem">
              <MathCard>
                {help[0]} + {help[1]} = {help[0] + help[1]}
              </MathCard>
            </div>
            <Baskets key={help.join("+")} a={help[0]} b={help[1]} joined shown={count.shown("help")} />
          </>
        )}
        {step === "predict" && (
          <Baskets key={s.visit} a={4} b={3} joined={joined} drag dragOn={pick !== null} onJoin={joinPredict} />
        )}
        {step === "idea" && (
          <div className="oe-rules">
            <MathCard delay={0.2}>
              3 + 5 = 8 <Txt line={T.ruleOO} />
            </MathCard>
            <MathCard delay={0.5}>
              4 + 3 = 7 <Txt line={T.ruleEO} />
            </MathCard>
            <MathCard delay={0.8}>
              6 + 2 = 8 <Txt line={T.ruleEE} />
            </MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <StartButton onClick={start} />}
        {(step === "pair7" || (step === "pair6" && demo === "over")) && <Hint line={T.doPair} />}
        {(step === "claim" || step === "predict") &&
          !joined &&
          (pick ? (
            <Hint line={step === "claim" ? T.doJoinClaim : T.doJoinPredict} />
          ) : step === "claim" && !claimed ? null : (
            <>
              <OddEvenButtons onPick={step === "claim" ? pickClaim : pickPredict} />
              {/* KI-tty's question ends with the same words; in the claim step a spoken hint would cut into her chain. */}
              <Hint line={T.doPick} silent />
            </>
          ))}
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
        {step === "idea" && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
            <Hint line={T.doMore} silent />
          </>
        )}
      </Actions>
      <style href="ki-tty-odd-even" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
