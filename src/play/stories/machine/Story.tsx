import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  KIT,
  MoreExamples,
  NumberChoices,
  Person,
  PickPlace,
  PracticeBar,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  at,
  pick as pickLine,
  sfx,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef } from "../../kit/index.ts";
import { NumberBall } from "./art.tsx";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { BallRack, Board, CardTray, IoTable, Machine, MachineLook, MaybeSlots, OutBall, TargetBall, Tap } from "./parts.tsx";
import type { Col, Holding, Slot } from "./parts.tsx";
import { SPEC, forwardLine, mainBack, mainForward } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round } from "./practice.tsx";
import { addRow, firstMiss, fitsAll, fitsRow, mal, plus, ruleKey } from "./rules.ts";
import type { Row, Rule } from "./rules.ts";
import { T } from "./text.ts";

/**
 * The steps: the title, the warm-up machine (plus 3), KI-tty's claim on Papa's row 2 | 4 (the machine is
 * mal 2), her test and then the verdict in the same dot (`split`), the WHY, forwards and then backwards in the
 * same dot (`back`), the idea, the extra examples, practice. The test dot stays `show`: its verdict is the
 * second phase (Task 8 kind rule).
 */
type Step = "intro" | "warm" | "claim" | "test" | "why" | "forward" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "warm", kind: "show", line: T.warmScene, help: T.helpWarm },
  { id: "claim", kind: "show", help: T.helpSuspect }, // onEnter: the scene, then KI-tty's claim
  { id: "test", kind: "show", line: T.testDo, help: T.helpTest },
  { id: "why", kind: "why", help: T.helpWhy }, // onEnter asks why her ball was a good test
  { id: "forward", kind: "decide", line: T.forwardAsk, help: T.helpForward },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea, then what it is good for
  { id: "examples", kind: "examples" }, // the example says its own lines and help
  { id: "practice", kind: "practice" }, // the round says its own lines and help
];

const PLUS2 = plus(2);
const PLUS3 = plus(3);
const MAL2 = mal(2);
const WARM_CARDS: readonly Rule[] = [PLUS2, PLUS3, mal(2)];
const CLAIM_CARDS: readonly Rule[] = [PLUS2, PLUS3, MAL2, mal(3)];
const SUSPECTS: readonly Slot[] = [{ rule: PLUS2 }, { rule: MAL2 }];
const PAPA_ROW: Row = { x: 2, y: 4 };
/** Her separating test ball when a step is reached by the step bar. */
const DEFAULT_X = 5;

interface Forward {
  readonly ball: number;
  readonly options: readonly number[];
  readonly retry: boolean;
}
/** Options worked out once when the round opens: the right one's place moves (`mainForward`). */
const forwardAt = (ball: number, retry: boolean): Forward => ({ ball, options: mainForward(ball), retry });
// Papa's balls are 7, then 8, and 9 for the backward round. A ball she already tested would put the answer
// in the table, so that one ball moves to 6 (never one of the others).
const firstFor = (testX: number) => forwardAt(testX === 7 ? 6 : 7, false);
const retryFor = (testX: number) => forwardAt(testX === 8 ? 6 : 8, true);
const backFor = (testX: number) => (testX === 9 ? 6 : 9);
const askForward = (f: Forward) =>
  f.retry ? (f.ball === 8 ? T.forwardAgain : T.forwardAgain6) : f.ball === 7 ? T.forwardAsk : T.forwardAsk6;
const askBack = (ball: number) => (ball === 9 ? T.backAsk : T.backAsk12);

const testRows = (x: number): readonly Row[] => [PAPA_ROW, { x, y: 2 * x }];

