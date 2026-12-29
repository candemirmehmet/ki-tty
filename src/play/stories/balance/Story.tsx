import { useRef, useState } from "react";
import {
  BalanceScale,
  Actions,
  BigButton,
  Hint,
  KIT,
  MathCard,
  NumberChoices,
  Person,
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
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { BalanceBoard } from "./Board.tsx";
import { MAIN, NO_ROUNDS, PRACTICE, cfgOf, firstRiddle, isRiddleRound, mainOptions, mainWrongLine, withRound } from "./draws.ts";
import type { PKey, RoundKinds } from "./draws.ts";
import { EqTrail, LOOK, ScaleIcon, StaticPan, eqOf } from "./parts.tsx";
import { Riddle } from "./Riddle.tsx";
import { BalanceRun, EXAMPLES } from "./Run.tsx";
import { T } from "./text.ts";

type Step = "intro" | "take" | "decide" | "why" | "idea" | "examples" | "practice";

// Title, the scale with her hands, KI-tty's 7 against what the scale says, why, the idea, examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "take", kind: "show", help: T.helpShow }, // scene, claim and task are said in onEnter; the board's useHelp follows each move
  { id: "decide", kind: "decide", help: T.helpDecide },
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  // no kind: PracticeBar stays here under FT47 (helpNext text.ts:160-162, moreOrPractice text.ts:217-219)
  { id: "idea", help: T.helpNext },
  // no kind: PracticeBar stays here under FT47 (helpNext text.ts:160-162, moreOrPractice text.ts:217-219)
  { id: "examples", help: T.helpNext }, // the example says its own opening line
  { id: "practice", kind: "practice", help: T.helpNext }, // the round says its own opening line
];

const ANSWER = MAIN.h;
const LEFT_ONLY = MAIN.ri; // what the right pan holds if apples go from the left pan only

