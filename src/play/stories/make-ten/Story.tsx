import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Card,
  Decision,
  Hint,
  JudgeButtons,
  MoreExamples,
  PickPlace,
  PracticeBar,
  SHOW_BEAT,
  Scene,
  Spot,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  at,
  joined,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef, Who } from "../../kit/index.ts";
import { BowlSvg, MARBLE, MarbleSvg } from "./art.tsx";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { Board, Frames, HeapPiece, HelpFrame, MakeTenLook, Num, Steps, Tap } from "./parts.tsx";
import { PRACTICE } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The steps, in story order: the title, the scene in two parts (KI-tty's way, her own way), the
 * decision in two parts (which way was easier, KI-tty's "cheated" claim), the WHY, the idea and what it
 * is good for, the extra examples, practice.
 */
type Step = "intro" | "kitty" | "own" | "easier" | "claim" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "kitty", kind: "show", help: T.helpKitty }, // onEnter: the scene, then KI-tty's claim
  { id: "own", kind: "show", line: T.yourTurn, help: T.helpOwn },
  { id: "easier", kind: "decide", line: T.easierQ, help: T.helpEasier },
  { id: "claim", kind: "decide", line: T.claimAgain, mood: "proud", help: T.helpClaim },
  { id: "why", kind: "why", help: T.helpWhy }, // the WhyChooser asks "Warum?"
  // no kind: PracticeBar stays here under FT47 (hintIdea text.ts:189, helpIdea text.ts:190)
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea, then what it is good for
  // no kind: PracticeBar stays here under FT47 (helpExDone text.ts:208, exNextDo text.ts:216)
  { id: "examples" }, // the example scene says its own opening lines and help
  { id: "practice", kind: "practice" }, // the round says its own opening line and help
];
type Main = "dede" | "babaanne" | "mama";

const WRITTEN: readonly Main[] = ["dede", "babaanne", "mama"];
/** Her bowl after the scene: the pair that makes 10 first. */
const TEN_FIRST: readonly Main[] = ["dede", "mama", "babaanne"];
const MAIN_N: Readonly<Record<Main, number>> = { dede: 6, babaanne: 3, mama: 4 };
/** The first two heaps of a bowl added; 0 while fewer than two are in. */
const pairOf = ([a, b]: readonly Main[]): number => (a === undefined || b === undefined ? 0 : MAIN_N[a] + MAIN_N[b]);
const HINT_KITTY: Readonly<Record<Main, Bi>> = { dede: T.hintKittyDede, babaanne: T.hintKittyBabaanne, mama: T.hintKittyMama };

