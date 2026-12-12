// Divide and conquer: find KI-tty in 16 sheds, first one by one, then by halving with a fence.
import { useRef, useState } from "react";
import { Actions, BigButton, Hint, KIT, PracticeBar, Scene, TitleCard, Txt, sfx, useHelp, useKitty, useSteps } from "../../kit/index.ts";
import type { StepDef } from "../../kit/index.ts";
import { BookExample } from "./Book.tsx";
import { GuessExample } from "./Guess.tsx";
import { FenceSvg, LOOK, ShedSvg } from "./parts.tsx";
import { HalvesRound, useHalvesPractice } from "./Round.tsx";
import { Opa, ShedGame, ShedRow } from "./ShedGame.tsx";
import { Think } from "./Think.tsx";
import { T } from "./text.ts";

type Step = "intro" | "slow" | "game" | "decide" | "why" | "idea" | "examples" | "practice";

// In story order: the title, the two parts of the scene (one by one, then the fence), the decision, the why,
// the idea, the extra examples, practice. Steps without a line speak from their own screen when it mounts
// (the fence game, Think, the example, the round); WhyChooser asks "Warum?" itself.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "slow", line: T.slowStart },
  { id: "game" },
  { id: "decide", mood: "proud" },
  { id: "why", mood: "thinking" },
  { id: "idea", mood: "happy" },
  { id: "examples" },
  { id: "practice" },
];

const N = 16;
// Not among the first four from the left, and not in the middle, so every cut matters.
const HIDE = 11;
const SLOW_LINES = [T.empty1, T.empty2, T.giggle, T.slowLong] as const;
const SLOW_ALL = [1, 2, 3, 4] as const;
const EXAMPLES = ["book", "guess"] as const;

/** Where she opened the examples from, so "back" returns there and "forward" goes on from there. */
type ExFrom = "game" | "idea" | "practice";
type PracticeFrom = "idea" | "examples";
interface Pending {
  readonly exFrom?: ExFrom;
  readonly keepEx?: boolean;
  readonly practiceFrom?: PracticeFrom;
  readonly keepFrom?: boolean;
  readonly solved?: boolean;
}

