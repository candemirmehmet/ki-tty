import { useRef, useState } from "react";
import {
  Actions,
  BackPill,
  BigButton,
  MoreExamples,
  Hint,
  PracticeBar,
  PractiseButton,
  SameOrDifferent,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { PRACTICE } from "./draws.ts";
import type { K } from "./draws.ts";
import { EXAMPLES, RowsExample } from "./Example.tsx";
import { ChairSvg, LOOK, TurnIcon, countRows, rowColor } from "./parts.tsx";
import { C, ChairBoard, ComparePics, EggScene, R, SLOTS, openRow } from "./Scenes.tsx";
import { RowsRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "turn" | "decide" | "why" | "idea" | "examples" | "practice";

// The title, the two parts of the scene (set up the chairs, turn the picture), the decision, the why,
// the idea (Oma's egg box, the idea and what it is good for), the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "build", kind: "show", line: T.scene1 }, // help follows the row to fill (useHelp below)
  { id: "turn", kind: "show", line: T.built, help: T.helpTurn },
  { id: "decide", kind: "decide", help: T.helpCompare }, // the claim and the question come from onEnter
  { id: "why", kind: "why", help: T.helpWhy }, // WhyChooser asks on mount
  { id: "idea", kind: "show", line: T.egg, help: T.helpEgg },
  { id: "examples", kind: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];

const FULL: Readonly<Record<string, string>> = Object.fromEntries(SLOTS.map((s, i) => [s.id, `c${i}`]));
// Rows are filled top to bottom, so the hint, the help and the hand always name the one row that is open.
const DO_ROW = [T.doRow0, T.doRow1, T.doRow2] as const;
const HELP_ROW = [T.helpRow0, T.helpRow1, T.helpRow2] as const;
const ROW_FIRST = [T.rowFirst0, T.rowFirst1, T.rowFirst2] as const;
const ROW_FULL = [T.rowFull0, T.rowFull1] as const;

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

export function RowsStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [placed, setPlaced] = useState<Readonly<Record<string, string>>>({});
  const [turning, setTurning] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [demo, setDemo] = useState(false);
  const [eggTurns, setEggTurns] = useState(0);
  const telling = useRef(false);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);
  // While KI-tty counts after a wrong verdict or a wrong card, both are locked: a second tap repeats nothing.
  const [checking, setChecking] = useState(false);
  const checkingNow = useRef(false);
  const check = (on: boolean) => {
    checkingNow.current = on;
    setChecking(on);
  };

  const sayDecide = () => {
    k.react("search");
    k.say(T.claim, {
      mood: "proud",
      then: () => k.say(T.question, { mood: "thinking", then: () => k.say(T.countHint, { mood: "thinking" }) }),
    });
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      // Every step starts fresh, as if every step before it were done.
      count.clear();
      setTurning(false);
      setFixed(false);
      setDemo(false);
      setEggTurns(0);
      check(false);
      telling.current = false;
      setPlaced(id === "intro" || id === "build" ? {} : FULL);
      if (id === "decide") sayDecide();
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

  const stepNow = useRef<Step>(s.step);
  stepNow.current = s.step;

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
    s.go("build");
  };

  const place = (piece: string, spot: string): boolean => {
    const slot = SLOTS.find((x) => x.id === spot);
    if (s.step !== "build" || !slot || placed[spot] || Object.values(placed).includes(piece)) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    const open = openRow(placed);
    if (slot.row !== open) {
      k.say(ROW_FIRST[open] ?? T.taken, { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [spot]: piece };
    setPlaced(next);
    const filled = Object.keys(next).length;
    const rowFull = SLOTS.filter((x) => x.row === slot.row).every((x) => next[x.id]);
    if (filled === R * C) {
      k.cut();
      sfx.group();
      celebrate(k, "step");
      k.react("dance");
      s.to("turn");
      k.say(T.built, { mood: "curious" });
    } else if (rowFull) {
      k.cut();
      sfx.group();
      k.react("hop");
      k.say(ROW_FULL[slot.row] ?? T.rowFull0, { mood: "happy" });
    }
    return true;
  };

  // KI-tty puts the first chair herself, then hands over.
  const showHow = () => {
    if (demo || Object.keys(placed).length > 0) return;
    k.cut();
    setDemo(true);
    k.say(T.showMe, { mood: "proud" });
    // 2200: KI-tty's chair lands while she still talks; her hand-over line queues behind.
    k.later(2200, () => {
      setPlaced((p) => (Object.keys(p).length > 0 ? p : { s0: "c0" }));
      sfx.place();
      setDemo(false);
      k.say(T.yourTurn, { mood: "happy", queue: true });
    });
  };
  // A click on a later row while nothing is held: say which row is next.
  const notYet = () => {
    const open = openRow(placed);
    k.say(ROW_FIRST[open] ?? T.taken, { mood: "thinking" });
  };

  const turn = () => {
    if (turning) return;
    k.cut();
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      s.to("decide");
      sayDecide();
    };
    if (k.calm) after();
    else {
      setTurning(true);
      // 1000: the board's quarter turn (0.95 s) ends first.
      k.later(1000, after);
    }
  };

  const countPic = (key: "before" | "after") => {
    if (s.step === "decide" || s.step === "why") count.run(key, R * C, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    if (checkingNow.current) return;
    k.cut();
    if (choice === "same") {
      // She caught KI-tty wrong (B18): KI-tty tumbles and drops a chair.
      k.react("tumble", { item: <ChairSvg size={36} seat={rowColor(0)} /> });
      setFixed(true);
      // The kit runs `then` after a help line too (README, KI-tty): no fallback timer.
      k.say(T.fixedMe, {
        mood: "happy",
        then: () => {
          if (stepNow.current !== "decide") return;
          sfx.page();
          s.to("why");
        },
      });
    } else {
      k.react("wrongPick");
      check(true);
      k.say(T.gentleDiff, {
        then: () =>
          count.run("before", R * C, {
            speak: true,
            then: () =>
              count.run("after", R * C, {
                speak: true,
                then: () => {
                  check(false);
                  k.say(T.counted, { mood: "curious", queue: true });
                },
              }),
          }),
      });
    }
  };

  const why = (id: string) => {
    if (checkingNow.current) return;
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.egg, { mood: "curious" }) });
      return;
    }
    k.react("wrongPick");
    check(true);
    const calmDown = () => {
      check(false);
      k.setMood("curious");
    };
    if (id === "b") {
      k.say(T.gentleB, { then: () => count.run("after", R * C, { speak: true, then: calmDown }) });
    } else {
      k.say(T.gentleC, {
        then: () => countRows(count, "beforeRows", R, C, 1000, () => countRows(count, "afterRows", C, R, 1000, calmDown)),
      });
    }
  };

  const turnEgg = () => {
    sfx.whoosh();
    const n = eggTurns + 1;
    setEggTurns(n);
    // While she tells the idea and its use, more turns only turn the box: a line would drop the idea.
    if (telling.current) return;
    k.cut();
    if (n === 1) {
      telling.current = true;
      k.react("hop");
      k.say(T.eggSide, {
        mood: "happy",
        then: () => {
          sfx.group();
          k.say(T.idea, {
            mood: "proud",
            then: () =>
              k.say(T.useful, {
                then: () => {
                  telling.current = false;
                  k.say(T.moreOrPractice);
                },
              }),
          });
        },
      });
    } else k.say(n % 2 === 1 ? T.eggSide : T.eggFront, { mood: "happy" });
  };

  // The ways on and back. Practice entered from here remembers where it came from.
  const practiceFrom = (back: PBack | undefined): Practice<K> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  // The kit's MoreExamples without its "▶" (text freeze, C1), locked during a show (O5). It is one choice of
  // several, so the show-me hand stays where it was: on «Jetzt üben» (marked `guide`) beside it, and in practice
  // it sits in a `.pl-practice` wrapper after the bar, which the hand passes over for "Nochmal".
  const moreBtn = (onClick: () => void) => <MoreExamples line={T.moreBtn} arrow={false} lock onClick={onClick} />;

  const open = openRow(placed);
  useWatch(demo || checking);
  useHelp(s.step === "build" ? (HELP_ROW[open] ?? null) : s.step === "idea" && eggTurns > 0 ? T.helpNext : null);

  if (s.step === "examples") {
    const ex = EXAMPLES[exSeq % EXAMPLES.length];
    const nav = exNav.current;
    const back = () => {
      if (nav.seq > nav.start) showExample({ ...nav, seq: nav.seq - 1 });
      else if (nav.from === "practice") goPractice(undefined);
      else s.go("idea");
    };
    if (ex) {
      return (
        <RowsExample key={s.visit} ex={ex} back={<BackPill onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PractiseButton guide onClick={() => goPractice({ kind: "examples", nav })} />
        </RowsExample>
      );
    }
  }

  if (s.step === "practice" && practice.nums) {
    const back = () => {
      const b = pBack.current;
      if (b.kind === "idea") s.go("idea");
      else showExample(b.nav);
    };
    return (
      <RowsRound key={`${s.visit}-${practice.round}`} r={practice.nums.r} c={practice.nums.c}>
        <BackPill onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        <span className="pl-practice">
          {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
        </span>
      </RowsRound>
    );
  }

  const step = s.step;
  const comparing = step === "decide" || step === "why";

  return (
    <>
      <Scene>
        {step === "intro" && (
          <TitleCard title={T.title}>
            <ChairSvg size={60} seat={rowColor(0)} />
            <ChairSvg size={60} seat={rowColor(1)} />
            <ChairSvg size={60} seat={rowColor(2)} />
          </TitleCard>
        )}

        {(step === "build" || step === "turn") && (
          <ChairBoard building={step === "build"} placed={placed} turning={turning} visit={s.visit} onPlace={place} notYet={notYet} />
        )}
        {comparing && <ComparePics count={count} onCount={countPic} />}
        {step === "idea" && <EggScene turns={eggTurns} visit={s.visit} />}
        {step === "idea" && (
          // In the scene, not under it: once the choice is due, the hand must not take it for the only button.
          <div className="rw-controls">
            <span className="rw-turnwrap" data-guide={eggTurns === 0 ? "tap" : undefined}>
              <BigButton tone="sun" onClick={turnEgg}>
                <span className="rw-turnlabel">
                  <TurnIcon /> <Txt line={T.eggBtn} />
                </span>
              </BigButton>
            </span>
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <StartButton onClick={start} />}
        {step === "build" && (
          <>
            {Object.keys(placed).length === 0 && (
              <BigButton tone="plain" onClick={showHow} disabled={demo}>
                <Txt line={T.showBtn} />
              </BigButton>
            )}
            <Hint line={DO_ROW[open] ?? DO_ROW[2]} />
          </>
        )}
        {step === "turn" && (
          <>
            <BigButton tone="sun" onClick={turn} disabled={turning}>
              <span className="rw-turnlabel">
                <TurnIcon /> <Txt line={T.turnBtn} />
              </span>
            </BigButton>
            <Hint line={T.doTurn} />
          </>
        )}
        {step === "decide" && !fixed && (
          <>
            <SameOrDifferent onPick={decide} />
            {/* spoken in sayDecide after the question; a click says it again */}
            <Hint line={T.countHint} silent />
          </>
        )}
        {step === "why" && (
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
        )}
        {step === "why" && <Hint line={T.whyHint} silent />}
        {step === "idea" && eggTurns === 0 && <Hint line={T.doEgg} />}
        {step === "idea" && eggTurns > 0 && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PractiseButton guide onClick={() => goPractice({ kind: "idea" })} />
            <Hint line={T.doNext} silent />
          </>
        )}
      </Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
