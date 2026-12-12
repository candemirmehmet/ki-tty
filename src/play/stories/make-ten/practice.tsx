import { useEffect, useState } from "react";
import { Card, Hint, PickPlace, Scene, Spot, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Draw, PracticeSpec, Who } from "../../kit/index.ts";
import { BowlSvg } from "./art.tsx";
import { Board, Frames, HeapPiece, HelpFrame, MakeTenLook, Steps, Tap } from "./parts.tsx";
import { T } from "./text.ts";
import type { Named } from "./text.ts";

// Practice numbers. Normal: three piles, exactly one pair makes 10 and it is never the first two as
// written. Steep: four piles in two crossed pairs, 10 and 20, or (t = 1) tens that make 100 each.
export type K = "x" | "y" | "pos" | "t";
const WRITTEN: readonly Who[] = ["dede", "babaanne", "mama"];
export const SPEC: PracticeSpec<K> = {
  normal: { x: [2, 8], y: [2, 9], pos: [0, 1], t: [0, 0] },
  steep: { x: [2, 8], y: [3, 17], pos: [0, 0], t: [0, 1] },
  where: (n, band) => {
    if (band === "steep" && n.t === 1 && n.y > 8) return false;
    const { piles } = layout(n, band);
    return roundPairs(piles.map((p) => p.n)) === (band === "steep" ? 2 : 1);
  },
};

/** Piles in units: marbles, or bags of ten when unit is 10. */
function layout(n: Draw<K>, band: Band): { piles: Named[]; unit: 1 | 10 } {
  if (band === "normal") {
    const v = n.pos === 0 ? [n.x, n.y, 10 - n.x] : [n.y, n.x, 10 - n.x];
    return { piles: WRITTEN.map((who, i) => ({ who, n: v[i] })), unit: 1 };
  }
  const v = n.t === 1 ? [n.x, n.y, 10 - n.x, 10 - n.y] : [n.x, n.y, 10 - n.x, 20 - n.y];
  const who: Who[] = ["dede", "babaanne", "mama", "papa"];
  return { piles: who.map((w, i) => ({ who: w, n: v[i] })), unit: n.t === 1 ? 10 : 1 };
}

function roundPairs(v: readonly number[]): number {
  let c = 0;
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if ((v[i] + v[j]) % 10 === 0) c++;
  return c;
}

/**
 * A practice round: piles on top, one bowl (three piles) or two bowls (four piles, two pairs). In the
 * steep round the second bowl opens only when the first holds its pair, so one thing is to do at a time.
 */
