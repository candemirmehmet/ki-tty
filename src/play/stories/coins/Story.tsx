import { useRef, useState } from "react";
import type { MouseEvent } from "react";
import {
  Actions,
  BigButton,
  FishSvg,
  Hint,
  JudgeButtons,
  KIT,
  MoreExamples,
  NumberChoices,
  Person,
  PracticeBar,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  pick,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Lang, StepDef } from "../../kit/index.ts";
import { BusSvg, PurseIcon } from "./art.tsx";
import { SPEC, huntLoses, huntOptions } from "./draws.ts";
import { EX_COUNT, ExampleScene } from "./examples.tsx";
import { Box, CoinsLook, HomePay, LandPay, Sum, YesNo } from "./parts.tsx";
import type { HomeDone, Item, Rel } from "./parts.tsx";
import { KATZEN, SETS, greedy, prefix } from "./money.ts";
import { Round } from "./practice.tsx";
import { T, money } from "./text.ts";

/**
 * Nine steps (5.3 F): the title; paying 8 the slow way, then swapping to fewer pieces (phases pay, swap); 38
 * and 27 with notes; Katzenland, KI-tty's claim and her own lighter purse (phases katzen, mine); the hunt for
 * another amount; the decision, then the WHY (phases decide, why); the idea; the examples; practice. A dot
 * restarts its step at the first phase; the later phases come only through her own flow.
 */
type Step = "intro" | "pay" | "notes" | "katzen" | "hunt" | "decide" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "pay", kind: "show", line: T.pay8, help: T.helpPay8 },
  { id: "notes", kind: "show", line: T.notes38, help: T.helpNotes },
  { id: "katzen", kind: "decide", help: T.helpKatzen }, // onEnter: the claim, then Katzenland
  { id: "hunt", kind: "show", line: T.huntAsk, help: T.helpHunt },
  { id: "decide", kind: "decide", line: T.decideQ, mood: "proud", help: T.helpDecide }, // phase why: the WhyChooser asks "Warum?"
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: idea, idea2, useful
  { id: "examples", kind: "examples" }, // each example says its own opening line and help
  { id: "practice", kind: "practice" }, // each round says its own opening line and help
];

/** Her purse in the swap phase when the board mounts there (a language switch remounts it in that language's money). */
const SWAP_START: Readonly<Record<Lang, readonly number[]>> = { de: [2, 2, 1, 1, 1, 1], tr: [1, 1, 1, 1, 1, 1, 1, 1] };
const NOTES = [38, 27] as const;
const K6 = [4, 1, 1];
const M6 = [3, 3];
const K10 = [4, 4, 1, 1];
const M10 = [4, 3, 3];
/**
 * The second click of a double click on the verdict lands where the WHY cards now are. Clicks this soon after the
 * WHY opens are dropped, so that click picks no card and skips no phase.
 */
const WHY_SETTLE_MS = 500;
const items = (l: readonly number[], tag: string): Item[] => l.map((v, i) => ({ uid: `${tag}${i}`, v }));

