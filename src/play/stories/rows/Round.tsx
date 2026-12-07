import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, MathCard, SameOrDifferent, Scene, Txt, sfx, shuffle, useCounting, useKitty } from "../../kit/index.ts";
import { ChairGrid, LOOK, TurnIcon, fitCell, seatsOriginal, seatsTurned } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "predict" | "turn" | "decide" | "done";

/** A practice round: r rows of c chairs. She predicts the turned picture, turns it, then compares. */
export function RowsRound({ r, c, children }: { r: number; c: number; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<Phase>("predict");
  const [turning, setTurning] = useState(false);
  const [options] = useState(() =>
    shuffle([
      { id: "turned", text: T.rowsOf(c, r) },
      { id: "same", text: T.rowsOf(r, c) },
    ]),
  );

  useEffect(() => {
    k.setHat(null);
    k.say(T.pScene(r, c), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const predict = (id: string) => {
    sfx.pop();
    setPhase("turn");
    if (id === "turned") k.say(T.pPredictRight, { mood: "happy" });
    else k.say(T.pPredictSame, { mood: "thinking" });
  };

  const turn = () => {
    if (turning) return;
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      setPhase("decide");
      k.react("search");
      k.say(T.pTurned(r, c), { mood: "thinking" });
    };
    if (k.calm) after();
    else {
      setTurning(true);
      k.later(1000, after);
    }
  };

  const decide = (choice: "same" | "different") => {
    count.clear();
    if (choice === "same") {
      setPhase("done");
      k.react("cheer");
      k.say(T.pRight(r, c), { mood: "happy" });
    } else {
      k.setMood("thinking");
      k.say(T.pGentle);
      k.later(1500, () =>
        count.run("pb", r, {
          step: 800,
          then: () => count.run("pa", c, { step: 800, then: () => k.say(T.counted(r * c), { mood: "curious" }) }),
        }),
      );
    }
  };

  const turned = phase === "decide" || phase === "done";
  const big = fitCell(turned ? c : r, turned ? r : c, 420, 270, 46);
  const thumb = fitCell(r, c, 270, 270, 40);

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
                transition={{ duration: 0.4 }}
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
          {phase === "predict" && (
            <>
              <p>
                <Txt line={T.pAsk} />
              </p>
              {options.map((o) => (
                <BigButton key={o.id} tone="plain" onClick={() => predict(o.id)}>
                  <Txt line={o.text} />
                </BigButton>
              ))}
            </>
          )}
          {phase === "turn" && (
            <BigButton tone="sun" onClick={turn} disabled={turning}>
              <span className="rw-turnlabel">
                <TurnIcon /> <Txt line={T.turnBtn} />
              </span>
            </BigButton>
          )}
          {phase === "decide" && <SameOrDifferent onPick={decide} />}
          {phase === "done" && (
            <div className="rw-eqs">
              <MathCard delay={0.2}>
                {r} × {c} = {r * c}
              </MathCard>
              <MathCard delay={0.6}>=</MathCard>
              <MathCard delay={0.4}>
                {c} × {r} = {r * c}
              </MathCard>
            </div>
          )}
        </div>
      </Scene>
      <Actions>{children}</Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
