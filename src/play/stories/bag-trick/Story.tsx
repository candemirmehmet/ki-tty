import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  Actions,
  BigButton,
  FLY,
  Hint,
  KIT,
  MoreExamples,
  Person,
  PickPlace,
  Piece,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Spot,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  calmMotion,
  celebrate,
  randInt,
  sfx,
  useCounting,
  useHelp,
  usePractice,
  useKitty,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Bi, Practice, StepDef } from "../../kit/index.ts";
import { ClothBagSvg, TopHatSvg, WalnutSvg } from "./art.tsx";
import { EXAMPLE_COUNT, ExampleScene } from "./examples.tsx";
import { BagTrickLook, NutRow, PilePic, Table, TrickCards, Trails } from "./parts.tsx";
import { SPEC, specOf } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round } from "./practice.tsx";
import { T } from "./text.ts";
import { finished, move, numberTrail, pictureTrail, progress, start, unitsFor } from "./trick.ts";
import type { Cfg, Ev, Play } from "./trick.ts";

/**
 * The steps: the title, the open play (she picks a pile and plays Papa's four cards), the bag play
 * (KI-tty's claim, then a secret number in a closed bag), the decision, the WHY, the idea, the three
 * examples, practice.
 */
type Step = "intro" | "open" | "bag" | "decide" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "open", kind: "show", line: T.openScene, help: T.helpPick },
  { id: "bag", kind: "show", help: T.helpFill }, // onEnter: the claim, then the bag
  { id: "decide", kind: "decide", line: T.decideQ, help: T.helpDecide },
  { id: "why", kind: "why", line: KIT.whyPrompt, help: T.helpWhy },
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea, then what it is good for
  { id: "examples", kind: "examples" }, // each example says its own opening line and help
  { id: "practice", kind: "practice" }, // the round says its own opening line and help
];

const HAT = <TopHatSvg size={44} />;
const CARDS: readonly Bi[] = [T.card.double, T.card.add(10), T.card.halve, T.card.away];
const PILES = [3, 4, 5, 6, 7, 8, 9];
const openCfg = (n: number): Cfg => ({ open: true, n, copies: 1, add: 10, units: unitsFor(10, 2), last: "away" });
const bagCfg = (b: number): Cfg => ({ open: false, n: b, copies: 1, add: 10, units: unitsFor(10, 2, true), last: "away" });
const WRONG: Partial<Record<Ev, Bi>> = { wrongDouble: T.wrongDouble, halfWrong: T.halfWrong };

