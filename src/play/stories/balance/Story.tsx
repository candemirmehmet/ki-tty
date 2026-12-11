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
  shuffle,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { BalanceBoard } from "./Board.tsx";
import { EqTrail, LOOK, MAIN, NumberPick, Scale, ScaleIcon, StaticPan, eqOf } from "./parts.tsx";
import { BalanceRun, EXAMPLES, PRACTICE, cfgOf } from "./Run.tsx";
import type { PKey } from "./Run.tsx";
import { sayThen } from "./sayThen.ts";
import { T } from "./text.ts";

type Step = "intro" | "take" | "decide" | "why" | "idea" | "examples" | "practice";

// Title, the scale with her hands, KI-tty's 7 against what the scale says, why, the idea, examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "take", help: T.helpShow }, // scene, claim and task are said in onEnter; the board's useHelp follows each move
  { id: "decide", help: T.helpDecide },
  { id: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "idea", help: T.helpNext },
  { id: "examples", help: T.helpNext }, // the example says its own opening line
  { id: "practice", help: T.helpNext }, // the round says its own opening line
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
  const [options] = useState(() => shuffle([ANSWER, MAIN.ri, MAIN.ri + MAIN.li]));
  const [exSeq, setExSeq] = useState(0);
  const pendEx = useRef(0);
  const pendBand = useRef<Band | undefined>(undefined);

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
      if (id === "decide") k.say(T.decideAsk, { mood: "thinking" });
      if (id === "idea") sayIdea();
      if (id === "examples") {
        setExSeq(pendEx.current);
        pendEx.current = 0;
      }
      if (id === "practice") {
        practice.next(pendBand.current);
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

  const taken = () => {
    sfx.done();
    k.react("dance");
    sayThen(k, T.alone, { mood: "happy" }, () => {
      sfx.page();
      s.to("decide");
      k.say(T.decideAsk, { mood: "thinking" });
    });
  };

  const pick = (n: number) => {
    count.clear();
    if (n === ANSWER) {
      setFixed(true);
      sfx.done();
      k.react("hop");
      sayThen(k, T.fixedMe, { mood: "happy" }, () => {
        sfx.page();
        s.to("why");
      });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    k.say(n === MAIN.ri ? T.gentle7 : T.gentle10, {
      then: () => count.run("ans", ANSWER, { speak: true, then: () => k.say(T.counted(ANSWER), { mood: "curious", queue: true }) }),
    });
  };

  const why = (id: string) => {
    count.clear();
    setReplay(false);
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      k.say(T.gentleB, { then: () => count.run("ans", ANSWER, { speak: true, then: calmDown }) });
      return;
    }
    k.say(T.gentleC, {
      then: () => {
        setReplay(true);
        sfx.boing();
        k.react("tumble");
        k.say(T.gentleC2, {
          then: () =>
            k.later(700, () => {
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
      <BalanceBoard key={s.visit} cfg={MAIN} solved reveal={fixed} shown={count.shown("ans")}>
        {!fixed && (
          <>
            <Hint line={T.hintPick} />
            <NumberPick options={options} onPick={pick} />
          </>
        )}
      </BalanceBoard>
    );
  }

  if (step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length];
    if (ex) {
      return (
        <BalanceRun key={`${s.visit}-${ex.id}`} cfg={ex.cfg} intro={ex.intro} done={ex.done} teach={ex.teach} after={T.moreOrPractice}>
          {moreBtn(() => goExample(exSeq + 1))}
          <PracticeBar practice={practiceFrom} />
        </BalanceRun>
      );
    }
  }

  if (step === "practice" && practice.nums) {
    const cfg = cfgOf(practice.nums);
    return (
      <BalanceRun
        key={`${s.visit}-${practice.round}`}
        cfg={cfg}
        intro={T.pIntro(cfg.lb, cfg.li, cfg.rb, cfg.ri, cfg.fruit)}
        done={T.pRight(cfg.h)}
        after={T.pMore}
      >
        <PracticeBar practice={practice} />
        {moreBtn(() => goExample(0))}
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
            <Scale
              left={<StaticPan boxes={1} items={0} fruit={MAIN.fruit} value={ANSWER} />}
              right={<StaticPan boxes={0} items={replay ? LEFT_ONLY : ANSWER} fruit={MAIN.fruit} shown={count.shown("ans")} />}
              tilt={replay ? -1 : 0}
              label={k.t(T.scaleLabel(replay ? eqOf(1, 0, 0, LEFT_ONLY, -1) : eqOf(1, 0, 0, ANSWER)))}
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
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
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
