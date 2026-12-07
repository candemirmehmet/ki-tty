import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  PracticeBar,
  SameOrDifferent,
  Scene,
  Spot,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Practice, PracticeSpec, StepDef } from "../../kit/index.ts";
import { EXAMPLES, RowsExample } from "./Example.tsx";
import { BackButton, ChairGrid, ChairSvg, EggBoxSvg, LOOK, TurnIcon, countRows, rowColor, seatsOriginal, seatsTurned } from "./parts.tsx";
import { RowsRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "turn" | "decide" | "why" | "idea" | "examples" | "practice";

// The title, the two parts of the scene (set up the chairs, turn the picture), the decision, the why,
// the idea (Oma's egg box, the idea and what it is good for), the extra examples, practice.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious" },
  { id: "build", line: T.scene1 },
  { id: "turn", line: T.built },
  { id: "decide" }, // the claim and the question come from onEnter
  { id: "why" }, // WhyChooser asks on mount
  { id: "idea", line: T.egg },
  { id: "examples" }, // the example says its own opening line
  { id: "practice" }, // the round says its own opening line
];

const R = 3;
const C = 2;
const SLOTS = Array.from({ length: R * C }, (_, i) => ({ id: `s${i}`, row: Math.floor(i / C) }));
const CHAIRS = Array.from({ length: R * C }, (_, i) => `c${i}`);
const FULL: Readonly<Record<string, string>> = Object.fromEntries(SLOTS.map((s, i) => [s.id, `c${i}`]));
const FAMILY = ["papa", "mama", "dede", "babaanne"] as const;
const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

