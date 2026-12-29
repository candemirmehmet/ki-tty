import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, JudgeButtons, MathCard, POP, SameOrDifferent, Scene, Txt, calmMotion, celebrate, sfx, useCounting, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import { practiceCards } from "./draws.ts";
import { ChairGrid, LOOK, TurnIcon, countRows, fitCell, seatsOriginal, seatsTurned } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "predict" | "turn" | "decide" | "done";

/**
 * A practice round: r rows of c chairs. She predicts the turned picture, turns it, then compares. From the start
 * the known card (c x r) stands beside the asked one (r x c = ?), which is answered at the end (5.3 C).
 */
export function RowsRound({ r, c, children }: { r: number; c: number; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<Phase>("predict");
  const [turning, setTurning] = useState(false);
  // While KI-tty counts after "anders" the verdict is locked, so a second tap neither restarts nor repeats the count.
  const [checking, setChecking] = useState(false);
  const checkingNow = useRef(false);
  const cards = practiceCards(r, c);
  const HELP = { predict: T.pHelpPredict, turn: T.helpTurn, decide: T.pHelpDecide, done: T.pHelpMore } as const;
  const HINT = { predict: T.pDoPredict, turn: T.doTurn, decide: T.pDoDecide, done: T.pDoMore } as const;
  useHelp(HELP[phase]);
  useWatch(checking);

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene, {
      mood: "curious",
      then: () => k.say(T.pAsk, { mood: "thinking", then: () => k.say(T.pDoPredict, { mood: "thinking" }) }),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each round is keyed by its number

  const predict = (id: "turned" | "same") => {
    k.cut();
    sfx.pop();
    setPhase("turn");
    if (id === "turned") k.say(T.pPredictRight, { mood: "happy" });
    else {
      k.react("wrongPick");
      k.say(T.pPredictSame);
    }
  };

  const turn = () => {
    if (turning) return;
    k.cut();
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      setPhase("decide");
      k.react("search");
      k.say(T.pTurned, { mood: "thinking" });
    };
    if (k.calm) after();
    else {
      setTurning(true);
      // 1000: the picture's quarter turn (0.95 s) ends first.
      k.later(1000, after);
    }
  };

  const decide = (choice: "same" | "different") => {
    if (checkingNow.current) return;
    k.cut();
    if (choice === "same") {
      setPhase("done");
      celebrate(k, "task");
      k.say(T.pRight, { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    } else {
      k.react("wrongPick");
      checkingNow.current = true;
      setChecking(true);
      const free = () => {
        checkingNow.current = false;
        setChecking(false);
      };
      // Row by row: the totals light up and KI-tty says each one (before: rows of c, turned: rows of r).
      k.say(T.pGentle, {
        then: () =>
          countRows(count, "pb", r, c, 900, () =>
            countRows(count, "pa", c, r, 900, () => {
              free();
              k.say(T.counted, { mood: "curious", queue: true });
            }),
          ),
      });
    }
  };

  const turned = phase === "decide" || phase === "done";
  // 175 px high, not 270: the card row and the wrapped action rows take the rest at 1024 x 768 (steep 9 rows).
  const big = fitCell(turned ? c : r, turned ? r : c, 420, 175, 46);
  const thumb = fitCell(r, c, 270, 175, 40);

  return (
    <>
      <Scene>
        <div className="rw-compare">
          {turned && (
            <div className="rw-frame">
              <h3>
                <Txt line={T.before} />
              </h3>
              <div className="rw-gridbtn" role="img" aria-label={k.t(T.rowsOf(r, c))}>
                <ChairGrid rows={r} cols={c} cell={thumb} seat={seatsOriginal} rowsShown={count.shown("pb")} />
              </div>
            </div>
          )}
          <div className="rw-frame">
            <h3>
              <Txt line={turned ? T.after : T.rowsOf(r, c)} />
            </h3>
            {turned ? (
              <motion.div
                key="after"
                className="rw-gridbtn"
                role="img"
                aria-label={k.t(T.rowsOf(c, r))}
                initial={k.calm ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                animate={k.calm ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                transition={calmMotion(k.calm, POP)}
              >
                <ChairGrid rows={c} cols={r} cell={big} seat={seatsTurned(r)} rowsShown={count.shown("pa")} />
              </motion.div>
            ) : (
              <motion.div
                key="before"
                className="rw-gridbtn"
                role="img"
                aria-label={k.t(T.rowsOf(r, c))}
                animate={{ rotate: turning ? 90 : 0 }}
                transition={{ duration: 0.95, ease: "easeInOut" }}
              >
                <ChairGrid rows={r} cols={c} cell={big} seat={seatsOriginal} />
              </motion.div>
            )}
          </div>
        </div>
        <div className="rw-controls">
          <div className="rw-cards">
            <MathCard delay={0.1}>{cards.known}</MathCard>
            <MathCard key={phase === "done" ? "done" : "asked"} delay={0.2}>
              {phase === "done" ? cards.done : cards.asked}
            </MathCard>
          </div>
          {phase === "predict" && (
            <>
              <p>
                <Txt line={T.pAsk} />
              </p>
              <JudgeButtons
                choices={[
                  { id: "turned", line: T.rowsOf(c, r) },
                  { id: "same", line: T.rowsOf(r, c) },
                ]}
                onPick={predict}
              />
            </>
          )}
          {phase === "turn" && (
            // The hand looks for buttons only under the scene; this one sits in it, so mark it.
            <span className="rw-turnwrap" data-guide={turning ? undefined : "tap"}>
              <BigButton tone="sun" onClick={turn} disabled={turning}>
                <span className="rw-turnlabel">
                  <TurnIcon /> <Txt line={T.turnBtn} />
                </span>
              </BigButton>
            </span>
          )}
          {phase === "decide" && <SameOrDifferent onPick={decide} />}
        </div>
      </Scene>
      <Actions>
        {children}
        {/* predict, turn and done are already said by KI-tty; decide's hint is new, so it is read */}
        <Hint line={HINT[phase]} silent={phase !== "decide"} />
      </Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
