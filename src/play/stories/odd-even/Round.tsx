// A practice round: she predicts gerade or ungerade first, then checks with the pairs.
// Normal: a + b up to 20. Steep (a > 99): a + b where only the last digits matter, or k = 2: g bags of
// a socks (a odd, g in 3, 5, 7, 9), where each bag leaves one lonely sock.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, MathCard, Scene, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { LOOK, LastDigit, LonelySock, OddEvenButtons, SockPile, SockSvg } from "./art.tsx";
import { Baskets } from "./hands.tsx";
import { T } from "./text.ts";

type Phase = "predict" | "check" | "done";

export function OddEvenRound({ a, b, k: kind, children }: { a: number; b: number; k: number; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const steep = a > 99;
  const times = steep && kind === 2;
  const g = 3 + 2 * (b % 4);
  const da = steep ? a % 10 : a;
  const db = steep ? b % 10 : b;
  const result = times ? a * g : a + b;
  const even = result % 2 === 0;
  const pairs = times ? Math.floor(g / 2) : Math.floor(da / 2) + Math.floor(db / 2) + (da % 2 === 1 && db % 2 === 1 ? 1 : 0);
  const [phase, setPhase] = useState<Phase>("predict");
  const [pick, setPick] = useState<"even" | "odd" | null>(null);

  useEffect(() => {
    k.setHat(null);
    k.say(times ? T.pAskTimes(a, g) : steep ? T.pAskBig(a, b) : T.pAsk(a, b), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const predict = (c: "even" | "odd") => {
    k.cut();
    setPick(c);
    setPhase("check");
    k.say(times ? T.pCheckTimes(g) : steep ? T.pCheckBig(da, db) : T.pCheck, { mood: "thinking" });
  };

  const join = () => {
    k.cut();
    sfx.whoosh();
    setPhase("done");
    if (pairs > (times ? 0 : Math.floor(da / 2) + Math.floor(db / 2))) sfx.group();
    const res = even ? T.resEven : T.resOdd;
    const sum = times ? T.pTimes(a, g, result) : T.pSum(a, b, result);
    const end = () => k.say(sum, { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    if ((pick === "even") === even) {
      k.react("cheer");
      sfx.done();
      k.say(T.pSame, { mood: "happy", then: () => k.say(res, { mood: "proud", then: end }) });
    } else {
      sfx.lookAgain();
      k.setMood("thinking");
      k.say(T.pOther, { then: () => count.run("pairs", pairs, { speak: true, then: () => k.say(res, { mood: "curious", then: end }) }) });
    }
  };

  const joined = phase === "done";
  const shown = count.shown("pairs");
  const sock = <SockSvg size={22} />;
  useHelp(phase === "predict" ? (times ? T.helpRoundTimes : steep ? T.helpRoundBig : T.helpRound) : phase === "check" ? T.helpRoundJoin : T.helpAgain);

  return (
    <>
      <Scene>
        <div className="oe-problem">
          <MathCard>
            {times ? (
              <>
                {a} × {g}
              </>
            ) : steep ? (
              <>
                <LastDigit n={a} /> + <LastDigit n={b} />
              </>
            ) : (
              <>
                {a} + {b}
              </>
            )}
            {joined && <> = {result}</>}
          </MathCard>
        </div>
        {phase !== "predict" && !times && (
          <Baskets a={da} b={db} joined={joined} shown={shown} titles={steep ? [T.onlyLast(a), T.onlyLast(b)] : undefined} />
        )}
        {phase !== "predict" && times && (
          <>
            <div className="oe-bags">
              {Array.from({ length: g }, (_, i) => (
                <span key={i} className="oe-bag" role="img" aria-label={k.t(T.bag(a))}>
                  {a}
                  {!joined && <LonelySock size={22} />}
                </span>
              ))}
            </div>
            {joined && (
              <motion.div className="oe-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h3 style={{ margin: 0, fontSize: 19 }}>
                  <Txt line={T.loneSocks} />
                </h3>
                <SockPile n={g} size={22} shown={shown} />
              </motion.div>
            )}
          </>
        )}
        <div className="oe-controls">
          {phase === "predict" && <OddEvenButtons onPick={predict} />}
          {phase === "check" && (
            <span data-guide="tap">
              <BigButton tone="sun" onClick={join}>
                <span className="oe-icon" aria-hidden="true">
                  {sock}
                  {sock}
                </span>
                <Txt line={T.joinBtn} />
              </BigButton>
            </span>
          )}
          {/* KI-tty's line has just said the same, so the hint stays silent. */}
          <Hint line={phase === "predict" ? T.doPick : phase === "check" ? T.doJoinBtn : T.doAgain} silent />
        </div>
      </Scene>
      <Actions>{children}</Actions>
      <style href="ki-tty-odd-even" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
