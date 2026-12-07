import { useState } from "react";
import {
  Actions,
  BigButton,
  Card as Panel,
  Hint,
  KIT,
  MathCard,
  SameOrDifferent,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  shuffle,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Bi, PracticeSpec, StepDef } from "../../kit/index.ts";
import { Board, Kitchen, LOOK, NavBtn, RecipeBar, simulate, useRunner } from "./Board.tsx";
import type { Card, Layer } from "./Board.tsx";
import { OMA_TEA, PRACTICE_ROUTINES, SANDWICH, SNOW, SandwichSvg } from "./routines.tsx";
import { RecipeExample, RecipeRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "claim" | "why" | "swap" | "idea" | "more" | "practice";
/** What happens inside a step: building or running the cards, KI-tty's test, the swap, which extra example. */
type Sub = "edit" | "run" | "ask" | "demo" | "fixed" | "swap" | "swapGo" | "swapRun" | "compare" | "tea" | "snow";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "build", line: T.scene1 },
  { id: "claim" },
  { id: "why" }, // the WhyChooser says the prompt itself
  { id: "swap", line: T.swapIntro },
  { id: "idea" },
  { id: "more" }, // each example says its own opening
  { id: "practice" }, // each round says its own opening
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

// One number: which practice routine. The kit never draws the same one twice in a row.
export const PRACTICE: PracticeSpec<"r"> = {
  normal: { r: [0, PRACTICE_ROUTINES.length - 1] },
  steep: { r: [0, PRACTICE_ROUTINES.length - 1] },
};

export function RecipeStory() {
  const k = useKitty();
  const runner = useRunner();
  const practice = usePractice(PRACTICE);
  const [sub, setSub] = useState<Sub>("edit");
  const [tray] = useState(() => shuffle(CARDS));
  const [slots, setSlots] = useState<readonly (string | null)[]>(EMPTY);
  const [good, setGood] = useState<Good | null>(null);
  const [practiceFrom, setPracticeFrom] = useState<Step>("more");

  const sayIdea = () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const g = good ?? GOOD;
      setSub(START[id]);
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

  const go = () => {
    const sim = simulate(SANDWICH, byIds(slots));
    setSub("run");
    runner.run(sim, () => {
      if (!sim.success) {
        setSub("edit");
        sfx.lookAgain();
        k.say(T.sandwichOops, { mood: "curious" });
        return;
      }
      setGood({ slots, layers: sim.final });
      sfx.done();
      k.react("cheer");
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
            sfx.lookAgain();
            k.say(T.whatNow, { mood: "thinking", then: () => k.say(T.question, { mood: "curious" }) });
          }),
      });
      return;
    }
    sfx.group();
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
    sfx.lookAgain();
    k.setMood("confused");
    k.say(intro, {
      then: () => runner.run(simulate(SANDWICH, byIds(ids)), () => k.say(end, { mood: "curious" }), pause),
    });
  };

  const why = (id: string) => {
    const g = good ?? GOOD;
    if (id === "a") {
      k.react("cheer");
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
    } else if (id === "b") replay(["butter", "bread"], T.gentleB, T.gentleBEnd, 1300);
    else replay(["bread", "plate"], T.gentleC, T.gentleCEnd, 600);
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
    if (choice === "different") {
      sfx.lookAgain();
      k.setMood("thinking");
      k.say(T.compareGentle, { then: () => k.say(T.compareAsk, { mood: "curious" }) });
      return;
    }
    sfx.done();
    k.react("cheer");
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

  if (s.step === "practice") {
    const routine = practice.nums ? (PRACTICE_ROUTINES[practice.nums.r] ?? PRACTICE_ROUTINES[0]) : undefined;
    if (routine)
      return (
        <RecipeRound key={practice.round} routine={routine} steep={practice.band === "steep"}>
          <NavBtn back line={KIT.back} onClick={() => s.go(practiceFrom)} />
          <RecipeBar practice={practice} />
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
        {snow ? (
          <NavBtn
            back
            line={KIT.back}
            onClick={() => {
              sfx.page();
              setSub("tea");
            }}
          />
        ) : (
          <NavBtn back line={KIT.back} onClick={() => s.go("idea")} />
        )}
        {!snow && (
          <NavBtn
            line={T.more}
            onClick={() => {
              sfx.page();
              setSub("snow");
            }}
          />
        )}
        <NavBtn line={T.toPractice} onClick={() => toPractice("more")} />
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
            locked={s.step !== "build" || sub !== "edit"}
            active={runner.active}
            layers={runner.layers}
            onPlace={place}
            onTakeBack={takeBack}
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
        {s.step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {s.step === "build" && (
          <div className="rc-row">
            <Hint key={s.visit} line={T.doBuild} />
            <BigButton tone="sun" onClick={go} disabled={sub !== "edit" || slots.some((x) => x === null)}>
              <Txt line={T.go} /> ▶
            </BigButton>
          </div>
        )}
        {s.step === "claim" && sub === "ask" && (
          <div className="rc-sum">
            <MathCard>2 + 3 = 3 + 2</MathCard>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.yes} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.no} />
            </BigButton>
          </div>
        )}
        {s.step === "why" && (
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
          <div className="rc-row">
            <NavBtn line={T.more} onClick={() => s.go("more")} />
            <NavBtn line={T.toPractice} onClick={() => toPractice("idea")} />
          </div>
        )}
      </Actions>
      <style href="ki-tty-recipe" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