export function Round({ draw, band, onDone }: { draw: Draw<K>; band: Band; onDone: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const [{ piles, unit }] = useState(() => layout(draw, band));
  const steep = band === "steep";
  const bowls = steep ? ["b0", "b1"] : ["b0"];
  const cap = steep ? 2 : 3;
  const [inB, setInB] = useState<Readonly<Record<string, readonly number[]>>>({ b0: [], b1: [] });
  const [help, setHelp] = useState<{ have: Named; need: number } | null>(null);
  const [done, setDone] = useState(false);
  const v = piles.map((p) => p.n);
  const real = piles.map((p) => ({ who: p.who, n: p.n * unit }));
  const used = (i: number) => bowls.some((b) => inB[b].includes(i));
  const round = (s: number) => s % 10 === 0;
  const open = (b: string) => !done && inB[b].length < cap && (b === "b0" || inB.b0.length >= cap);
  const pair = (b: string) => inB[b].length >= 2 && !round(v[inB[b][0]] + v[inB[b][1]]);
  // Her first pair does not make whole tens: that is allowed; the hand then offers to empty the bowl.
  const offPair = !done && bowls.some(pair);

  // What to do now, in order: the pair (or a better pair), then the last pile, then a new round.
  const filling = steep ? (inB.b0.length < cap ? "first" : "second") : inB.b0.length < 2 ? "first" : "last";
  // Bags of ten: the pairs make 100, so the lines speak of 100, not of full tens.
  const hundred = unit === 10;
  const hint = offPair ? T.pRetry : steep ? (filling === "first" ? T.pDoSteep : T.pDoSteep2) : filling === "first" ? T.pDo : T.pDoLast;
  useHelp(
    done
      ? T.helpPDone
      : offPair
        ? hundred ? T.helpPRetry100 : T.helpPRetry
        : steep
          ? filling === "first"
            ? hundred ? T.helpPSteep100 : T.helpPSteep
            : T.helpPSteep2
          : filling === "first"
            ? T.helpP
            : T.helpPLast,
  );

  useEffect(() => {
    k.setHat(null);
    k.say(steep ? T.pSceneSteep(real) : T.pScene(real), { mood: "curious", then: () => k.say(steep ? T.pHowSteep : T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Count n cells aloud: 1, 2, 3 for marbles, 10, 20, 30 for bags of ten. */
  const countN = (key: string, n: number) => {
    count.run(key, n, { say: (i) => String(i * unit) });
  };

  const place = (piece: string, spot: string): boolean => {
    const i = Number(piece.split(":")[1]);
    if (done || used(i) || !(spot in inB) || !open(spot)) return false;
    k.cut();
    const list = [...inB[spot], i];
    const next = { ...inB, [spot]: list };
    setInB(next);
    setHelp(null);
    if (list.length === 2) {
      const s = v[list[0]] + v[list[1]];
      if (round(s)) {
        sfx.group();
        k.react("hop");
        k.say(T.pRound(s * unit), { mood: "happy" });
      } else {
        k.setMood("thinking");
        sfx.lookAgain();
        const free = v.map((_, j) => j).filter((j) => !bowls.some((b) => next[b].includes(j)));
        let hint: { c: number; p: number } | null = null;
        for (const c of list) {
          const p = free.find((j) => round(v[c] + v[j]));
          if (p !== undefined) {
            hint = { c, p };
            break;
          }
        }
        if (hint) {
          const have = v[hint.c];
          const need = v[hint.p];
          setHelp({ have: piles[hint.c], need });
          k.say(T.pMissing(have * unit, need * unit, (have + need) * unit), { then: () => countN("help", need) });
        } else k.say(hundred ? T.pNoPartner100 : T.pNoPartner);
      }
    }
    const finished = steep ? next.b0.length === 2 && next.b1.length === 2 : list.length === 3;
    if (!finished) return true;
    setDone(true);
    setHelp(null);
    onDone();
    if (steep) {
      const s1 = v[next.b0[0]] + v[next.b0[1]];
      const s2 = v[next.b1[0]] + v[next.b1[1]];
      if (round(s1) && round(s2)) {
        k.later(900, () => k.react("cheer"));
        k.say((hundred ? T.pBoth100 : T.pBoth)(s1 * unit, s2 * unit), { mood: "proud", queue: true });
      } else {
        sfx.done();
        k.say((hundred ? T.pDoneOther100 : T.pDoneOther)((s1 + s2) * unit), { mood: "curious", queue: true });
      }
    } else {
      const s = v[list[0]] + v[list[1]];
      const t = s + v[list[2]];
      k.say(T.add(s * unit, v[list[2]] * unit), { queue: true });
      if (round(s)) {
        k.later(900, () => k.react("cheer"));
        k.say(T.pDone(t * unit), { mood: "proud", queue: true });
      } else {
        sfx.done();
        k.say(T.pDoneOther(t * unit), { mood: "curious", queue: true });
      }
    }
    k.say(T.pNextDo, { queue: true });
    return true;
  };

  const empty = (b: string) => {
    k.cut();
    sfx.whoosh();
    setHelp(null);
    setInB((x) => ({ ...x, [b]: [] }));
  };

  const countBowl = (b: string) => {
    const n = inB[b].reduce((s, i) => s + v[i], 0);
    if (n === 0) return;
    count.clear();
    countN(b, n);
  };

  // The show-me hand takes a pile that makes whole tens with another (or with the one already in the bowl).
  const cur = bowls.find(open);
  const alone = cur && inB[cur].length === 1 ? inB[cur][0] : -1;
  const fits = (i: number) => !used(i) && v.some((x, j) => j !== i && !used(j) && round(v[i] + x));
  const show = alone >= 0 ? v.findIndex((x, j) => !used(j) && round(v[alone] + x)) : v.findIndex((_, i) => fits(i));

  const total = v.reduce((s, x) => s + x, 0) * unit;
  const cell = steep ? 15 : 20;
  return (
    <Scene>
      <Board piles={piles} unit={unit} result={done ? total : null} />
      <PickPlace onPlace={place}>
        <div className="mt-row mt-prow">
          {piles.map((p, i) =>
            used(i) ? (
              <div key={i} className="mt-slot" />
            ) : (
              <HeapPiece key={i} id={`p:${i}`} pile={p} unit={unit} disabled={done} wiggle={!done && help?.need === p.n} guide={!done && i === show} />
            ),
          )}
          {help && <HelpFrame have={help.have} need={help.need} unit={unit} shown={count.shown("help")} />}
        </div>
        <div className="mt-pbowls" data-n={bowls.length}>
          {bowls.map((b) => {
            const list = inB[b];
            const parts = list.map((i) => piles[i]);
            const n = parts.reduce((s, p) => s + p.n, 0) * unit;
            return (
              <Card key={b} active={open(b)} className="mt-card">
                <Spot id={b} label={n ? T.bowl(n) : T.emptyBowl} accepts={open(b)} onClick={() => countBowl(b)} className="mt-bowl">
                  <Frames parts={parts} unit={unit} cell={cell} glow={list.length >= 2 && round(v[list[0]] + v[list[1]])} shown={count.shown(b)} />
                  <BowlSvg />
                </Spot>
                <div className="mt-under">
                  <Steps values={parts.map((p) => p.n * unit)} ten={10 * unit} />
                  {!done && list.length > 0 && (
                    <Tap on={offPair && pair(b)}>
                      <button type="button" className="mt-empty" onClick={() => empty(b)}>
                        <Txt line={T.empty} />
                      </button>
                    </Tap>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </PickPlace>
      {!done && <Hint line={hint} />}
      <MakeTenLook />
    </Scene>
  );
}
