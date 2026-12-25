import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Actions,
  AppleSvg,
  BasketSvg,
  BigButton,
  Card,
  CountBadge,
  Hint,
  KIT,
  MathCard,
  MoreExamples,
  Person,
  PickPlace,
  Piece,
  Pile,
  PlateSvg,
  PracticeBar,
  PractiseButton,
  SameOrDifferent,
  Scene,
  Spot,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Counting, Practice, StepDef } from "../../kit/index.ts";
import { ArrowSvg, GhostApple, GhostGuetzli, GuetzliHole, GuetzliSvg, HoleSvg, Thermo } from "./art.tsx";
import { BigAway } from "./Big.tsx";
import type { BigNums } from "./Big.tsx";
import { PRACTICE } from "./draws.ts";
import type { PKey } from "./draws.ts";
import { Example } from "./Example.tsx";
import type { ExDef } from "./Example.tsx";
import { BIG_LOOK, LOOK, SPRING } from "./look.ts";
import { AwayRound } from "./Round.tsx";
import { T } from "./text.ts";

/** The worked examples after the first scene: the owner's 10 apples, and Guetzli for Babaanne. */
const EXAMPLES: readonly ExDef[] = [
  {
    have: 10,
    give: 3,
    who: "mama",
    item: (s) => <AppleSvg size={s} />,
    ghost: (s) => <GhostApple size={s} />,
    hole: (s) => <HoleSvg size={s} />,
    bowl: <BasketSvg />,
    t: T.exTen,
  },
  {
    have: 6,
    give: 4,
    who: "babaanne",
    item: (s) => <GuetzliSvg size={s} />,
    ghost: (s) => <GhostGuetzli size={s} />,
    hole: (s) => <GuetzliHole size={s} />,
    bowl: <PlateSvg />,
    t: T.exGuetzli,
  },
];

/** The owner's big example: 123 - 14. */
const BIG_EX: BigNums = { h: 1, at: 2, ao: 3, bt: 1, bo: 4 };
/** Each example's opening line, by its index in the examples step (2 is the big example). */
const EX_INTROS = [T.exTen.intro, T.exGuetzli.intro, T.bIntroEx] as const;
const BIG_INDEX = 2;

type Step = "intro" | "a" | "b" | "claim" | "why" | "idea" | "examples" | "practice";

// The examples step has no line: onEnter says the intro of the example it opens on, which is the big one when
// she comes back from practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpStart },
  { id: "a", kind: "show", line: T.sceneA, mood: "curious" },
  { id: "b", kind: "show", line: T.sceneB, mood: "thinking" },
  { id: "claim", kind: "decide", help: T.helpClaim },
  { id: "why", kind: "why", line: KIT.whyPrompt, mood: "curious", help: T.helpWhy },
  { id: "idea", kind: "show", mood: "proud", help: T.helpChoose },
  { id: "examples", kind: "examples", mood: "curious" },
  { id: "practice", kind: "practice" },
];
const stepIndex = (id: Step) => STEPS.findIndex((d) => d.id === id);

const A_IDS = ["a0", "a1", "a2", "a3", "a4"] as const;
const B_IDS = ["b0", "b1"] as const;
/** A tap this soon after «anders» opened the WHY is the same double tap, not a pick. */
const DOUBLE_TAP_MS = 400;

