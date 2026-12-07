import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MathCard,
  PracticeBar,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Practice, PracticeSpec, StepDef } from "../../kit/index.ts";
import { BackButton, LOOK, OddEvenButtons, SockSvg } from "./art.tsx";
import { EXAMPLES } from "./Examples.tsx";
import { Baskets, PairUp } from "./hands.tsx";
import { OddEvenRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "pair6" | "pair7" | "claim" | "why" | "predict" | "idea" | "examples" | "practice";

// Title, pairing 6 then 7 socks, KI-tty's claim on 3 + 5 and the lonely socks meeting, the why,
// predicting 4 + 3, the idea, the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "pair6", line: T.pair6 },
  { id: "pair7", line: T.pair7 },
  { id: "claim" }, // the scene, the claim and the question come from onEnter
  { id: "why" }, // WhyChooser asks on mount
  { id: "predict", line: T.predictScene },
  { id: "idea" }, // onEnter says the idea and its use
  { id: "examples" }, // the example says its own opening line
  { id: "practice" }, // the round says its own opening line
];

// Normal: sums up to 20. Steep: three-digit sums, and k = 2 an odd number times an odd number of bags.
export const PRACTICE: PracticeSpec<"a" | "b" | "k"> = {
  normal: { a: [1, 12], b: [1, 12], k: [0, 0] },
  steep: { a: [101, 999], b: [101, 999], k: [0, 2] },
  where: (n, band) => (band === "normal" ? n.a + n.b <= 20 : n.k < 2 || n.a % 2 === 1),
};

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

  const sayClaim = () => {
    k.say(T.claimScene, {
      mood: "curious",
      then: () => {
        k.react("search");
        k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk, { mood: "thinking" }) });
      },
    });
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
        k.say(T.even6, {
          mood: "happy",
          then: () => {
            count.clear();
            sfx.page();
            s.to("pair7");
            k.say(T.pair7, { mood: "curious" });
          },
        }),
    });
  };
  const pairedSeven = () => {
    count.run("pairs", 3, {
      speak: true,
      then: () =>
        k.say(T.odd7, {
          mood: "happy",
          then: () =>
            k.later(500, () => {
              count.clear();
              sfx.page();
              s.to("claim");
              sayClaim();
            }),
        }),
    });
  };

  const pickClaim = (c: "even" | "odd") => {
    setPick(c);
    k.say(c === "even" ? T.pickEven : T.pickOdd, { mood: c === "even" ? "curious" : "thinking" });
  };
  const joinClaim = () => {
    setJoined(true);
    sfx.group();
    k.react("hop");
    k.say(T.joined, {
      mood: "happy",
      then: () =>
        count.run("pairs", 4, {
          speak: true,
          then: () =>
            k.say(T.fixedMe, {
              mood: "happy",
              then: () => {
                sfx.page();
                s.to("why");
              },
            }),
        }),
    });
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      setHelp(null);
      k.react("cheer");
      k.say(T.whyRight, {
        mood: "happy",
        then: () => {
          sfx.page();
          setJoined(false);
          setPick(null);
          s.to("predict");
          k.say(T.predictScene, { mood: "curious" });
        },
      });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble", { item: <SockSvg size={34} /> });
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
    setPick(c);
    k.say(T.predictGo, { mood: "thinking" });
  };
  const joinPredict = () => {
    setJoined(true);
    const right = pick === "odd";
    if (right) k.react("cheer");
    else {
      sfx.lookAgain();
      k.react("search");
    }
    k.say(right ? T.predictOdd : T.predictEven, {
      mood: right ? "happy" : "thinking",
      then: () => {
        sfx.done();
        s.to("idea");
        sayIdea();
      },
    });
  };

  const practiceFrom = (back: PBack | undefined): Practice<"a" | "b" | "k"> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  const moreBtn = (onClick: () => void) => (
    <BigButton tone="plain" onClick={onClick}>
      <Txt line={T.moreBtn} />
    </BigButton>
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
        <Ex key={`${s.visit}-${exSeq}`} back={<BackButton onClick={back} />}>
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
        <BackButton onClick={back} />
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
          <PairUp key={`${step}-${s.visit}`} n={step === "pair6" ? 6 : 7} shown={count.shown("pairs")} onDone={step === "pair6" ? pairedSix : pairedSeven} />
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
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {(step === "pair6" || step === "pair7") && <Hint line={T.doPair} />}
        {(step === "claim" || step === "predict") && !joined && (pick ? <Hint line={T.doJoin} /> : <OddEvenButtons onPick={step === "claim" ? pickClaim : pickPredict} />)}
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
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <style href="ki-tty-odd-even" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