export function BalanceStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [fixed, setFixed] = useState(false);
  const [replay, setReplay] = useState(false);
  // Her show: the scale tips back the way it would (the WHY help for c).
  useWatch(replay);
  // Drawn by the handler that opens the question (onEnter or taken), so every visit of the step moves the 4.
  const [options, setOptions] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const openDecide = () => {
    setOptions(mainOptions());
    setPicked(null);
  };
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | undefined>(undefined);
  // Whether each practice round is a riddle, drawn by the handler that starts the round; render only reads it.
  // The first round after she comes into practice is a scale.
  const [rounds, setRounds] = useState<RoundKinds>(NO_ROUNDS);
  // practice.next numbers rounds 1, 2, 3 ...; every call goes through nextRound, so this count is the new round.
  const drawn = useRef(0);
  // The practice round that is over: the show-me hand points at "Nochmal" (B13).
  const [doneRound, setDoneRound] = useState(-1);
  const nextRound = (band: Band | undefined, fresh: boolean) => {
    const round = ++drawn.current;
    const riddle = isRiddleRound(fresh ? 0 : 1);
    setRounds((r) => withRound(r, round, riddle, fresh));
    practice.next(band);
  };
  const practiceRound: Practice<PKey> = { ...practice, next: (band) => nextRound(band, false) };

  const sayIdea = () =>
    k.say(T.idea, {
      mood: "proud",
      then: () => k.say(T.useful, { then: () => k.say(T.steps, { then: () => k.say(T.moreOrPractice) }) }),
    });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setFixed(false);
      setReplay(false);
      k.setHat(null);
      if (id === "take") {
        k.say(T.scene, {
          then: () => {
            k.react("hop");
            k.say(T.claim, { mood: "proud", then: () => k.say(T.tryIt, { mood: "thinking" }) });
          },
        });
      }
      if (id === "decide") {
        openDecide();
        k.say(T.decideAsk, { mood: "thinking" });
      }
      if (id === "idea") sayIdea();
      if (id === "examples") {
        setExSeq(pendEx.current);
        pendEx.current = 0;
      }
      if (id === "practice") {
        nextRound(pendBand.current, true);
        pendBand.current = undefined;
      }
    },
  });

  const goExample = (seq: number) => {
    pendEx.current = seq;
    s.go("examples");
  };
  const practiceFrom: Practice<PKey> = {
    ...practice,
    next: (band) => {
      pendBand.current = band;
      s.go("practice");
    },
  };
  // One of several ways on: inside .pl-practice the show-me hand does not take it for the only big button.
  // Hand-made without the ▶ that MoreExamples adds: its label stays (FT47).
  const moreBtn = (onClick: () => void) => (
    <span className="pl-practice">
      <BigButton tone="plain" onClick={onClick}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </span>
  );

  const start = () => {
    sfx.meow();
    s.go("take");
  };

  // The way on waits for the line in its `then`: the kit always ends a `then` (B5), and nothing on the finished board
  // says a new line before it.
  const taken = () => {
    celebrate(k, "step");
    k.react("dance");
    k.say(T.alone, {
      mood: "happy",
      then: () => {
        sfx.page();
        openDecide();
        s.to("decide");
        k.say(T.decideAsk, { mood: "thinking" });
      },
    });
  };

  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    if (n === ANSWER) {
      setFixed(true);
      celebrate(k, "step");
      k.react("hop");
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
    k.say(T[mainWrongLine(n)], {
      then: () => count.run("ans", ANSWER, { speak: true, then: () => k.say(T.counted, { mood: "curious", queue: true }) }),
    });
  };

  const why = (id: string) => {
    k.cut();
    setReplay(false);
    if (id === "a") {
      celebrate(k, "task");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    k.react("wrongPick");
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      k.say(T.gentleB, { then: () => count.run("ans", ANSWER, { speak: true, then: calmDown }) });
      return;
    }
    k.say(T.gentleC, {
      then: () => {
        setReplay(true);
        sfx.boing();
        k.say(T.gentleC2, {
          then: () =>
            k.later(SHOW_BEAT.beat, () => {
              setReplay(false);
              sfx.place();
              calmDown();
            }),
        });
      },
    });
  };

  const step = s.step;

  if (step === "take") return <BalanceBoard key={s.visit} cfg={MAIN} reveal={false} teach onDone={taken} />;

  if (step === "decide") {
    return (
      <BalanceBoard key={s.visit} cfg={MAIN} solved reveal={fixed} shown={count.shown("ans")} compact>
        {!fixed && (
          <>
            <NumberChoices options={options} onPick={pick} picked={picked} />
            <Hint line={T.hintPick} />
          </>
        )}
      </BalanceBoard>
    );
  }

  if (step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length];
    if (ex) {
      return (
        <BalanceRun
          key={`${s.visit}-${ex.id}`}
          cfg={ex.cfg}
          intro={ex.intro}
          done={ex.done}
          teach={ex.teach}
          after={T.moreOrPractice}
          whenOver={moreBtn(() => goExample(exSeq + 1))}
        >
          <PracticeBar practice={practiceFrom} />
        </BalanceRun>
      );
    }
  }

  if (step === "practice" && practice.nums && rounds.riddle.get(practice.round) === true) {
    return (
      <Riddle
        key={`${s.visit}-${practice.round}`}
        first={firstRiddle(rounds, practice.round)}
        after={T.pMore}
        bar={<PracticeBar practice={practiceRound} back={{ label: KIT.back, onClick: () => s.go("idea") }} guide={doneRound === practice.round} />}
        whenOver={moreBtn(() => goExample(0))}
        onOver={() => setDoneRound(practice.round)}
      />
    );
  }

  if (step === "practice" && practice.nums) {
    const cfg = cfgOf(practice.nums);
    return (
      <BalanceRun
        key={`${s.visit}-${practice.round}`}
        cfg={cfg}
        intro={T.pIntro}
        done={T.pRight}
        after={T.pMore}
        whenOver={moreBtn(() => goExample(0))}
        refocus={practice.round !== rounds.entry}
        onOver={() => setDoneRound(practice.round)}
      >
        <PracticeBar practice={practiceRound} back={{ label: KIT.back, onClick: () => s.go("idea") }} guide={doneRound === practice.round} />
      </BalanceRun>
    );
  }

  const first = eqOf(MAIN.lb, MAIN.li, MAIN.rb, MAIN.ri);
  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <ScaleIcon size={150} />
          </TitleCard>
        )}

        {step === "why" && (
          <div className="bl-wrap">
            <BalanceScale
              className="bl-scale"
              left={<StaticPan boxes={1} items={0} fruit={MAIN.fruit} value={ANSWER} />}
              right={<StaticPan boxes={0} items={replay ? LEFT_ONLY : ANSWER} fruit={MAIN.fruit} shown={count.shown("ans")} />}
              tilt={replay ? -1 : 0}
              label={T.scaleLabel(replay ? eqOf(1, 0, 0, LEFT_ONLY, -1) : eqOf(1, 0, 0, ANSWER))}
            />
            <div className="bl-side">
              <EqTrail eqs={[first, replay ? eqOf(1, 0, 0, LEFT_ONLY, -1) : eqOf(1, 0, 0, ANSWER)]} />
            </div>
          </div>
        )}

        {step === "idea" && (
          <div className="bl-idea">
            <Person who="babaanne" size={90} />
            <div className="bl-cards">
              <MathCard delay={0.2}>? + 3 = 7</MathCard>
              <MathCard delay={0.8}>? + 3 − 3 = 7 − 3</MathCard>
              <MathCard delay={1.4}>? = 4</MathCard>
            </div>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <StartButton onClick={start} />}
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
        {step === "why" && <Hint line={T.hintWhy} silent />}
        {step === "idea" && (
          <>
            {moreBtn(() => goExample(0))}
            <PracticeBar practice={practiceFrom} />
            <Hint line={T.hintNext} silent />
          </>
        )}
      </Actions>
      <style href="ki-tty-balance" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
