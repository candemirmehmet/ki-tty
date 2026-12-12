import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, Scene, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import {
  Choices,
  CutBed,
  LOOK,
  Legend,
  Side,
  askFor,
  askTotalFor,
  colSpanOf,
  fitPitch,
  goalOf,
  goodCut,
  makePatches,
  pValue,
  partialSums,
  runSums,
  upTo,
  useTalkCount,
} from "./parts.tsx";
import type { Ask, Axis } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "cutRow" | "pickBig" | "cutCol" | "pick" | "total" | "done";

/**
 * A practice round on an a x b bed. Normal: she cuts off 10 rows, names the easy big piece, then cuts
 * the thin strip. Steep: she places both strings through the whole bed (tens first), then names four pieces.
 */
export function GardenRound({ a, b, steep, nav, children }: { a: number; b: number; steep: boolean; nav: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const count = useTalkCount();
  const [phase, setPhase] = useState<Phase>("cutRow");
  const [rowCut, setRowCut] = useState<number | null>(null);
  const [colCut, setColCut] = useState<number | null>(null);
  const [knownList, setKnownList] = useState<readonly string[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [glowKey, setGlowKey] = useState<string | null>(null);

  useEffect(() => {
    k.setHat(null);
    k.say(steep ? T.pSceneSteep(a, b) : T.pScene(a, b), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const asking = ask !== null && ask.key !== "total";
  useHelp(
    phase === "cutRow" ? T.helpPCutRow : phase === "cutCol" ? T.helpPCutCol : phase === "done" ? T.helpPDone : asking ? T.helpPick : T.helpTotal,
  );
  const stray = () => {
    if (ask) k.say(T.strayPick, { mood: "curious" });
  };

  const known = new Set(knownList);
  const pitch = fitPitch(a, b);
  const patches = makePatches(a, b, rowCut, colCut, steep);
  const values = patches.map(pValue);

  const refuse = (line: Bi, key: string, n: number) => {
    sfx.lookAgain();
    count.clear();
    k.setMood("thinking");
    k.say(line);
    count.run(key, upTo(n), n > 12 ? 500 : 650, { delay: 1400 });
  };

  const cut = (axis: Axis, gap: number) => {
    k.cut();
    if (phase === "cutRow" && axis === "row") {
      const tens = a - (a % 10);
      if (!goodCut(a, gap)) return refuse(T.pCutRowHint(tens), "rails", tens);
      sfx.snip();
      count.clear();
      setRowCut(gap);
      k.react("hop");
      if (steep) {
        setPhase("cutCol");
        k.say(T.pCutColNow, { mood: "happy" });
        return;
      }
      const big = makePatches(a, b, gap, null, false)[0];
      if (!big) return;
      const q = askFor(big);
      setAsk(q);
      setPhase("pickBig");
      k.say(T.pBigFirst, { mood: "happy", then: () => k.say(T.askProduct(q.p, q.q), { mood: "curious" }) });
      return;
    }
    if (phase === "cutCol" && axis === "col" && rowCut !== null) {
      const tens = b - (b % 10);
      if (!goodCut(b, gap)) return refuse(T.pCutColHint(tens), "railc", tens);
      sfx.snip();
      count.clear();
      setColCut(gap);
      k.react("hop");
      const first = makePatches(a, b, rowCut, gap, steep).filter((p) => !known.has(p.key))[0];
      if (!first) return;
      const q = askFor(first);
      setAsk(q);
      setPhase("pick");
      k.say(T.pPieces, { mood: "happy", then: () => k.say(T.askProduct(q.p, q.q), { mood: "curious" }) });
    }
  };

  const pick = (n: number) => {
    if (!ask) return;
    const q = ask;
    k.cut();
    if (q.key === "total") {
      const s = values.reduce((x, y) => x + y, 0);
      if (n !== s) {
        sfx.lookAgain();
        k.setMood("thinking");
        k.say(T.gentleTotal);
        count.run("sum", partialSums(values), 1500, { delay: 1500 });
        return;
      }
      setTotal(s);
      setAsk(null);
      setPhase("done");
      sfx.done();
      k.react("cheer");
      k.say(T.pDone(a, b, s), { mood: "happy" });
      return;
    }
    const v = q.p * q.q;
    if (n !== v) {
      sfx.lookAgain();
      k.setMood("thinking");
      setGlowKey(q.key);
      k.say(T.gentleProduct(q.p, q.q));
      count.run("g", runSums(q.q, q.p), q.p > 12 ? 650 : 850, { delay: 1600 });
      return;
    }
    sfx.group();
    setGlowKey(null);
    const nextKnown = new Set(known).add(q.key);
    setKnownList([...nextKnown]);
    const right = T.rightProduct(q.p, q.q, v);
    if (phase === "pickBig") {
      setAsk(null);
      setPhase("cutCol");
      k.say(right, { mood: "happy", then: () => k.say(T.pCutColStrip, { mood: "curious" }) });
      return;
    }
    const next = patches.find((p) => !nextKnown.has(p.key));
    if (next) {
      const nq = askFor(next);
      setAsk(nq);
      k.say(right, { mood: "happy", then: () => k.say(T.askProduct(nq.p, nq.q), { mood: "curious" }) });
      return;
    }
    setAsk(askTotalFor(values));
    setPhase("total");
    k.say(right, { mood: "happy", then: () => k.say(T.askTotal(values), { mood: "curious" }) });
  };

  const glow = glowKey ? { key: glowKey, rows: count.shown("g") } : null;
  const active: Axis | null = phase === "cutRow" ? "row" : phase === "cutCol" ? "col" : null;

  return (
    <>
      <Scene>
        <div className="gd-board">
          <CutBed
            rows={a}
            cols={b}
            pitch={pitch}
            patches={patches}
            rowCut={rowCut}
            colCut={colCut}
            colSpan={colSpanOf(a, rowCut, steep)}
            active={active}
            known={known}
            glow={glow}
            railRows={count.shown("rails")}
            railCols={count.shown("railc")}
            onCut={cut}
            onStray={stray}
            goal={phase === "cutRow" ? goalOf(a) : phase === "cutCol" ? goalOf(b) : null}
          />
          <Side nav={nav}>
          <Legend
            rows={a}
            cols={b}
            patches={patches}
            known={known}
            asking={ask?.key ?? null}
            glow={glow}
            sumShown={count.shown("sum")}
            total={total}
            whole={total}
          />
          </Side>
        </div>
      </Scene>
      <Actions>
        {phase === "cutRow" && <Hint line={T.doCutRow} />}
        {phase === "cutCol" && <Hint line={T.doCutCol} />}
        {ask && <Hint line={asking ? T.doPick : T.doTotal} />}
        {ask && <Choices ask={ask} values={values} onPick={pick} />}
        {phase === "done" && <Hint line={T.doPDone} />}
        {phase === "done" && children}
      </Actions>
      <style href="ki-tty-garden" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
