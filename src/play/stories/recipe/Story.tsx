import { useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  Card as Panel,
  Hint,
  JudgeButtons,
  MathCard,
  MoreExamples,
  PracticeBar,
  PractiseButton,
  SHOW_BEAT,
  SameOrDifferent,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  shuffle,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, StepDef } from "../../kit/index.ts";
import { Board, Kitchen, LOOK, simulate, useRunner } from "./Board.tsx";
import type { Card, Layer } from "./Board.tsx";
import { handTarget, stepLines } from "./coach.ts";
import { practiceSpec } from "./draws.ts";
import { OMA_TEA, PRACTICE_ROUTINES, SANDWICH, SNOW, SandwichSvg } from "./routines.tsx";
import { RecipeExample, RecipeRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "claim" | "why" | "swap" | "idea" | "more" | "practice";
/** What happens inside a step: building or running the cards, KI-tty's test, the swap, which extra example. */
type Sub = "edit" | "show" | "run" | "ask" | "demo" | "fixed" | "swap" | "swapGo" | "swapRun" | "compare" | "tea" | "snow";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpStart },
  { id: "build", kind: "show", line: T.scene1, help: T.helpBuild },
  { id: "claim", kind: "decide", help: T.helpClaim },
  { id: "why", kind: "why", help: T.helpWhy }, // the WhyChooser says the prompt itself
  { id: "swap", kind: "show", line: T.swapIntro, help: T.helpSwap },
  { id: "idea", kind: "show", help: T.helpNext },
  { id: "more", kind: "examples" }, // each example says its own opening
  { id: "practice", kind: "practice" }, // each round says its own opening
];

const START: Record<Step, Sub> = {
  intro: "edit",
  build: "edit",
  claim: "ask",
  why: "ask",
  swap: "swap",
  idea: "compare",
  more: "tea",
  practice: "edit",
};

const CARDS: readonly Card[] = SANDWICH.steps.map((s) => ({ id: s.id, step: s }));
const byIds = (ids: readonly (string | null)[]) => ids.map((id) => CARDS.find((c) => c.id === id));
const EMPTY: readonly (string | null)[] = CARDS.map(() => null);
const swapPair = (ids: readonly (string | null)[]) => ids.map((s) => (s === "cheese" ? "tomato" : s === "tomato" ? "cheese" : s));

interface Good {
  readonly slots: readonly (string | null)[];
  readonly layers: readonly Layer[];
}
/** The sandwich in step order: what a later step starts from when she jumps there. */
const CORRECT = CARDS.map((c) => c.id);
const GOOD: Good = { slots: CORRECT, layers: simulate(SANDWICH, byIds(CORRECT)).final };

export const PRACTICE = practiceSpec(PRACTICE_ROUTINES.length);

