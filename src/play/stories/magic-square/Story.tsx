import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, JudgeButtons, KIT, Person, PracticeBar, Scene, StartButton, TitleCard, Txt, WhyChooser, pick, sfx, useHelp, useKitty, usePractice, useSteps } from "../../kit/index.ts";
import type { Bi, GridFly, StepDef } from "../../kit/index.ts";
import { TulipBedIcon } from "./art.tsx";
import { ExampleScreen, EXAMPLES, IdeaScreen } from "./examples.tsx";
import { HeapBoard } from "./heap.tsx";
import { CENTRE, CENTRE_LINES, EMPTY, STORY_SET, freeMove, inRow, isFull, litCount, nextPair, pairMove, pairsFor, roundOptions, withCentre } from "./logic.ts";
import type { Bed } from "./logic.ts";
import { usePairs } from "./pairs.ts";
import { BedBoard, CentreList, MagicLook } from "./parts.tsx";
import type { BedBoardProps, CentreCard } from "./parts.tsx";
import { DuererRound, NormalRound, SPEC, TriangleRound } from "./practice.tsx";
import type { RoundKit } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The steps: the title, the slow way (fill the bed by hand), the heap tool (45 shared into 15s), KI-tty's
 * claim with the 9 in the middle, the search for a better centre, the WHY, the fast way, the idea with its
 * examples, practice.
 */
type Step = "intro" | "try" | "heap" | "claim" | "centre" | "why" | "finish" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "try", kind: "show", line: T.tryDo, help: T.helpTry },
  { id: "heap", kind: "show", line: T.heapDo, help: T.helpHeap },
  { id: "claim", kind: "decide", mood: "proud", help: T.helpPairs }, // onEnter: the claim, then what to do
  { id: "centre", kind: "show", line: T.centreIntro, help: T.helpCentre },
  { id: "why", kind: "why", line: KIT.whyPrompt, help: T.helpWhy },
  { id: "finish", kind: "show", line: T.finishDo, help: T.helpFinish },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its lines
  { id: "practice", kind: "practice" }, // every round says its own line and help
];

/** The why step entered by the step bar: 5 in the middle with its four pairs, not yet a solution. */
const WHY_BED: Bed = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const REASONS = [
  { id: "a", text: T.whyA },
  { id: "b", text: T.whyB },
  { id: "c", text: T.whyC },
];
const EVENS = [2, 4, 6, 8];
/** The why step's bed: cells of 68 px (the 56 px bags still fit), 66 px lower than the other bed steps. */
const WHY_PITCH = 76;

const bagOf = (piece: string): number => Number(piece.slice(1));
const placeOf = (spot: string): number | "row" => (spot === "row" ? "row" : Number(spot.slice(1)));

function withCards(cards: readonly CentreCard[], add: readonly CentreCard[]): CentreCard[] {
  return add.reduce<CentreCard[]>((acc, a) => (acc.some((x) => x.c === a.c) ? acc : [...acc, a]), [...cards]);
}

