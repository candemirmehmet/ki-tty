import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  FishSvg,
  Hint,
  KIT,
  NumberChoices,
  Person,
  PracticeBar,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Lang, Practice, StepDef } from "../../kit/index.ts";
import { BusSvg, CatCoinSvg, PurseIcon } from "./art.tsx";
import { EX_COUNT, ExampleScene } from "./examples.tsx";
import { Box, CoinsLook, HomePay, LandPay, Sum, Tap, YesNo } from "./parts.tsx";
import type { HomeDone, Item, Rel } from "./parts.tsx";
import { KATZEN, SETS, desc, greedy, prefix } from "./money.ts";
import { Round, SPEC } from "./practice.tsx";
import type { K } from "./practice.tsx";
import { T, money } from "./text.ts";

/**
 * The steps: the title; paying 8 the slow way, then swapping to fewer pieces; 38 and 27 with notes;
 * Katzenland (KI-tty's claim and her purse), her own lighter purse, the hunt for another amount; the
 * decision, the WHY, the idea; the examples; practice.
 */
type Step = "intro" | "pay" | "swap" | "notes" | "katzen" | "mine" | "hunt" | "decide" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "pay", line: T.pay8, help: T.helpPay8 },
  { id: "swap", line: T.offerSwap, help: T.helpSwap },
  { id: "notes", line: T.notes38, help: T.helpNotes(money(38)) },
  { id: "katzen", help: T.helpKatzen }, // onEnter: the claim, then Katzenland
  { id: "mine", help: T.helpBuild(money(6, "miau")) }, // onEnter: checkIt
  { id: "hunt", line: T.huntAsk, help: T.helpHunt },
  { id: "decide", line: T.decideQ, mood: "proud", help: T.helpDecide },
  { id: "why", help: T.helpWhy }, // the WhyChooser asks "Warum?"
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: idea, idea2, useful
  { id: "examples" }, // each example says its own opening line and help
  { id: "practice" }, // each round says its own opening line and help
];

/** Her purse at the start of step swap when the step bar brings her there. */
const SWAP_START: Readonly<Record<Lang, readonly number[]>> = { de: [2, 2, 1, 1, 1, 1], tr: [1, 1, 1, 1, 1, 1, 1, 1] };
const NOTES = [38, 27] as const;
const K6 = [4, 1, 1];
const M6 = [3, 3];
const K10 = [4, 4, 1, 1];
const M10 = [4, 3, 3];
const MIAU6 = money(6, "miau");
const items = (l: readonly number[], tag: string): Item[] => l.map((v, i) => ({ uid: `${tag}${i}`, v }));

