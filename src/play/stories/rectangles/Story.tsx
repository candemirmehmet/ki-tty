import { useState } from "react";
import {
  Actions,
  Grid,
  KIT,
  NextButton,
  NumberChoices,
  Person,
  PracticeBar,
  Scene,
  StartButton,
  TitleCard,
  celebrate,
  sfx,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Practice, StepDef } from "../../kit/index.ts";
import { StoneSvg } from "./art.tsx";
import { TerraceBoard } from "./board.tsx";
import { IdeaBoard } from "./idea.tsx";
import { lengthsOf } from "./logic.ts";
import { ChipRow, ProofShelf, RectLook } from "./parts.tsx";
import type { PlanCardData } from "./parts.tsx";
import { LONELY_RIGHT, LONELY_SLIPS, SPEC, lonelyOptions, prepare } from "./draws.ts";
import type { K } from "./draws.ts";
import { Round, seen } from "./practice.tsx";
import { T } from "./text.ts";
import { WhyBoard } from "./why.tsx";

/** The slow way with 12, the single row of 13, KI-tty's claim on 9 and 15, WHY, the flag on 36, the idea, practice. */
type Step = "intro" | "twelve" | "thirteen" | "claim" | "why" | "thirtysix" | "idea" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "twelve", kind: "show", line: T.twelve, help: T.helpTest },
  { id: "thirteen", kind: "show", line: T.thirteen, help: T.helpTest },
  { id: "claim", kind: "decide", mood: "proud", help: T.helpClaim }, // onEnter: the claim, then the 9
  { id: "why", kind: "why", help: T.helpWhy }, // the WhyChooser asks
  { id: "thirtysix", kind: "show", help: T.helpFlag }, // onEnter: 36, then the flag offer
  { id: "idea", kind: "show", mood: "proud", help: T.helpIdea }, // onEnter: the idea lines
  { id: "practice", kind: "practice" }, // the round says its own line
];

type Phase = "test" | "ask" | "done";