export function ApplesAwayStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [aGiven, setAGiven] = useState<readonly string[]>([]);
  const [bGiven, setBGiven] = useState<readonly string[]>([]);
  const [holes, setHoles] = useState(0);
  /** KI-tty gives Opa the first empty place herself, before it is her turn. */
  const [ghostDemo, setGhostDemo] = useState(false);
  const fromWhy = useRef(false);
  const [exIndex, setExIndex] = useState(0);
  // Back from practice lands on the big example; any other way into the examples starts with the first one.
  const backToBig = useRef(false);
  const lid = (s: string) => (k.calm ? undefined : s);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const i = stepIndex(id);
      const pastA = i > stepIndex("a");
      const pastB = i > stepIndex("b");
      setAGiven(pastA ? ["a0", "a1"] : []);
      setBGiven(pastB ? [...B_IDS] : []);
      setHoles(pastB ? 3 : 0);
      setGhostDemo(false);
      k.setHat(id === "claim" || id === "why" ? <AppleSvg size={30} /> : null);
      if (id === "claim") {
        k.react("hop");
        k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "curious", then: () => k.say(T.countHint) }) });
      }
      if (id === "idea") {
        const rest = () =>
          k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy", then: () => k.say(T.helpChoose, { mood: "curious" }) }) });
        if (fromWhy.current) {
          fromWhy.current = false;
          k.react("cheer");
          k.say(T.right, { mood: "happy", then: rest });
        } else rest();
      }
      if (id === "examples") {
        const i = backToBig.current ? BIG_INDEX : 0;
        setExIndex(i);
        k.say(EX_INTROS[i]!, { mood: "curious" });
      }
      backToBig.current = false;
      if (id === "practice") practice.next();
    },
  });
  const step = s.step;

  const inA = step === "a";
  const aReady = inA && aGiven.length === 2;
  const bReady = step === "b" && holes === 3;
  const bEmpty = step === "b" && bGiven.length === B_IDS.length;
  useHelp(
    inA ? (aReady ? T.helpNext : T.helpA) : step === "b" ? (bReady ? T.helpNext : bEmpty && holes === 0 ? null : bEmpty ? T.helpGhost : T.helpB) : null,
  );
  useWatch(ghostDemo);

  /** After her last apple: KI-tty shows the first empty place herself, then it is her turn. Timed with
   *  `later`, not `then`, so the help button (which speaks) cannot stop the show halfway. */
  const showEmpty = () => {
    setGhostDemo(true);
    k.react("search");
    k.say(T.emptyB, { mood: "confused" });
    k.later(6500, () => {
      setHoles(1);
      sfx.place();
      k.react("squash");
      k.say(T.holeOne, { mood: "confused", queue: true });
      k.later(2800, () => {
        setGhostDemo(false);
        k.say(T.nowYouGhost, { mood: "curious", queue: true });
      });
    });
  };

  const place = (piece: string, spot: string): boolean | void => {
    if (spot !== "dede") return;
    if (step === "a") {
      if (aGiven.includes(piece)) return;
      k.cut();
      if (aGiven.length >= 2) {
        k.say(T.enough);
        return false;
      }
      const next = [...aGiven, piece];
      setAGiven(next);
      if (next.length === 2) {
        sfx.group();
        k.react("hop");
        k.later(700, () => k.say(T.leftA, { mood: "happy" }));
      }
      return true;
    }
    if (step !== "b") return;
    if (piece === "ghost") {
      if (holes >= 3 || ghostDemo) return false;
      k.cut();
      const n = holes + 1;
      setHoles(n);
      if (n === 2) {
        k.react("squash");
        k.say(T.holeTwo, { mood: "confused" });
      } else {
        sfx.group();
        k.react("tumble", { item: <GhostApple size={30} /> });
        k.say(T.emptyDone, { mood: "thinking" });
      }
      return true;
    }
    if (bGiven.includes(piece)) return;
    k.cut();
    const next = [...bGiven, piece];
    setBGiven(next);
    if (next.length === B_IDS.length) k.later(600, showEmpty);
    return true;
  };

  const both = () => () => count.run("left", 3, { speak: true, then: () => count.run("holes", 3, { speak: true }) });

  // When «anders» opened the WHY: the second tap of a double tap lands on the reason card that took its place.
  const whyAt = useRef(0);
  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "different") {
      whyAt.current = performance.now();
      s.go("why");
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(T.gentleSame, { mood: "thinking", then: both() });
  };

  const why = (id: string) => {
    if (performance.now() - whyAt.current < DOUBLE_TAP_MS) return;
    k.cut();
    if (id === "a") {
      fromWhy.current = true;
      s.go("idea");
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("wrongPick");
    const help = id === "b" ? both() : () => count.run("holes", 3, { speak: true });
    k.say(id === "b" ? T.gentleB : T.gentleC, {
      then: () => {
        k.setMood("curious");
        help();
      },
    });
  };

  const style = (
    <style href="ki-tty-apples-away" precedence="default">
      {LOOK + BIG_LOOK}
    </style>
  );
  // Not a kit BigButton: the show-me hand points at a lone BigButton, and Zurück is never the next move.
  // Not the kit BackArrow either: its visible text is only "◀", so "◀ Zurück" stays a text button (FT47).
  const backBtn = (onBack: () => void) => (
    <button
      type="button"
      className="aa-back"
      onClick={() => {
        sfx.tap();
        onBack();
      }}
    >
      ◀ <Txt line={KIT.back} />
    </button>
  );
  /** Another example inside the examples step: its own intro, nothing from the last one left running. */
  const toExample = (i: number) => {
    k.cut();
    setExIndex(i);
    k.say(EX_INTROS[i]!, { mood: "curious" });
  };
  // A new round must not hear the last round's pending lines.
  const newRound: Practice<PKey> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };
  const toPractice = <PractiseButton onClick={() => s.go("practice")} />;

  if (step === "examples") {
    const exBack = backBtn(() => (exIndex === 0 ? s.go("idea") : toExample(exIndex - 1)));
    if (exIndex === BIG_INDEX) {
      return (
        <>
          <BigAway key={`big-${s.visit}`} mode="example" {...BIG_EX} extra={exBack} doneExtra={<PractiseButton guide onClick={() => s.go("practice")} />} />
          {style}
        </>
      );
    }
    return (
      <>
        <Example
          key={`${exIndex}-${s.visit}`}
          def={EXAMPLES[exIndex]!}
          back={exBack}
          after={
            <>
              <MoreExamples line={T.moreExample} onClick={() => toExample(exIndex + 1)} />
              {toPractice}
            </>
          }
        />
        {style}
      </>
    );
  }

  if (step === "practice") {
    const n = practice.nums;
    // PracticeBar's own `back` is the kit BackArrow ("◀" only), so the text button stays beside it (FT47).
    const bar = (
      <>
        {backBtn(() => {
          backToBig.current = true;
          s.go("examples");
        })}
        <PracticeBar practice={newRound} />
      </>
    );
    if (n && n.kind === 1) {
      return (
        <>
          <BigAway key={practice.round} mode="practice" h={n.h} at={n.at} ao={n.ao} bt={n.bt} bo={n.bo} extra={bar} />
          {style}
        </>
      );
    }
    return (
      <>
        {n && <AwayRound key={practice.round} a={n.a} b={n.b} steep={practice.band === "steep"} />}
        <Actions>{bar}</Actions>
        {style}
      </>
    );
  }

  const have = inA ? A_IDS.filter((x) => !aGiven.includes(x)) : B_IDS.filter((x) => !bGiven.includes(x));
  const given = inA ? aGiven : bGiven;
  const want = inA ? 2 : 5;
  const thermo = inA ? 5 - aGiven.length : 2 - bGiven.length - holes;
  const showGhost = bEmpty && holes < 3 && (holes > 0 || ghostDemo);
  const ghostTurn = showGhost && !ghostDemo;

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <AppleSvg size={60} />
            <AppleSvg size={60} />
            <GhostApple size={60} />
            <Person who="dede" size={80} />
          </TitleCard>
        )}
        {(step === "a" || step === "b") && (
          <PickPlace onPlace={place}>
            <div className="aa-table">
              <Card active={!aReady && !bReady && !ghostDemo} className="aa-side">
                <h3>
                  <Txt line={T.yourBasket} />
                </h3>
                <div className="aa-basket">
                  <div className="aa-in">
                    {have.map((id) => (
                      <Piece key={`${step}-${id}`} id={id} label={T.apple} layoutId={lid(`${step}-${id}`)} wiggle={!aReady} disabled={aReady}>
                        <AppleSvg size={44} />
                      </Piece>
                    ))}
                    {showGhost && (
                      <Piece key={`ghost-${holes}`} id="ghost" label={T.ghost} wiggle={ghostTurn} className="aa-ghost">
                        <GhostApple size={44} />
                      </Piece>
                    )}
                  </div>
                  <BasketSvg />
                </div>
              </Card>
              <ArrowSvg />
              <Card className="aa-side">
                <div className="aa-dede-head">
                  <Person who="dede" size={60} />
                  <span className="aa-needs">
                    <Txt line={T.dedeNeeds(want)} />
                  </span>
                </div>
                <Spot id="dede" label={T.dedeBasket} accepts={!aReady && !bReady && !(bEmpty && holes === 0)} className="aa-dede-spot">
                  <div className="aa-slots">
                    {Array.from({ length: want }, (_, i) =>
                      i < given.length ? (
                        <motion.div key={given[i]} layoutId={lid(`${step}-${given[i]}`)} transition={SPRING}>
                          <AppleSvg size={38} />
                        </motion.div>
                      ) : (
                        <div key={`slot-${i}`} className="aa-slot">
                          <GhostApple size={38} />
                        </div>
                      ),
                    )}
                  </div>
                </Spot>
              </Card>
              <Thermo top={5} bottom={5} value={thermo} height={200} />
            </div>
            <div className="aa-under" data-on={step === "b"}>
              {step === "b" && (
                <>
                  <span className="aa-under-label">
                    <Txt line={T.missing} />
                  </span>
                  {Array.from({ length: holes }, (_, i) => (
                    <motion.span
                      key={i}
                      className="aa-hole"
                      initial={k.calm ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                      animate={k.calm ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                      transition={k.calm ? undefined : SPRING}
                    >
                      <HoleSvg size={48} />
                      <CountBadge n={i + 1} />
                    </motion.span>
                  ))}
                </>
              )}
            </div>
          </PickPlace>
        )}
        {(step === "claim" || step === "why" || step === "idea") && <Compare count={count} done={step === "idea"} />}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("a");
            }}
          />
        )}
        {inA && !aReady && <Hint line={T.doA} silent />}
        {step === "b" && !bEmpty && <Hint line={T.doB} silent />}
        {ghostTurn && <Hint line={T.doGhost} silent />}
        {(aReady || bReady) && (
          <>
            <Hint line={T.pressNext} />
            <span data-guide="tap" className="aa-tap">
              <BigButton onClick={() => s.go(aReady ? "b" : "claim")}>
                <Txt line={KIT.next} /> ▶
              </BigButton>
            </span>
          </>
        )}
        {step === "claim" && (
          <>
            <SameOrDifferent onPick={decide} />
            <Hint line={T.countHint} silent />
          </>
        )}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
            prompt={null}
            right="a"
          />
        )}
        {step === "why" && <Hint line={T.whyHint} silent />}
        {step === "idea" && (
          <>
            <Hint line={T.chooseHint} silent />
            <MoreExamples line={T.moreExample} onClick={() => s.go("examples")} />
            {toPractice}
          </>
        )}
      </Actions>
      {style}
    </>
  );
}

