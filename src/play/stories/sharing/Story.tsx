import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  Hint,
  JudgeButtons,
  MathCard,
  MoreExamples, PracticeBar,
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
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { GuetzliSvg, Look, countEach, countTotals } from "./art.tsx";
import { EXAMPLES, SharingExample } from "./Example.tsx";
import { PRACTICE } from "./draws.ts";
import type { Keys } from "./draws.ts";
import { SharingRound } from "./Round.tsx";
import { BagScene, DealScene, IdeaRows, RestPlates } from "./Scenes.tsx";
import { T } from "./text.ts";

type Step = "intro" | "deal" | "bags" | "decide" | "why" | "idea" | "examples" | "practice";

// Title, dealing 12 onto 3 plates, the same 12 in bags of 4, KI-tty's claim about 13 on 4 plates,
// the why, the idea (3 rows of 4, dividing is multiplying backwards), the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "deal", kind: "show" }, // lines from onEnter; the scene has its own help
  { id: "bags", kind: "show" }, // lines from onEnter; the scene has its own help
  { id: "decide", kind: "decide", help: T.helpDecide }, // the scene, the claim and the question come from onEnter
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  // no kind: PracticeBar stays here under FT47 (helpChoose text.ts:179-181)
  { id: "idea", line: T.ideaIntro, help: T.helpIdea },
  // no kind: PracticeBar stays here under FT47 (helpChoose text.ts:179-181)
  { id: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];
/** Where an example run started: `seq` is the example on screen, `start` the first of this run. */
interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
/** Where practice goes back to. */
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };

export function SharingStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [fixed, setFixed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [ideaReady, setIdeaReady] = useState(false);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  useHelp(ideaReady ? T.helpChoose : null);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);

  const sayDecide = () => {
    k.react("search");
    k.say(T.claimScene, {
      mood: "curious",
      then: () =>
        k.say(T.claim, {
          mood: "proud",
          then: () => k.say(T.question, { mood: "thinking", then: () => k.say(T.decideAsk, { mood: "thinking" }) }),
        }),
    });
  };

  const sayDeal = () => k.say(T.deal, { mood: "curious", then: () => k.say(T.dealAskShow) });
  const sayBags = () => k.say(T.bagsScene, { mood: "curious", then: () => k.say(T.bagsPick) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setFixed(false);
      setSolved(false);
      setIdeaReady(false);
      k.setHat(null);
      if (id === "deal") sayDeal();
      if (id === "bags") sayBags();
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

  const dealDone = () => {
    k.cut();
    k.say(T.dealt, {
      mood: "proud",
      then: () => {
        sfx.page();
        s.to("bags");
        sayBags();
      },
    });
  };
  const bagsDone = () => {
    k.cut();
    sfx.page();
    s.to("decide");
    sayDecide();
  };

  const countPlate = (i: number, n: number) => {
    if (s.step === "decide" || s.step === "why") count.run(`p${i}`, n, { speak: true });
  };

  const decide = (id: "fair" | "unfair") => {
    k.cut();
    if (id === "unfair") {
      // She caught KI-tty wrong (B18): KI-tty tumbles and drops a Guetzli.
      k.react("tumble", { item: <GuetzliSvg size={30} /> });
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
    k.say(T.gentleFair, { then: () => countEach(count, "p", [4, 3, 3, 3], () => k.say(T.countedFair, { mood: "curious", queue: true })) });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      setSolved(true);
      k.say(T.right, {
        mood: "happy",
        then: () =>
          k.say(T.restUse, {
            mood: "proud",
            then: () => {
              sfx.page();
              s.to("idea");
              k.say(T.ideaIntro, { mood: "curious" });
            },
          }),
      });
      return;
    }
    k.react("wrongPick");
    const calmDown = () => k.setMood("curious");
    if (id === "b") k.say(T.gentleB, { then: () => countEach(count, "p", [3, 3, 3, 3], calmDown) });
    else {
      k.say(T.gentleC, {
        then: () =>
          countTotals(k, count, "tot", 4, 3, 1000, () => {
            count.run("rest", 1);
            k.say(T.restCount, { queue: true, then: calmDown });
          }),
      });
    }
  };

  // A second press starts the count and the idea over, instead of running beside the first.
  const showRows = () => {
    k.cut();
    setIdeaReady(true);
    countTotals(k, count, "rows", 3, 4, 1000, () =>
      k.say(T.idea, { mood: "proud", queue: true, then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.moreOrPractice) }) }),
    );
  };

  // The ways on and back. Practice entered from here remembers where it came from.
  const practiceFrom = (back: PBack | undefined): Practice<Keys> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  // The kit's one-more-example button; its label never had a "▶" (text freeze, C1). Locked during a show (O5).
  const moreBtn = (onClick: () => void) => <MoreExamples line={T.moreBtn} arrow={false} lock onClick={onClick} />;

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
        <SharingExample key={s.visit} ex={ex} back={<BackPill onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          {/* Mounted only once the example is done, which has no decision left: the hand goes to «Nochmal» (B13). */}
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} guide />
        </SharingExample>
      );
    }
  }

  if (s.step === "practice" && practice.nums) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    const { g, q, r } = practice.nums;
    return (
      <SharingRound key={`${s.visit}-${practice.round}`} g={g} q={q} r={r} steep={practice.band === "steep"} back={<BackPill onClick={back} />}>
        {/* Mounted only once the round is done, which has no decision left: the hand goes to «Nochmal» (B13). */}
        <PracticeBar practice={practiceFrom(undefined)} guide />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
      </SharingRound>
    );
  }

  if (s.step === "deal") return <DealScene key={s.visit} onDone={dealDone} />;
  if (s.step === "bags") return <BagScene key={s.visit} onDone={bagsDone} />;

  const step = s.step;
  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <GuetzliSvg size={56} />
            <GuetzliSvg size={56} />
            <GuetzliSvg size={56} />
          </TitleCard>
        )}

        {(step === "decide" || step === "why") && (
          <>
            <RestPlates key={s.visit} extraOnPapa={step === "decide"} count={count} onCount={countPlate} />
            {solved && (
              <div className="sh-eqs">
                <MathCard delay={0.2}>
                  13 : 4 = 3 {k.t(T.rest)} 1
                </MathCard>
                <MathCard delay={0.5}>4 × 3 + 1 = 13</MathCard>
              </div>
            )}
          </>
        )}

        {step === "idea" && (
          <div className="sh-col">
            <IdeaRows count={count} />
            <div className="sh-eqs">
              <MathCard delay={0.3}>3 × 4 = 12</MathCard>
              <MathCard delay={0.6}>12 : 3 = 4</MathCard>
              <MathCard delay={0.9}>12 : 4 = 3</MathCard>
            </div>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("deal");
            }}
          />
        )}
        {step === "decide" && !fixed && (
          <>
            <JudgeButtons
              choices={[
                { id: "fair", line: T.fairBtn },
                { id: "unfair", line: T.unfairBtn },
              ]}
              onPick={decide}
            />
            {/* spoken in sayDecide after the question; a click says it again */}
            <Hint line={T.hDecide} silent />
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
        {step === "idea" && (
          <BigButton tone="sun" onClick={showRows}>
            <Txt line={T.showBtn} />
          </BigButton>
        )}
        {step === "idea" && <Hint line={ideaReady ? T.hChoose : T.hRows} silent />}
        {step === "idea" && ideaReady && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <Look />
    </>
  );
}
