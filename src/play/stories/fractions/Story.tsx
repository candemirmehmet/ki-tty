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
  useSteps,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { CutBoard, LayBoard, QUARTERS, qid } from "./Boards.tsx";
import { EXAMPLES, FractionsExample } from "./Example.tsx";
import { BackButton, Frac, HalfSvg, LOOK, PizzaSvg, QuarterSvg } from "./parts.tsx";
import type { Cut } from "./parts.tsx";
import { FractionsRound, useFracPractice } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "halves" | "quarters" | "decide" | "why" | "equal" | "idea" | "examples" | "practice";

// Title, cut for 2, cut for 4, KI-tty's claim and the laying test, why, two quarters on a half,
// the idea, the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "halves", line: T.halvesScene },
  { id: "quarters", line: T.quartersScene },
  { id: "decide" }, // the claim and the question come from onEnter
  { id: "why" }, // WhyChooser asks on mount
  { id: "equal", line: T.equalScene },
  { id: "idea" }, // the idea lines come from onEnter
  { id: "examples" }, // the example says its own opening line
  { id: "practice" }, // the round says its own opening line
];
const at = (id: Step): number => STEPS.findIndex((x) => x.id === id);

interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };
const ONE = [qid("tl")];
const TWO = [qid("tl"), qid("bl")];

