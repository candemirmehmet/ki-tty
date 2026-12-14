import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, NumberChoices, PickPlace, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Bi, Draw, PracticeSpec, Who } from "../../kit/index.ts";
import { TableSvg } from "./art.tsx";
import { calcOptions, makeChain, moved, predictOptions, rightDir, wrongOf } from "./chain.ts";
import type { Chain, Dir, Ev, Op, SetId } from "./chain.ts";
import { BackPanel, BackwardsLook, BundlePic, DayStrip, Holder } from "./parts.tsx";
import { SETS, T } from "./text.ts";

// set: the setting; len: events; st: morning; a0..a3 amounts; o0..o3: 0 take, 1 add; d: the doubling event
// (steep), -1 for none; w: turns who comes first.
export type K = "set" | "len" | "st" | "a0" | "a1" | "a2" | "a3" | "o0" | "o1" | "o2" | "o3" | "d" | "w";

const FAM: readonly Who[] = ["papa", "mama", "dede", "babaanne"];
const GIVERS: readonly Who[] = ["papa", "dede", "babaanne"];
/** Who does "noch einmal so viele" in each setting. */
const DOUBLER: Readonly<Record<SetId, Who>> = { 0: "babaanne", 1: "dede", 2: "dede", 3: "babaanne" };

export function chainOf(n: Draw<K>): Chain {
  const set = n.set as SetId;
  const events: Ev[] = [];
  for (let i = 0; i < n.len; i++) {
    if (i === n.d) {
      events.push({ op: "double", n: 2, who: DOUBLER[set] });
      continue;
    }
    const op: Op = n[`o${i}` as K] === 1 ? "add" : "take";
    // Mama's purse: she does the shopping herself; the others give her money.
    const who = set === 1 ? (op === "take" ? "mama" : GIVERS[(n.w + i) % 3]) : FAM[(n.w + i) % 4];
    events.push({ op, n: n[`a${i}` as K], who });
  }
  return makeChain(set, n.st, events);
}

export const SPEC: PracticeSpec<K> = {
  normal: { set: [0, 3], len: [2, 3], st: [5, 30], a0: [2, 12], a1: [2, 12], a2: [2, 12], a3: [2, 12], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [-1, -1], w: [0, 3] },
  steep: { set: [0, 3], len: [4, 4], st: [10, 60], a0: [2, 30], a1: [2, 30], a2: [2, 30], a3: [2, 30], o0: [0, 1], o1: [0, 1], o2: [0, 1], o3: [0, 1], d: [0, 3], w: [0, 3] },
  where: (n, band) => {
    const steep = band === "steep";
    const c = chainOf(n);
    const max = steep ? 100 : 40;
    if (c.values.some((v) => v < 0 || v > max)) return false;
    // Halving on the way back stays whole and small: the value before doubling is 3 to 40.
    if (steep && (c.values[n.d] < 3 || c.values[n.d] > 40)) return false;
    const ops = c.events.map((e) => e.op);
    if (!ops.includes("take") || !ops.includes("add")) return false;
    if (c.values[c.values.length - 1] === c.values[0]) return false;
    return predictOptions(c, steep).length === 4;
  },
};

type TryRec = { v: number; fwd: number } | null;
/** Steep: the right bundle is placed, and she works out the value on card j before the token moves on. */
type Calc = { readonly j: number; readonly v: number; readonly sum: Bi; readonly card: Bi; readonly opts: readonly number[]; readonly tried: readonly number[] };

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
  const end = values[len];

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
              : T.pHelpWalk(set),
  );

  useEffect(() => {
    k.setHat(null);
    const predict = () => k.say(T.pPredict);
    k.say(T.pScene(set, end, events), {
      mood: "curious",
      then: same ? () => k.say(T.exSame, { mood: "proud", then: predict }) : predict,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (g: number) => {
    k.cut();
    setPick(g);
    k.say(T.pWalk(g, set));
  };

  /** The value on card j is found: the token moves there. */
  const arrive = (j: number, v: number) => {
    sfx.group();
    setPos(j);
    setCalc(null);
    k.setMood("happy");
    const afterV = values[j + 1];
    if (j === 0) k.say(T.pRight(v, afterV), { then: () => k.say(T.pMorning(v)) });
    else k.say(T.pRight(v, afterV));
  };

  const place = (piece: string, spot: string): boolean => {
    if (done || pick === null || calc) return false;
    if (piece === "token" && (spot.startsWith("c") || spot === "morning") && open === null) {
      k.cut();
      const j = spot === "morning" ? -1 : Number(spot.slice(1));
      if (j !== pos - 1) {
        k.say(T.walkOrder(events[pos - 1].who, set));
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
      const ev = events[open];
      const afterV = values[open + 1];
      if (dir !== rightDir(ev.op)) {
        const w = wrongOf(ev, afterV);
        k.setMood("thinking");
        if (w.kind === "try") {
          setTry({ v: w.v, fwd: w.fwd });
          k.say(T.pWrong(w.v, w.fwd, afterV));
        } else if (w.kind === "few") {
          setTry(null);
          k.say(T.pTooFew(set, ev.who, w.n, w.v));
        } else {
          setTry(null);
          k.say(T.pTooSmall(w.after, w.n));
        }
        return false;
      }
      const v = moved(ev, afterV, dir);
      setOpen(null);
      setTry(null);
      if (steep) {
        const sum = T.calcSay(ev.op, afterV, ev.n);
        setCalc({ j: open, v, sum, card: T.calcCard(ev.op, afterV, ev.n), opts: calcOptions(ev, afterV), tried: [] });
        k.setMood("curious");
        k.say(T.pCalc(sum));
        return true;
      }
      arrive(open, v);
      return true;
    }
    return false;
  };

  const pickCalc = (g: number) => {
    if (!calc) return;
    k.cut();
    if (g === calc.v) {
      arrive(calc.j, g);
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    setCalc({ ...calc, tried: [...calc.tried, g] });
    k.say(T.pCalcAgain(calc.sum));
  };

  const check = () => {
    k.cut();
    setDone(true);
    sfx.done();
    k.react("cheer");
    onDone();
    const g = pick ?? start;
    k.say(T.pCheckOk(end), {
      mood: "proud",
      then: () => k.say(g === start ? T.pGuessRight(g) : T.pGuessOther(g, start), { then: endLine ? () => k.say(endLine) : undefined }),
    });
  };

  const hint =
    phase === "predict"
      ? T.pPredict
      : phase === "walk"
        ? T.pHintWalk(set)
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
            tokenLabel={T.tokenLabel(values[pos], set)}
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
                box={<Holder set={set} size={boxSize} badge={values[open + 1]} />}
                boxLabel={T.tokenLabel(values[open + 1], set)}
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
        {pick === null && <NumberChoices key="predict" options={options} onPick={choose} guide />}
        {calc && <NumberChoices key={`calc${calc.j}`} options={calc.opts} onPick={pickCalc} tried={calc.tried} guide />}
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
