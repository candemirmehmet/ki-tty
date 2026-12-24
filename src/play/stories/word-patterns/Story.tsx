import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  PracticeBar,
  PractiseButton,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useHelp,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { BackButton, Compose, LOOK, Pic } from "./art.tsx";
import { FIRSTS, JoinBoard, compoundLine } from "./Compound.tsx";
import { practiceSpec } from "./draws.ts";
import { EXAMPLES, WpExample } from "./Examples.tsx";
import { LetterTiles, PLURAL, SortBoard, sideOf } from "./Plural.tsx";
import type { Mark, Side } from "./Plural.tsx";
import { DeRound, TrRound } from "./Round.tsx";
import { DE_PAIRS, DE_STEEP, T, TR_PRACTICE, TR_SCENE, TR_STEEP, lineOf } from "./text.ts";

type Step = "intro" | "sort" | "claim" | "why" | "compound" | "idea" | "examples" | "practice";

// Title, sort six Turkish cards by trying, KI-tty's claim (learn every word by heart) and the two new
// cards, the why, German compounds, the idea and its use, the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "sort", kind: "show", line: T.sort }, // help: useHelp below, quiet once all cards lie
  { id: "claim", kind: "decide" }, // the claim and the question come from onEnter; help: useHelp below
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "compound", kind: "show", line: T.compound }, // help: useHelp below
  { id: "idea", kind: "show", help: T.helpIdea }, // idea, use and the ways on come from onEnter
  { id: "examples", kind: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];

const SIX = TR_SCENE.slice(0, 6);
const full = (n: number): Readonly<Record<string, Side>> => Object.fromEntries(TR_SCENE.slice(0, n).map((c) => [c.w, sideOf(c.w)]));

export const PRACTICE = practiceSpec({ tr: TR_PRACTICE.length, trSteep: TR_STEEP.length, de: DE_PAIRS.length, deSteep: DE_STEEP.length });

/** Where an example run started: `seq` is the example on screen, `start` the first of this run. */
interface ExNav {
  readonly seq: number;
  readonly start: number;
  readonly from: "idea" | "practice";
}
/** Where practice goes back to. */
type PBack = { readonly kind: "idea" } | { readonly kind: "examples"; readonly nav: ExNav };
const EX0: ExNav = { seq: 0, start: 0, from: "idea" };
const PBACK0: PBack = { kind: "examples", nav: EX0 };