export function CoinsStory() {
  const k = useKitty();
  const c = useCounting();
  const practice = usePractice(SPEC);
  const [payPhase, setPayPhase] = useState<"pay" | "swap">("pay");
  const [katzenPhase, setKatzenPhase] = useState<"katzen" | "mine">("katzen");
  const [decidePhase, setDecidePhase] = useState<"decide" | "why">("decide");
  const [swapDone, setSwapDone] = useState(false);
  const [round, setRound] = useState(0);
  const claimSaid = useRef(false);
  // False from the end of 27 until the recipe line is heard: payKitty says it first if it was cut.
  const recipeSaid = useRef(true);
  const [paid, setPaid] = useState(false);
  const answer = useRef<"yes" | "no" | null>(null);
  const [mineDone, setMineDone] = useState(false);
  const [mineTries, setMineTries] = useState(0);
  // The hunt's four amounts, drawn once per visit in onEnter.
  const [hunt, setHunt] = useState<readonly number[]>([]);
  const [huntA, setHuntA] = useState<number | null>(null);
  const [huntKey, setHuntKey] = useState(0);
  // The rule won at huntA: both purses stay on screen until she taps the next amount.
  const [huntWon, setHuntWon] = useState(false);
  const [tried, setTried] = useState<readonly number[]>([]);
  const [found, setFound] = useState(false);
  const [tries10, setTries10] = useState(0);
  // A double tap says a reaction once: "Ja, immer" while its explanation runs, a WHY card while its own runs.
  const gentle = useRef(false);
  const whyRun = useRef<string | null>(null);
  const whyAt = useRef(0);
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
      // As if every step before this one were done; a merged step starts at its first phase.
      setPayPhase("pay");
      setKatzenPhase("katzen");
      setDecidePhase("decide");
      setSwapDone(false);
      setRound(0);
      setPaid(false);
      setMineDone(false);
      setMineTries(0);
      setHuntA(null);
      setHuntWon(false);
      setTried([]);
      setFound(false);
      setTries10(0);
      gentle.current = false;
      whyRun.current = null;
      answer.current = null;
      recipeSaid.current = true;
      if (id === "katzen") {
        claimSaid.current = false;
        sayClaim(() => k.say(T.katzenland));
      }
      if (id === "hunt") setHunt(huntOptions());
      if (id === "idea") sayIdea();
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "examples");
        if (nextFrom.current === null) lastEx.current = EX_COUNT - 1;
        nextFrom.current = null;
        practice.next(nextBand.current);
        nextBand.current = undefined;
      }
    },
  });
  const step = s.step;
  // The WHY phase has the help of the old why step; every other phase's board sets its own or keeps the step's.
  useHelp(step === "decide" && decidePhase === "why" ? T.helpWhy : null);

  // Declarations, so `onEnter` above can use them whenever the steps call it.
  function sayClaim(then?: () => void) {
    k.say(T.claim, {
      mood: "proud",
      then: () => {
        claimSaid.current = true;
        then?.();
      },
    });
  }
  function sayIdea() {
    k.say(T.idea, { mood: "proud", then: () => k.say(T.idea2, { then: () => k.say(T.useful) }) });
  }

  const toPractice = (where: "idea" | "examples", band?: Band) => {
    nextBand.current = band;
    nextFrom.current = where;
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

  const next = (to: Step) => (
    <BigButton tone="go" quiet guide onClick={() => s.go(to)}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );

  // Phase pay: exactly 8 in many pieces. The tray comes at once (the swap phase); the lines only talk about it.
  const payExact = (_list: number[], countPurse: (then: () => void) => void): boolean => {
    sfx.group();
    setPayPhase("swap");
    countPurse(() => k.say(T.paid8, { then: () => k.say(T.offerSwap) }));
    return true;
  };
  const swapFinished = (d: HomeDone) => {
    k.react("hop");
    setSwapDone(true);
    k.say(T.swapDone, { queue: d.swapped });
  };

  const notesDone = (d: HomeDone) => {
    sfx.group();
    const paidLine = pick(T.lightDone, NOTES[round]);
    if (round === 0) {
      setRound(1);
      const go = () => k.say(T.notes27);
      k.say(paidLine, { queue: d.swapped, then: d.startBig ? () => k.say(T.startBig, { then: go }) : go });
      return;
    }
    setPaid(false);
    setKatzenPhase("katzen");
    answer.current = null;
    claimSaid.current = false;
    recipeSaid.current = false;
    s.to("katzen");
    k.say(paidLine, {
      queue: d.swapped,
      then: () => sayRecipe(() => sayClaim(() => k.say(T.katzenland))),
    });
  };

  function sayRecipe(then: () => void) {
    k.say(T.recipe, {
      then: () => {
        recipeSaid.current = true;
        then();
      },
    });
  }

  const payKitty = () => {
    k.cut();
    setPaid(true);
    const count = () =>
      c.run("kitty", 3, {
        say: (i) => String(prefix(K6)[i - 1]),
        then: () => k.say(T.kittyPaid, { then: () => k.say(T.lightestQ) }),
      });
    // She must have heard the recipe and the claim she is about to judge.
    if (!recipeSaid.current) sayRecipe(() => sayClaim(count));
    else if (claimSaid.current) count();
    else sayClaim(count);
  };

  const answerKatzen = (a: "yes" | "no") => {
    // A second tap after the answer opened her purse.
    if (katzenPhase === "mine") return;
    k.cut();
    answer.current = a;
    setMineDone(false);
    setMineTries(0);
    setKatzenPhase("mine");
    k.say(a === "no" ? T.showMe : T.checkIt);
  };

  const echo = (right: "yes" | "no") => (answer.current === null ? null : answer.current === right ? T.youWereRight : T.goodCheck);

  const mineExact = (_list: number[], rel: Rel): boolean => {
    if (rel === "lighter") {
      sfx.group();
      k.react("search");
      setMineDone(true);
      const e = echo("no");
      const oops = () => k.say(T.oops, { mood: "confused" });
      k.say(T.found6, { mood: "confused", then: e ? () => k.say(e, { then: oops }) : oops });
      return true;
    }
    setMineTries((t) => t + 1);
    k.say(rel === "same" ? T.same : T.heavier);
    return false;
  };

  const huntPick = (a: number) => {
    // The amount already being paid: a double tap would restart the count and say every number twice.
    if (a === huntA && !huntWon) return;
    k.cut();
    setHuntA(a);
    setHuntWon(false);
    setHuntKey((x) => x + 1);
    const list = greedy(a, KATZEN.values);
    const run = prefix(list);
    c.run("kitty", list.length, { say: (i) => String(run[i - 1]), then: () => k.say(T.huntPaid) });
  };

  // Only 10 among the hunt's amounts loses (huntOptions), and huntFound names it.
  const huntLost = huntA !== null && huntLoses(huntA);

  const huntExact = (_list: number[], rel: Rel): boolean => {
    if (huntA === null) return false;
    if (!huntLost) {
      // The rule wins here: both purses stay side by side to compare, the amounts are open again, and
      // the next tap clears the board (huntPick).
      k.say(rel === "heavier" ? T.huntWinLighter : T.huntWinSame);
      setTried((t) => (t.includes(huntA) ? t : [...t, huntA]));
      setHuntWon(true);
      return true;
    }
    if (rel === "lighter") {
      sfx.group();
      k.react("cheer");
      setFound(true);
      setTried((t) => (t.includes(huntA) ? t : [...t, huntA]));
      k.say(T.huntFound);
      return true;
    }
    setTries10((t) => t + 1);
    k.say(rel === "same" ? T.same : T.heavier);
    return false;
  };

  const countBoth = (then?: () => void) =>
    c.run("k6", 3, {
      say: (i) => String(prefix(K6)[i - 1]),
      then: () => c.run("m6", 2, { say: (i) => String(prefix(M6)[i - 1]), then }),
    });

  const decide = (a: "always" | "sometimes") => {
    if (decidePhase === "why") return;
    if (a === "always" && gentle.current) return;
    k.cut();
    if (a === "sometimes") {
      sfx.page();
      whyAt.current = performance.now();
      setDecidePhase("why");
      return;
    }
    gentle.current = true;
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(T.decideGentle, {
      then: () =>
        countBoth(() => {
          gentle.current = false;
          k.say(T.hintDecide);
        }),
    });
  };

  const settleWhy = (e: MouseEvent) => {
    if (performance.now() - whyAt.current < WHY_SETTLE_MS) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  const why = (id: string) => {
    if (id === whyRun.current) return;
    k.cut();
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    whyRun.current = id;
    const over = () => {
      whyRun.current = null;
      k.say(T.whyOnce);
    };
    sfx.lookAgain();
    k.react("wrongPick");
    if (id === "b") k.say(T.whyGentleB, { then: () => c.run("m6", 2, { say: (i) => String(prefix(M6)[i - 1]), then: over }) });
    else k.say(T.whyGentleC, { then: () => countBoth(over) });
    k.later(4000, () => k.setMood("curious"));
  };

  if (step === "examples") {
    const last = exIdx >= EX_COUNT - 1;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        idx={exIdx}
        backLine={exIdx === 0 ? T.toIdea : T.exPrev}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={last ? undefined : () => openExample(exIdx + 1)}
        onPractise={() => toPractice("examples")}
      />
    );
  }

  if (step === "practice") {
    const r = practice.round;
    // The "◀ ..." text button stays: BackArrow and PracticeBar back show only "◀" (FT47).
    const acts = (
      <div className="coins-acts">
        <BigButton tone="plain" quiet onClick={backFromPractice}>
          ◀ <Txt line={from === "idea" ? T.toIdea : T.exBack} />
        </BigButton>
        <PracticeBar practice={practice} guide={doneRound === r} />
      </div>
    );
    return practice.nums ? (
      <Round key={r} draw={practice.nums} band={practice.band} onDone={() => setDoneRound(r)} actions={acts} />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions>{acts}</Actions>
      </>
    );
  }

  if (step === "pay") {
    const swap = payPhase === "swap";
    return (
      // Keyed by language: the dish, the bank and her purse hold that language's money (K8).
      <HomePay
        key={`h${s.visit}-${k.lang}`}
        amount={8}
        owner="kitty"
        source={swap ? "none" : "dish"}
        start={swap ? SWAP_START[k.lang] : undefined}
        tray={swap}
        pic={<BusSvg size={56} />}
        help={swap ? T.helpSwap : T.helpPay8}
        doneHelp={swap ? T.helpSwap : undefined}
        onExact={payExact}
        onDone={swapFinished}
        actions={swapDone && next("notes")}
      />
    );
  }

  if (step === "notes") {
    const amt = NOTES[round];
    return (
      <HomePay
        key={`n${s.visit}-${round}-${k.lang}`}
        amount={amt}
        owner="kitty"
        source="bank"
        showHow
        guideBiggest={false}
        pic={round === 0 ? <BusSvg size={56} /> : <Person who="babaanne" size={40} />}
        help={T.helpNotes}
        onDone={notesDone}
      />
    );
  }

  if (step === "katzen") {
    const mine = katzenPhase === "mine";
    // Not keyed by language: Miau is the same in both, and a remount would reshuffle the verdict (Review Focus 1).
    return (
      <LandPay
        key={`l${s.visit}`}
        land={KATZEN}
        amount={6}
        kitty={paid || mine ? K6 : []}
        kittyShown={c.shown("kitty")}
        her={mine ? "mine" : null}
        open={mine && !mineDone}
        onExact={mineExact}
        pic={<FishSvg size={48} />}
        hint={mine ? (mineDone ? null : T.hintFill) : paid ? T.hintLightest : T.hintPayKitty}
        help={mine ? (!mineDone && mineTries >= 2 ? T.helpMine2 : T.helpBuild) : paid ? T.helpLightest : T.helpKatzen}
        guideValue={mine && mineTries >= 2 ? KATZEN.mid : undefined}
        actions={
          mine ? (
            mineDone && next("hunt")
          ) : paid ? (
            <YesNo onPick={answerKatzen} />
          ) : (
            <BigButton tone="go" guide onClick={payKitty}>
              <Txt line={T.payBtn} />
            </BigButton>
          )
        }
      />
    );
  }

  if (step === "hunt") {
    return (
      <LandPay
        key={`u${s.visit}-${huntKey}`}
        land={KATZEN}
        amount={huntA}
        kitty={huntA === null ? [] : greedy(huntA, KATZEN.values)}
        kittyShown={c.shown("kitty")}
        her="mine"
        open={huntA !== null && !found && !huntWon}
        onExact={huntExact}
        above={
          !found && (
            <NumberChoices
              options={hunt}
              onPick={huntPick}
              picked={huntWon ? null : huntA}
              tried={tried}
              text={(n) => money(n, "miau")}
              label={T.hintHunt}
            />
          )
        }
        side={<SixPair />}
        hint={found ? null : huntA === null || huntWon ? T.hintHunt : T.hintFill}
        help={
          found ? null : huntA === null || huntWon ? T.helpHunt : huntLost && tries10 >= 2 ? pick(T.helpMid, KATZEN.mid) : T.helpBuild
        }
        guideValue={huntLost && tries10 >= 2 ? KATZEN.mid : undefined}
        actions={found && next("decide")}
      />
    );
  }

  if (step === "decide") {
    return (
      <>
        <Scene>
          <Evidence k6={c.shown("k6")} m6={c.shown("m6")} lang={k.lang} />
          <CoinsLook />
        </Scene>
        <Actions>
          {decidePhase === "decide" ? (
            <>
              <Hint key={s.visit} line={T.hintDecide} />
              <JudgeButtons
                choices={[
                  { id: "always", line: T.yesAlways },
                  { id: "sometimes", line: T.onlySometimes },
                ]}
                onPick={decide}
              />
            </>
          ) : (
            <>
              <div style={{ display: "contents" }} onClickCapture={settleWhy}>
                <WhyChooser
                  key={s.visit}
                  reasons={[
                    { id: "a", text: T.whyA },
                    { id: "b", text: T.whyB },
                    { id: "c", text: T.whyC },
                  ]}
                  right="a"
                  onPick={why}
                />
                {/* Inside the settle guard too: the second tap of a double tap may land on the hint. */}
                <Hint key={`h${s.visit}`} line={T.hintWhy} />
              </div>
            </>
          )}
        </Actions>
      </>
    );
  }

  // Idea: the hand-made practice button without the arrow stays, PractiseButton would add it (FT47).
  if (step === "idea") {
    const home = greedy(38, SETS[k.lang]);
    return (
      <>
        <Scene>
          <div className="coins-pair">
            <div className="coins-col">
              <Box variant="purse" owner="kitty" items={items(home, "i")} kind="home" unit="fr" closed label={T.purse("kitty", 38, "fr")} />
              <Sum list={home} />
            </div>
          </div>
          <div className="coins-sky">
            <SixPair big />
          </div>
          <CoinsLook />
        </Scene>
        <Actions>
          <Hint key={s.visit} line={T.hintIdea} />
          <div className="coins-acts">
            <MoreExamples line={T.exMore} quiet guide onClick={() => openExample(0)} />
            <BigButton tone="go" quiet onClick={() => toPractice("idea")}>
              <Txt line={KIT.practise} />
            </BigButton>
          </div>
        </Actions>
      </>
    );
  }

  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <Person who="babaanne" size={72} />
          <PurseIcon size={100} />
          <BusSvg size={120} />
        </TitleCard>
        <CoinsLook />
      </Scene>
      <Actions>
        <StartButton
          quiet
          onClick={() => {
            sfx.meow();
            s.go("pay");
          }}
        />
      </Actions>
    </>
  );
}