export function MakeTenStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [left, setLeft] = useState<readonly Main[]>([]);
  const [right, setRight] = useState<readonly Main[]>([]);
  const [retry, setRetry] = useState(false);
  const claimSaid = useRef(false);
  const [demo, setDemo] = useState(false);
  const [exIdx, setExIdx] = useState(0);
  const [from, setFrom] = useState<"idea" | "examples">("examples");
  const [doneRound, setDoneRound] = useState(-1);
  // Set just before s.go: which example to open, which band to practise, where practice was opened from.
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const nextBand = useRef<Band | undefined>(undefined);
  const nextFrom = useRef<"idea" | "examples" | null>(null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // As if every step before this one were done: KI-tty's bowl full as written, hers ten-first.
      setRetry(false);
      setDemo(false);
      setLeft(id === "intro" || id === "kitty" ? [] : WRITTEN);
      setRight(id === "intro" || id === "kitty" || id === "own" ? [] : TEN_FIRST);
      if (id === "kitty") {
        claimSaid.current = false;
        k.say(T.scene, { then: sayClaim });
      }
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) });
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "examples");
        if (nextFrom.current === null) lastEx.current = EXAMPLES.length - 1;
        nextFrom.current = null;
        practice.next(nextBand.current);
        nextBand.current = undefined;
      }
    },
  });

  const step = s.step;
  const expected = WRITTEN[left.length];
  // The help that follows the current action inside the two hands-on steps; the other steps use StepDef.help.
  useHelp(
    step === "kitty" && expected
      ? T.helpKitty
      : step === "own"
        ? retry
          ? T.helpRetry
          : right.length >= 2
            ? T.helpOwnLast
            : T.helpOwn
        : null,
  );
  useWatch(demo);

  // The practice buttons on the idea and example screens open the practice step.
  const toPractice: Practice<K> = {
    ...practice,
    next: (band) => {
      nextBand.current = band;
      nextFrom.current = s.step === "examples" ? "examples" : "idea";
      lastEx.current = exIdx;
      s.go("practice");
    },
  };
  // Inside practice: a new round must not hear the last round's pending lines.
  const newRound: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };
  const openExample = (i: number) => {
    exStart.current = i;
    s.go("examples");
  };
  const backFromPractice = () => {
    if (from === "idea") s.go("idea");
    else openExample(lastEx.current);
  };

  const start = () => {
    sfx.meow();
    s.go("kitty");
  };

  // A declaration, so `onEnter` above can use it whenever the steps call it.
  function sayClaim() {
    claimSaid.current = true;
    k.say(T.claim, { mood: "proud" });
  }

  const placeLeft = (who: Main): boolean => {
    if (left.includes(who)) return false;
    if (!claimSaid.current) {
      // She moves before KI-tty has made her claim: the claim comes now, or she would judge one she never heard.
      k.cut();
      sayClaim();
      if (who !== expected) {
        k.react("hop");
        return false;
      }
      setLeft([...left, who]);
      return true;
    }
    // No cut on a silent first pile: the scene line's `then` still has to say KI-tty's claim.
    if (who !== expected || left.length > 0) k.cut();
    if (who !== expected) {
      k.react("hop");
      k.say(pick(T.kittyOrder, left.length + 1), { mood: "proud" });
      return false;
    }
    const next = [...left, who];
    setLeft(next);
    if (next.length === 2) k.say(T.kitty9, { mood: "proud" });
    if (next.length === 3) {
      // Her turn opens at once; the lines only talk about it, so a dropped `then` cannot leave her stuck.
      sfx.page();
      s.to("own");
      k.say(T.kittyHard, { mood: "thinking", then: () => k.say(T.yourTurn, { mood: "curious" }) });
    }
    return true;
  };

  const placeRight = (who: Main): boolean => {
    if (right.includes(who)) return false;
    k.cut();
    const next = [...right, who];
    setRight(next);
    const sum = pairOf(next);
    if (next.length === 2) {
      k.react("hop");
      if (sum === 10) {
        sfx.group();
        k.say(T.ownTen, { mood: "happy" });
      } else k.say(pick(T.ownPair, sum), { mood: "curious" });
    }
    if (next.length === 3) {
      const z = MAIN_N[at(next, 2, "third heap")];
      if (sum === 10) {
        k.react("cheer");
        sfx.page();
        s.to("easier");
        k.say(joined(sum, T.plus, z, T.gives, sum + z), { mood: "happy", then: () => k.say(T.easierQ, { mood: "curious" }) });
      } else {
        setRetry(true);
        k.say(joined(sum, T.plus, z, T.gives, sum + z), {
          then: () => {
            k.react("wrongPick");
            k.say(T.ownNotTen, { mood: "thinking", then: () => count.run("help", 4, { speak: true }) });
          },
        });
      }
    }
    return true;
  };

  const place = (piece: string, spot: string): boolean => {
    const [side, who] = piece.split(":") as ["L" | "R", Main];
    if (side === "L" && spot === "left" && s.step === "kitty") return placeLeft(who);
    if (side === "R" && spot === "right" && s.step === "own" && !retry && !demo) return placeRight(who);
    return false;
  };

  const again = () => {
    k.cut();
    sfx.page();
    setRight([]);
    setRetry(false);
    k.say(T.retryGo, { mood: "curious" });
  };

  /**
   * KI-tty makes the ten-first move once in her bowl, empties it again, and hands over. Everything is
   * locked while she shows (useWatch) and the help button is an aside, so nothing drops these steps.
   */
  const showHow = () => {
    k.cut();
    setRetry(false);
    setRight([]);
    setDemo(true);
    k.say(T.watch, {
      mood: "proud",
      then: () =>
        k.later(SHOW_BEAT.short, () => {
          sfx.place();
          setRight(["dede"]);
          k.say(T.demoOpa, {
            then: () =>
              k.later(SHOW_BEAT.short, () => {
                sfx.group();
                setRight(["dede", "mama"]);
                k.say(T.demoTen, {
                  mood: "happy",
                  then: () =>
                    k.later(SHOW_BEAT.short, () => {
                      sfx.place();
                      setRight(["dede", "mama", "babaanne"]);
                      // The full bowl stays a moment so she sees the ten and the three, then it empties.
                      k.later(1600, () => {
                        sfx.whoosh();
                        setRight([]);
                        setDemo(false);
                        k.say(T.nowYou, { mood: "curious" });
                      });
                    }),
                });
              }),
          });
        }),
    });
  };

  const countBowl = (side: "left" | "right") => {
    const list = side === "left" ? left : right;
    const n = list.reduce((a, w) => a + MAIN_N[w], 0);
    if (n === 0 || demo) return;
    count.clear();
    k.setMood("curious");
    count.run(side, n, { speak: true });
  };

  const pickEasier = (which: "kitty" | "mine") => {
    k.cut();
    if (which === "mine") {
      sfx.page();
      s.to("claim");
      k.say(T.claimAgain, { mood: "proud" });
      return;
    }
    k.react("wrongPick");
    k.say(T.easierGentle, {
      then: () => count.run("leftOn", 4, { say: (i) => String(9 + i), then: () => k.say(T.hintEasier) }),
    });
  };

  const pickClaim = (which: "allowed" | "cheated") => {
    k.cut();
    if (which === "allowed") {
      sfx.page();
      s.to("why");
      return;
    }
    k.react("wrongPick");
    k.say(T.cheatGentle, {
      then: () =>
        count.run("left", 13, { speak: true, then: () => count.run("right", 13, { speak: true, then: () => k.say(T.hintClaim) }) }),
    });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.react("wrongPick");
    if (id === "b")
      k.say(T.whyGentleB, {
        then: () =>
          count.run("left", 13, { speak: true, then: () => count.run("right", 13, { speak: true, then: () => k.say(T.whyOnce) }) }),
      });
    else k.say(T.whyGentleC, { then: () => count.run("right", 13, { speak: true, then: () => k.say(T.whyOnce) }) });
  };

  if (step === "examples") {
    const last = exIdx >= EXAMPLES.length - 1;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        ex={at(EXAMPLES, exIdx, "make-ten example")}
        backLine={exIdx === 0 ? T.toIdea : T.exPrev}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={last ? undefined : () => openExample(exIdx + 1)}
        practice={toPractice}
      />
    );
  }

  if (step === "practice") {
    const round = practice.round;
    return (
      <>
        {practice.nums ? (
          <Round key={round} draw={practice.nums} band={practice.band} onDone={() => setDoneRound(round)} />
        ) : (
          <Scene>{null}</Scene>
        )}
        <Actions>
          <BigButton tone="plain" quiet onClick={backFromPractice}>
            ◀ <Txt line={from === "idea" ? T.toIdea : T.exBack} />
          </BigButton>
          <PracticeBar practice={newRound} guide={doneRound === round} />
        </Actions>
        <MakeTenLook />
      </>
    );
  }

  const panel = (side: "left" | "right") => {
    const list = side === "left" ? left : right;
    const active = side === "left" ? step === "kitty" : step === "own" && !retry;
    const parts = list.map((w) => ({ who: w as Who, n: MAIN_N[w] }));
    const pairTen = pairOf(list) === 10;
    const on = side === "left" ? count.shown("leftOn") : 0;
    const total = parts.reduce((a, p) => a + p.n, 0);
    // KI-tty's bowl takes the piles one by one as written: only the next one can be taken.
    const next = (w: Main) => active && (side === "right" || expected === w);
    return (
      <motion.div key={side} animate={{ opacity: side === "right" && step === "kitty" ? 0.45 : 1 }}>
        <Card active={active} className="mt-card">
          <h3>
            <Txt line={side === "left" ? T.kittyBowl : T.myBowl} />
          </h3>
          <Row decide={side === "right" && step === "own"}>
            {side === "right" && retry ? (
              <HelpFrame have={{ who: "dede", n: 6 }} need={4} unit={1} shown={count.shown("help")} />
            ) : (
              WRITTEN.map((w) =>
                list.includes(w) ? (
                  <div key={w} className="mt-slot" />
                ) : (
                  <HeapPiece
                    key={w}
                    id={`${side === "left" ? "L" : "R"}:${w}`}
                    pile={{ who: w, n: MAIN_N[w] }}
                    unit={1}
                    disabled={!next(w)}
                    wiggle={side === "left" && next(w)}
                    guide={side === "left" && next(w)}
                  />
                ),
              )
            )}
          </Row>
          <Spot
            id={side}
            label={total ? T.bowl(total) : T.emptyBowl}
            accepts={active && list.length < 3}
            onClick={() => countBowl(side)}
            className="mt-bowl"
          >
            <Frames
              parts={parts}
              unit={1}
              cell={20}
              glow={pairTen}
              shown={on > 0 ? on : count.shown(side)}
              countFrom={on > 0 ? 9 : 0}
            />
            <BowlSvg />
          </Spot>
          <Steps values={parts.map((p) => p.n)} />
        </Card>
      </motion.div>
    );
  };

  const ownHint = right.length >= 2 ? T.hintOwnLast : T.hintOwnTwo;
  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <MarbleSvg size={60} color={MARBLE.dede} />
            <MarbleSvg size={60} color={MARBLE.babaanne} />
            <MarbleSvg size={60} color={MARBLE.mama} />
          </TitleCard>
        ) : (
          <>
            <Board piles={WRITTEN.map((w) => ({ who: w, n: MAIN_N[w] }))} unit={1} result={step === "idea" ? 13 : null}>
              {step === "idea" && (
                <>
                  <span>=</span>
                  <Num who="dede" n={6} /> + <Num who="mama" n={4} /> + <Num who="babaanne" n={3} />
                </>
              )}
            </Board>
            <PickPlace onPlace={place}>
              <div className="mt-panels">
                {panel("left")}
                {panel("right")}
              </div>
            </PickPlace>
          </>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton quiet onClick={start} />
        )}
        {step === "kitty" && expected && <Hint key={s.visit} line={HINT_KITTY[expected]} />}
        {step === "own" && !retry && !demo && <Hint key={s.visit} line={ownHint} />}
        {step === "own" && retry && (
          <>
            <Tap on>
              <BigButton tone="sun" quiet onClick={showHow}>
                <Txt line={T.showBtn} />
              </BigButton>
            </Tap>
            <BigButton tone="plain" quiet onClick={again}>
              <Txt line={T.retry} />
            </BigButton>
            <Hint line={T.hintRetry} />
          </>
        )}
        {step === "easier" && (
          <>
            <div className="mt-judge">
              <JudgeButtons
                key={s.visit}
                choices={[
                  { id: "kitty", line: T.kittyWay },
                  { id: "mine", line: T.myWay },
                ]}
                onPick={pickEasier}
              />
            </div>
            <Hint key={s.visit} line={T.hintEasier} />
          </>
        )}
        {step === "claim" && (
          <>
            <div className="mt-judge">
              <JudgeButtons
                key={s.visit}
                choices={[
                  { id: "allowed", line: T.allowed },
                  { id: "cheated", line: T.cheated },
                ]}
                onPick={pickClaim}
              />
            </div>
            <Hint key={s.visit} line={T.hintClaim} />
          </>
        )}
        {step === "why" && (
          <>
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
            <Hint key={`h${s.visit}`} line={T.hintWhy} />
          </>
        )}
        {step === "idea" && (
          <>
            <MoreExamples line={T.exMore} quiet onClick={() => openExample(0)} />
            <PracticeBar practice={toPractice} />
            <Hint key={s.visit} line={T.hintIdea} />
          </>
        )}
      </Actions>
      <MakeTenLook />
    </>
  );
}

/**
 * The heap row. In her own bowl's step it is a decision: which two heaps go first is hers to find, so no ring
 * or hand ends on a heap. It switches only with the step, so focus never sits in a row that changes kind.
 */
function Row({ decide, children }: { decide: boolean; children: ReactNode }) {
  return decide ? <Decision className="mt-row">{children}</Decision> : <div className="mt-row">{children}</div>;
}