export function HalvesStory() {
  const k = useKitty();
  const practice = useHalvesPractice();
  const [opened, setOpened] = useState<readonly number[]>([]);
  const [solved, setSolved] = useState(false);
  const [exIndex, setExIndex] = useState(0);
  const [exFrom, setExFrom] = useState<ExFrom>("idea");
  const [practiceFrom, setPracticeFrom] = useState<PracticeFrom>("examples");
  // What the button that starts the next step wants that step to know; read once in onEnter.
  const pending = useRef<Pending>({});

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const p = pending.current;
      pending.current = {};
      k.setHat(null);
      setOpened(id === "intro" || id === "slow" ? [] : SLOW_ALL);
      setSolved(id === "game" && p.solved === true);
      if (id === "examples") {
        if (p.exFrom) setExFrom(p.exFrom);
        else if (!p.keepEx) setExFrom("idea");
        if (!p.keepEx) setExIndex(0);
      }
      if (id === "practice") {
        if (p.practiceFrom) setPracticeFrom(p.practiceFrom);
        else if (!p.keepFrom) setPracticeFrom("examples");
        practice.next();
      }
    },
  });
  const slowDone = opened.length >= SLOW_LINES.length;
  useHelp(s.step === "slow" ? (slowDone ? T.helpSlowDone : T.helpSlow) : null);

  const goWith = (id: Step, p: Pending) => {
    pending.current = p;
    s.go(id);
  };

  const start = () => {
    k.cut();
    sfx.meow();
    sfx.page();
    s.to("slow");
    k.say(T.slowStart, { mood: "curious" });
  };

  const openSlow = (i: number) => {
    if (opened.includes(i) || opened.length >= SLOW_LINES.length) return;
    k.cut();
    sfx.clack();
    const next = [...opened, i];
    setOpened(next);
    if (next.length >= 3) k.react("hop");
    if (next.length === SLOW_LINES.length) k.later(300, () => sfx.group());
    k.say(SLOW_LINES[next.length - 1] ?? T.slowLong, {
      mood: next.length >= 3 ? "happy" : "curious",
    });
  };

  const look = (
    <style href="ki-tty-halves" precedence="default">
      {LOOK}
    </style>
  );

  // Practice: always a way back to where she came from, plus new numbers and steeper.
  if (s.step === "practice" && practice.nums) {
    const back =
      practiceFrom === "idea" ? (
        <BigButton tone="plain" onClick={() => s.go("idea")}>
          ◀ <Txt line={T.backToIdea} />
        </BigButton>
      ) : (
        <BigButton tone="plain" onClick={() => goWith("examples", { keepEx: true })}>
          ◀ <Txt line={T.backToExamples} />
        </BigButton>
      );
    return (
      <HalvesRound key={`${s.visit}-${practice.round}`} band={practice.band} nums={practice.nums} back={back} bar={<PracticeBar practice={practice} />} />
    );
  }

  // The two extra examples, one after the other; back goes to the one before, then to where she came from.
  if (s.step === "examples") {
    const shown = EXAMPLES[exIndex] ?? "book";
    const last = exIndex === EXAMPLES.length - 1;
    const toExample = (i: number) => {
      sfx.page();
      setExIndex(i);
    };
    const back =
      exIndex > 0 ? (
        <BigButton tone="plain" onClick={() => toExample(exIndex - 1)}>
          ◀ <Txt line={T.prevExample} />
        </BigButton>
      ) : exFrom === "game" ? (
        <BigButton tone="plain" onClick={() => goWith("game", { solved: true })}>
          ◀ <Txt line={T.backToGame} />
        </BigButton>
      ) : exFrom === "practice" ? (
        <BigButton tone="plain" onClick={() => goWith("practice", { keepFrom: true })}>
          ◀ <Txt line={T.backToPractice} />
        </BigButton>
      ) : (
        <BigButton tone="plain" onClick={() => s.go("idea")}>
          ◀ <Txt line={T.backToIdea} />
        </BigButton>
      );
    const menu = (
      <>
        {!last && (
          <BigButton tone="sun" onClick={() => toExample(exIndex + 1)}>
            <Txt line={T.moreBtn} /> ▶
          </BigButton>
        )}
        {exFrom === "game" ? (
          <BigButton tone="go" onClick={() => s.go("decide")}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <BigButton tone="go" onClick={() => goWith("practice", { practiceFrom: "examples" })}>
            <Txt line={T.toPractice} /> ▶
          </BigButton>
        )}
      </>
    );
    const after = last ? (exFrom === "game" ? T.goOn : T.letsPractice) : exFrom === "game" ? T.moreOrNext : T.moreOrPractice;
    const key = `${shown}-${s.visit}`;
    return shown === "book" ? (
      <BookExample key={key} back={back} menu={menu} after={after} />
    ) : (
      <GuessExample key={key} back={back} menu={menu} after={after} />
    );
  }

  if (s.step === "game") {
    return (
      <ShedGame
        key={s.visit}
        n={N}
        at={HIDE}
        intro={T.fenceIntro}
        demo
        doneHint={T.menuHint}
        doneHelp={T.helpMenu}
        afterLine={T.moreOrNext}
        solved={solved}
        after={
          <>
            <BigButton tone="plain" onClick={() => goWith("examples", { exFrom: "game" })}>
              <Txt line={T.moreBtn} />
            </BigButton>
            <BigButton
              onClick={() => {
                k.cut();
                sfx.page();
                s.to("decide");
              }}
            >
              <Txt line={KIT.next} /> ▶
            </BigButton>
          </>
        }
      />
    );
  }

  if (s.step === "decide" || s.step === "why" || s.step === "idea") {
    return (
      <Think
        key={`think-${s.visit}`}
        stage={s.step}
        onDecided={() => {
          sfx.page();
          s.to("why");
        }}
        onRight={() => s.to("idea")}
        actions={
          <>
            <BigButton tone="plain" onClick={() => goWith("examples", { exFrom: "idea" })}>
              <Txt line={T.moreBtn} />
            </BigButton>
            <BigButton tone="go" onClick={() => goWith("practice", { practiceFrom: "idea" })}>
              <Txt line={T.toPractice} /> ▶
            </BigButton>
          </>
        }
      />
    );
  }

  return (
    <>
      <Scene>
        {s.step === "intro" && (
          <TitleCard title={T.title}>
            <ShedSvg w={60} />
            <FenceSvg h={70} />
            <ShedSvg w={60} state="found" />
          </TitleCard>
        )}
        {s.step === "slow" && (
          <div className="hv-board">
            <div className="hv-top">
              <Opa />
            </div>
            <ShedRow n={N} span={{ lo: 1, hi: N }} opened={opened} next={slowDone ? null : opened.length + 1} onOpen={openSlow} onStray={() => k.say(T.strayShed, { mood: "curious" })} />
          </div>
        )}
      </Scene>
      <Actions>
        {s.step === "intro" && (
          <BigButton onClick={start}>
            <Txt line={KIT.start} /> ▶
          </BigButton>
        )}
        {s.step === "slow" && !slowDone && <Hint line={T.slowHint} />}
        {s.step === "slow" && slowDone && <Hint line={T.slowDoneHint} />}
        {s.step === "slow" && slowDone && (
          <BigButton
            tone="sun"
            onClick={() => {
              k.cut();
              sfx.page();
              s.to("game");
            }}
          >
            <Txt line={T.cleverBtn} />
          </BigButton>
        )}
      </Actions>
      {look}
    </>
  );
}