export function RecipeStory() {
  const k = useKitty();
  const runner = useRunner();
  const practice = usePractice(PRACTICE);
  const [sub, setSub] = useState<Sub>("edit");
  const [tray] = useState(() => shuffle(CARDS));
  const [slots, setSlots] = useState<readonly (string | null)[]>(EMPTY);
  const [good, setGood] = useState<Good | null>(null);
  const [practiceFrom, setPracticeFrom] = useState<Step>("more");
  // A run failed and the row has not been full since: the hand helps her take cards back until it is.
  const [failed, setFailed] = useState(false);
  // Her show: KI-tty lays the first card, turns the row round, or the robot runs the cards.
  useWatch(sub === "show" || sub === "demo" || runner.running);

  const sayIdea = () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const g = good ?? GOOD;
      setSub(START[id]);
      setFailed(false);
      k.setHat(null);
      if (id === "intro" || id === "build") {
        setSlots(EMPTY);
        runner.show([]);
        if (id === "intro") setGood(null);
        return;
      }
      setGood(g);
      if (id === "idea") {
        const sw = swapPair(g.slots);
        setSlots(sw);
        runner.show(simulate(SANDWICH, byIds(sw)).final);
        sayIdea();
        return;
      }
      setSlots(g.slots);
      runner.show(g.layers);
      if (id === "claim") k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
      if (id === "practice") practice.next();
    },
  });

  const start = () => {
    sfx.meow();
    s.go("build");
  };

  const place = (cardId: string, slot: number): boolean => {
    if (s.step !== "build" || sub !== "edit" || slot >= slots.length || slots.includes(cardId)) return false;
    if (slots[slot]) {
      k.say(T.slotTaken, { mood: "curious" });
      return false;
    }
    const next = slots.map((x, i) => (i === slot ? cardId : x));
    setSlots(next);
    if (next.every((x) => x !== null)) {
      setFailed(false);
      sfx.group();
      k.say(T.full, { mood: "happy" });
    }
    return true;
  };

  const takeBack = (slot: number) => {
    if (s.step !== "build" || sub !== "edit") return;
    sfx.whoosh();
    setSlots(slots.map((x, i) => (i === slot ? null : x)));
  };

  // KI-tty lays the first card herself, once she is asked: the plate on place 1.
  const showFirst = () => {
    setSub("show");
    k.say(T.showMe1, {
      mood: "proud",
      then: () =>
        k.later(SHOW_BEAT.beat, () => {
          setSlots(EMPTY.map((x, i) => (i === 0 ? "plate" : x)));
          sfx.place();
          setSub("edit");
          k.say(T.showMe2, { mood: "happy" });
        }),
    });
  };

  const go = () => {
    const sim = simulate(SANDWICH, byIds(slots));
    setSub("run");
    runner.run(sim, () => {
      if (!sim.success) {
        setSub("edit");
        setFailed(true);
        k.react("wrongPick");
        k.say(T.sandwichOops, { mood: "curious" });
        return;
      }
      setGood({ slots, layers: sim.final });
      celebrate(k, "task");
      k.say(T.sandwichDone, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("claim");
          setSub("ask");
          k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
        },
      });
    });
  };

  // KI-tty claims the order never matters. "Yes" gets the reversed run as a funny test.
  const decide = (agree: boolean) => {
    k.cut();
    const g = good ?? GOOD;
    if (agree) {
      setSub("demo");
      const reversed = [...g.slots].reverse();
      setSlots(reversed);
      sfx.whoosh();
      k.say(T.letsTry, {
        mood: "proud",
        then: () =>
          runner.run(simulate(SANDWICH, byIds(reversed)), () => {
            setSub("ask");
            // Her "yes" was the wrong pick; KI-tty's reversed run is what shows it.
            k.react("wrongPick");
            k.say(T.whatNow, { mood: "thinking", then: () => k.say(T.question, { mood: "curious" }) });
          }),
      });
      return;
    }
    // She caught KI-tty wrong (B18): KI-tty tumbles and drops a sandwich.
    k.react("tumble", { item: <SandwichSvg size={40} /> });
    setSub("fixed");
    setSlots(g.slots);
    runner.show(g.layers);
    k.say(T.fixedMe, {
      mood: "happy",
      then: () => {
        sfx.page();
        setSub("ask");
        s.to("why");
      },
    });
  };

  const replay = (ids: readonly string[], intro: Bi, end: Bi, pause: number) => {
    k.react("wrongPick");
    k.say(intro, {
      then: () => runner.run(simulate(SANDWICH, byIds(ids)), () => k.say(end, { mood: "curious" }), pause),
    });
  };

  const why = (id: string) => {
    k.cut();
    const g = good ?? GOOD;
    if (id === "a") {
      celebrate(k, "task");
      runner.show(g.layers);
      setSlots(g.slots);
      k.say(T.whyRight, {
        mood: "happy",
        then: () => {
          sfx.page();
          setSub("swap");
          s.to("swap");
          k.say(T.swapIntro, { mood: "curious" });
        },
      });
    } else if (id === "b") {
      // 1300: a slower replay of this order, one card at a time.
      replay(["butter", "bread"], T.gentleB, T.gentleBEnd, 1300);
    } else replay(["bread", "plate"], T.gentleC, T.gentleCEnd, SHOW_BEAT.beat);
  };

  const swap = () => {
    sfx.whoosh();
    setSlots(swapPair(slots));
    setSub("swapGo");
    k.say(T.swapped, { mood: "curious" });
  };

  const goSwap = () => {
    setSub("swapRun");
    runner.run(simulate(SANDWICH, byIds(slots)), () => {
      sfx.page();
      setSub("compare");
      k.say(T.compareAsk, { mood: "curious" });
    });
  };

  const compare = (choice: "same" | "different") => {
    k.cut();
    if (choice === "different") {
      k.react("wrongPick");
      k.say(T.compareGentle, { then: () => k.say(T.compareAsk, { mood: "curious" }) });
      return;
    }
    celebrate(k, "task");
    k.say(T.compareRight, {
      mood: "happy",
      then: () => {
        sfx.page();
        s.to("idea");
        sayIdea();
      },
    });
  };

  const toPractice = (from: Step) => {
    setPracticeFrom(from);
    s.go("practice");
  };

  // What to do now: the hint under the scene and KI-tty's help line follow the step and its part.
  const empty = slots.every((x) => x === null);
  const view = stepLines(s.step, sub, slots, failed);
  useHelp(view?.help ?? null);
  const move = s.step === "build" && sub === "edit" ? handTarget(SANDWICH, CARDS, slots, failed) : null;

  if (s.step === "practice") {
    const routine = practice.nums ? (PRACTICE_ROUTINES[practice.nums.r] ?? PRACTICE_ROUTINES[0]) : undefined;
    if (routine)
      return (
        <RecipeRound key={practice.round} routine={routine} steep={practice.band === "steep"}>
          {(done) => (
            <>
              <BackPill onClick={() => s.go(practiceFrom)} />
              <PracticeBar practice={practice} guide={done} />
            </>
          )}
        </RecipeRound>
      );
  }

  if (s.step === "more") {
    const snow = sub === "snow";
    return (
      <RecipeExample
        key={`${s.visit}-${snow ? "snow" : "tea"}`}
        routine={snow ? SNOW : OMA_TEA}
        wrong={snow ? ["jacket", "hat", "sweater"] : ["bag", "cup", "cookie", "pour"]}
      >
        {(done) => (
          <>
            {snow ? (
              <BackPill
                onClick={() => {
                  k.cut();
                  setSub("tea");
                }}
              />
            ) : (
              <BackPill onClick={() => s.go("idea")} />
            )}
            {/* Ways on, inside .pl-practice: on a part row the hand rings the tray, not «Jetzt üben» (kit guide rule 4). */}
            <span className="pl-practice">
              {!snow && (
                <MoreExamples
                  line={T.more}
                  onClick={() => {
                    k.cut();
                    sfx.page();
                    setSub("snow");
                  }}
                />
              )}
              <PractiseButton guide={done} onClick={() => toPractice("more")} />
            </span>
          </>
        )}
      </RecipeExample>
    );
  }

  const compareView = s.step === "swap" && sub === "compare";
  const onBoard = (s.step === "build" || s.step === "claim" || s.step === "why" || s.step === "swap") && !compareView;
  const g = good ?? GOOD;

  return (
    <>
      <Scene>
        {s.step === "intro" && (
          <TitleCard title={T.title}>
            <SandwichSvg size={150} />
          </TitleCard>
        )}

        {onBoard && (
          <Board
            routine={SANDWICH}
            cards={tray}
            slots={slots}
            locked={s.step !== "build"}
            showing={sub !== "edit"}
            active={runner.active}
            layers={runner.layers}
            onPlace={place}
            onTakeBack={takeBack}
            move={move}
            bare={s.step !== "build"}
          />
        )}

        {compareView && (
          <div className="rc-compare">
            <div className="rc-frame">
              <h3>
                <Txt line={T.before} />
              </h3>
              <Kitchen routine={SANDWICH} layers={g.layers} />
            </div>
            <div className="rc-frame">
              <h3>
                <Txt line={T.after} />
              </h3>
              <Kitchen routine={SANDWICH} layers={runner.layers} />
            </div>
          </div>
        )}

        {s.step === "idea" && (
          <div className="rc-done">
            <Kitchen routine={SANDWICH} layers={runner.layers} />
            <Panel className="rc-idea">
              <Txt line={T.ideaShort} />
            </Panel>
          </div>
        )}
      </Scene>
      <Actions>
        <div className="rc-col">
          {view && <Hint key={s.visit} line={view.hint} silent={!view.spoken} />}
          <div className="rc-row">
            {s.step === "intro" && <StartButton onClick={start} />}
            {s.step === "build" && sub === "edit" && empty && (
              <span className="rc-show" data-guide="tap">
                <BigButton tone="plain" onClick={showFirst}>
                  <Txt line={T.showBtn} />
                </BigButton>
              </span>
            )}
            {s.step === "build" && (
              <BigButton tone="sun" onClick={go} disabled={sub !== "edit" || slots.some((x) => x === null)}>
                <Txt line={T.go} /> ▶
              </BigButton>
            )}
            {/* Mounted through KI-tty's reversed run ("demo", her show locks it), so the order holds for the second ask. */}
            {s.step === "claim" && (sub === "ask" || sub === "demo") && (
              <div className="rc-sum">
                <MathCard>2 + 3 = 3 + 2</MathCard>
                <JudgeButtons
                  key={s.visit}
                  choices={[
                    { id: "yes", line: T.yes },
                    { id: "no", line: T.no },
                  ]}
                  onPick={(id) => decide(id === "yes")}
                />
              </div>
            )}
            {s.step === "why" && (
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
            {s.step === "swap" && sub === "swap" && (
              <BigButton tone="sun" onClick={swap}>
                <Txt line={T.swapBtn} />
              </BigButton>
            )}
            {s.step === "swap" && sub === "swapGo" && (
              <BigButton tone="sun" onClick={goSwap}>
                <Txt line={T.go} /> ▶
              </BigButton>
            )}
            {compareView && <SameOrDifferent onPick={compare} />}
            {s.step === "idea" && (
              <>
                <MoreExamples line={T.more} onClick={() => s.go("more")} />
                <PractiseButton onClick={() => toPractice("idea")} />
              </>
            )}
          </div>
        </div>
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
