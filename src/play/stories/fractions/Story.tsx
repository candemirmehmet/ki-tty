import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  Hint,
  JudgeButtons,
  MathCard,
  MoreExamples,
  PracticeBar,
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
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { CutBoard, LayBoard, QUARTERS, qid } from "./Boards.tsx";
import type { CutSpot } from "./Boards.tsx";
import { EXAMPLES, FractionsExample } from "./Example.tsx";
import { Frac, HalfSvg, LOOK, PizzaSvg } from "./parts.tsx";
import type { Cut } from "./parts.tsx";
import { FractionsRound, useFracPractice } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "halves" | "quarters" | "decide" | "why" | "equal" | "idea" | "examples" | "practice";

// Title, cut for 2, cut for 4, KI-tty's claim and the laying test, why, two quarters on a half,
// the idea, the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "halves", kind: "show", line: T.halvesScene, help: T.helpHalves },
  { id: "quarters", kind: "show", line: T.quartersScene }, // help follows the cut: useHelp below
  { id: "decide", kind: "decide" }, // the claim and the question come from onEnter; help follows the laying
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "equal", kind: "show", line: T.equalScene, help: T.helpEqual },
  // no kind: PracticeBar stays here under FT47 (helpNext text.ts:88-90, this step's help, names «Nochmal»)
  { id: "idea", help: T.helpNext }, // the idea lines come from onEnter
  // no kind: PracticeBar stays here under FT47 (helpNext text.ts:88-90, the done help in Example.tsx:58, 155)
  { id: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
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
  const [ghost, setGhost] = useState<readonly CutSpot[]>([]);
  // KI-tty lays a second quarter on the half and takes it back (the WHY help for c).
  const [replay, setReplay] = useState(false);
  // Her shows: the see-through knives, and that replay.
  useWatch(ghost.length > 0 || replay);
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
      setGhost([]);
      setReplay(false);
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

  useHelp(s.step === "quarters" ? (cutsB.length ? T.helpQuarters2 : T.helpQuarters1) : s.step === "decide" ? (used.length ? T.helpPick : T.helpLay) : null);

  // "Schau zu": see-through knives slide onto the right lines while KI-tty explains, then it is her turn.
  const showCut = () => {
    k.cut();
    if (s.step === "halves") {
      setGhost(["mid"]);
      // 1300 ms: the see-through knife lands (fr-ghost-in, 1.1 s), then the snip.
      k.later(1300, () => sfx.snip());
      k.say(T.showHalves, { mood: "proud", then: () => { setGhost([]); k.say(T.yourTurnCut, { mood: "happy" }); } });
      return;
    }
    setGhost(["mid"]);
    k.later(1300, () => sfx.snip());
    // 2600 ms: the second knife starts one knife-length (1300) after the first snip; 3900 ms: it lands and snips.
    // Only while the show still runs: a short line may already have ended it, and a late knife would lock the board.
    k.later(2600, () => setGhost((g) => (g.length ? ["mid", "across"] : g)));
    k.later(3900, () => sfx.snip());
    k.say(T.showQuarters, { mood: "proud", then: () => { setGhost([]); k.say(T.yourTurnQuarters, { mood: "happy" }); } });
  };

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
    k.cut();
    setGhost([]);
    if ((step === "halves" || step === "quarters") && spot === "side") {
      k.react("wrongPick");
      k.say(T.unfair);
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
        celebrate(k, "step");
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
      k.say(T.laid, { mood: "thinking", then: () => k.say(T.pickAnswer, { mood: "curious" }) });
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
    k.cut();
    if (choice === "half") {
      k.react("tumble", { item: <HalfSvg size={60} /> });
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
    k.react("wrongPick");
    if (used.length === 0) {
      k.say(T.gentleDecide, {
        then: () => {
          sfx.place();
          setUsed(ONE);
          k.say(T.lookLaid, { mood: "curious" });
        },
      });
    } else k.say(T.lookLaid);
  };

  const why = (id: string) => {
    k.cut();
    // A reason picked during an earlier explanation finds the board as the step began.
    setUsed(ONE);
    setReplay(false);
    if (id === "a") {
      k.react("cheer");
      s.to("equal");
      k.say(T.right, { mood: "happy", then: () => k.say(T.equalScene, { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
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
      // Her show from the first word: the reason cards stay locked until the quarter is back.
      setReplay(true);
      k.say(T.gentleC, {
        then: () => {
          // A short replay: a second quarter joins, then goes back to the pile.
          const before = ONE;
          const extra = QUARTERS.map(qid).find((x) => !before.includes(x)) ?? qid("bl");
          sfx.place();
          setUsed([...before, extra]);
          // 1400 ms: the second quarter lies on the half long enough to be seen before KI-tty takes it back.
          k.later(1400, () =>
            k.say(T.gentleCEnd, {
              mood: "curious",
              then: () => {
                sfx.pickUp();
                setUsed(before);
                setReplay(false);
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
  // "Noch ein Beispiel": the kit's MoreExamples without its "▶" (text freeze), locked during a show (O5). It is a
  // choice beside the practice bar, never the next move: inside a `.pl-practice` wrapper the show-me hand does not
  // take it for the only big button. After the bar, so the hand's «Nochmal» rule (guide.tsx 4b) finds the bar first.
  const moreBtn = (onClick: () => void) => (
    <span className="pl-practice">
      <MoreExamples line={T.moreBtn} arrow={false} onClick={onClick} />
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
        <FractionsExample key={s.visit} ex={ex} back={<BackPill onClick={back} />}>
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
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
        <BackPill onClick={back} />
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
          <CutBoard key={s.visit} cuts={cutsA} spots={cutsA.length ? [] : ["side", "mid"]} knives={cutsA.length ? 0 : 1} onPlace={place} people={["papa"]} ghost={ghost} />
        )}
        {step === "quarters" && (
          <CutBoard
            key={s.visit}
            cuts={cutsB}
            spots={(["side", "mid", "across"] as const).filter((sp) => !(sp === "mid" && cutsB.includes("v")) && !(sp === "across" && cutsB.includes("h")) && cutsB.length < 2)}
            knives={2 - cutsB.length}
            onPlace={place}
            people={["papa", "mama", "babaanne"]}
            ghost={ghost}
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
        {step === "intro" && <StartButton onClick={start} />}
        {((step === "halves" && cutsA.length === 0) || (step === "quarters" && cutsB.length === 0)) && (
          <>
            <BigButton tone="sun" onClick={showCut} disabled={ghost.length > 0}>
              <Txt line={T.showBtn} />
            </BigButton>
            <Hint line={T.doCut} silent />
          </>
        )}
        {step === "quarters" && cutsB.length === 1 && <Hint line={T.doCut2} silent />}
        {step === "decide" && !fixed && used.length === 0 && <Hint line={T.doLay} silent />}
        {step === "decide" && !fixed && used.length > 0 && (
          <>
            <JudgeButtons
              choices={[
                { id: "half", line: T.pickHalf },
                { id: "quarter", line: T.pickQuarter },
              ]}
              onPick={decide}
            />
            <Hint line={T.doPick} silent />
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
            right="a"
          />
        )}
        {step === "equal" && used.length < 2 && <Hint line={T.doLay} silent />}
        {step === "idea" && (
          <>
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
          </>
        )}
      </Actions>
      <style href="ki-tty-fractions" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
