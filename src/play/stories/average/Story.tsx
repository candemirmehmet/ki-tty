import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  MathCard,
  MoreExamples,
  PracticeBar,
  PractiseButton,
  SHOW_BEAT,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  afterMisses,
  at,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { OnPlace, StepDef } from "../../kit/index.ts";
import { ChestnutSvg, SackSvg } from "./art.tsx";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { SPEC } from "./draws.ts";
import { AverageLook, LevelBoard, useLevel } from "./parts.tsx";
import { Round } from "./practice.tsx";
import { NOUN, PEOPLE, T } from "./text.ts";
import type { Carrier } from "./text.ts";

/**
 * The steps, in story order: the title, set 1 levelled the slow way, KI-tty's claim judged, the WHY, the
 * ribbon on set 2, the big set on tens rods, the idea and what it is good for, the examples, practice.
 */
type Step = "intro" | "level" | "judge" | "why" | "ribbon" | "big" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "level", kind: "show", help: T.helpLevel }, // onEnter: the scene, the count of 20, then KI-tty's claim
  { id: "judge", kind: "decide", line: T.claimAgain, mood: "proud", help: T.helpJudge },
  { id: "why", kind: "why", help: T.helpWhy }, // the WhyChooser asks "Warum?"
  { id: "ribbon", kind: "show", help: T.helpRibbon }, // onEnter: set 2 and the ribbon offer
  { id: "big", kind: "show", help: T.helpBig }, // onEnter: the big set
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea chain
  { id: "examples", kind: "examples" }, // the example scene says its own opening line and help
  { id: "practice", kind: "practice" }, // the round says its own opening line and help
];

const SET1: readonly number[] = [7, 3, 6, 4];
const FIVES: readonly number[] = [5, 5, 5, 5];
const SET2: readonly number[] = [8, 3, 6, 7];
const BIG: readonly number[] = [38, 42, 41, 39];
/** Set 1 counted by columns, a running total per pile (7, 3, 6, 4): four numbers to hear, not twenty. */
const RUN1: readonly number[] = [7, 10, 16, 20];
const FIVES_RUN: readonly number[] = [5, 10, 15, 20];
/** Set 1 has 8 rows: a pile of 7 leaves the top row free for the Piece. */
const ROWS1 = 8;
/** Judge and why show 5, 5, 5, 5 only: 5 rows, filled to the top, keep the answers, the recount and the hint above the fold at 1024 x 768. */
const ROWS_FIVES = 5;
const FAMILY: readonly Carrier[] = PEOPLE.map((who) => ({ who }));
const NUT = NOUN.nut;
const fives = (i: number) => String(FIVES_RUN[i - 1]);