/** The two 6 Miau purses, small: KI-tty's 4 + 1 + 1 and her 3 + 3. */
function SixPair({ big = false }: { big?: boolean }) {
  return (
    <div className="coins-chips">
      <div className="coins-chip">
        <Box variant="purse" owner="kitty" items={items(K6, "a")} kind="cat" unit="miau" small label={T.purse("kitty", 6, "miau")} />
        <Sum list={K6} small={!big} />
      </div>
      <div className="coins-chip">
        <Box variant="purse" owner="mine" items={items(M6, "b")} kind="cat" unit="miau" small label={T.purse("mine", 6, "miau")} />
        <Sum list={M6} small={!big} />
      </div>
    </div>
  );
}

/** Step decide: the two 6 Miau purses large, then the 10 Miau pair and the Franken purse as small chips. */
function Evidence({ k6, m6, lang }: { k6: number; m6: number; lang: Lang }) {
  return (
    <div className="coins-sky">
      <div className="coins-pair">
        <div className="coins-col">
          <Box variant="purse" owner="kitty" items={items(K6, "a")} kind="cat" unit="miau" width={300} glow={k6} label={T.purse("kitty", 6, "miau")} />
          <Sum list={K6} />
        </div>
        <div className="coins-col">
          <Box variant="purse" owner="mine" items={items(M6, "b")} kind="cat" unit="miau" width={300} glow={m6} label={T.purse("mine", 6, "miau")} />
          <Sum list={M6} />
        </div>
      </div>
      <div className="coins-chips">
        <div className="coins-chip">
          <Box variant="purse" owner="kitty" items={items(K10, "c")} kind="cat" unit="miau" small label={T.purse("kitty", 10, "miau")} />
          <Sum list={K10} small />
        </div>
        <div className="coins-chip">
          <Box variant="purse" owner="mine" items={items(M10, "d")} kind="cat" unit="miau" small label={T.purse("mine", 10, "miau")} />
          <Sum list={M10} small />
        </div>
        <Box variant="purse" owner="kitty" items={items(greedy(38, SETS[lang]), "e")} kind="home" unit="fr" small closed label={T.purse("kitty", 38, "fr")} />
      </div>
    </div>
  );
}
