import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, NumberChoices, PickPlace, Scene, Txt, at, celebrate, pick as pickLine, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi } from "../../kit/index.ts";
import { TableSvg } from "./art.tsx";
import { calcOptions, calcReply, moved, predictOptions, rightDir, wrongOf } from "./chain.ts";
import type { Chain, Dir } from "./chain.ts";
import { BackPanel, BackwardsLook, BundlePic, DayStrip, Holder } from "./parts.tsx";
import { SETS, T } from "./text.ts";

type TryRec = { v: number; fwd: number } | null;
/** Steep: the right bundle is placed, and she works out the value on card j before the token moves on. */
/** `picked`: her last wrong pick, marked until her next pick (B11). */
type Calc = { readonly j: number; readonly v: number; readonly card: Bi; readonly opts: readonly number[]; readonly picked: number | null };

/**
 * One chain to walk back: predict the morning, drag the evening container back card by card choosing in or
 * out (steep: then work out the new value), then play the day forward. Used by the examples (fixed chains)
 * and by practice (drawn chains).
 */
export function Round({
  chain,
  band,
  same = false,
  endLine,
  doneHelp,
  doneHint,
  back,
  after,
  onDone,
}: {
  chain: Chain;
  band: Band;
  /** Examples: KI-tty says it is the same trick before the prediction. */
  same?: boolean;
  /** Said last after the check (practice: "Noch eine Runde?"). */
  endLine?: Bi;
  doneHelp: Bi;
  doneHint: Bi;
  /** The back button, first in the bar. */
  back: ReactNode;
  /** What leads on once the round is done (more examples, practice bar). */
  after: ReactNode;
  onDone: () => void;
}) {
  const k = useKitty();
  const { set, events, values } = chain;
  const len = events.length;
  const steep = band === "steep";
  const [options] = useState(() => predictOptions(chain, steep));
  const [pick, setPick] = useState<number | null>(null);
  const [pos, setPos] = useState(len);
  const [open, setOpen] = useState<number | null>(null);
  const [tryRec, setTry] = useState<TryRec>(null);
  const [calc, setCalc] = useState<Calc | null>(null);
  const [done, setDone] = useState(false);
  const noun = SETS[set].noun;
  const start = values[0];

  const phase = done ? "done" : pick === null ? "predict" : calc ? "calc" : open !== null ? "dir" : pos === 0 ? "morning" : "walk";
  const openEv = open === null ? null : events[open];
  const dirHelp = openEv?.op === "double" ? T.pHelpDouble : T.helpDir;
  useHelp(
    phase === "done"
      ? doneHelp
      : phase === "predict"
        ? T.pHelpPredict
        : phase === "calc"
          ? T.pHelpCalc
          : phase === "dir"
            ? dirHelp
            : phase === "morning"
              ? T.helpCheck
              : pickLine(T.pHelpWalk, set),
  );

  useEffect(() => {
    k.setHat(null);
    const predict = () => k.say(T.pPredict);
    k.say(pickLine(T.pScene, set), {
      mood: "curious",
      then: same ? () => k.say(T.exSame, { mood: "proud", then: predict }) : predict,
    });
    // Mount only: the round's opening lines, once per round (a new round or example is a new mount).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening lines

  const choose = (g: number) => {
    k.cut();
    setPick(g);
    k.say(pickLine(T.pWalk, set));
  };

  /** The value on card j is found: the token moves there. */
  const arrive = (j: number) => {
    sfx.group();
    setPos(j);
    setCalc(null);
    k.setMood("happy");
    if (j === 0) k.say(T.pRight, { then: () => k.say(T.pMorning) });
    else k.say(T.pRight);
  };

  const place = (piece: string, spot: string): boolean => {
    if (done || pick === null || calc) return false;
    if (piece === "token" && (spot.startsWith("c") || spot === "morning") && open === null) {
      k.cut();
      const j = spot === "morning" ? -1 : Number(spot.slice(1));
      if (j !== pos - 1) {
        k.say(T.walkOrder);
        return false;
      }
      setOpen(j);
      setTry(null);
      k.say(T.hintDir);
      return true;
    }
    // The bundle carries its direction, so it counts on either spot of the panel.
    if ((piece === "in" || piece === "out") && open !== null) {
      k.cut();
      const dir = piece as Dir;
      const ev = at(events, open, "event");
      const afterV = at(values, open + 1, "value");
      if (dir !== rightDir(ev.op)) {
        const w = wrongOf(ev, afterV);
        k.react("wrongPick");
        if (w.kind === "try") {
          setTry({ v: w.v, fwd: w.fwd });
          k.say(T.pWrong);
        } else if (w.kind === "few") {
          setTry(null);
          k.say(T.pTooFew);
        } else {
          setTry(null);
          k.say(T.pTooSmall);
        }
        return false;
      }
      const v = moved(ev, afterV, dir);
      setOpen(null);
      setTry(null);
      if (steep) {
        setCalc({ j: open, v, card: T.calcCard(ev.op, afterV, ev.n), opts: calcOptions(ev, afterV), picked: null });
        k.setMood("curious");
        k.say(T.pCalc);
        return true;
      }
      arrive(open);
      return true;
    }
    return false;
  };

  const pickCalc = (g: number) => {
    if (!calc) return;
    k.cut();
    if (calcReply(g, calc.v) === "arrive") {
      arrive(calc.j);
      return;
    }
    k.react("wrongPick");
    setCalc({ ...calc, picked: g });
    k.say(T.pCalcAgain);
  };

  const check = () => {
    k.cut();
    setDone(true);
    celebrate(k, "task");
    onDone();
    const g = pick ?? start;
    k.say(T.pCheckOk, {
      mood: "proud",
      then: () => k.say(g === start ? T.pGuessRight : T.pGuessOther, { then: endLine ? () => k.say(endLine) : undefined }),
    });
  };

  const hint =
    phase === "predict"
      ? T.pPredict
      : phase === "walk"
        ? pickLine(T.pHintWalk, set)
        : phase === "dir"
          ? T.hintDir
          : phase === "calc"
            ? T.pHintCalc
            : phase === "morning"
              ? T.hintCheck
              : doneHint;
  const boxSize = 96;
  return (
    <>
      <Scene>
        <div className="bw-top">
          <span className="bw-set">
            <Txt line={SETS[set].name} />
          </span>
          {pick !== null && (
            <span className="bw-tip">
              <Txt line={T.yourTip(pick)} />
            </span>
          )}
        </div>
        <PickPlace onPlace={place}>
          <DayStrip
            chain={chain}
            pos={pos}
            token={done ? "still" : phase === "walk" ? "piece" : "locked"}
            tokenLabel={T.tokenLabel(at(values, pos, "value"), set)}
            open={open}
            forward={done}
          />
          <div className="bw-work">
            {open !== null && openEv && (
              <BackPanel
                key={open}
                help={dirHelp}
                obj={
                  <span className="bw-plate">
                    <TableSvg width={110} />
                    <Txt line={T.tableLabel} />
                  </span>
                }
                objLabel={T.tableLabel}
                box={<Holder set={set} size={boxSize} badge={at(values, open + 1, "value")} />}
                boxLabel={T.tokenLabel(at(values, open + 1, "value"), set)}
                inPic={<BundlePic set={set} n={openEv.n} double={openEv.op === "double" ? "in" : undefined} />}
                inLabel={openEv.op === "double" ? T.doubleIn : T.pieceIn(openEv.n, noun)}
                outPic={<BundlePic set={set} n={openEv.n} double={openEv.op === "double" ? "out" : undefined} />}
                outLabel={openEv.op === "double" ? T.halfOut : T.pieceOut(openEv.n, noun)}
                tryChip={tryRec}
              />
            )}
            {calc && (
              <span className="bw-calc">
                <Txt line={calc.card} />
              </span>
            )}
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {back}
        {pick === null && <NumberChoices key="predict" options={options} onPick={choose} />}
        {calc && <NumberChoices key={`calc${calc.j}`} options={calc.opts} onPick={pickCalc} picked={calc.picked} />}
        {phase === "morning" && (
          <BigButton tone="go" pop guide onClick={check}>
            <Txt line={T.checkBtn} />
          </BigButton>
        )}
        <Hint line={hint} />
        {done && after}
      </Actions>
      <BackwardsLook />
    </>
  );
}