export function FractionsStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = useFracPractice();
  const [cutsA, setCutsA] = useState<readonly Cut[]>([]);
  const [cutsB, setCutsB] = useState<readonly Cut[]>([]);
  const [used, setUsed] = useState<readonly string[]>([]);
  const [fixed, setFixed] = useState(false);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);

  const sayDecide = () => {
    k.react("search");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
  };
  const sayIdea = () => {
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.moreOrPractice) }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      const i = at(id);
      count.clear();
      setFixed(false);
      setCutsA(i > at("halves") ? ["v"] : []);
      setCutsB(i > at("quarters") ? ["v", "h"] : []);
      setUsed(id === "why" || id === "equal" ? ONE : id === "idea" ? TWO : []);
      if (id === "decide") sayDecide();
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
    s.go("halves");
  };

  const place = (piece: string, spot: string): boolean => {
    const step = s.step;
    if ((step === "halves" || step === "quarters") && spot === "side") {
      k.say(T.unfair, { mood: "thinking" });
      return false;
    }
    if (step === "halves" && spot === "mid" && cutsA.length === 0) {
      setCutsA(["v"]);
      sfx.snip();
      sfx.group();
      k.react("hop");
      k.say(T.halvesDone, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("quarters");
          k.say(T.quartersScene, { mood: "curious" });
        },
      });
      return true;
    }
    const dir: Cut | null = spot === "mid" ? "v" : spot === "across" ? "h" : null;
    if (step === "quarters" && dir && !cutsB.includes(dir)) {
      const next = [...cutsB, dir];
      setCutsB(next);
      sfx.snip();
      if (next.length === 2) {
        sfx.group();
        sfx.done();
        k.react("dance");
        k.say(T.quartersDone, {
          mood: "happy",
          then: () => {
            sfx.page();
            s.to("decide");
            sayDecide();
          },
        });
      } else k.say(T.oneCut, { mood: "happy" });
      return true;
    }
    if (spot === "half" && step === "decide" && used.length === 0) {
      setUsed([piece]);
      k.say(T.laid, { mood: "thinking" });
      return true;
    }
    if (spot === "half" && step === "equal" && used.length === 1) {
      setUsed([...used, piece]);
      sfx.group();
      k.react("cheer");
      k.say(T.equalDone, {
        mood: "proud",
        then: () => {
          sfx.page();
          s.to("idea");
          setUsed(TWO);
          sayIdea();
        },
      });
      return true;
    }
    k.say(T.taken, { mood: "thinking" });
    return false;
  };

  const decide = (choice: "half" | "quarter") => {
    count.clear();
    if (choice === "half") {
      k.react("hop");
      setFixed(true);
      k.say(T.fixedMe, {
        mood: "happy",
        then: () => {
          sfx.page();
          if (used.length === 0) setUsed(ONE);
          s.to("why");
        },
      });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    if (used.length === 0) {
      k.say(T.gentleDecide, {
        then: () => {
          sfx.place();
          setUsed(ONE);
          k.say(T.lookLaid, { mood: "curious" });
        },
      });
    } else k.say(T.lookLaid, { mood: "curious" });
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      s.to("equal");
      k.say(T.right, { mood: "happy", then: () => k.say(T.equalScene, { mood: "curious" }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble", { item: <QuarterSvg q="tl" size={40} /> });
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      k.say(T.gentleB, {
        then: () =>
          count.run("halves", 2, {
            speak: true,
            then: () => count.run("quarters", 4, { speak: true, then: () => k.say(T.gentleBEnd, { mood: "curious", queue: true, then: calmDown }) }),
          }),
      });
    } else {
      k.say(T.gentleC, {
        then: () => {
          // A short replay: a second quarter joins, then goes back to the pile.
          const before = used.slice(0, 1);
          const extra = QUARTERS.map(qid).find((x) => !before.includes(x)) ?? qid("bl");
          sfx.place();
          setUsed([...before, extra]);
          k.later(1400, () =>
            k.say(T.gentleCEnd, {
              mood: "curious",
              then: () => {
                sfx.pickUp();
                setUsed(before);
              },
            }),
          );
        },
      });
    }
  };

  const practiceFrom = (back: PBack | undefined): Practice<"t"> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  const moreBtn = (onClick: () => void) => (
    <BigButton tone="plain" onClick={onClick}>
      <Txt line={T.moreBtn} />
    </BigButton>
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
        <FractionsExample key={s.visit} ex={ex} back={<BackButton onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
        </FractionsExample>
      );
    }
  }

  if (s.step === "practice" && practice.task) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    return (
      <FractionsRound key={`${s.visit}-${practice.round}`} task={practice.task}>
        <BackButton onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
      </FractionsRound>
    );
  }

  const step = s.step;
  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <PizzaSvg size={110} cuts={["v"]} labels={false} />
            <PizzaSvg size={110} cuts={["v", "h"]} labels={false} />
          </TitleCard>
        )}
        {step === "halves" && (
          <CutBoard key={s.visit} cuts={cutsA} spots={cutsA.length ? [] : ["side", "mid"]} knives={cutsA.length ? 0 : 1} onPlace={place} people={["papa"]} />
        )}
        {step === "quarters" && (
          <CutBoard
            key={s.visit}
            cuts={cutsB}
            spots={(["side", "mid", "across"] as const).filter((sp) => !(sp === "mid" && cutsB.includes("v")) && !(sp === "across" && cutsB.includes("h")) && cutsB.length < 2)}
            knives={2 - cutsB.length}
            onPlace={place}
            people={["papa", "mama", "babaanne"]}
            left={
              <span className="fr-col" role="img" aria-label={k.t(T.firstPizza)}>
                <PizzaSvg size={110} cuts={cutsA} />
              </span>
            }
          />
        )}
        {(step === "decide" || step === "why" || step === "equal") && (
          <LayBoard
            key={s.visit}
            used={used}
            accepts={(step === "decide" && used.length === 0) || (step === "equal" && used.length === 1)}
            onPlace={place}
            counts={step === "why" ? { halves: count.shown("halves"), quarters: count.shown("quarters") } : undefined}
          />
        )}
        {step === "idea" && (
          <>
            <div className="fr-row">
              <span role="img" aria-label={k.t(T.halfWith(2))}>
                <HalfSvg size={190} laid={2} />
              </span>
              <div className="fr-eqs">
                <MathCard delay={0.2}>
                  <Frac n={1} d={2} big /> &gt; <Frac n={1} d={4} big />
                </MathCard>
                <MathCard delay={0.6}>
                  <Frac n={2} d={4} big /> = <Frac n={1} d={2} big />
                </MathCard>
              </div>
            </div>
          </>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {(step === "halves" || step === "quarters") && <Hint line={T.doCut} />}
        {step === "decide" && !fixed && (
          <>
            <BigButton tone="plain" onClick={() => decide("half")}>
              <Txt line={T.pickHalf} />
            </BigButton>
            <BigButton tone="plain" onClick={() => decide("quarter")}>
              <Txt line={T.pickQuarter} />
            </BigButton>
            {used.length === 0 && <Hint line={T.doLay} silent />}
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
        {step === "equal" && used.length < 2 && <Hint line={T.doLay} silent />}
        {step === "idea" && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <style href="ki-tty-fractions" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