export function AverageStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(SPEC);
  const [piles, setPiles] = useState<readonly number[]>(SET1);
  const [counted, setCounted] = useState(false);
  const moves = useRef(0);
  const nudged = useRef(false);
  // True once the claim has been said to its end: a move before that would leave her judging a claim she never heard.
  // Until then nothing invites a move: no hint, no wiggle.
  const [claimSaid, setClaimSaid] = useState(false);
  // Her plan restarted by an early move is on its way: a second early move leaves it to finish.
  const planOn = useRef(false);
  // The idea's check "20 : 4 = 5" shows from T.ideaCheck on, so the division reads as a check, not as the method.
  const [sumShown, setSumShown] = useState(false);
  const [exIdx, setExIdx] = useState(0);
  const [from, setFrom] = useState<"idea" | "examples">("examples");
  const [doneRound, setDoneRound] = useState(-1);
  // Set just before s.go: which example to open, where practice was opened from.
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const nextFrom = useRef<"idea" | "examples" | null>(null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      setPiles(id === "intro" || id === "level" ? SET1 : FIVES);
      setCounted(id !== "intro" && id !== "level");
      setSumShown(false);
      if (id === "level") {
        moves.current = 0;
        nudged.current = false;
        setClaimSaid(false);
        planOn.current = false;
        k.say(T.scene, {
          then: () =>
            k.say(T.countFirst, {
              then: () =>
                count.run("cols", 4, {
                  say: (i) => String(RUN1[i - 1]),
                  then: () => {
                    setCounted(true);
                    k.say(T.total20, { then: sayClaim });
                  },
                }),
            }),
        });
      }
      if (id === "ribbon") k.say(T.set2, { then: () => k.say(T.ribbonOffer) });
      if (id === "big") k.say(T.big, { then: () => k.say(T.bigSlow) });
      if (id === "idea") ideaChain();
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "examples");
        if (nextFrom.current === null) lastEx.current = EXAMPLES.length - 1;
        nextFrom.current = null;
        practice.next();
      }
    },
  });
  const step = s.step;

  // Declarations, so `onEnter` above can use them whenever the steps call it.
  function sayClaim() {
    k.say(T.claim, {
      mood: "proud",
      then: () => {
        setClaimSaid(true);
        k.say(T.levelDo, { mood: "curious" });
      },
    });
  }
  function ideaChain() {
    setSumShown(false);
    const end = () => k.say(T.usefulPull, { mood: "proud", then: () => k.say(T.hintIdea, { mood: "curious" }) });
    k.say(T.idea, {
      mood: "proud",
      then: () =>
        k.say(T.ideaRibbon, {
          then: () => {
            setSumShown(true);
            k.say(T.ideaCheck, { then: () => k.say(T.useful, { mood: "happy", then: end }) });
          },
        }),
    });
  }

  const goPractice = () => {
    nextFrom.current = s.step === "examples" ? "examples" : "idea";
    lastEx.current = exIdx;
    s.go("practice");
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
    s.go("level");
  };

  /** Set 1, the slow way: one chestnut at a time from any pile to any other. */
  const placeLevel: OnPlace = (piece, spot) => {
    if (s.step !== "level") return false;
    if (!claimSaid) {
      if (planOn.current) return false;
      planOn.current = true;
      // The sack shows the 20 at once; KI-tty says her plan before the first move.
      k.cut();
      count.clear();
      setCounted(true);
      k.react("hop");
      k.say(T.listenFirst, { then: () => k.say(T.total20, { then: sayClaim }) });
      return false;
    }
    k.cut();
    const i = Number(piece.split(":")[1]);
    const j = Number(spot.split(":")[1]);
    const from = piles[i];
    const to = piles[j];
    if (from === undefined || to === undefined || i === j || from <= 0) return false;
    if (to >= ROWS1 - 1) {
      k.say(T.tooTall);
      return false;
    }
    const next = piles.map((p, x) => (x === i ? p - 1 : x === j ? p + 1 : p));
    setPiles(next);
    moves.current += 1;
    if (next.every((p) => p === 5)) {
      sfx.group();
      k.react("hop");
      sfx.page();
      s.to("judge");
      k.say(T.allFive, {
        mood: "happy",
        then: () =>
          count.run("cols", 4, {
            say: fives,
            then: () => k.say(T.stillTwenty, { then: () => k.say(T.claimAgain, { mood: "proud" }) }),
          }),
      });
    } else if (moves.current >= 8 && !nudged.current) {
      nudged.current = true;
      k.say(T.levelNudge);
    }
    return true;
  };

  const recount = () => {
    k.cut();
    count.clear();
    k.setMood("curious");
    count.run("cols", 4, { say: fives });
  };

  const judge = (pick: "enough" | "fetch") => {
    k.cut();
    if (pick === "enough") {
      sfx.page();
      s.to("why");
      return;
    }
    k.react("wrongPick");
    k.say(T.fetchGentle, { then: () => count.run("cols", 4, { say: fives, then: () => k.say(T.hintJudge) }) });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      s.to("ribbon");
      k.say(T.right, { mood: "happy", then: () => k.say(T.set2, { mood: "curious", then: () => k.say(T.ribbonOffer) }) });
      return;
    }
    k.react("wrongPick");
    // Thoughtful while the gentle line plays, curious again when the count starts (no fixed timer for the mood).
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC, {
      then: () => {
        k.setMood("curious");
        count.run("cols", 4, { say: fives, then: () => k.say(T.whyOnce) });
      },
    });
  };

  const bigDone = () => {
    celebrate(k, "task");
    sfx.page();
    setSumShown(false);
    s.to("idea");
    k.say(T.bigDone, { mood: "proud", then: ideaChain });
  };

  if (step === "examples") {
    const last = exIdx >= EXAMPLES.length - 1;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        ex={at(EXAMPLES, exIdx, "average example")}
        backLine={exIdx === 0 ? T.toIdea : T.exPrev}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={last ? undefined : () => openExample(exIdx + 1)}
        onPractise={goPractice}
      />
    );
  }

  if (step === "practice") {
    const round = practice.round;
    const bar = <PracticeBar practice={practice} back={{ label: from === "idea" ? T.toIdea : T.exBack, onClick: backFromPractice }} guide={doneRound === round} />;
    return (
      <>
        {practice.nums ? (
          <Round key={round} draw={practice.nums} band={practice.band} onDone={() => setDoneRound(round)} bar={bar} />
        ) : (
          <>
            <Scene>{null}</Scene>
            <Actions>{bar}</Actions>
          </>
        )}
        <AverageLook />
      </>
    );
  }

  if (step === "ribbon") return <Set2 key={s.visit} onNext={() => s.go("big")} />;
  if (step === "big") return <BigSet key={s.visit} onDone={bigDone} />;

  const set1 = step === "level" || step === "judge" || step === "why";
  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <ChestnutSvg size={60} />
            <ChestnutSvg size={60} />
            <ChestnutSvg size={60} />
          </TitleCard>
        ) : set1 ? (
          <div className="average-row">
            <LevelBoard
              piles={piles}
              unit={1}
              rows={step === "level" ? ROWS1 : ROWS_FIVES}
              carriers={FAMILY}
              item="nut"
              ladder={false}
              ribbon={null}
              phase={step === "level" ? "free" : "done"}
              count={count}
              onPlace={placeLevel}
              colsAt={step === "level" ? RUN1 : FIVES_RUN}
              still={!claimSaid}
            />
            <div className="average-aside">
              {counted && (
                <div className="average-sack" role="img" aria-label={k.t(T.total20)}>
                  <SackSvg size={96} />
                  <b>20</b>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="average-row">
            <LevelBoard piles={SET1} unit={1} rows={7} carriers={FAMILY} item="nut" ladder ribbon={5} phase="done" count={count} />
            <div className="average-aside">{sumShown && <MathCard>20 : 4 = 5</MathCard>}</div>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <>
            <StartButton quiet onClick={start} />
            <Hint key={s.visit} line={T.hintIntro} />
          </>
        )}
        {step === "level" && claimSaid && <Hint key={s.visit} line={T.hintLevel} />}
        {step === "judge" && (
          <>
            <JudgeButtons
              choices={[
                { id: "enough", line: T.enough },
                { id: "fetch", line: T.fetch },
              ]}
              onPick={judge}
            />
            <span className="average-recount">
              <BigButton tone="plain" pop onClick={recount}>
                <Txt line={T.recount} />
              </BigButton>
            </span>
            <Hint key={s.visit} line={T.hintJudge} />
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
            <span className="average-recount">
              <BigButton tone="plain" pop onClick={recount}>
                <Txt line={T.recount} />
              </BigButton>
            </span>
            <Hint key={`h${s.visit}`} line={T.hintWhy} />
          </>
        )}
        {step === "idea" && (
          <>
            <MoreExamples quiet guide line={T.exMore} onClick={() => openExample(0)} />
            <PractiseButton onClick={goPractice} />
            <Hint key={s.visit} line={T.hintIdea} silent />
          </>
        )}
      </Actions>
      <AverageLook />
    </>
  );
}

