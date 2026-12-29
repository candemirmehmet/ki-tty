import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, BackArrow, Hint, MoreExamples, NumberChoices, PracticeBar, PractiseButton, Scene, celebrate, shuffle, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { Practice, StepDef } from "../../kit/index.ts";
import { ClaimBoard, IdeaPics, IntroBoard, StraightBoard, WhyBoard, parFence } from "./boards.tsx";
import { CornerBoard } from "./corner.tsx";
import { CutBoard } from "./cut.tsx";
import { EXAMPLES, ExampleBoard } from "./examples.tsx";
import type { CutLine } from "./geom.ts";
import { COLS, Column, LEAN, NextButton, PITCH, RefBed, SLANT, SlantedBedLook, Top } from "./parts.tsx";
import { PRACTICE } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round, roundPlanner } from "./practice.tsx";
import type { RoundInfo } from "./practice.tsx";
import { T } from "./text.ts";

/** Steps in story order: the title, the straight bed, KI-tty's claim and the slow count, Opa's scissors, the lean
 * with a prediction, judge and WHY, the corner bed, the idea with three examples, practice. */
type Step = "intro" | "straight" | "claim" | "cut" | "lean" | "why" | "corner" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "straight", kind: "show", line: T.straight, help: T.helpStraight },
  { id: "claim", kind: "show", mood: "proud", help: T.helpCount }, // onEnter: the claim, then Opa's check
  { id: "cut", kind: "show", line: T.cutOffer, help: T.helpCut },
  // The lean prediction has no right answer (the count shows who was right), so it stays show.
  { id: "lean", kind: "show", line: T.lean, mood: "curious", help: T.helpLean },
  // why even though the verdict opens it: the step is built around the WhyChooser (Task 8 kind rule).
  { id: "why", kind: "why", line: T.judgeAsk, mood: "curious", help: T.helpJudge },
  { id: "corner", kind: "show", line: T.corner, help: T.helpCorner },
  { id: "idea", kind: "examples", mood: "proud", help: T.helpIdea }, // onEnter: the idea and what it is good for
  { id: "practice", kind: "practice" }, // every round says its own line and help
];

// The cut step: straight up through the top-left corner (leftmost), a slanted line, one as slanted as the fence.
const CUT_LINES: readonly CutLine[] = [
  { id: "v", bx: 2, tx: 2, straight: true },
  { id: "w1", bx: 3, tx: 4, straight: false },
  { id: "w2", bx: 4, tx: 6, straight: false },
];
// The lean step: here the straight line is the rightmost, from the bottom-right corner.
const LEAN_LINES: readonly CutLine[] = [
  { id: "w", bx: 1, tx: 4, straight: false },
  { id: "v", bx: 5, tx: 5, straight: true },
];
// The 15 sits smallest, middle or largest, chosen on every visit.
const LEAN_SETS = [
  [15, 18, 27],
  [12, 15, 27],
  [9, 12, 15],
] as const;
const CORNER_SETS = [
  [12, 18, 24],
  [8, 12, 24],
  [8, 10, 12],
] as const;

function Screen({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <>
      <Scene>{children}</Scene>
      <Actions compact>{actions}</Actions>
      <SlantedBedLook />
    </>
  );
}

function CutStep({ onNext }: { onNext: () => void }) {
  return (
    <CutBoard
      scope="slanted-bed-cut"
      bed={SLANT}
      cols={COLS}
      rows={3}
      pitch={PITCH}
      lines={CUT_LINES}
      slide={5}
      fence={parFence(2, 3)}
      topLeft={<RefBed />}
      chooseHelp={T.helpCut}
      wrongLine={(l) => (l.tx - l.bx === 2 ? T.sameShape : T.slantedAgain)}
      rightLine={T.rect}
      countRows={{ onDone: () => ({ line: T.cutDone, mood: "thinking" }) }}
      extra={{ below: <NextButton onClick={onNext} />, hint: T.hintNext, help: T.helpDone }}
    />
  );
}

function LeanStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [options] = useState(() => [...shuffle(LEAN_SETS)[0]]);
  const [pick, setPick] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const choose = (n: number) => {
    k.cut();
    setPick(n);
    k.say(T.predicted);
  };
  // After the pick her prediction stays in view, disabled, while she cuts and counts.
  const shown = <NumberChoices options={options} picked={pick} disabled onPick={choose} />;
  const extra =
    pick === null
      ? { below: <NumberChoices options={options} picked={pick} onPick={choose} />, hint: T.hintPick, help: T.helpLean }
      : { below: done ? <NextButton onClick={onNext} /> : shown, keep: shown, hint: T.hintNext, help: T.helpDone };
  return (
    <CutBoard
      scope="slanted-bed-lean"
      bed={LEAN}
      morphFrom={SLANT}
      cols={COLS}
      rows={3}
      pitch={PITCH}
      lines={LEAN_LINES}
      slide={5}
      fence={parFence(4, 3)}
      topLeft={<RefBed />}
      armed={pick !== null}
      chooseHelp={T.helpCut}
      wrongLine={() => T.slantedAgain}
      rightLine={T.rect}
      countRows={{
        onDone: () => {
          setDone(true);
          return { line: pick === 15 ? T.leanRight : T.leanOther, mood: "happy" };
        },
      }}
      extra={extra}
    />
  );
}

function CornerStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [options] = useState(() => [...shuffle(CORNER_SETS)[0]]);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(false);
  const choose = (n: number) => {
    k.cut();
    setPick(n);
    if (n === 12) {
      setRight(true);
      k.say(T.halfRight, { mood: "proud" });
      celebrate(k, "task");
      return;
    }
    const line = n === 24 ? T.wFull : n === 18 ? T.wRowLess : n === 8 ? T.wWhole : T.wSides;
    k.react("wrongPick");
    k.say(line);
    k.say(T.pickAgain, { queue: true });
  };
  return (
    <CornerBoard
      scope="slanted-bed-corner"
      a={6}
      d={4}
      orient="bl"
      chooseHelp={T.helpCorner}
      fitLine={T.copyFits}
      countRows={{ onDone: () => ({ line: T.askHalf }) }}
      extra={
        right
          ? { below: <NextButton onClick={onNext} />, hint: T.hintNext, help: T.helpDone }
          : { below: <NumberChoices options={options} picked={pick} onPick={choose} />, hint: T.hintPick, help: T.helpHalf }
      }
    />
  );
}

export function SlantedBedStory() {
  const k = useKitty();
  const practice = usePractice(PRACTICE);
  const [plan] = useState(roundPlanner);
  const [info, setInfo] = useState<RoundInfo | null>(null);
  const [doneRound, setDoneRound] = useState(-1);
  const [exIdx, setExIdx] = useState<number | null>(null);

  // Every new round (entering practice, Nochmal, Steiler) first decides its kind and the places of the answers.
  const rounds: Practice<K> = {
    ...practice,
    next: (band) => {
      setInfo(plan(band ?? practice.band));
      practice.next(band);
    },
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") k.say(T.claim, { mood: "proud", then: () => k.say(T.opaCheck) });
      if (id === "idea") {
        setExIdx(null);
        k.say(T.idea, { mood: "proud" });
        k.say(T.useful, { queue: true });
      }
      if (id === "practice") rounds.next();
    },
  });
  const next = () => s.next();

  switch (s.step) {
    case "intro":
      return (
        <Screen>
          <IntroBoard key={s.visit} onStart={next} />
        </Screen>
      );
    case "straight":
      return (
        <Screen>
          <StraightBoard key={s.visit} onNext={next} />
        </Screen>
      );
    case "claim":
      return (
        <Screen>
          <ClaimBoard key={s.visit} onAsk={next} />
        </Screen>
      );
    case "cut":
      return (
        <Screen>
          <CutStep key={s.visit} onNext={next} />
        </Screen>
      );
    case "lean":
      return (
        <Screen>
          <LeanStep key={s.visit} onNext={next} />
        </Screen>
      );
    case "why":
      return (
        <Screen>
          <WhyBoard key={s.visit} onNext={next} />
        </Screen>
      );
    case "corner":
      return (
        <Screen>
          <CornerStep key={s.visit} onNext={next} />
        </Screen>
      );
    case "idea": {
      const more = exIdx === null || exIdx < EXAMPLES.length - 1;
      return (
        <Screen
          actions={
            <>
              {exIdx !== null && (
                <BackArrow
                  label={T.backIdea}
                  onClick={() => {
                    k.cut();
                    setExIdx(null);
                  }}
                />
              )}
              {more && (
                <MoreExamples
                  line={T.exMore}
                  onClick={() => {
                    k.cut();
                    setExIdx(exIdx === null ? 0 : exIdx + 1);
                  }}
                />
              )}
              <PractiseButton onClick={() => s.go("practice")} />
            </>
          }
        >
          {exIdx === null ? (
            <Column top={<Top people={["dede"]} />} board={<IdeaPics />} hint={<Hint key={`idea-${s.visit}`} line={T.hintIdea} />} />
          ) : (
            <ExampleBoard key={`${s.visit}:${exIdx}`} index={exIdx} />
          )}
        </Screen>
      );
    }
    case "practice":
      return (
        <Screen actions={<PracticeBar practice={rounds} back={{ label: T.backIdea, onClick: () => s.go("idea") }} guide={doneRound === practice.round} />}>
          {practice.nums && info && <Round key={practice.round} round={practice.round} draw={practice.nums} info={info} onDone={() => setDoneRound(practice.round)} />}
        </Screen>
      );
  }
}