/** Both kitchens side by side: 3 apples left over against 3 missing. */
function Compare({ count, done }: { count: Counting; done: boolean }) {
  const k = useKitty();
  return (
    <>
      <div className="aa-compare">
        <Card className="aa-cmp">
          <h3>5 − 2</h3>
          <div className="aa-cmp-row">
            <button type="button" className="aa-count" aria-label={k.t(T.countApples)} onClick={() => count.run("left", 3, { speak: true })}>
              <Pile n={3} item={<AppleSvg size={40} />} shown={count.shown("left")} />
              <BasketSvg />
            </button>
            <Thermo top={5} bottom={5} value={3} height={170} />
          </div>
        </Card>
        <Card className="aa-cmp">
          <h3>2 − 5</h3>
          <div className="aa-cmp-row">
            <div className="aa-cmp-left">
              <div className="aa-empty">
                <BasketSvg />
              </div>
              <button type="button" className="aa-count aa-holes" aria-label={k.t(T.countHoles)} onClick={() => count.run("holes", 3, { speak: true })}>
                <Pile n={3} item={<HoleSvg size={44} />} shown={count.shown("holes")} />
              </button>
            </div>
            <Thermo top={5} bottom={5} value={-3} height={170} />
          </div>
        </Card>
      </div>
      {done && (
        <div className="aa-equations">
          <MathCard delay={0.2}>5 − 2 = 3</MathCard>
          <MathCard delay={0.6}>≠</MathCard>
          <MathCard delay={0.4}>2 − 5 = −3</MathCard>
        </div>
      )}
    </>
  );
}