/**
 * Set 2: the ribbon first, then the gaps. From the second miss she may ask KI-tty to show the method,
 * which she does on set 1 only, so the 6 of this set stays hers to find.
 */
function Set2({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const [demo, setDemo] = useState(false);
  // True while the show runs: every step of its chain checks it, so a late callback never moves set 2.
  const live = useRef(false);
  const lv = useLevel({ start: SET2, unit: 1, item: NUT, count, after: T.fillDo, onLevel: finish });
  useWatch(demo);

  function finish() {
    celebrate(k, "step");
    k.react("hop");
    k.say(T.set2Done, { mood: "proud", then: () => k.say(T.hintToBig, { mood: "curious" }) });
  }

  const restore = () => {
    lv.setPiles(SET2);
    lv.setRibbon(null);
    lv.setPhase("place");
    lv.resetMisses();
    setDemo(false);
  };

  /** The show is over: set 2 comes back unlocked. Runs once, at the chain's end (the kit always ends a `then`). */
  const end = () => {
    if (!live.current) return;
    live.current = false;
    k.cut();
    sfx.whoosh();
    restore();
    k.say(T.nowYou, { mood: "curious" });
  };

  /** KI-tty lays the ribbon on set 1 at 6, then at 5, and hands set 2 back. Everything is locked meanwhile. */
  const showHow = () => {
    k.cut();
    live.current = true;
    setDemo(true);
    lv.setPiles(SET1);
    lv.setRibbon(null);
    lv.setPhase("place");
    k.say(T.watch, {
      mood: "proud",
      then: () =>
        k.later(SHOW_BEAT.short, () => {
          if (!live.current) return;
          lv.setRibbon(6);
          k.say(T.demo6, {
            mood: "thinking",
            then: () =>
              k.later(SHOW_BEAT.short, () => {
                if (!live.current) return;
                lv.setRibbon(5);
                sfx.group();
                // 1600 ms: the ribbon at 5 stays in view before set 2 comes back.
                k.say(T.demo5, { mood: "happy", then: () => k.later(1600, end) });
              }),
          });
        }),
    });
  };

  const showOffer = lv.phase === "place" && afterMisses(lv.misses, false, true) && !demo;
  useHelp(lv.phase === "done" ? T.helpToBig : lv.phase === "fill" ? T.helpFill : afterMisses(lv.misses, T.helpRibbon, T.helpShow));

  return (
    <>
      <Scene>
        <LevelBoard
          piles={lv.piles}
          unit={1}
          rows={8}
          carriers={FAMILY}
          item="nut"
          ladder
          ribbon={lv.ribbon}
          phase={lv.phase}
          count={count}
          onPlace={lv.place}
        />
      </Scene>
      <Actions>
        {showOffer && (
          <BigButton tone="sun" pop guide onClick={showHow}>
            <Txt line={T.showBtn} />
          </BigButton>
        )}
        {lv.phase === "done" && (
          <BigButton tone="sun" pop guide onClick={onNext}>
            <Txt line={T.toBig} /> ▶
          </BigButton>
        )}
        {!demo && lv.phase === "place" && <Hint line={showOffer ? T.hintShow : T.hintRibbon} />}
        {lv.phase === "fill" && <Hint line={T.hintFill} silent />}
        {lv.phase === "done" && <Hint line={T.hintToBig} silent />}
      </Actions>
      <AverageLook />
    </>
  );
}

/** The big set on tens rods: the ribbon at 40 shows 3 above and 3 below, and only 3 chestnuts move. */
function BigSet({ onDone }: { onDone: () => void }) {
  const count = useCounting();
  const lv = useLevel({ start: BIG, unit: 10, item: NUT, count, after: T.fillDo, onLevel: onDone });
  useHelp(lv.phase === "fill" ? T.helpFill : T.helpBig);
  return (
    <>
      <Scene>
        <LevelBoard
          piles={lv.piles}
          unit={10}
          rows={6}
          carriers={FAMILY}
          item="nut"
          ladder
          ribbon={lv.ribbon}
          phase={lv.phase}
          count={count}
          onPlace={lv.place}
        />
      </Scene>
      <Actions>
        {lv.phase === "place" && <Hint line={T.hintBig} />}
        {lv.phase === "fill" && <Hint line={T.hintFill} silent />}
      </Actions>
      <AverageLook />
    </>
  );
}