export function MagicSquareStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [bed, setBed] = useState<Bed>(EMPTY);
  const [cards, setCards] = useState<readonly CentreCard[]>([]);
  const [fullOnce, setFullOnce] = useState(false);
  const [judge, setJudge] = useState(false);
  const [finished, setFinished] = useState(false);
  const [fly, setFly] = useState<GridFly | null>(null);
  const [exIdx, setExIdx] = useState(-1);
  const [doneRound, setDoneRound] = useState(-1);
  // Per practice visit: values fixed for a round, and whether sides of 9 came yet.
  const cache = useRef(new Map<string, unknown>());
  const tri1 = useRef(false);

  const sayIdea = () => {
    k.say(T.idea, { mood: "proud" });
    k.say(T.ideaTurn, { queue: true });
    k.say(T.useful, { queue: true });
  };
  const record = (c: number, lit: number) =>
    setCards((cs) => (cs.some((x) => x.c === c) ? cs.map((x) => (x.c === c ? { c, lit } : x)) : [...cs, { c, lit }]));

  const pairs = usePairs({
    bed,
    setBed,
    set: STORY_SET,
    t: 10,
    target: 15,
    offset: 0,
    onSolved: () => {
      sfx.done();
      k.react("cheer");
      setFinished(true);
      k.say(T.finishDone, { mood: "happy" });
    },
  });

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      setJudge(false);
      setFinished(false);
      setFullOnce(false);
      setExIdx(-1);
      setFly(null);
      pairs.reset();
      if (id === "claim") {
        setBed(withCentre(9));
        setCards([]);
        setFly({ key: `claim-${Date.now()}`, order: ["bag-9"], stagger: 0 });
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimDo, { queue: true });
      } else if (id === "centre") {
        setBed(EMPTY);
        setCards([{ c: 9, lit: 2 }]);
      } else if (id === "why") {
        setBed(WHY_BED);
        setCards((cs) => withCards(cs, [{ c: 9, lit: 2 }, { c: 5, lit: 4 }]));
      } else if (id === "finish") {
        setBed(withCentre(5));
      } else setBed(EMPTY);
      if (id === "idea") sayIdea();
      if (id === "practice") {
        cache.current.clear();
        tri1.current = false;
        practice.next();
      }
    },
  });
  const step = s.step;

  // The centre step: the centre set, how many pairs it has, how many lines glow; stuck when all its pairs lie.
  const c = bed[CENTRE];
  const p = c === null ? 0 : pairsFor(c, STORY_SET, 15).length;
  const litC = litCount(bed, 15, CENTRE_LINES);
  const choosing = c === null || litC >= p;

  const helpLine: Bi | null =
    step === "claim" ? (judge ? T.helpJudge : null) : step === "centre" ? (choosing ? null : T.helpPairs) : step === "finish" ? (finished ? T.helpNext : null) : null;
  useHelp(helpLine);

  if (step === "intro")
    return (
      <>
        <Scene>
          <TitleCard title={T.title}>
            <TulipBedIcon size={200} />
            <Person who="babaanne" size={120} />
          </TitleCard>
        </Scene>
        <Actions>
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("try");
            }}
          />
        </Actions>
        <MagicLook />
      </>
    );

  if (step === "heap")
    return (
      <>
        <HeapBoard key={s.visit} onNext={() => s.go("claim")} />
        <MagicLook />
      </>
    );

  if (step === "idea") {
    const toPractice = () => s.go("practice");
    return (
      <>
        {exIdx < 0 ? (
          <IdeaScreen
            key={s.visit}
            onMore={() => {
              k.cut();
              setExIdx(0);
            }}
            onPractise={toPractice}
          />
        ) : (
          <ExampleScreen
            key={`${s.visit}:${exIdx}`}
            idx={exIdx}
            onBack={
              exIdx === 0
                ? () => s.go("idea")
                : () => {
                    k.cut();
                    setExIdx(exIdx - 1);
                  }
            }
            onMore={
              exIdx < EXAMPLES.length - 1
                ? () => {
                    k.cut();
                    setExIdx(exIdx + 1);
                  }
                : undefined
            }
            onPractise={toPractice}
          />
        )}
        <MagicLook />
      </>
    );
  }

  if (step === "practice") {
    const round = practice.round;
    const once = <V,>(key: string, make: () => V): V => {
      const id = `${round}:${key}`;
      if (!cache.current.has(id)) cache.current.set(id, make());
      return cache.current.get(id) as V;
    };
    const kit: RoundKit = {
      options: (key, right, small, large) => once(key, () => roundOptions(key, right, small, large)),
      once,
      scope: `ms-r${round}`,
      onDone: () => setDoneRound(round),
      bar: <PracticeBar practice={practice} back={{ label: T.toIdea, onClick: () => s.go("idea") }} guide={doneRound === round} />,
    };
    const nums = practice.nums;
    if (!nums)
      return (
        <>
          <Scene>{null}</Scene>
          <Actions>{kit.bar}</Actions>
          <MagicLook />
        </>
      );
    // Sides of 9 come before sides of 12 in a visit.
    const mode = once("mode", () => {
      const m = nums.mode === 2 && !tri1.current ? 1 : nums.mode;
      if (m === 1) tri1.current = true;
      return m;
    });
    return (
      <>
        {mode === 0 ? (
          <NormalRound key={round} off={nums.k} kit={kit} />
        ) : mode === 3 ? (
          <DuererRound key={round} kit={kit} />
        ) : (
          <TriangleRound key={round} S={mode === 1 ? 9 : 12} kit={kit} />
        )}
        <MagicLook />
      </>
    );
  }

  // The bed steps share one board, so a bag that changes from piece to scenery stays where it is.
  let board: Omit<BedBoardProps, "order" | "scope">;
  let actions: ReactNode;
  const hintTap = (line: Bi) => (
    <div className="magic-square-hintwrap" data-guide="tap">
      <Hint line={line} />
    </div>
  );

  if (step === "try") {
    const full = isFull(bed);
    board = {
      bed,
      free: true,
      chips: "all",
      target: null,
      rowAccepts: true,
      patch: () => ({ accepts: true }),
      guideBag: full ? null : inRow(STORY_SET, bed)[0],
      guidePatch: full ? null : bed.indexOf(null),
      panel: <Person who="babaanne" size={120} />,
      onPlace: (piece, spot) => {
        const n = bagOf(piece);
        const to = placeOf(spot);
        if (to === "row" && !bed.includes(n)) return undefined;
        const next = freeMove(bed, n, to);
        setBed(next);
        if (isFull(next) && !fullOnce) {
          k.cut();
          sfx.group();
          setFullOnce(true);
          k.say(T.tryFull, { mood: "happy" });
          return undefined;
        }
        return true;
      },
    };
    actions = (
      <>
        <Hint line={fullOnce ? T.hintToHeap : T.hintTry} />
        {fullOnce && (
          <BigButton
            tone="go"
            pop
            guide={full}
            onClick={() => {
              k.cut();
              s.go("heap");
            }}
          >
            <Txt line={T.btnHeap} /> ▶
          </BigButton>
        )}
      </>
    );
  } else if (step === "claim") {
    const next = judge ? null : nextPair(bed, 9, STORY_SET, 15);
    board = {
      bed,
      chips: "centre",
      target: 15,
      rowAccepts: true,
      // While she judges, the bed is her decision; the claim's fly is not replayed when it remounts.
      decide: judge,
      fly: judge ? null : fly,
      patch: (i) => ({ accepts: i !== CENTRE && bed[i] === null }),
      guideBag: next?.bag ?? null,
      guidePatch: next?.patch ?? null,
      panel: <CentreList cards={cards} />,
      onPlace: (piece, spot) => {
        const n = bagOf(piece);
        const to = placeOf(spot);
        if (to === "row") {
          const back = pairMove(bed, n, "row", 6, STORY_SET);
          if (!back) return undefined;
          setBed(back);
          return true;
        }
        k.cut();
        const moved = pairMove(bed, n, to, 6, STORY_SET);
        if (!moved) {
          k.say(pick(T.pairNone, 9), { mood: "thinking" });
          return false;
        }
        setBed(moved);
        sfx.group();
        if (!judge && litCount(moved, 15, CENTRE_LINES) === 2) {
          record(9, 2);
          setJudge(true);
          k.say(T.stuck9, { mood: "thinking" });
        }
        return undefined;
      },
    };
    actions = judge ? (
      <>
        {hintTap(T.hintJudge)}
        <JudgeButtons
          choices={[
            { id: "swap", line: T.btnSwap },
            { id: "other", line: T.btnOther },
          ]}
          onPick={(id) => {
            k.cut();
            if (id === "swap") {
              k.say(T.judgeSwap, { mood: "curious" });
              return;
            }
            setBed(EMPTY);
            setJudge(false);
            s.to("centre");
            k.say(T.centreIntro, { mood: "curious" });
          }}
        />
      </>
    ) : (
      <Hint line={T.hintPairs} />
    );
  } else if (step === "centre") {
    // Choosing: while the list has no even centre, the hand brings the lowest even bag without a card; after
    // that it marks only the centre patch. It never rings the 5.
    let guideBag: number | null = null;
    let guidePatch: number | null = null;
    let tapPatch: number | null = null;
    if (choosing) {
      const even = cards.some((x) => x.c % 2 === 0);
      const bag = even ? undefined : EVENS.find((e) => !cards.some((x) => x.c === e) && e !== c);
      if (bag !== undefined) {
        guideBag = bag;
        guidePatch = CENTRE;
      } else tapPatch = CENTRE;
    } else if (c !== null) {
      const np = nextPair(bed, c, STORY_SET, 15);
      guideBag = np?.bag ?? null;
      guidePatch = np?.patch ?? null;
    }
    board = {
      bed,
      chips: "centre",
      target: 15,
      rowAccepts: true,
      patch: (i) => (i === CENTRE ? { accepts: true } : c === null ? { accepts: true, unmarked: true } : { accepts: bed[i] === null }),
      guideBag,
      guidePatch,
      tapPatch,
      tapHelp: T.helpCentre,
      panel: <CentreList cards={cards} />,
      onPlace: (piece, spot) => {
        const n = bagOf(piece);
        const to = placeOf(spot);
        if (to === "row") {
          const back = pairMove(bed, n, "row", 15 - (c ?? 0), STORY_SET);
          if (!back) return undefined;
          setBed(back);
          return true;
        }
        k.cut();
        if (to === CENTRE) {
          if (n === c) return undefined;
          setBed(withCentre(n));
          k.say(pick(T.centreNew, n));
          return true;
        }
        if (c === null) {
          k.say(T.pOuterFirst, { mood: "thinking" });
          return false;
        }
        const moved = pairMove(bed, n, to, 15 - c, STORY_SET);
        if (!moved) {
          k.say(pick(T.pairNone, c), { mood: "thinking" });
          return false;
        }
        setBed(moved);
        const lit = litCount(moved, 15, CENTRE_LINES);
        if (lit <= litC) return true;
        sfx.group();
        if (lit < p) return undefined;
        record(c, p);
        if (p === 4) {
          sfx.done();
          k.react("hop");
          s.to("why");
          k.say(T.centreFour, { mood: "happy" });
          k.say(KIT.whyPrompt, { queue: true });
        } else k.say(pick(T.centreStuck, p), { mood: "thinking" });
        return undefined;
      },
    };
    actions = <Hint line={choosing ? T.hintCentre : T.hintPairs} />;
  } else if (step === "why") {
    board = {
      bed,
      still: true,
      // No row and a smaller bed here: the three reason cards (up to 8 lines of 21 px each) and the Hint need
      // about 340 px below the bed in the 640 px story area.
      under: <></>,
      pitch: WHY_PITCH,
      chips: "centre",
      target: 15,
      patch: () => ({ accepts: false }),
      panel: <CentreList cards={cards} />,
      onPlace: () => undefined,
    };
    actions = (
      <>
        <WhyChooser
          key={s.visit}
          reasons={REASONS}
          prompt={null}
          right="a"
          onPick={(id) => {
            k.cut();
            if (id === "b") k.say(T.whyGentleB, { mood: "thinking" });
            else if (id === "c") k.say(T.whyGentleC, { mood: "thinking" });
            else {
              sfx.done();
              k.react("cheer");
              setBed(withCentre(5));
              setFinished(false);
              pairs.reset();
              s.to("finish");
              k.say(T.whyRight, { mood: "happy" });
              k.say(T.finishDo, { queue: true });
            }
          }}
        />
        {hintTap(T.hintWhy)}
      </>
    );
  } else {
    // finish
    const g = finished ? null : pairs.guide;
    board = {
      bed,
      // A full bed not yet solved: every swap is her decision, no hand on a bag or a patch.
      decide: isFull(bed) && !finished,
      still: finished,
      chips: "all",
      target: 15,
      rowAccepts: !finished,
      patch: (i) => ({ accepts: !finished && i !== CENTRE }),
      guideBag: g?.bag ?? null,
      guidePatch: g?.patch ?? null,
      panel: <Person who="babaanne" size={120} />,
      onPlace: (piece, spot) => {
        const to = placeOf(spot);
        if (to === CENTRE) return undefined;
        return pairs.drop(bagOf(piece), to);
      },
    };
    actions = (
      <>
        <Hint line={finished ? T.hintNext : T.hintFinish} />
        {finished && (
          <BigButton
            tone="go"
            guide
            onClick={() => {
              k.cut();
              s.to("idea");
              sayIdea();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </>
    );
  }

  return (
    <>
      <Scene>
        <BedBoard key={s.visit} {...board} order={STORY_SET} scope="ms" />
      </Scene>
      <Actions>{actions}</Actions>
      <MagicLook />
    </>
  );
}
