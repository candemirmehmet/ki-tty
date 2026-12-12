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
  Person,
  PickPlace,
  Piece,
  Pile,
  PlateSvg,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Spot,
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
import type { Counting, Practice, PracticeSpec, StepDef } from "../../kit/index.ts";
import { ArrowSvg, GhostApple, GhostGuetzli, GuetzliHole, GuetzliSvg, HoleSvg, Thermo } from "./art.tsx";
import { BigAway } from "./Big.tsx";
import type { BigNums } from "./Big.tsx";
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

type Step = "intro" | "a" | "b" | "claim" | "why" | "idea" | "ex0" | "ex1" | "exBig" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpStart },
  { id: "a", line: T.sceneA, mood: "curious" },
  { id: "b", line: T.sceneB, mood: "thinking" },
  { id: "claim", help: T.helpClaim },
  { id: "why", line: KIT.whyPrompt, mood: "curious", help: T.helpWhy },
  { id: "idea", mood: "proud", help: T.helpChoose },
  { id: "ex0", line: T.exTen.intro, mood: "curious" },
  { id: "ex1", line: T.exGuetzli.intro, mood: "curious" },
  { id: "exBig", line: T.bIntroEx(123, 14, T.parts({ h: 1, t: 2, o: 3 })), mood: "curious" },
  { id: "practice" },
];
const stepIndex = (id: Step) => STEPS.findIndex((d) => d.id === id);

const A_IDS = ["a0", "a1", "a2", "a3", "a4"] as const;
const B_IDS = ["b0", "b1"] as const;

// At least 2 given and 2 missing, so German never needs "1 Apfel" in the shared lines. "Steiler" mixes
// the small steep rounds (kind 0) with big-number rounds (kind 1) of crates, bags and single apples.
type PKey = "a" | "b" | "kind" | "h" | "at" | "ao" | "bt" | "bo";
const PRACTICE: PracticeSpec<PKey> = {
  normal: { a: [4, 10], b: [2, 8], kind: [0, 0], h: [1, 1], at: [2, 2], ao: [0, 0], bt: [1, 1], bo: [1, 1] },
  steep: { a: [11, 20], b: [4, 15], kind: [0, 1], h: [1, 2], at: [2, 5], ao: [0, 5], bt: [1, 4], bo: [1, 9] },
  where: (n, band) => (n.kind === 1 ? n.bt < n.at && n.bo > n.ao : n.a - n.b >= 2 && n.a - n.b <= (band === "steep" ? 9 : 6)),
};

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

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "different") {
      s.go("why");
      return;
    }
    sfx.lookAgain();
    k.react("tumble");
    k.say(T.gentleSame, { mood: "thinking", then: both() });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      fromWhy.current = true;
      s.go("idea");
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble");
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
  const backBtn = (
    <button
      type="button"
      className="aa-back"
      onClick={() => {
        sfx.tap();
        s.back();
      }}
    >
      ◀ <Txt line={KIT.back} />
    </button>
  );
  // A new round must not hear the last round's pending lines.
  const newRound: Practice<PKey> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };
  const toPractice = (
    <BigButton onClick={() => s.go("practice")}>
      <Txt line={KIT.practise} /> ▶
    </BigButton>
  );

  if (step === "ex0" || step === "ex1") {
    return (
      <>
        <Example
          key={s.visit}
          def={EXAMPLES[step === "ex0" ? 0 : 1]!}
          back={backBtn}
          after={
            <>
              <BigButton tone="sun" onClick={() => s.next()}>
                <Txt line={T.moreExample} /> ▶
              </BigButton>
              {toPractice}
            </>
          }
        />
        {style}
      </>
    );
  }

  if (step === "exBig") {
    return (
      <>
        <BigAway key={s.visit} mode="example" {...BIG_EX} extra={backBtn} doneExtra={<span data-guide="tap" className="aa-tap">{toPractice}</span>} />
        {style}
      </>
    );
  }

  if (step === "practice") {
    const n = practice.nums;
    const bar = (
      <>
        {backBtn}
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
          <BigButton
            onClick={() => {
              sfx.meow();
              s.go("a");
            }}
          >
            {k.t(KIT.start)} ▶
          </BigButton>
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
          />
        )}
        {step === "why" && <Hint line={T.whyHint} silent />}
        {step === "idea" && (
          <>
            <Hint line={T.chooseHint} silent />
            <BigButton tone="sun" onClick={() => s.go("ex0")}>
              <Txt line={T.moreExample} /> ▶
            </BigButton>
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