export function RectanglesStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [done, setDone] = useState(false);
  const [claimN, setClaimN] = useState(9);
  const [shelf, setShelf] = useState<readonly { n: number; card: PlanCardData }[]>([]);
  const [phase, setPhase] = useState<Phase>("test");
  const [pick, setPick] = useState<number | null>(null);
  const [cards36, setCards36] = useState<readonly PlanCardData[]>([]);
  const [glow36, setGlow36] = useState<number | null>(null);
  // Never shown as is: every way into thirtysix runs onEnter, which draws the options.
  const [lonelyOpts, setLonelyOpts] = useState<readonly number[]>(() => [LONELY_SLIPS[1], LONELY_RIGHT]);
  const [doneRound, setDoneRound] = useState(-1);

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      setDone(false);
      setClaimN(9);
      setShelf([]);
      setPhase("test");
      setPick(null);
      setCards36([]);
      setGlow36(null);
      if (id === "claim") {
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimNine, { queue: true });
      }
      if (id === "thirtysix") {
        setLonelyOpts(lonelyOptions());
        k.say(T.thirtysix, { mood: "curious" });
        k.say(T.flagOffer, { queue: true });
      }
      if (id === "idea") {
        k.say(T.idea1, { mood: "proud" });
        k.say(T.idea2, { queue: true });
        k.say(T.idea3, { queue: true });
        k.say(T.idea4, { queue: true });
        k.say(T.useful, { queue: true });
      }
      if (id === "practice") {
        // Every way into practice (step bar, browser back, home and back again) starts a fresh round in the band
        // she left, so «Steiler» stays pressed.
        seen.practice = false;
        prepare(practice.band, null);
        practice.next();
      }
    },
  });
  const step = s.step;

  const next = (to: Step) => <NextButton onClick={() => s.go(to)} />;

  // Inside practice: every new round draws what `prepare` asks for.
  const newRound: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      prepare(band ?? practice.band, practice.nums);
      practice.next(band);
    },
  };

  if (step === "intro")
    return (
      <>
        <Scene>
          <TitleCard title={T.title}>
            <div className="rect-row">
              <Person who="papa" size={64} />
              <Grid
                rows={1}
                cols={12}
                pitch={40}
                pic={<StoneSvg size={38} />}
                label={T.stonesAria(12, 1, 12, 0)}
                cells={Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, r: 0, c: i }))}
              />
            </div>
          </TitleCard>
        </Scene>
        <Actions compact>
          <StartButton
            pop
            quiet
            onClick={() => {
              sfx.meow();
              s.go("twelve");
            }}
          />
        </Actions>
        <RectLook />
      </>
    );

  if (step === "why") return <WhyBoard key={s.visit} onNext={() => s.go("thirtysix")} />;

  if (step === "idea") return <IdeaBoard key={s.visit} onPractise={() => s.go("practice")} />;

  if (step === "practice") {
    const round = practice.round;
    const actions = (
      <PracticeBar
        practice={newRound}
        back={{ label: KIT.back, onClick: () => s.go("idea") }}
        guide={doneRound === round}
      />
    );
    return practice.nums ? (
      <Round key={round} draw={practice.nums} onDone={() => setDoneRound(round)} actions={actions} />
    ) : (
      <>
        <Scene>{null}</Scene>
        <Actions compact>{actions}</Actions>
      </>
    );
  }

  if (step === "thirtysix") {
    const lonely = (x: number) => {
      k.cut();
      setPick(x);
      if (x === LONELY_RIGHT) {
        celebrate(k, "task");
        setPhase("done");
        setGlow36(null);
        k.say(T.lonely9, { mood: "happy" });
        return;
      }
      k.react("wrongPick");
      setGlow36(x === 10 ? cards36.findIndex((c) => c.a === c.b) : null);
      k.say(x === 10 ? T.lonely10 : T.lonely5);
    };
    return (
      <TerraceBoard
        key={s.visit}
        n={36}
        flagRule="check"
        stop={(early) => (early ? 6 : 12)}
        mid={phase === "done" ? <ChipRow values={lengthsOf(36)} ring={[6]} /> : undefined}
        glow={glow36}
        hint={phase === "test" ? T.hintFlag : phase === "ask" ? T.hintPick : T.hintNext}
        help={phase === "test" ? null : phase === "ask" ? T.helpLonely : T.helpNext}
        onFlagDone={(cards) => {
          setCards36(cards);
          setPhase("ask");
          k.say(T.lonelyAsk, { mood: "curious", queue: true });
        }}
        actions={
          phase === "ask" ? (
            <NumberChoices options={lonelyOpts} picked={pick} onPick={lonely} size={64} />
          ) : phase === "done" ? (
            next("idea")
          ) : null
        }
      />
    );
  }

  // twelve, thirteen and the claim (9, then 15).
  const n = step === "twelve" ? 12 : step === "thirteen" ? 13 : claimN;
  const onFiled = (card: PlanCardData, isNew: boolean): boolean => {
    if (step !== "claim" || !isNew || card.a === 1) return false;
    k.cut();
    if (n === 9) {
      setShelf([{ n: 9, card }]);
      setClaimN(15);
      // She caught KI-tty's rule wrong (B18): KI-tty tumbles and drops a stone.
      k.react("tumble", { item: <StoneSvg size={30} /> });
      k.say(T.nineFound, { mood: "happy" });
      k.say(T.claimFifteen, { queue: true });
      return true;
    }
    setShelf((sh) => [...sh, { n: 15, card }]);
    setDone(true);
    k.say(T.fifteenFound, { mood: "happy" });
    return true;
  };
  const onAllTested =
    step === "claim"
      ? undefined
      : () => {
          setDone(true);
          celebrate(k, "step");
          if (step === "twelve") {
            k.react("hop");
            k.say(T.twelveDone, { mood: "happy", queue: true });
          } else k.say(T.thirteenDone, { mood: "thinking", queue: true });
        };

  return (
    <TerraceBoard
      key={`${s.visit}-${n}`}
      n={n}
      flagRule="none"
      firstTwin={step === "twelve"}
      mid={step === "claim" && shelf.length > 0 ? <ProofShelf items={shelf} /> : undefined}
      hint={done ? T.hintNext : T.hintTest}
      help={done ? T.helpNext : null}
      onFiled={onFiled}
      onAllTested={onAllTested}
      actions={done ? next(step === "twelve" ? "thirteen" : step === "thirteen" ? "claim" : "why") : null}
    />
  );
}