export function MachineStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [rows, setRows] = useState<readonly Row[]>([]);
  const [funnel, setFunnel] = useState<number | null>(null);
  const [plate, setPlate] = useState<Rule | null>(null);
  const [cards, setCards] = useState(false);
  const [found, setFound] = useState(false);
  const [slots, setSlots] = useState<readonly Slot[]>([null, null]);
  const [gone, setGone] = useState<number | null>(null);
  const [tests, setTests] = useState(3);
  const [agreed, setAgreed] = useState(false);
  const [testX, setTestX] = useState(DEFAULT_X);
  const [chips, setChips] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const [spin, setSpin] = useState(0);
  const [out, setOut] = useState<number | null>(null);
  // Set when the forward round opens (the WHY's right card, or the step bar), never at mount.
  const [fw, setFw] = useState<Forward | null>(null);
  // The test step has split the cards: its verdict phase. The forward step's round is done: its backward phase.
  const [split, setSplit] = useState(false);
  const [back, setBack] = useState(false);
  const [backOpts, setBackOpts] = useState<readonly number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [holding, setHolding] = useState<Holding>(null);
  const claimSaid = useRef(false);
  const [exIdx, setExIdx] = useState(0);
  const [doneRound, setDoneRound] = useState(-1);
  // Set just before s.go: which example to open, which band to practise, where practice was opened from.
  const exStart = useRef(0);
  const nextBand = useRef<Band | undefined>(undefined);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // As if every step before this one were done, with her test ball 5.
      setDemo(false);
      setChips(null);
      setFlash(null);
      setOut(null);
      setFunnel(null);
      setPick(null);
      setAgreed(false);
      setCards(false);
      setFound(false);
      setGone(null);
      setPlate(null);
      setHolding(null);
      setSplit(false);
      setBack(false);
      setBackOpts([]);
      if (id === "intro" || id === "warm") setRows([]);
      if (id === "claim") {
        setRows([PAPA_ROW]);
        setSlots([null, null]);
        claimSaid.current = false;
        k.say(T.claimScene, { then: sayClaim });
      }
      if (id === "test") {
        setRows([PAPA_ROW]);
        setSlots(SUSPECTS);
        setTests(3);
      }
      if (id === "why" || id === "forward" || id === "idea") {
        setTestX(DEFAULT_X);
        setRows(testRows(DEFAULT_X));
        setSlots(SUSPECTS);
        setTests(2);
      }
      if (id === "why" || id === "forward") setPlate(MAL2);
      if (id === "why") {
        setGone(1);
        k.say(T.whyPrompt, { mood: "curious" });
      }
      if (id === "forward") {
        const first = firstFor(DEFAULT_X);
        setFw(first);
        setFunnel(first.ball);
      }
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) });
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        practice.next(nextBand.current);
        nextBand.current = undefined;
      }
    },
  });
  const step = s.step;

  useHelp(
    step === "warm" && cards
      ? found
        ? T.helpWarmDone
        : T.helpWarmCards
      : step === "test" && split
        ? T.helpVerdict
        : step === "forward" && back
          ? T.helpBack
          : null,
  );
  useWatch(demo);

  // A declaration, so onEnter above can use it whenever the steps call it.
  function sayClaim(after?: Bi) {
    claimSaid.current = true;
    k.say(T.claim, { mood: "proud", then: () => k.say(T.suspectDo, { mood: "proud", then: after && (() => { k.react("wrongPick"); k.say(after); }) }) });
  }

  const openExample = (i: number) => {
    exStart.current = i;
    s.go("examples");
  };
  const startPractice = () => {
    nextBand.current = undefined;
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

  // ---- warm-up: the machine is plus 3 ----
  const warmFound = (queue: boolean) => {
    setFound(true);
    setFlash(null);
    sfx.group();
    k.react("hop");
    k.say(T.warmFound, { mood: "happy", queue });
  };

  const feed = (n: number): boolean => {
    if (funnel !== null) {
      k.say(T.funnelFull);
      return false;
    }
    if (rows.some((r) => r.x === n)) {
      k.say(T.already);
      return false;
    }
    setFlash(null);
    setFunnel(n);
    return true;
  };

  const plateWarm = (card: Rule): boolean => {
    setPlate(card);
    const miss = firstMiss(card, rows);
    if (miss) {
      setFlash(miss.x);
      k.react("wrongPick");
      k.say(T.cardCross);
      return true;
    }
    setFlash(null);
    if (rows.length < 2) k.say(T.oneRow, { mood: "happy" });
    else warmFound(false);
    return true;
  };

  const turnWarm = (x: number) => {
    const row = { x, y: x + 3 };
    const next = [...rows, row];
    setRows(next);
    k.say(T.outRow);
    if (rows.length === 0) {
      // The rule cards are offered after her first free feeding.
      setCards(true);
      k.say(T.cardsOffer, { queue: true });
      return;
    }
    if (!plate) return;
    const miss = firstMiss(plate, next);
    if (!miss) warmFound(true);
    else if (miss.x === x) {
      setFlash(x);
      k.react("wrongPick");
      k.say(T.cardCross, { queue: true });
    }
  };

  // ---- the claim: she puts every card that fits 2 | 4 on a Vielleicht slot ----
  const suspect = (card: Rule, i: number): boolean => {
    const fits = fitsRow(card, PAPA_ROW);
    const early = !claimSaid.current;
    if (early) {
      // She moves before KI-tty made her claim: the claim comes first, or she would judge one she never heard.
      // A card that does not fit hears why after the claim; sayClaim reacts wrongPick right before that line,
      // or the proud claim lines would replace the look at once.
      if (!fits) {
        sayClaim(T.suspectNo);
        return false;
      }
      sayClaim();
    } else if (!fits) {
      k.react("wrongPick");
      k.say(T.suspectNo);
      return false;
    }
    const next = slots.map((sl, j) => (j === i ? { rule: card } : sl));
    setSlots(next);
    if (next.every((sl) => sl !== null)) {
      sfx.group();
      setTests(3);
      setAgreed(false);
      s.to("test");
      k.say(T.suspectsBoth, { mood: "proud", then: () => k.say(T.testDo, { mood: "curious" }) });
    } else if (!early) k.say(T.suspectOne);
    return true;
  };

  // ---- the test ----
  const feedTest = (n: number): boolean => {
    if (funnel !== null) {
      k.say(T.funnelFull);
      return false;
    }
    if (n === PAPA_ROW.x && agreed) {
      k.say(T.sameAgain);
      return false;
    }
    setChips(null);
    setFlash(null);
    setFunnel(n);
    return true;
  };

  const turnTest = (x: number) => {
    setTests((t) => t - 1);
    if (x === PAPA_ROW.x) {
      setFlash(x);
      setAgreed(true);
      k.say(T.bothFit, { mood: "curious" });
      return;
    }
    setRows(testRows(x));
    setTestX(x);
    setFlash(null);
    // The verdict opens in the same dot.
    setSplit(true);
    k.say(T.split, { mood: "curious", then: () => k.say(T.verdictDo) });
  };

  /**
   * "Zeig es mir": KI-tty asks both cards about 3; the chips show at once and stay until her next ball lands.
   * The watch ends with the demo line (useWatch needs that); place and turn also end it, as a fallback.
   */
  const showHow = () => {
    k.cut();
    sfx.pop();
    setChips(3);
    setDemo(true);
    k.say(T.watch, {
      mood: "proud",
      then: () =>
        k.say(T.demo, {
          then: () => {
            setDemo(false);
            k.say(T.nowYou, { mood: "curious" });
          },
        }),
    });
  };

  // ---- the verdict ----
  const verdict = (i: number): boolean => {
    const card = slots[i]?.rule;
    if (!card) return false;
    if (!fitsAll(card, rows)) {
      setFlash(testX);
      k.react("wrongPick");
      k.say(T.cardCross);
      return false;
    }
    setPlate(card);
    setGone(i);
    setFlash(null);
    sfx.group();
    k.react("tumble", { item: <NumberBall n={testX} size={36} /> });
    s.to("why");
    k.say(T.verdictRight, { mood: "happy", then: () => k.say(T.whyPrompt, { mood: "curious" }) });
    return true;
  };

  const why = (id: string) => {
    k.cut();
    setChips(null);
    if (id === "a") {
      const first = firstFor(testX);
      setFunnel(first.ball);
      setFw(first);
      setBack(false);
      setBackOpts([]);
      setPick(null);
      setOut(null);
      s.to("forward");
      k.say(T.whyRight, { mood: "happy", then: () => k.say(askForward(first), { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
    const odd = testX % 2 === 1;
    setChips(id === "b" ? 1 : odd ? 4 : 3);
    const line = id === "b" ? T.whyGentleB : odd ? T.whyGentleCOdd : T.whyGentleCEven;
    k.say(line, { then: () => k.say(T.hintWhy, { mood: "curious" }) });
  };

  // ---- forwards and backwards ----
  const choose = (n: number) => {
    k.cut();
    setPick(n);
    setOut(null);
    if (back) setFunnel(n);
    k.say(T.forwardCrank);
  };

  /** The backward round opens in the same dot, its options worked out once. */
  const toBackward = () => {
    setFunnel(null);
    setPick(null);
    setOut(null);
    setBack(true);
    setBackOpts(mainBack(backFor(testX)));
  };

  const turnForward = (f: Forward, p: number) => {
    const x = f.ball;
    const ask = askBack(backFor(testX));
    const said = forwardLine(x, p);
    if (said === "forwardRight") {
      sfx.group();
      toBackward();
      k.say(T.forwardRight, { mood: "happy", then: () => k.say(ask, { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
    const line = pickLine(said === "forwardPlus2" ? T.forwardPlus2 : T.forwardMiss, x);
    if (!f.retry) {
      // One retry, at once: Papa's next ball is in the funnel while she hears the line; the old output goes.
      const retry = retryFor(testX);
      setFw(retry);
      setFunnel(retry.ball);
      setPick(null);
      setOut(null);
      k.say(line, { then: () => k.say(askForward(retry), { mood: "curious" }) });
      return;
    }
    toBackward();
    k.say(line, { then: () => k.say(ask, { mood: "curious" }) });
  };

  const turnBackward = (z: number) => {
    const y = 2 * z;
    const target = 2 * backFor(testX);
    setPick(null);
    if (y === target) {
      k.react("cheer");
      s.to("idea");
      k.say(T.backRight, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.react("wrongPick");
    k.say(T.backWrong);
  };

  /** One turn of the crank: the ball drops, the output rolls out, the row lands in the table. */
  const turn = () => {
    k.cut();
    setDemo(false);
    if (funnel === null) {
      k.say(T.crankEmpty);
      return;
    }
    const x = funnel;
    const p = pick;
    const y = step === "warm" ? x + 3 : 2 * x;
    setFunnel(null);
    setSpin((n) => n + 1);
    setOut(y);
    sfx.clack();
    sfx.pop();
    if (step === "warm") return turnWarm(x);
    if (step === "test") return turnTest(x);
    setRows((r) => addRow(r, { x, y }));
    if (step === "forward" && back) turnBackward(x);
    else if (step === "forward" && fw && p !== null) turnForward(fw, p);
  };

  const place = (piece: string, spot: string): boolean => {
    k.cut();
    setDemo(false);
    setHolding(null);
    const [kind, id] = piece.split(":");
    if (step === "warm" && !found) {
      if (kind === "ball") {
        if (spot === "funnel" || funnel !== null) return feed(Number(id));
        k.say(T.hintFeed);
        return false;
      }
      const card = WARM_CARDS.find((c) => ruleKey(c) === id);
      if (kind !== "card" || !card) return false;
      if (spot === "plate") return plateWarm(card);
      k.say(T.hintWarmCard);
      return false;
    }
    if (step === "claim" && kind === "card" && spot.startsWith("maybe:")) {
      const card = CLAIM_CARDS.find((c) => ruleKey(c) === id);
      return card ? suspect(card, Number(spot.split(":")[1])) : false;
    }
    if (step === "test" && !split && kind === "ball") return feedTest(Number(id));
    if (step === "test" && split && kind === "slot" && spot === "plate") return verdict(Number(id));
    return false;
  };

  if (step === "examples") {
    const last = exIdx >= EXAMPLES.length - 1;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        ex={at(EXAMPLES, exIdx, "machine example")}
        onBack={() => s.go("idea")}
        onMore={last ? undefined : () => openExample(exIdx + 1)}
        onPractice={startPractice}
      />
    );
  }

  if (step === "practice") {
    const round = practice.round;
    const back = (
      <BigButton tone="plain" quiet onClick={() => s.go("idea")}>
        ◀ <Txt line={T.toIdea} />
      </BigButton>
    );
    // The way back stays while a round runs (walk flow check); the PracticeBar joins it once the round is done.
    const actions =
      doneRound === round ? (
        <>
          {back}
          <Tap on>
            <PracticeBar practice={newRound} />
          </Tap>
        </>
      ) : (
        back
      );
    return practice.nums ? (
      <Round key={round} draw={practice.nums} band={practice.band} onDone={() => setDoneRound(round)} actions={actions} />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions>{back}</Actions>
        <MachineLook />
      </>
    );
  }

  if (step === "intro" || step === "idea") {
    return (
      <>
        <Scene>
          {step === "intro" ? (
            <TitleCard title={T.title}>
              <Machine still plate={null} funnel={2} />
              <Person who="papa" size={90} />
            </TitleCard>
          ) : (
            <Card className="machine-idea">
              <Machine still plate={MAL2} funnel={null} />
              <IoTable rows={testRows(testX)} cols={SUSPECTS.filter((c): c is Col => c !== null)} />
            </Card>
          )}
        </Scene>
        <Actions>
          {step === "intro" ? (
            <StartButton
              quiet
              onClick={() => {
                sfx.meow();
                s.go("warm");
              }}
            />
          ) : (
            <>
              <MoreExamples line={T.exMore} quiet guide onClick={() => openExample(0)} />
              {/* Hand-made, not PractiseButton: that adds a visible arrow to "Jetzt üben" (text freeze). */}
              <BigButton tone="go" onClick={startPractice}>
                <Txt line={KIT.practise} />
              </BigButton>
              <Hint key={s.visit} line={T.hintIdea} />
            </>
          )}
        </Actions>
        <MachineLook />
      </>
    );
  }

  // ---- the machine board, from the warm-up to the backward round ----
  const filled = slots.filter((c): c is Col => c !== null);
  const cols: readonly Col[] =
    step === "warm" ? (plate ? [{ rule: plate }] : []) : step === "forward" ? [{ rule: MAL2 }] : filled;
  const verdictNow = step === "test" && split;
  const backNow = step === "forward" && back;
  const feeding = (step === "warm" && !found) || (step === "test" && !split);
  const free = (n: number) => !rows.some((r) => r.x === n);
  // The show-me hand. Warm: a ball not fed yet, also once the cards are out (it never draws a card: the tray is
  // her decision). Test: Papa's ball 2 first, on purpose. The script says the board never marks a useful ball,
  // and the kit's fallback (the first free ball, 0) would be one; 2 leads to "both still fit" and "Zeig es mir".
  // After the show, the ball 3 she was shown.
  const guideBall =
    !feeding || funnel !== null || demo
      ? null
      : step === "warm"
        ? (Array.from({ length: 11 }, (_, i) => i).find(free) ?? null)
        : !agreed
          ? PAPA_ROW.x
          : chips !== null
            ? 3
            : null;
  const backBall = backFor(testX);
  const ready = feeding || (step === "forward" && !back && pick !== null) || (backNow && funnel !== null) ? "ready" : "notyet";
  const chute =
    step === "forward" && !back ? (
      <>
        {out !== null && <OutBall key={spin} n={out} />}
        <NumberBall text={pick === null ? "?" : `${pick}?`} size={44} />
      </>
    ) : backNow ? (
      <>
        <TargetBall n={2 * backBall} />
        {out !== null && <OutBall key={spin} n={out} glow={out === 2 * backBall} />}
      </>
    ) : out !== null ? (
      <OutBall key={spin} n={out} />
    ) : null;
  const slotsNode =
    step === "claim" ? (
      <MaybeSlots slots={slots} mode="open" />
    ) : step === "test" || step === "why" ? (
      <MaybeSlots slots={slots} mode={verdictNow ? "pieces" : "still"} gone={gone} chip={chips} />
    ) : null;
  const tray =
    step === "warm" && cards ? (
      <CardTray rules={WARM_CARDS} away={plate ? [plate] : []} disabled={found} />
    ) : step === "warm" ? (
      // The tray's place is kept from the start, so the rack stays still when the cards arrive.
      <div className="machine-tray-space" />
    ) : step === "claim" ? (
      <CardTray rules={CLAIM_CARDS} away={filled.map((c) => c.rule)} />
    ) : null;
  const hint =
    demo
      ? null
      : step === "warm"
        ? !cards
          ? T.hintFeed
          : found
            ? T.hintNextJob
            : T.hintWarmCard
        : step === "claim"
          ? T.hintSuspect
          : verdictNow
            ? T.hintVerdict
            : step === "test"
              ? agreed && chips === null
                ? T.hintShow
                : T.hintFeed
              : step === "why"
                ? T.hintWhy
                : !back
                  ? T.hintForward
                  : backBall === 9
                    ? T.hintBack
                    : T.hintBackDown;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <Board
            dim={step === "why" && chips === null}
            onHold={setHolding}
            people={step === "claim" ? ["papa"] : undefined}
            machine={
              <Machine
                plate={plate}
                plateChip={step === "why" ? chips : null}
                plateOpen={(step === "warm" && cards && !found) || verdictNow}
                plateUnmarked={holding === "ball"}
                funnel={funnel}
                funnelOpen={feeding}
                funnelUnmarked={holding === "card"}
                funnelGuide={guideBall !== null}
                crank={ready}
                crankGuide={funnel !== null || (step === "forward" && pick !== null)}
                spin={spin}
                onCrank={turn}
                tests={step === "test" || step === "why" ? tests : null}
                chute={chute}
              />
            }
            table={<IoTable rows={rows} cols={cols} flash={flash} />}
            under={tray}
            slots={slotsNode}
            bottom={
              step === "forward" ? (
                <NumberChoices
                  key={`${back ? "back" : "forward"}:${fw?.ball ?? 0}:${fw?.retry ?? false}`}
                  options={back ? backOpts : (fw?.options ?? [])}
                  onPick={choose}
                  picked={pick}
                  size={72}
                />
              ) : step === "why" || (step === "warm" && found) ? null : (
                // Why and a found warm-up drop the (locked) rack, so the reason cards and the hint fit the screen.
                <BallRack from={0} to={10} disabled={!feeding} guide={guideBall} />
              )
            }
          />
        </PickPlace>
      </Scene>
      <Actions>
        {step === "warm" && found && (
          <BigButton tone="sun" quiet guide onClick={() => s.go("claim")}>
            <Txt line={T.nextJob} /> ▶
          </BigButton>
        )}
        {step === "test" && agreed && !split && (
          <BigButton tone="sun" pop guide={chips === null && !demo} onClick={showHow}>
            <Txt line={T.showBtn} />
          </BigButton>
        )}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            prompt={null}
            right="a"
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: testX % 2 === 1 ? T.whyCOdd : T.whyCEven },
            ]}
            onPick={why}
          />
        )}
        {hint && <Hint key={`${s.visit}:${step}`} line={hint} />}
      </Actions>
      <MachineLook />
    </>
  );
}
