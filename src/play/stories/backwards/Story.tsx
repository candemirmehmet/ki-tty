import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  KIT,
  MathCard,
  NumberChoices,
  PickPlace,
  Pile,
  PlateSvg,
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
  useWatch,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef, Who } from "../../kit/index.ts";
import { GuetzliSvg, LunchboxSvg, TileIcon, TraySvg } from "./art.tsx";
import { MAIN } from "./chain.ts";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { Getup } from "./getup.tsx";
import { BackPanel, BackwardsLook, BundlePic, DayStrip, Holder, Tap } from "./parts.tsx";
import { SPEC, chainOf } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round } from "./practice.tsx";
import { T } from "./text.ts";

/**
 * The steps, in story order: the title, the slow way (guessing), the walk back to Mama's card, KI-tty's
 * claim and the WHY, the rest of the walk and the forward check, the idea, the examples (example 0 is the
 * school morning, what it is good for; 1 to 3 the EXAMPLES), practice.
 */
type Step = "intro" | "guess" | "walk" | "claim" | "why" | "walk2" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "guess", kind: "show", help: T.helpGuess }, // onEnter: the scene, then the question
  { id: "walk", kind: "show", line: T.walkGo, help: T.helpWalk },
  { id: "claim", kind: "decide", line: T.claimAsk, mood: "proud", help: T.helpClaim },
  { id: "why", kind: "why", line: T.whyAsk, help: T.helpWhy },
  { id: "walk2", kind: "show", line: T.walkOn, help: T.helpWalk2 },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea, then what comes next
  // onEnter: the school morning's scene and question when example 0 opens; each example says its own lines and help.
  { id: "examples", kind: "examples" },
  { id: "practice", kind: "practice" },
];

const GUESSES = [10, 15, 20, 25] as const;
/** A tap this soon after «Nein» opened the WHY is the same double tap, not a pick. */
const DOUBLE_TAP_MS = 400;
const fwdOf = (g: number): number[] => MAIN.values.map((v) => v - MAIN.values[0] + g);
const END = MAIN.values[3];
interface Rec {
  readonly g: number;
  readonly end: number;
  readonly kitty: boolean;
}
/** Her guess and KI-tty's, as they stand when a later step is opened from the bar. */
const DEFAULT_TRAIL: readonly Rec[] = [
  { g: 20, end: 22, kitty: false },
  { g: 9, end: 11, kitty: true },
];
/** The main day has Papa, Oma and Mama only, so Opa needs no line. */
const HINT_TO: Readonly<Partial<Record<Who, Bi>>> = T.hintWalkTo;

const minis = (n: number, size: number) => Array.from({ length: n }, (_, i) => <GuetzliSvg key={i} size={size} />);

/** The pictures on the main cards: Papa's Znünibox, Oma's tray, Mama's plate. */
function mainFace(i: number) {
  if (i === 0)
    return {
      front: (
        <>
          <LunchboxSvg width={36} />
          <span className="bw-mini">{minis(5, 12)}</span>
        </>
      ),
      back: <LunchboxSvg width={70} />,
    };
  if (i === 1) return { front: <TraySvg width={64} />, back: <TraySvg width={84} n={0} /> };
  return {
    front: (
      <span className="bw-plate" style={{ width: 70 }}>
        <span className="bw-mini">{minis(3, 12)}</span>
        <PlateSvg />
      </span>
    ),
    back: (
      <span className="bw-plate" style={{ width: 84 }}>
        <PlateSvg />
      </span>
    ),
  };
}

const OBJ: readonly { pic: ReactNode; label: Bi }[] = [
  { pic: <LunchboxSvg width={90} />, label: T.objBox },
  { pic: <TraySvg width={110} n={0} />, label: T.objTray },
  {
    pic: (
      <span className="bw-plate">
        <PlateSvg />
      </span>
    ),
    label: T.objPlate,
  },
];