// Rows and chairs differ, so turning always changes the picture. Steep reaches 9 x 12.
export const PRACTICE: PracticeSpec<"r" | "c"> = {
  normal: { r: [2, 5], c: [2, 6] },
  steep: { r: [4, 9], c: [6, 12] },
  where: (n) => n.r !== n.c,
};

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
  const [eggTurns, setEggTurns] = useState(0);
  const [exSeq, setExSeq] = useState(0);
  const exNav = useRef<ExNav>(EX0);
  const pendEx = useRef<ExNav | null>(null);
  const seen = useRef(0);
  const pBack = useRef<PBack>(PBACK0);
  const pendP = useRef<{ back?: PBack; band?: Band } | null>(null);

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
      setEggTurns(0);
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
    const next = { ...placed, [spot]: piece };
    setPlaced(next);
    const filled = Object.keys(next).length;
    const rowFull = SLOTS.filter((x) => x.row === slot.row).every((x) => next[x.id]);
    if (filled === R * C) {
      sfx.group();
      sfx.done();
      k.react("dance");
      k.later(800, () => {
        s.to("turn");
        k.say(T.built, { mood: "curious" });
      });
    } else if (rowFull) {
      sfx.group();
      k.react("hop");
      k.say(T.rowFull, { mood: "happy" });
    }
    return true;
  };

  const turn = () => {
    if (turning) return;
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      s.to("decide");
      sayDecide();
    };
    if (k.calm) after();
    else {
      setTurning(true);
      k.later(1000, after);
    }
  };

  const countPic = (key: "before" | "after") => {
    if (s.step === "decide" || s.step === "why") count.run(key, R * C, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    count.clear();
    if (choice === "same") {
      k.react("hop");
      setFixed(true);
      k.say(T.fixedMe, {
        mood: "happy",
        then: () => {
          sfx.page();
          s.to("why");
        },
      });
    } else {
      sfx.lookAgain();
      k.setMood("thinking");
      k.say(T.gentleDiff, {
        then: () =>
          count.run("before", R * C, {
            speak: true,
            then: () => count.run("after", R * C, { speak: true, then: () => k.say(T.counted(R * C), { mood: "curious", queue: true }) }),
          }),
      });
    }
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      s.to("idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.egg, { mood: "curious" }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("confused");
    k.react("tumble", { item: <ChairSvg size={40} seat={rowColor(0)} /> });
    const calmDown = () => k.setMood("curious");
    if (id === "b") {
      k.say(T.gentleB, { then: () => count.run("after", R * C, { speak: true, then: calmDown }) });
    } else {
      k.say(T.gentleC, {
        then: () => countRows(k, count, "beforeRows", R, C, 1000, () => countRows(k, count, "afterRows", C, R, 1000, calmDown)),
      });
    }
  };

  const turnEgg = () => {
    sfx.whoosh();
    const n = eggTurns + 1;
    setEggTurns(n);
    if (n === 1) {
      k.react("hop");
      k.say(T.eggSide, {
        mood: "happy",
        then: () => {
          sfx.group();
          k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.moreOrPractice) }) });
        },
      });
    } else k.say(n % 2 === 1 ? T.eggSide : T.eggFront, { mood: "happy" });
  };

  // The ways on and back. Practice entered from here remembers where it came from.
  const practiceFrom = (back: PBack | undefined): Practice<"r" | "c"> => ({
    ...practice,
    next: (band) => goPractice(back, band),
  });
  const moreBtn = (onClick: () => void) => (
    <BigButton tone="plain" onClick={onClick}>
      <Txt line={T.moreBtn} />
    </BigButton>
  );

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
        <RowsExample key={s.visit} ex={ex} back={<BackButton onClick={back} />}>
          {moreBtn(() => showExample({ ...nav, seq: nav.seq + 1 }))}
          <PracticeBar practice={practiceFrom({ kind: "examples", nav })} />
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
        <BackButton onClick={back} />
        <PracticeBar practice={practiceFrom(undefined)} />
        {moreBtn(() => showExample({ seq: seen.current, start: seen.current, from: "practice" }))}
      </RowsRound>
    );
  }

  const step = s.step;
  const comparing = step === "decide" || step === "why";
  const eggSide = eggTurns % 2 === 1;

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
          <PickPlace onPlace={place}>
            <div className="rw-build">
              <div className="rw-family">
                {FAMILY.map((who) => (
                  <span key={who} className="rw-who">
                    <Person who={who} size={46} />
                    <Txt line={KIT[who]} />
                  </span>
                ))}
                <small>
                  <Txt line={T.waiting} />
                </small>
              </div>
              <motion.div
                key={s.visit}
                className="rw-pic"
                animate={{ rotate: turning ? 90 : 0 }}
                transition={{ duration: 0.95, ease: "easeInOut" }}
              >
                {Array.from({ length: R }, (_, row) => (
                  <div key={row} className="rw-pic-row" style={{ background: `${rowColor(row)}22` }}>
                    {SLOTS.filter((x) => x.row === row).map((x) => {
                      const chair = placed[x.id];
                      return (
                        <Spot
                          key={x.id}
                          id={x.id}
                          label={chair ? T.chairIn(row + 1) : T.slot(row + 1)}
                          accepts={step === "build" && !chair}
                          className="rw-slot"
                        >
                          {chair ? (
                            <motion.span layoutId={k.calm ? undefined : chair} transition={SPRING}>
                              <ChairSvg size={56} seat={rowColor(row)} />
                            </motion.span>
                          ) : (
                            <ChairSvg size={52} ghost />
                          )}
                        </Spot>
                      );
                    })}
                  </div>
                ))}
              </motion.div>
              {step === "build" && (
                <div className="rw-pile">
                  {CHAIRS.filter((id) => !Object.values(placed).includes(id)).map((id, i) => (
                    <Piece key={id} id={id} label={T.chair} layoutId={k.calm ? undefined : id} wiggle={i === 0} className="rw-piece">
                      <ChairSvg size={52} seat="#e9dccb" />
                    </Piece>
                  ))}
                </div>
              )}
            </div>
          </PickPlace>
        )}

        {comparing && (
          <div className="rw-compare">
            <div className="rw-frame">
              <h3>
                <Txt line={T.before} />
              </h3>
              <button
                type="button"
                className="rw-gridbtn"
                aria-label={k.t(T.countPic(T.before, R, C))}
                onClick={() => countPic("before")}
              >
                <ChairGrid rows={R} cols={C} cell={54} seat={seatsOriginal} shown={count.shown("before")} rowsShown={count.shown("beforeRows")} />
              </button>
            </div>
            <motion.div
              className="rw-frame"
              initial={k.calm ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              animate={k.calm ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <h3>
                <Txt line={T.after} />
              </h3>
              <button
                type="button"
                className="rw-gridbtn"
                aria-label={k.t(T.countPic(T.after, C, R))}
                onClick={() => countPic("after")}
              >
                <ChairGrid rows={C} cols={R} cell={54} seat={seatsTurned(R)} shown={count.shown("after")} rowsShown={count.shown("afterRows")} />
              </button>
            </motion.div>
          </div>
        )}

        {step === "idea" && (
          <>
            <div className="rw-egg">
              <Person who="babaanne" size={80} />
              <div className="rw-eggbox" role="img" aria-label={k.t(eggSide ? T.eggSide : T.eggFront)}>
                {k.calm ? (
                  <motion.div key={eggSide ? "side" : "front"} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <EggBoxSvg rows={eggSide ? 3 : 2} cols={eggSide ? 2 : 3} size={0.95} />
                  </motion.div>
                ) : (
                  <motion.div key={s.visit} animate={{ rotate: eggTurns * 90 }} transition={{ duration: 0.8, ease: "easeInOut" }}>
                    <EggBoxSvg rows={2} cols={3} size={0.95} />
                  </motion.div>
                )}
              </div>
            </div>
            <div className="rw-eqs">
              <MathCard delay={0.3}>3 × 2 = 6</MathCard>
              <MathCard delay={0.9}>=</MathCard>
              <MathCard delay={0.6}>2 × 3 = 6</MathCard>
            </div>
          </>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "build" && <Hint line={T.doBuild} />}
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
            onPick={why}
          />
        )}
        {step === "idea" && (
          <BigButton tone="sun" onClick={turnEgg}>
            <span className="rw-turnlabel">
              <TurnIcon /> <Txt line={T.eggBtn} />
            </span>
          </BigButton>
        )}
        {step === "idea" && eggTurns > 0 && (
          <>
            {moreBtn(() => showExample({ seq: 0, start: 0, from: "idea" }))}
            <PracticeBar practice={practiceFrom({ kind: "idea" })} />
          </>
        )}
      </Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