export function BagTrickStory() {
  const k = useKitty();
  const c = useCounting();
  const practice = usePractice(SPEC);
  const [n, setN] = useState(7);
  const [openPlay, setOpenPlay] = useState<Play | null>(null);
  // The bag step: filling (b nuts in the open bag, `before` still on the plates) or playing.
  const [filling, setFilling] = useState(true);
  const [b, setB] = useState(0);
  const [before, setBefore] = useState<Play | null>(null);
  const [bagPlay, setBagPlay] = useState<Play | null>(null);
  const [leftover, setLeftover] = useState(0);
  const [bagNo, setBagNo] = useState(0);
  const claimSaid = useRef(false);
  const [exIdx, setExIdx] = useState(0);
  const [from, setFrom] = useState<"idea" | "examples">("idea");
  const exStart = useRef(0);
  const lastEx = useRef(0);
  const nextBand = useRef<Band | undefined>(undefined);
  const nextFrom = useRef<"idea" | "examples">("idea");
  // The practice round that is over: the show-me hand points at "Nochmal" (B13).
  const [doneRound, setDoneRound] = useState(-1);

  useEffect(() => {
    k.setHat(HAT);
    // Mount only: KI-tty wears the hat for the whole story.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the hat for the whole story

  /** A fresh bag to fill; the plates keep `keep` until the first nut goes in. */
  const freshBag = (keep: Play | null) => {
    setFilling(true);
    setB(0);
    setBefore(keep);
    setBagPlay(null);
    setLeftover(0);
    setBagNo((x) => x + 1);
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(id === "practice" ? null : HAT);
      // As if every step before this one were done: an open play with 7, then a bag with another number.
      setN(7);
      setOpenPlay(id === "intro" || id === "open" ? null : finished(openCfg(7)));
      if (id === "bag") {
        freshBag(finished(openCfg(7)));
        sayClaim();
      }
      if (id === "decide" || id === "why" || id === "idea") {
        // Never 7 (her open pile) and never 5, or the why card "auch 5 Nüsse" would be true.
        const hidden = [4, 6, 8, 9][randInt(0, 3)];
        setFilling(false);
        setBagPlay(finished(bagCfg(hidden)));
        setLeftover(10 - hidden);
      }
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) });
      if (id === "examples") {
        setExIdx(exStart.current);
        exStart.current = 0;
      }
      if (id === "practice") {
        setFrom(nextFrom.current);
        practice.next(nextBand.current);
        nextBand.current = undefined;
        nextFrom.current = "idea";
      }
    },
  });
  const step = s.step;

  // A declaration, so onEnter above can use it.
  function sayClaim() {
    claimSaid.current = true;
    k.say(T.claim, { mood: "proud", then: () => k.say(T.bagGo, { mood: "curious" }) });
  }

  const toPractice = (band?: Band) => {
    nextBand.current = band;
    nextFrom.current = step === "examples" ? "examples" : "idea";
    lastEx.current = exIdx;
    s.go("practice");
  };
  const openExample = (i: number) => {
    exStart.current = i;
    s.go("examples");
  };
  const backFromPractice = () => (from === "idea" ? s.go("idea") : openExample(lastEx.current));
  // Inside practice a new round must not hear the last round's lines.
  const newRound: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      practice.next(band);
    },
  };

  const start0 = () => {
    sfx.meow();
    s.go("open");
  };

  /** The open play: first the pick of a pile, then the four cards. */
  const placeOpen = (piece: string, spot: string): boolean => {
    if (!openPlay) {
      if (!piece.startsWith("pile:") || spot !== "own") return false;
      k.cut();
      const m = Number(piece.slice(5));
      setN(m);
      setOpenPlay(start(openCfg(m)));
      k.say(T.picked);
      return true;
    }
    const { play, ev } = move(openPlay, piece, spot);
    const wrong = ev === "awayWrong" ? T.awayWrong : WRONG[ev];
    if (wrong) {
      k.cut();
      k.say(wrong);
      return false;
    }
    if (ev === "none") return false;
    setOpenPlay(play);
    if (ev === "doubled") {
      k.cut();
      k.say(T.doubled);
    }
    if (ev === "added") {
      k.cut();
      sfx.group();
      k.say(T.added);
    }
    if (ev === "halved") {
      k.cut();
      sfx.group();
      k.say(T.halved);
    }
    if (ev === "done") {
      // The bag comes onto the board at once; the lines only talk about it.
      k.cut();
      sfx.page();
      s.to("bag");
      freshBag(play);
      claimSaid.current = false;
      k.say(T.endCount, {
        then: () => c.run("plate", 5, { speak: true, then: () => k.say(T.openFive, { mood: "happy", then: sayClaim }) }),
      });
    }
    return true;
  };

  /** The bag step: the fill, then the four cards with closed bags. */
  const placeBag = (piece: string, spot: string): boolean | void => {
    if (filling) {
      if (!piece.startsWith("f:") || spot !== "bag") return false;
      if (!claimSaid.current) {
        // She moves before KI-tty's claim: the claim comes now, or she would judge one she never heard.
        k.cut();
        sayClaim();
      }
      setB((x) => x + 1);
      setBefore(null);
      sfx.pop();
      return;
    }
    if (!bagPlay) return false;
    const { play, ev } = move(bagPlay, piece, spot);
    const wrong = ev === "awayWrong" ? T.bagAwayWrong : WRONG[ev];
    if (wrong) {
      k.cut();
      k.say(wrong);
      return false;
    }
    if (ev === "none") return false;
    setBagPlay(play);
    if (ev === "doubled") {
      k.cut();
      k.say(T.bagDoubled);
    }
    if (ev === "added") {
      k.cut();
      sfx.group();
      k.say(T.bagAdded);
    }
    if (ev === "halved") {
      k.cut();
      sfx.group();
      k.say(T.bagHalved);
    }
    if (ev === "done") {
      k.cut();
      sfx.page();
      s.to("decide");
      k.say(T.bagEnd, { then: () => c.run("plate", 5, { speak: true, then: () => k.say(T.decideQ) }) });
    }
    return true;
  };

  const tie = () => {
    k.cut();
    if (b === n) {
      k.react("wrongPick");
      k.say(T.sameNum);
      return;
    }
    sfx.whoosh();
    setLeftover(10 - b);
    setBagPlay(start(bagCfg(b)));
    setFilling(false);
    k.say(T.tied);
  };

  const decide = (pick: "same" | "different") => {
    k.cut();
    if (pick === "same") {
      sfx.page();
      s.to("why");
      k.say(T.decideSame, { mood: "happy", then: () => k.say(KIT.whyPrompt) });
      return;
    }
    k.react("wrongPick");
    k.say(T.decideDiff, { then: () => c.run("plate", 5, { speak: true, then: () => k.say(T.hintDecide) }) });
  };

  const anotherBag = () => {
    k.cut();
    sfx.page();
    s.to("bag");
    freshBag(bagPlay);
    k.say(T.hintFill);
  };

  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.react("wrongPick");
    // Thoughtful while the gentle line plays, curious again when the count starts (no fixed timer for the mood).
    if (id === "b")
      k.say(T.whyGentleB, {
        then: () => {
          k.setMood("curious");
          c.run("plate", 5, { speak: true, then: () => k.say(T.whyOnce) });
        },
      });
    else
      k.say(T.whyGentleC, {
        then: () => {
          k.setMood("curious");
          c.run("plate", 5, { speak: true, then: () => c.run("papaRow", 5, { say: (i) => String(5 + i), then: () => k.say(T.whyOnce) }) });
        },
      });
  };

  // Help and hint follow the move to make inside the two hands-on steps.
  const openPhase = openPlay?.phase;
  const bagPhase = filling ? "fill" : bagPlay?.phase;
  const [hint, help]: [Bi | null, Bi | null] =
    step === "open"
      ? !openPlay
        ? [T.hintPick, T.helpPick]
        : openPhase === "double"
          ? [T.hintDouble, T.helpDouble]
          : openPhase === "add"
            ? [T.hintAdd, T.helpAdd]
            : openPhase === "halve"
              ? [T.hintHalve, T.helpHalve]
              : openPhase === "last"
                ? [T.hintAway, T.helpAway]
                : [null, null]
      : step === "bag"
        ? bagPhase === "fill"
          ? [b > 0 ? T.hintFillMore : T.hintFillStart, T.helpFill]
          : bagPhase === "double"
            ? [T.hintBagDouble, T.helpBagDouble]
            : bagPhase === "add"
              ? [T.hintAdd, T.helpAddFives]
              : bagPhase === "halve"
                ? [T.hintBagHalve, T.helpBagHalve]
                : bagPhase === "last"
                  ? [T.hintBagAway, T.helpBagAway]
                  : [null, null]
        : [null, null];
  useHelp(help);

  if (step === "examples") {
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        idx={exIdx}
        backLine={exIdx === 0 ? T.toIdea : T.exPrev}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={exIdx < EXAMPLE_COUNT - 1 ? () => openExample(exIdx + 1) : undefined}
        onPractise={() => toPractice()}
      />
    );
  }

  if (step === "practice") {
    return (
      <>
        {practice.nums ? (
          <Round
            key={practice.round}
            spec={specOf(practice.nums)}
            prefix={`p${practice.round}`}
            endLine={T.pNextDo}
            doneHelp={T.helpPDone}
            onDone={() => setDoneRound(practice.round)}
          />
        ) : (
          <Scene>{null}</Scene>
        )}
        {/* One 72 px row (bar 366 + 12 + back 224 px within 660 px), so the round's board keeps its height. */}
        <Actions compact>
          <PracticeBar practice={newRound} guide={doneRound === practice.round} />
          <span className="bt-small">
            <BigButton tone="plain" quiet onClick={backFromPractice}>
              ◀ <Txt line={from === "idea" ? T.toIdea : T.exBack} />
            </BigButton>
          </span>
        </Actions>
        <BagTrickLook />
      </>
    );
  }

  const inBag = step === "bag";
  const board = inBag ? (filling ? before : bagPlay) : step === "open" ? openPlay : bagPlay;
  // While she fills, the plates still show the last play: its pictures get their own ids, so the open bag
  // shares "-own" only with the bag that lands on the tray when she ties it.
  const prefix = step === "open" ? `open${s.visit}` : inBag && filling ? `was${bagNo}` : `bag${bagNo}`;
  const bagId = `bag${bagNo}-own`;
  const shelf =
    step === "open" && !openPlay ? (
      <div className="bt-piles">
        {PILES.map((m) => (
          <Piece key={m} id={`pile:${m}`} label={T.label.pile(m)} layoutId={`${prefix}-pile${m}`}>
            <PilePic n={m} size={12} />
          </Piece>
        ))}
      </div>
    ) : inBag && filling ? (
      <Spot id="bag" label={T.label.bagOpen} guide className="bt-fill-bag">
        <motion.span layoutId={bagId} className="bt-still" transition={calmMotion(k.calm, FLY)}>
          <ClothBagSvg size={110} open fill={b} />
        </motion.span>
      </Spot>
    ) : (
      <span />
    );
  const fillNuts =
    inBag && filling ? (
      <>
        {Array.from({ length: 10 - b }, (_, i) => (
          <Piece key={b + i} id={`f:${b + i}`} label={T.label.nut} className="bt-unit">
            <WalnutSvg size={38} />
          </Piece>
        ))}
      </>
    ) : step === "open" && !openPlay ? (
      <NutRow n={10} size={38} cols={5} />
    ) : undefined;
  const openDone = step !== "open";
  const numbers = openDone ? numberTrail(openCfg(n)) : openPlay ? numberTrail(openPlay.cfg).slice(0, progress(openPlay) + 1) : null;
  const pictures = step !== "open" && !(inBag && filling) && bagPlay ? pictureTrail(bagPlay.cfg).slice(0, progress(bagPlay) + 1) : null;
  const active = step === "open" ? (openPlay ? progress(openPlay) : -1) : inBag && !filling && bagPlay ? progress(bagPlay) : step === "bag" ? -1 : 4;
  // Card b ("auch 5 Nüsse") only while it is false and the open play's number can show it.
  const offerB = n !== 5 && bagPlay?.cfg.n !== 5;

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <ClothBagSvg size={90} />
            <WalnutSvg size={44} />
            <WalnutSvg size={44} />
            <Person who="papa" size={80} />
          </TitleCard>
        ) : (
          <div className="bt-board">
            <TrickCards cards={CARDS} active={active} />
            <Trails numbers={numbers} pictures={pictures} muted={openDone} />
            <PickPlace onPlace={step === "open" ? placeOpen : placeBag}>
              <Table
                play={board}
                prefix={prefix}
                shelf={shelf}
                bowl={fillNuts}
                bowlCount={inBag && filling ? 10 - b : 10}
                compact={step === "decide" || step === "why" || step === "idea"}
                ownMark={step === "open" && !openPlay ? "right" : "no"}
                plateTo="papa"
                shown={c.shown}
                korbExtra={leftover > 0 && step !== "open" && !(inBag && filling) ? <NutRow n={leftover} size={10} cols={5} /> : undefined}
              />
            </PickPlace>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && (
          <StartButton quiet onClick={start0} />
        )}
        {inBag && filling && b > 0 && (
          <BigButton tone="go" pop guide={b !== n} onClick={tie}>
            <Txt line={T.tieBtn} />
          </BigButton>
        )}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <span className="bt-small">
              <BigButton tone="plain" pop onClick={anotherBag}>
                <Txt line={T.anotherBtn} />
              </BigButton>
            </span>
            <Hint key={s.visit} line={T.hintDecide} />
          </>
        )}
        {step === "why" && (
          <>
            <WhyChooser
              key={s.visit}
              prompt={null}
              reasons={[{ id: "a", text: T.whyA }, ...(offerB ? [{ id: "b", text: T.whyB }] : []), { id: "c", text: T.whyC }]}
              onPick={why}
              right="a"
            />
            <Hint key={`h${s.visit}`} line={T.hintWhy} />
          </>
        )}
        {step === "idea" && (
          <>
            <MoreExamples line={T.exMore} quiet onClick={() => openExample(0)} />
            {/* Hand-made without the ▶ that PractiseButton adds: its label stays (FT47). */}
            <BigButton tone="go" quiet onClick={() => toPractice()}>
              <Txt line={KIT.practise} />
            </BigButton>
            <Hint key={s.visit} line={T.hintIdea} />
          </>
        )}
        {hint && <Hint line={hint} />}
      </Actions>
      <BagTrickLook />
    </>
  );
}