export function CoinsStory() {
  const k = useKitty();
  const c = useCounting();
  const practice = usePractice(SPEC);
  const [swapDone, setSwapDone] = useState(false);
  const [round, setRound] = useState(0);
  const claimSaid = useRef(false);
  // False from the end of 27 until the recipe line is heard: payKitty says it first if it was cut.
  const recipeSaid = useRef(true);
  const [paid, setPaid] = useState(false);
  const answer = useRef<"yes" | "no" | null>(null);
  const [mineDone, setMineDone] = useState(false);
  const [mineTries, setMineTries] = useState(0);
  const [huntA, setHuntA] = useState<number | null>(null);
  const [huntKey, setHuntKey] = useState(0);
  // The rule won at huntA: both purses stay on screen until she taps the next amount.
  const [huntWon, setHuntWon] = useState(false);
  const [tried, setTried] = useState<readonly number[]>([]);
  const [found, setFound] = useState(false);
  const [tries10, setTries10] = useState(0);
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
      // As if every step before this one were done.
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
      answer.current = null;
      recipeSaid.current = true;
      if (id === "katzen") {
        claimSaid.current = false;
        sayClaim(() => k.say(T.katzenland));
      }
      if (id === "mine") k.say(T.checkIt(MIAU6));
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

  const next = (to: Step) => (
    <BigButton tone="go" quiet guide onClick={() => s.go(to)}>
      <Txt line={KIT.next} /> ▶
    </BigButton>
  );

  // Step pay: exactly 8 in many pieces. The tray comes at once (s.to); the lines only talk about it.
  const payExact = (_list: number[], countPurse: (then: () => void) => void): boolean => {
    sfx.group();
    s.to("swap");
    countPurse(() => k.say(T.paid8, { then: () => k.say(T.offerSwap) }));
    return true;
  };
  const swapFinished = (d: HomeDone) => {
    k.react("hop");
    setSwapDone(true);
    k.say(T.swapDone(d.list), { queue: d.swapped });
  };

  const notesDone = (d: HomeDone) => {
    sfx.group();
    const amt = money(NOTES[round]);
    if (round === 0) {
      setRound(1);
      const go = () => k.say(T.notes27);
      k.say(T.lightDone(amt, d.list), { queue: d.swapped, then: d.startBig ? () => k.say(T.startBig, { then: go }) : go });
      return;
    }
    setPaid(false);
    answer.current = null;
    claimSaid.current = false;
    recipeSaid.current = false;
    s.to("katzen");
    k.say(T.lightDone(amt, d.list), {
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
        then: () => k.say(T.kittyPaid, { then: () => k.say(T.lightestQ(MIAU6)) }),
      });
    // She must have heard the recipe and the claim she is about to judge.
    if (!recipeSaid.current) sayRecipe(() => sayClaim(count));
    else if (claimSaid.current) count();
    else sayClaim(count);
  };

  const answerKatzen = (a: "yes" | "no") => {
    k.cut();
    answer.current = a;
    setMineDone(false);
    setMineTries(0);
    s.to("mine");
    k.say(a === "no" ? T.showMe(MIAU6) : T.checkIt(MIAU6));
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
    k.say(rel === "same" ? T.same(MIAU6) : T.heavier(MIAU6));
    return false;
  };

  const huntPick = (a: number) => {
    k.cut();
    setHuntA(a);
    setHuntWon(false);
    setHuntKey((x) => x + 1);
    const list = greedy(a, KATZEN.values);
    const run = prefix(list);
    c.run("kitty", list.length, { say: (i) => String(run[i - 1]), then: () => k.say(T.huntPaid(money(a, "miau"), list)) });
  };

  const huntExact = (list: number[], rel: Rel): boolean => {
    if (huntA === null) return false;
    const amt = money(huntA, "miau");
    if (huntA !== 10) {
      // The rule wins here: both purses stay side by side to compare, the amounts are open again, and
      // the next tap clears the board (huntPick).
      k.say(T.huntWin(amt, rel === "heavier"));
      setTried((t) => (t.includes(huntA) ? t : [...t, huntA]));
      setHuntWon(true);
      return true;
    }
    if (rel === "lighter") {
      sfx.group();
      k.react("cheer");
      setFound(true);
      setTried((t) => (t.includes(10) ? t : [...t, 10]));
      k.say(T.huntFound(amt, desc(list)));
      return true;
    }
    setTries10((t) => t + 1);
    k.say(rel === "same" ? T.same(amt) : T.heavier(amt));
    return false;
  };

  const countBoth = (then?: () => void) =>
    c.run("k6", 3, {
      say: (i) => String(prefix(K6)[i - 1]),
      then: () => c.run("m6", 2, { say: (i) => String(prefix(M6)[i - 1]), then }),
    });

  const decide = (a: "always" | "sometimes") => {
    k.cut();
    if (a === "sometimes") {
      sfx.page();
      s.to("why");
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    k.say(T.decideGentle, { then: () => countBoth(() => k.say(T.hintDecide)) });
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: sayIdea });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble", { item: <CatCoinSvg value={3} size={34} /> });
    if (id === "b")
      k.say(T.whyGentleB, {
        then: () => c.run("m6", 2, { say: (i) => String(prefix(M6)[i - 1]), then: () => k.say(T.whyOnce) }),
      });
    else k.say(T.whyGentleC, { then: () => countBoth(() => k.say(T.whyOnce)) });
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
    const acts = (
      <div className="coins-acts">
        <BigButton tone="plain" quiet onClick={backFromPractice}>
          ◀ <Txt line={from === "idea" ? T.toIdea : T.exBack} />
        </BigButton>
        <Tap on={doneRound === r}>
          <PracticeBar practice={newRound} />
        </Tap>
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

  if (step === "pay" || step === "swap") {
    return (
      <HomePay
        key={`h${s.visit}`}
        amount={8}
        owner="kitty"
        source={step === "pay" ? "dish" : "none"}
        start={step === "swap" ? SWAP_START[k.lang] : undefined}
        tray={step === "swap"}
        pic={<BusSvg size={56} />}
        help={step === "pay" ? T.helpPay8 : T.helpSwap}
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
        key={`n${s.visit}-${round}`}
        amount={amt}
        owner="kitty"
        source="bank"
        showHow
        guideBiggest={false}
        pic={round === 0 ? <BusSvg size={56} /> : <Person who="babaanne" size={40} />}
        help={T.helpNotes(money(amt))}
        onDone={notesDone}
      />
    );
  }

  if (step === "katzen" || step === "mine") {
    const mine = step === "mine";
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
        hint={mine ? (mineDone ? null : T.hintFill(MIAU6)) : paid ? T.hintLightest : T.hintPayKitty}
        help={mine ? (mineDone ? null : mineTries >= 2 ? T.helpMine2 : T.helpBuild(MIAU6)) : paid ? T.helpLightest : T.helpKatzen}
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
    const amt = huntA === null ? null : money(huntA, "miau");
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
              options={[7, 8, 9, 10]}
              onPick={huntPick}
              picked={huntWon ? null : huntA}
              tried={tried}
              text={(n) => money(n, "miau")}
              label={T.hintHunt}
              guide={huntA === null || huntWon}
            />
          )
        }
        side={<SixPair />}
        hint={found ? null : amt === null || huntWon ? T.hintHunt : T.hintFill(amt)}
        help={
          found ? null : amt === null || huntWon ? T.helpHunt : huntA === 10 && tries10 >= 2 ? T.helpMid(KATZEN.mid) : T.helpBuild(amt)
        }
        guideValue={huntA === 10 && tries10 >= 2 ? KATZEN.mid : undefined}
        actions={found && next("decide")}
      />
    );
  }

  if (step === "decide" || step === "why") {
    return (
      <>
        <Scene>
          <Evidence k6={c.shown("k6")} m6={c.shown("m6")} lang={k.lang} />
          <CoinsLook />
        </Scene>
        <Actions>
          {step === "decide" ? (
            <>
              <Hint key={s.visit} line={T.hintDecide} />
              <div className="coins-acts">
                <BigButton tone="same" onClick={() => decide("always")}>
                  <Txt line={T.yesAlways} />
                </BigButton>
                <BigButton tone="diff" onClick={() => decide("sometimes")}>
                  <Txt line={T.onlySometimes} />
                </BigButton>
              </div>
            </>
          ) : (
            <>
              <WhyChooser
                key={s.visit}
                reasons={[
                  { id: "a", text: T.whyA },
                  { id: "b", text: T.whyB },
                  { id: "c", text: T.whyC },
                ]}
                onPick={why}
              />
              <Hint key={`h${s.visit}`} line={T.hintWhy} />
            </>
          )}
        </Actions>
      </>
    );
  }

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
            <BigButton tone="sun" quiet guide onClick={() => openExample(0)}>
              <Txt line={T.exMore} /> ▶
            </BigButton>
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
        <BigButton
          quiet
          onClick={() => {
            sfx.meow();
            s.go("pay");
          }}
        >
          {k.t(KIT.start)} ▶
        </BigButton>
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

/** Steps decide and why: the two 6 Miau purses large, then the 10 Miau pair and the Franken purse as small chips. */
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