export function WordPatternsStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [placed, setPlaced] = useState<Readonly<Record<string, Side>>>({});
  const [askPhase, setAskPhase] = useState<"ask" | "place">("ask");
  const [mark, setMark] = useState<Mark>(null);
  const [stepwise, setStepwise] = useState(false);
  const [joined, setJoined] = useState<Readonly<Record<string, string>>>({});
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);

  const sayClaim = () => {
    k.react("search");
    k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
  };
  const sayIdea = () => {
    sfx.group();
    k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.moreOrPractice, { mood: "happy" }) }) });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setMark(null);
      setStepwise(false);
      setAskPhase("ask");
      setPlaced(id === "intro" || id === "sort" ? {} : id === "claim" ? full(6) : full(TR_SCENE.length));
      setJoined({});
      if (id === "claim") sayClaim();
      if (id === "idea") sayIdea();
      if (id === "examples") {
        const nav = pendEx.current ?? EX0;
        pendEx.current = null;
        exNav.current = nav;
        seen.current = Math.max(seen.current, nav.seq + 1);
        setExSeq(nav.seq);
      }
      if (id === "practice") {
        const p = pendP.current;
        pendP.current = null;
        pBack.current = p ? (p.back ?? pBack.current) : PBACK0;
        practice.next(p?.band);
      }
    },
  });

  // These helps go quiet once the last card lies: KI-tty's closing line carries the move to the next step
  // in its `then`, and a help line (k.say) on the button would drop it and leave her on a finished screen.
  // With no help line, the kit reads the hint or the bubble aloud, which keeps the `then`.
  const nPlaced = Object.keys(placed).length;
  useHelp(
    s.step === "sort"
      ? nPlaced < SIX.length ? T.helpSort : null
      : s.step === "claim"
        ? askPhase === "ask" ? T.helpClaim : nPlaced < TR_SCENE.length ? T.helpNew : null
        : s.step === "compound" && Object.keys(joined).length < FIRSTS.length
          ? T.helpJoin
          : null,
  );

  const showExample = (nav: ExNav) => {
    pendEx.current = nav;
    s.go("examples");
  };
  const goPractice = (back: PBack | undefined, band?: Band) => {
    pendP.current = { back, band };
    s.go("practice");
  };

  const start = () => {
    sfx.meow();
    s.go("sort");
  };

  const placeTr = (piece: string, spot: string): boolean => {
    const open = s.step === "sort" || (s.step === "claim" && askPhase === "place");
    if (!open || placed[piece] || (spot !== "front" && spot !== "back")) return false;
    k.cut();
    const side = sideOf(piece);
    if (spot !== side) {
      k.react("wrongPick");
      if (s.step === "sort") k.say(lineOf(T.tryOther, piece));
      else {
        setStepwise(false);
        setMark("last");
        k.say(lineOf(T.lookVowel, piece));
      }
      return false;
    }
    const next = { ...placed, [piece]: side };
    setPlaced(next);
    const n = Object.keys(next).length;
    const said = lineOf(T.placed, piece + PLURAL[side]);
    if (s.step === "sort" && n === SIX.length) {
      sfx.group();
      k.react("dance");
      k.say(said, {
        mood: "happy",
        then: () => {
          s.to("claim");
          sayClaim();
        },
      });
    } else if (s.step === "claim" && n === TR_SCENE.length) {
      sfx.group();
      sfx.done();
      k.react("cheer");
      k.say(T.bothNew, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("why");
        },
      });
    } else k.say(said, { mood: "happy" });
    return true;
  };

  const answerClaim = (choice: "heart" | "pattern") => {
    k.cut();
    if (choice === "pattern") {
      k.react("hop");
      setMark(null);
      setAskPhase("place");
      k.say(T.fixedMe, { mood: "happy" });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    setStepwise(true);
    setMark("last");
    // The last vowels light up one card after the other, with a ding each.
    k.say(T.gentleHeart, { then: () => count.run("vow", SIX.length, { step: 900, then: () => k.say(T.afterHeart, { mood: "curious" }) }) });
  };

  const why = (id: string) => {
    k.cut();
    setMark(null);
    if (id === "a") {
      k.react("cheer");
      sfx.page();
      s.to("compound");
      k.say(T.right, { mood: "happy", then: () => k.say(T.compound, { mood: "curious" }) });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      k.say(T.gentleB1, {
        then: () =>
          count.run("kedi", 4, {
            speak: true,
            then: () => k.say(T.gentleB2, { then: () => count.run("okul", 4, { speak: true, then: () => k.say(T.gentleB3, { then: calmDown }) }) }),
          }),
      });
    } else {
      setMark("first");
      k.say(T.gentleC, { then: calmDown });
    }
  };

  const join = (piece: string, spot: string): boolean => {
    k.cut();
    if (s.step !== "compound" || joined[spot] || Object.values(joined).includes(piece)) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    const next = { ...joined, [spot]: piece };
    setJoined(next);
    sfx.group();
    const line = compoundLine(piece, spot);
    if (Object.keys(next).length === FIRSTS.length) {
      sfx.done();
      k.react("cheer");
      k.say(line, {
        mood: "happy",
        then: () =>
          k.say(T.joinDone, {
            mood: "proud",
            then: () => {
              sfx.page();
              s.to("idea");
              sayIdea();
            },
          }),
      });
    } else {
      k.react("hop");
      k.say(line, { mood: "happy" });
    }
    return true;
  };

  // The ways on and back. Practice entered from here remembers where it came from.
  const practiceFrom = (back: PBack | undefined): Practice<"k" | "i"> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  // A way on, like the practice bar: in the kit's practice wrapper so the show-me hand never picks it as
  // "the only big button" while she has something else to choose.
  const moreBtn = (onClick: () => void) => (
    <div className="pl-practice">
      <BigButton tone="plain" onClick={onClick}>
        <Txt line={T.moreBtn} />
      </BigButton>
    </div>
  );

  // «Jetzt üben» in the same wrapper, as the practice bar was: beside «Noch ein Beispiel» she chooses, and the hand
  // must not pick it as the only big button.
  const practise = (onClick: () => void) => (
    <div className="pl-practice">
      <PractiseButton onClick={onClick} />
    </div>
  );

  if (s.step === "examples") {
    const which = EXAMPLES[exSeq % EXAMPLES.length] ?? "loc";
    const nav = exNav.current;
    const back = () => {
      if (nav.seq > nav.start) showExample({ ...nav, seq: nav.seq - 1 });
      else if (nav.from === "practice") goPractice(undefined);
      else s.go("idea");
    };
    return (
      <WpExample key={s.visit} which={which} back={<BackButton onClick={back} />}>
        {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
        {practise(() => goPractice({ kind: "examples", nav }))}
      </WpExample>
    );
  }

  if (s.step === "practice" && practice.nums) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    const { k: kind, i } = practice.nums;
    const steep = practice.band === "steep";
    const ways = (
      <>
        <BackButton onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
      </>
    );
    const key = `${s.visit}-${practice.round}`;
    if (kind === 0) {
      const word = (steep ? TR_STEEP : TR_PRACTICE)[i] ?? TR_PRACTICE[0] ?? TR_SCENE[0]!;
      return <TrRound key={key} word={word}>{ways}</TrRound>;
    }
    const parts = (steep ? DE_STEEP : DE_PAIRS)[i] ?? DE_PAIRS[0] ?? ["Apfel", "Baum"];
    return <DeRound key={key} parts={parts}>{ways}</DeRound>;
  }

  const step = s.step;
  const turkish = step === "sort" || step === "claim" || step === "why";

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <Pic name="cat" size={60} />
            <span style={{ fontSize: 30 }}>+ ler</span>
            <Compose a="apple" b="tree" size={64} />
          </TitleCard>
        )}

        {turkish && (
          <SortBoard
            cards={step === "sort" ? SIX : TR_SCENE}
            placed={placed}
            ends={PLURAL}
            onPlace={placeTr}
            accepting={step === "sort" || (step === "claim" && askPhase === "place")}
            trayOff={step === "claim" && askPhase === "ask"}
            mark={mark}
            guide
            marked={stepwise ? count.shown("vow") : undefined}
          >
            {step === "why" && count.shown("kedi") > 0 && (
              <div className="wp-strip">
                <LetterTiles w="kedi" shown={count.shown("kedi")} />
                <LetterTiles w="okul" shown={count.shown("okul")} />
              </div>
            )}
          </SortBoard>
        )}

        {step === "compound" && <JoinBoard joined={joined} onPlace={join} />}

        {step === "idea" && (
          <div className="wp-idea">
            <div className="wp-rule">
              <span>e, i, ö, ü → -ler</span>
              <span>a, ı, o, u → -lar</span>
            </div>
            <div className="wp-sum">
              <span className="wp-sum-pics">
                <Pic name="apple" size={48} /> + <Pic name="tree" size={48} /> = <Compose a="apple" b="tree" size={84} />
              </span>
              <span>Apfel + Baum = Apfelbaum</span>
            </div>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <StartButton onClick={start} />}
        {step === "sort" && <Hint line={T.doSort} />}
        {step === "claim" && askPhase === "ask" && (
          <>
            <Hint line={T.doChoose} />
            <JudgeButtons
              choices={[
                { id: "heart", line: T.byHeart },
                { id: "pattern", line: T.pattern },
              ]}
              onPick={answerClaim}
            />
          </>
        )}
        {step === "claim" && askPhase === "place" && <Hint line={T.doNew} />}
        {step === "why" && (
          <WhyChooser
            key={s.visit}
            right="a"
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {step === "compound" && <Hint line={T.doJoin} />}
        {step === "idea" && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            {practise(() => goPractice({ kind: "idea" }))}
          </>
        )}
      </Actions>
      <style href="ki-tty-word-patterns" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
