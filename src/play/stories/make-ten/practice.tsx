import { useEffect, useState } from "react";
import { Card, Decision, Hint, PickPlace, SHOW_BEAT, Scene, Spot, TapButton, Txt, at, celebrate, joined, pick, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Draw } from "../../kit/index.ts";
import { BowlSvg } from "./art.tsx";
import { layout, pairSum } from "./draws.ts";
import type { K } from "./draws.ts";
import { Board, Frames, HeapPiece, HelpFrame, MakeTenLook, Steps, Tap } from "./parts.tsx";
import { T } from "./text.ts";
import type { Named } from "./text.ts";

type Bowl = "b0" | "b1";
const isBowl = (s: string): s is Bowl => s === "b0" || s === "b1";

/**
 * A practice round: piles on top, one bowl (three piles) or two bowls (four piles, two pairs). In the
 * steep round the second bowl opens only when the first holds its pair, so one thing is to do at a time.
 */
export function Round({ draw, band, onDone }: { draw: Draw<K>; band: Band; onDone: () => void }) {
  const k = useKitty();
  const count = useCounting();
  const [{ piles, unit }] = useState(() => layout(draw, band));
  const steep = band === "steep";
  const bowls: readonly Bowl[] = steep ? ["b0", "b1"] : ["b0"];
  const cap = steep ? 2 : 3;
  const [inB, setInB] = useState<Readonly<Record<Bowl, readonly number[]>>>({ b0: [], b1: [] });
  const [help, setHelp] = useState<{ have: Named; need: number } | null>(null);
  const [done, setDone] = useState(false);
  const v = piles.map((p) => p.n);
  const val = (i: number) => at(v, i, "heap");
  const used = (i: number) => bowls.some((b) => inB[b].includes(i));
  const round = (s: number) => s % 10 === 0;
  const open = (b: Bowl) => !done && inB[b].length < cap && (b === "b0" || inB.b0.length >= cap);
  const pair = (b: Bowl) => inB[b].length >= 2 && !round(pairSum(v, inB[b]));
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
    k.say(steep ? T.pSceneSteep : T.pScene, { mood: "curious", then: () => k.say(steep ? T.pHowSteep : T.pHow) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: the round's opening lines, once per round

  /** Count n cells aloud: 1, 2, 3 for marbles, 10, 20, 30 for bags of ten. */
  const countN = (key: string, n: number) => {
    count.run(key, n, { say: (i) => String(i * unit) });
  };

  const place = (piece: string, spot: string): boolean => {
    const i = Number(piece.split(":")[1]);
    if (done || used(i) || !isBowl(spot) || !open(spot)) return false;
    k.cut();
    const list = [...inB[spot], i];
    const next = { ...inB, [spot]: list };
    setInB(next);
    setHelp(null);
    if (list.length === 2) {
      const s = pairSum(v, list);
      if (round(s)) {
        sfx.group();
        k.react("hop");
        k.say(pick(T.pRound, s * unit), { mood: "happy" });
      } else {
        k.react("wrongPick");
        const free = v.map((_, j) => j).filter((j) => !bowls.some((b) => next[b].includes(j)));
        let hint: { c: number; p: number } | null = null;
        for (const c of list) {
          const p = free.find((j) => round(val(c) + val(j)));
          if (p !== undefined) {
            hint = { c, p };
            break;
          }
        }
        if (hint) {
          const have = val(hint.c);
          const need = val(hint.p);
          setHelp({ have: at(piles, hint.c, "heap"), need });
          const target = (have + need) * unit;
          k.say(target === 100 ? T.pMissing100 : target === 20 ? T.pMissing20 : T.pMissing, { then: () => countN("help", need) });
        } else k.say(hundred ? T.pNoPartner100 : T.pNoPartner);
      }
    }
    const finished = steep ? next.b0.length === 2 && next.b1.length === 2 : list.length === 3;
    if (!finished) return true;
    setDone(true);
    setHelp(null);
    onDone();
    if (steep) {
      const s1 = pairSum(v, next.b0);
      const s2 = pairSum(v, next.b1);
      if (round(s1) && round(s2)) {
        k.later(SHOW_BEAT.long, () => celebrate(k, "task"));
        k.say(hundred ? T.pBoth100 : pick(T.pBoth, s1), { mood: "proud", queue: true });
      } else {
        celebrate(k, "step");
        k.say(hundred ? T.pDoneOther100 : T.pDoneOther, { mood: "curious", queue: true });
      }
    } else {
      const s = pairSum(v, list);
      const third = val(at(list, 2, "third heap"));
      const t = s + third;
      k.say(joined(s * unit, T.plus, third * unit, T.gives, t * unit), { queue: true });
      if (round(s)) {
        k.later(SHOW_BEAT.long, () => celebrate(k, "task"));
        k.say(T.pDone, { mood: "proud", queue: true });
      } else {
        celebrate(k, "step");
        k.say(T.pDoneOther, { mood: "curious", queue: true });
      }
    }
    k.say(T.pNextDo, { queue: true });
    return true;
  };

  const empty = (b: Bowl) => {
    k.cut();
    sfx.whoosh();
    setHelp(null);
    setInB((x) => ({ ...x, [b]: [] }));
  };

  const countBowl = (b: Bowl) => {
    const n = inB[b].reduce((s, i) => s + val(i), 0);
    if (n === 0) return;
    count.clear();
    countN(b, n);
  };

  const total = v.reduce((s, x) => s + x, 0) * unit;
  const cell = steep ? 15 : 20;
  return (
    <Scene>
      <Board piles={piles} unit={unit} result={done ? total : null} />
      <PickPlace onPlace={place}>
        {/* Her choice of heaps is a Decision for the whole round: the hand rings the row, never the first free heap. */}
        <Decision className="mt-row mt-prow">
          {piles.map((p, i) =>
            used(i) ? (
              <div key={i} className="mt-slot" />
            ) : (
              <HeapPiece key={i} id={`p:${i}`} pile={p} unit={unit} disabled={done} wiggle={!done && help?.need === p.n} />
            ),
          )}
          {help && <HelpFrame have={help.have} need={help.need} unit={unit} shown={count.shown("help")} />}
        </Decision>
        <div className="mt-pbowls" data-n={bowls.length}>
          {bowls.map((b) => {
            const list = inB[b];
            const parts = list.map((i) => at(piles, i, "heap"));
            const n = parts.reduce((s, p) => s + p.n, 0) * unit;
            return (
              <Card key={b} active={open(b)} className="mt-card">
                <Spot id={b} label={n ? T.bowl(n) : T.emptyBowl} accepts={open(b)} onClick={() => countBowl(b)} className="mt-bowl">
                  <Frames parts={parts} unit={unit} cell={cell} glow={list.length >= 2 && round(pairSum(v, list))} shown={count.shown(b)} />
                  <BowlSvg />
                </Spot>
                <div className="mt-under">
                  <Steps values={parts.map((p) => p.n * unit)} ten={10 * unit} />
                  {!done && list.length > 0 && (
                    <Tap on={offPair && pair(b)}>
                      <TapButton className="mt-empty" quiet onClick={() => empty(b)}>
                        <Txt line={T.empty} />
                      </TapButton>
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
