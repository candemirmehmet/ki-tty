import { motion } from "motion/react";
import { useEffect, useState } from "react";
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
} from "../../kit/index.ts";
import type { Practice, PracticeSpec } from "../../kit/index.ts";
import { EXAMPLES, RowsExample } from "./Example.tsx";
import { ChairGrid, ChairSvg, EggBoxSvg, LOOK, TurnIcon, rowColor, seatsOriginal, seatsTurned } from "./parts.tsx";
import { RowsRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "build" | "turn" | "decide" | "fixed" | "why" | "egg" | "done";

const R = 3;
const C = 2;
const SLOTS = Array.from({ length: R * C }, (_, i) => ({ id: `s${i}`, row: Math.floor(i / C) }));
const CHAIRS = Array.from({ length: R * C }, (_, i) => `c${i}`);
const FAMILY = ["papa", "mama", "dede", "babaanne"] as const;
const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

// Rows and chairs differ, so turning always changes the picture. Steep reaches 9 x 12.
export const PRACTICE: PracticeSpec<"r" | "c"> = {
  normal: { r: [2, 5], c: [2, 6] },
  steep: { r: [4, 9], c: [6, 12] },
  where: (n) => n.r !== n.c,
};

export function RowsStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [placed, setPlaced] = useState<Readonly<Record<string, string>>>({});
  const [turning, setTurning] = useState(false);
  const [eggTurns, setEggTurns] = useState(0);
  // NEW: the worked examples. `ex` is the one on screen; `seen` counts how many were opened, so the
  // next one follows on and they come round again later (also from practice).
  const [ex, setEx] = useState<number | null>(null);
  const [seen, setSeen] = useState(0);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("build");
    k.say(T.scene1);
  };

  const place = (piece: string, spot: string) => {
    const slot = SLOTS.find((s) => s.id === spot);
    if (step !== "build" || !slot || placed[spot] || Object.values(placed).includes(piece)) return;
    sfx.pop();
    const next = { ...placed, [spot]: piece };
    setPlaced(next);
    const filled = Object.keys(next).length;
    const rowFull = SLOTS.filter((s) => s.row === slot.row).every((s) => next[s.id]);
    if (filled === R * C) {
      k.react("dance");
      k.later(800, () => {
        setStep("turn");
        k.say(T.built, { mood: "curious" });
      });
    } else if (rowFull) {
      sfx.clack();
      k.react("hop");
      k.say(T.rowFull, { mood: "happy" });
    }
  };

  const turn = () => {
    if (turning) return;
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      setStep("decide");
      k.react("search");
      k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
    };
    if (k.calm) after();
    else {
      setTurning(true);
      k.later(1000, after);
    }
  };

  const countPic = (key: "before" | "after") => {
    if (step === "decide" || step === "why") count.run(key, R * C, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    count.clear();
    if (choice === "same") {
      sfx.pop();
      setStep("fixed");
      k.say(T.fixedMe, { mood: "happy", then: () => setStep("why") });
    } else {
      k.setMood("thinking");
      k.say(T.gentleDiff);
      k.later(1800, () =>
        count.run("before", R * C, {
          then: () => count.run("after", R * C, { then: () => k.say(T.counted(R * C), { mood: "curious" }) }),
        }),
      );
    }
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      setStep("egg");
      k.say(T.right, { mood: "happy", then: () => k.say(T.egg, { mood: "curious" }) });
      return;
    }
    k.setMood("confused");
    k.react("tumble", { item: <ChairSvg size={40} seat={rowColor(0)} /> });
    if (id === "b") {
      k.say(T.gentleB);
      k.later(1600, () => count.run("after", R * C));
    } else {
      k.say(T.gentleC);
      k.later(1600, () => count.run("beforeRows", R, { step: 1000, then: () => count.run("afterRows", C, { step: 1000 }) }));
    }
    k.later(6000, () => k.setMood("curious"));
  };

  const turnEgg = () => {
    sfx.whoosh();
    const n = eggTurns + 1;
    setEggTurns(n);
    if (n === 1) {
      setStep("done");
      k.react("hop");
      k.say(T.eggSide, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { then: () => k.say(T.moreOrPractice) }) }) });
    } else k.say(n % 2 === 1 ? T.eggSide : T.eggFront, { mood: "happy" });
  };

  const openExample = () => {
    sfx.pop();
    count.clear();
    setEx(seen % EXAMPLES.length);
    setSeen(seen + 1);
  };
  // Practice as it is, but leaving an example when she starts a round.
  const toPractice: Practice<"r" | "c"> = {
    ...practice,
    next: (band) => {
      setEx(null);
      practice.next(band);
    },
  };
  const moreBtn = (
    <BigButton tone="plain" onClick={openExample}>
      <Txt line={T.moreBtn} />
    </BigButton>
  );

  const shown = ex === null ? undefined : EXAMPLES[ex];
  if (shown) {
    return (
      <RowsExample key={seen} ex={shown}>
        {moreBtn}
        <PracticeBar practice={toPractice} />
      </RowsExample>
    );
  }

  if (practice.nums) {
    return (
      <RowsRound key={practice.round} r={practice.nums.r} c={practice.nums.c}>
        <PracticeBar practice={practice} />
        {moreBtn}
      </RowsRound>
    );
  }

  const comparing = step === "decide" || step === "fixed" || step === "why";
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
                className="rw-pic"
                animate={{ rotate: turning ? 90 : 0 }}
                transition={{ duration: 0.95, ease: "easeInOut" }}
              >
                {Array.from({ length: R }, (_, row) => (
                  <div key={row} className="rw-pic-row" style={{ background: `${rowColor(row)}22` }}>
                    {SLOTS.filter((s) => s.row === row).map((s) => {
                      const chair = placed[s.id];
                      return (
                        <Spot
                          key={s.id}
                          id={s.id}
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

        {(step === "egg" || step === "done") && (
          <>
            <div className="rw-egg">
              <Person who="babaanne" size={80} />
              <div className="rw-eggbox" role="img" aria-label={k.t(eggSide ? T.eggSide : T.eggFront)}>
                {k.calm ? (
                  <motion.div key={eggSide ? "side" : "front"} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <EggBoxSvg rows={eggSide ? 3 : 2} cols={eggSide ? 2 : 3} size={0.95} />
                  </motion.div>
                ) : (
                  <motion.div animate={{ rotate: eggTurns * 90 }} transition={{ duration: 0.8, ease: "easeInOut" }}>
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
          <BigButton tone="sun" onClick={turn} disabled={turning}>
            <span className="rw-turnlabel">
              <TurnIcon /> <Txt line={T.turnBtn} />
            </span>
          </BigButton>
        )}
        {step === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            <p className="rw-small">
              <Txt line={T.countHint} />
            </p>
          </>
        )}
        {step === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {(step === "egg" || step === "done") && (
          <BigButton tone="sun" onClick={turnEgg}>
            <span className="rw-turnlabel">
              <TurnIcon /> <Txt line={T.eggBtn} />
            </span>
          </BigButton>
        )}
        {step === "done" && (
          <>
            {moreBtn}
            <PracticeBar practice={practice} />
          </>
        )}
      </Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