export function BackwardsStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(SPEC);
  const [mine, setMine] = useState<number | null>(null);
  const [kitty, setKitty] = useState<number | null>(null);
  const [showing, setShowing] = useState(false);
  const [trail, setTrail] = useState<readonly Rec[]>([]);
  const [pos, setPos] = useState(3);
  const [open, setOpen] = useState<number | null>(null);
  const [tryRec, setTry] = useState<{ v: number; fwd: number } | null>(null);
  const [checked, setChecked] = useState(false);
  const [exIdx, setExIdx] = useState(0);
  const [from, setFrom] = useState<"getup" | "examples">("examples");
  const [doneRound, setDoneRound] = useState(-1);
  // Set just before s.go: which example to open, which band to practise, where practice was opened from.
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const nextBand = useRef<Band | undefined>(undefined);
  const nextFrom = useRef<"getup" | "examples" | null>(null);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // As if every step before this one were done.
      setShowing(false);
      setMine(null);
      setKitty(null);
      setOpen(null);
      setTry(null);
      setChecked(false);
      setTrail(id === "intro" || id === "guess" ? [] : DEFAULT_TRAIL);
      setPos(id === "intro" || id === "guess" || id === "walk" ? 3 : id === "claim" || id === "why" || id === "walk2" ? 2 : 0);
      if (id === "guess") k.say(T.scene, { then: () => k.say(T.guessAsk) });
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.ideaNext) });
      if (id === "examples") {
        const i = exStart.current;
        setExIdx(i);
        exStart.current = 0;
        if (i === 0) k.say(T.getupScene, { then: () => k.say(T.getupAsk) });
      }
      if (id === "practice") {
        setFrom(nextFrom.current ?? "examples");
        if (nextFrom.current === null) lastEx.current = EXAMPLES.length;
        nextFrom.current = null;
        practice.next(nextBand.current);
        nextBand.current = undefined;
      }
    },
  });
  const step = s.step;
  useWatch(showing);

  const walking = step === "walk" || step === "walk2";
  useHelp(
    step === "guess" && mine !== null
      ? T.helpKittyTry
      : walking && open !== null
        ? T.helpDir
        : step === "walk2" && pos === 0
          ? checked
            ? T.hintNext
            : T.helpCheck
          : null,
  );

  // «Jetzt üben» on the school morning (example 0) and on the examples opens practice; back returns to that example.
  const toPractice: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      nextBand.current = band;
      nextFrom.current = exIdx === 0 ? "getup" : "examples";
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
    k.cut();
    exStart.current = i;
    s.go("examples");
  };
  const backFromPractice = () => openExample(lastEx.current);

  const start = () => {
    sfx.meow();
    s.go("guess");
  };

  const pickGuess = (g: number) => {
    k.cut();
    const v = fwdOf(g);
    setMine(g);
    setTrail([{ g, end: v[3], kitty: false }]);
    k.say(pick(T.replay, v[0]), {
      then: () => k.say(v[3] > END ? pick(T.tooMany, v[3]) : pick(T.tooFew, v[3]), { mood: "thinking" }),
    });
  };

  /**
   * KI-tty guesses once herself while the board is locked (useWatch). Her guess is on the board at once; the
   * lines only talk about it. At the end the walk back is offered.
   */
  const kittyTry = () => {
    if (mine === null || showing) return;
    k.cut();
    const n = fwdOf(mine)[3] > END ? 9 : 15;
    const v = fwdOf(n);
    setKitty(n);
    setTrail((t) => [...t.filter((r) => !r.kitty), { g: n, end: v[3], kitty: true }]);
    setShowing(true);
    k.say(pick(T.kittyTry, n), {
      mood: "proud",
      then: () =>
        k.say(pick(T.replay, v[0]), {
          then: () =>
            k.say(v[3] > END ? pick(T.tooMany, v[3]) : pick(T.tooFew, v[3]), {
              mood: "thinking",
              then: () => {
                setShowing(false);
                setKitty(null);
                sfx.page();
                s.to("walk");
                k.say(T.slow, { mood: "thinking", then: () => k.say(T.walkGo, { mood: "curious" }) });
              },
            }),
        }),
    });
  };

  const placeMain = (piece: string, spot: string): boolean => {
    if (!walking || checked) return false;
    if (piece === "token" && (spot.startsWith("c") || spot === "morning") && open === null && pos > 0) {
      k.cut();
      const j = spot === "morning" ? -1 : Number(spot.slice(1));
      if (j !== pos - 1) {
        k.say(T.walkOrder);
        return false;
      }
      setOpen(j);
      setTry(null);
      if (j === 2) k.say(T.claim, { mood: "proud", then: () => k.say(T.tryMama, { mood: "curious" }) });
      else k.say(j === 1 ? T.tryOma : T.tryPapa, { mood: "curious" });
      return true;
    }
    // The bundle carries its direction, so it counts on either spot of the panel.
    if ((piece === "in" || piece === "out") && open !== null) {
      k.cut();
      // Papa and Mama took Guetzli: they go back in. Oma added ten: they come out.
      const right = open === 1 ? piece === "out" : piece === "in";
      if (!right) {
        k.react("wrongPick");
        if (open === 2) {
          setTry({ v: 11, fwd: 8 });
          k.say(T.mamaWrong);
        } else if (open === 1) {
          setTry({ v: 27, fwd: 37 });
          k.say(T.omaWrong);
        } else {
          setTry(null);
          k.say(T.papaWrong);
        }
        return false;
      }
      const j = open;
      sfx.group();
      setPos(j);
      setOpen(null);
      setTry(null);
      if (j === 2) {
        k.react("hop");
        sfx.page();
        s.to("claim");
        k.say(T.mamaRight, { mood: "happy", then: () => k.say(T.claimAsk, { mood: "proud" }) });
      } else if (j === 1) k.say(T.omaRight, { mood: "happy" });
      else k.say(T.papaRight, { mood: "happy", then: () => k.say(T.checkGo) });
      return true;
    }
    return false;
  };

  const checkMain = () => {
    k.cut();
    setChecked(true);
    sfx.done();
    k.react("cheer");
    k.say(pick(T.replay, 12), { mood: "proud", then: () => k.say(T.saved, { then: () => k.say(T.hintNext) }) });
  };

  const recount = (then: () => void) => count.run("cup", 3, { say: (i) => String(END + i), then });

  // When «Nein» opened the WHY: the second tap of a double tap lands on the reason card that took its place.
  const whyAt = useRef(0);
  const pickClaim = (yes: boolean) => {
    k.cut();
    count.clear();
    if (!yes) {
      sfx.page();
      whyAt.current = performance.now();
      s.to("why");
      k.say(T.whyAsk, { mood: "curious" });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(T.claimGentle, { then: () => recount(() => k.say(T.hintClaim)) });
  };

  const why = (id: string) => {
    if (performance.now() - whyAt.current < DOUBLE_TAP_MS) return;
    k.cut();
    count.clear();
    if (id === "a") {
      k.react("cheer");
      s.to("walk2");
      k.say(T.whyRight, { mood: "happy", then: () => k.say(T.walkOn, { mood: "curious" }) });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC, { then: () => recount(() => k.say(T.whyOnce)) });
  };

  const next = () => {
    k.cut();
    s.go(step === "walk2" ? "idea" : "examples");
  };

  if (step === "examples") {
    if (exIdx === 0) return <Getup key={`${s.visit}:0`} onMore={() => openExample(1)} practice={toPractice} />;
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        ex={EXAMPLES[exIdx - 1]}
        backLine={exIdx === 1 ? T.toGetup : T.exPrev}
        onBack={() => openExample(exIdx - 1)}
        onMore={exIdx === EXAMPLES.length ? undefined : () => openExample(exIdx + 1)}
        practice={toPractice}
      />
    );
  }

  if (step === "practice") {
    const round = practice.round;
    const back = (
      <BigButton tone="plain" quiet onClick={backFromPractice}>
        ◀ <Txt line={from === "getup" ? T.toGetup : T.exBack} />
      </BigButton>
    );
    return practice.nums ? (
      <Round
        key={round}
        chain={chainOf(practice.nums)}
        band={practice.band}
        endLine={T.pNextDo}
        doneHelp={T.helpPDone}
        doneHint={T.hintPDone}
        onDone={() => setDoneRound(round)}
        back={back}
        after={
          <Tap on={doneRound === round}>
            <PracticeBar practice={newRound} />
          </Tap>
        }
      />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions>{back}</Actions>
      </>
    );
  }

  const forward = step === "idea" || (step === "walk2" && checked);
  const tokenMode = walking && !checked ? (open === null && pos > 0 ? "piece" : "locked") : "still";
  const trial = step === "guess" ? (kitty !== null ? { values: fwdOf(kitty), kitty: true } : mine !== null ? { values: fwdOf(mine), kitty: false } : null) : null;
  // The guesses matter for the comparison up to the first card; then the panel and its TRY chip need the room.
  const showTrail = (step === "guess" || step === "walk") && open === null && trail.length > 0;
  const cup = count.shown("cup");

  const hint =
    step === "guess"
      ? mine === null
        ? T.hintGuess
        : showing
          ? null
          : T.hintKittyTry
      : walking
        ? open !== null
          ? T.hintDir
          : pos === 0
            ? checked
              ? T.hintNext
              : T.hintCheck
            : (HINT_TO[MAIN.events[pos - 1].who] ?? null)
        : step === "claim"
          ? T.hintClaim
          : step === "why"
            ? T.hintWhy
            : step === "idea"
              ? T.hintNext
              : null;

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <TileIcon size={100} />
            <GuetzliSvg size={50} />
            <GuetzliSvg size={50} />
          </TitleCard>
        ) : (
          <PickPlace onPlace={placeMain}>
            <DayStrip
              chain={MAIN}
              pos={pos}
              token={tokenMode}
              tokenLabel={T.tinLabel(MAIN.values[pos])}
              open={open}
              forward={forward}
              trial={trial}
              faces={mainFace}
            />
            <div className="bw-work">
              {showTrail && (
                <div className="bw-trail">
                  {trail.map((r) => (
                    <span key={`${r.kitty}${r.g}`} className="bw-rec">
                      {r.kitty && <KittyEars />}
                      {`${r.g} → ${r.end}`}
                    </span>
                  ))}
                </div>
              )}
              {walking && open !== null && (
                <BackPanel
                  key={open}
                  help={T.helpDir}
                  obj={OBJ[open].pic}
                  objLabel={OBJ[open].label}
                  box={<Holder set={0} size={96} badge={MAIN.values[open + 1]} />}
                  boxLabel={T.tinLabel(MAIN.values[open + 1])}
                  inPic={<BundlePic set={0} n={MAIN.events[open].n} />}
                  inLabel={T.pieceIn(MAIN.events[open].n, T.guetzli)}
                  outPic={<BundlePic set={0} n={MAIN.events[open].n} />}
                  outLabel={T.pieceOut(MAIN.events[open].n, T.guetzli)}
                  tryChip={tryRec}
                />
              )}
              {(step === "claim" || step === "why") && (
                <div className="bw-still-panel">
                  {/* Each counted Guetzli leaves the plate and lands by the tin. */}
                  <span className="bw-plate">
                    <Pile n={3 - cup} item={<GuetzliSvg size={24} />} />
                    <PlateSvg />
                  </span>
                  <span className="bw-cupcol">
                    <Pile n={cup} item={<GuetzliSvg size={24} />} shown={cup} />
                    <Holder set={0} size={96} badge={END + cup} />
                  </span>
                </div>
              )}
              {step === "idea" && (
                <div className="bw-ideas">
                  <div className="bw-idea">
                    <Txt line={T.fwdLabel} />
                    <MathCard>12 − 5 + 10 − 3 = 14</MathCard>
                  </div>
                  <div className="bw-idea">
                    <Txt line={T.backLabel} />
                    <MathCard delay={0.4}>14 + 3 − 10 + 5 = 12</MathCard>
                  </div>
                </div>
              )}
            </div>
          </PickPlace>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton quiet onClick={start} />
        )}
        {step === "guess" && mine === null && <NumberChoices options={GUESSES} onPick={pickGuess} />}
        {step === "guess" && mine !== null && !showing && (
          <BigButton tone="sun" pop guide onClick={kittyTry}>
            <Txt line={T.kittyBtn} />
          </BigButton>
        )}
        {step === "walk2" && pos === 0 && !checked && (
          <BigButton tone="go" pop guide onClick={checkMain}>
            <Txt line={T.checkBtn} />
          </BigButton>
        )}
        {((step === "walk2" && checked) || step === "idea") && (
          <BigButton tone={step === "idea" ? "sun" : "go"} guide onClick={next}>
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
        {step === "claim" && (
          <JudgeButtons
            key={s.visit}
            choices={[
              { id: "yes", line: T.claimYes },
              { id: "no", line: T.claimNo },
            ]}
            onPick={(id) => pickClaim(id === "yes")}
          />
        )}
        {step === "why" && (
          // whyAsk is the question, so the chooser asks nothing on top of it.
          <WhyChooser
            key={s.visit}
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
        {hint && <Hint key={`${step}${s.visit}`} line={hint} />}
      </Actions>
      <BackwardsLook />
    </>
  );
}

/** The little mark on KI-tty's guess: two cat ears. */
function KittyEars() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
      <path d="M1 11 L4 1 L8 8 Z M17 11 L14 1 L10 8 Z" fill="#5b3a99" />
    </svg>
  );
}
