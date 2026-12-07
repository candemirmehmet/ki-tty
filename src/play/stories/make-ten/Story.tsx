import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  Actions,
  BigButton,
  Card,
  Hint,
  KIT,
  Person,
  PickPlace,
  Piece,
  PracticeBar,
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
import type { Band, Bi, Draw, Practice, PracticeSpec, Who } from "../../kit/index.ts";
import { BowlSvg, EggSvg, FrankenSvg, MARBLE, MarbleSvg, TenStickSvg, TenTokenSvg } from "./art.tsx";
import { T } from "./text.ts";
import type { ExampleText, Named } from "./text.ts";

type Step = "intro" | "kitty" | "own" | "retry" | "easier" | "claim" | "why" | "done";
type Main = "dede" | "babaanne" | "mama";

const WRITTEN: readonly Main[] = ["dede", "babaanne", "mama"];
const MAIN_N: Readonly<Record<Main, number>> = { dede: 6, babaanne: 3, mama: 4 };
const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

/** How one thing is drawn: a marble by default, a coin or an egg in the extra examples. */
type Item = (who: Who, size: number) => ReactNode;
type Look = "coin" | "egg";

/** Two more worked examples of the same idea. In each, only one pair makes 10, and never the first two as written. */
interface Example {
  readonly piles: readonly Named[];
  readonly look: Look;
  readonly item: Item;
  readonly t: ExampleText;
}
const EXAMPLES: readonly Example[] = [
  {
    piles: [
      { who: "papa", n: 7 },
      { who: "mama", n: 5 },
      { who: "dede", n: 3 },
    ],
    look: "coin",
    item: (who, size) => <FrankenSvg size={size} color={MARBLE[who]} />,
    t: T.coins,
  },
  {
    piles: [
      { who: "babaanne", n: 8 },
      { who: "mama", n: 6 },
      { who: "dede", n: 2 },
    ],
    look: "egg",
    item: (who, size) => <EggSvg size={size} color={MARBLE[who]} />,
    t: T.eggs,
  },
];
type Mode = "main" | "practice" | number;

// Practice numbers. Normal: three piles, exactly one pair makes 10 and it is never the first two as
// written. Steep: four piles in two crossed pairs, 10 and 20, or (t = 1) tens that make 100 each.
type K = "x" | "y" | "pos" | "t";
const SPEC: PracticeSpec<K> = {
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

export function MakeTenStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(SPEC);
  const [step, setStep] = useState<Step>("intro");
  const [left, setLeft] = useState<readonly Main[]>([]);
  const [right, setRight] = useState<readonly Main[]>([]);
  const [help, setHelp] = useState(false);
  const [mode, setMode] = useState<Mode>("main");
  // The practice buttons also leave an example screen.
  const bar: Practice<K> = {
    ...practice,
    next: (band) => {
      setMode("practice");
      practice.next(band);
    },
  };

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    sfx.meow();
    setStep("kitty");
    k.say(T.scene, { then: () => k.say(T.claim, { mood: "proud" }) });
  };

  const placeLeft = (who: Main) => {
    if (left.includes(who)) return;
    const expected = WRITTEN[left.length];
    if (who !== expected) {
      sfx.boing();
      k.react("hop");
      k.say(T.kittyOrder(expected), { mood: "proud" });
      return;
    }
    sfx.clack();
    const next = [...left, who];
    setLeft(next);
    if (next.length === 2) k.say(T.kitty9, { mood: "proud" });
    if (next.length === 3) {
      k.say(T.kittyHard, {
        mood: "thinking",
        then: () => {
          setStep("own");
          k.say(T.yourTurn, { mood: "curious" });
        },
      });
    }
  };

  const placeRight = (who: Main) => {
    if (right.includes(who)) return;
    sfx.clack();
    const next = [...right, who];
    setRight(next);
    const s = next.length >= 2 ? MAIN_N[next[0]] + MAIN_N[next[1]] : 0;
    if (next.length === 2) {
      if (s === 10) {
        k.react("cheer");
        k.say(T.ownTen, { mood: "happy" });
      } else {
        k.react("hop");
        k.say(T.ownPair(s), { mood: "curious" });
      }
    }
    if (next.length === 3) {
      const z = MAIN_N[next[2]];
      if (s === 10) {
        k.say(T.add(s, z), {
          mood: "happy",
          queue: true,
          then: () => {
            setStep("easier");
            k.say(T.easierQ, { mood: "curious" });
          },
        });
      } else {
        k.say(T.add(s, z), {
          queue: true,
          then: () => {
            setStep("retry");
            setHelp(true);
            k.say(T.ownNotTen, { mood: "thinking", then: () => count.run("help", 4, { speak: true }) });
          },
        });
      }
    }
  };

  const place = (piece: string, spot: string) => {
    const [side, who] = piece.split(":") as ["L" | "R", Main];
    if (side === "L" && spot === "left" && step === "kitty") placeLeft(who);
    else if (side === "R" && spot === "right" && step === "own") placeRight(who);
  };

  const retry = () => {
    sfx.whoosh();
    count.clear();
    setRight([]);
    setHelp(false);
    setStep("own");
    k.say(T.retryGo, { mood: "curious" });
  };

  const countBowl = (side: "left" | "right") => {
    const list = side === "left" ? left : right;
    const n = list.reduce((s, w) => s + MAIN_N[w], 0);
    if (n === 0) return;
    count.clear();
    k.setMood("curious");
    count.run(side, n, { speak: true });
  };

  const pickEasier = (which: "kitty" | "mine") => {
    if (which === "mine") {
      sfx.pop();
      count.clear();
      setStep("claim");
      k.say(T.claimAgain, { mood: "proud" });
      return;
    }
    count.clear();
    k.react("tumble", { item: <MarbleSvg size={34} color={MARBLE.babaanne} /> });
    k.say(T.easierGentle, { mood: "thinking", then: () => count.run("leftOn", 4) });
  };

  const pickClaim = (which: "allowed" | "cheated") => {
    count.clear();
    if (which === "allowed") {
      sfx.pop();
      setStep("why");
      return;
    }
    k.setMood("thinking");
    k.say(T.cheatGentle, { then: () => count.run("left", 13, { then: () => count.run("right", 13) }) });
  };

  const why = (id: string) => {
    count.clear();
    if (id === "a") {
      k.react("cheer");
      setStep("done");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful) }) });
      return;
    }
    k.setMood("confused");
    k.react("tumble", { item: <MarbleSvg size={34} color={MARBLE.mama} /> });
    if (id === "b") k.say(T.whyGentleB, { then: () => count.run("left", 13, { then: () => count.run("right", 13) }) });
    else k.say(T.whyGentleC, { then: () => count.run("right", 13) });
    k.later(4000, () => k.setMood("curious"));
  };

  if (typeof mode === "number") {
    return <ExampleScene key={mode} ex={EXAMPLES[mode]} onMore={() => setMode((mode + 1) % EXAMPLES.length)} practice={bar} />;
  }

  if (mode === "practice" && practice.nums) {
    return (
      <>
        <Round key={practice.round} draw={practice.nums} band={practice.band} />
        <Actions>
          <PracticeBar practice={bar} />
          <BigButton tone="plain" onClick={() => setMode(0)}>
            <Txt line={T.exBack} />
          </BigButton>
        </Actions>
      </>
    );
  }

  const panel = (side: "left" | "right") => {
    const list = side === "left" ? left : right;
    const active = side === "left" ? step === "kitty" : step === "own";
    const expected = side === "left" ? WRITTEN[left.length] : undefined;
    const parts = list.map((w) => ({ who: w as Who, n: MAIN_N[w] }));
    const pairTen = list.length >= 2 && MAIN_N[list[0]] + MAIN_N[list[1]] === 10;
    const on = side === "left" ? count.shown("leftOn") : 0;
    const total = parts.reduce((s, p) => s + p.n, 0);
    return (
      <motion.div key={side} animate={{ opacity: side === "right" && step === "kitty" ? 0.45 : 1 }}>
        <Card active={active} className="mt-card">
          <h3>
            <Txt line={side === "left" ? T.kittyBowl : T.myBowl} />
          </h3>
          <div className="mt-row">
            {side === "right" && help ? (
              <HelpFrame have={{ who: "dede", n: 6 }} need={4} unit={1} shown={count.shown("help")} />
            ) : (
              WRITTEN.map((w) =>
                list.includes(w) ? (
                  <div key={w} className="mt-slot" />
                ) : (
                  <HeapPiece
                    key={w}
                    id={`${side === "left" ? "L" : "R"}:${w}`}
                    pile={{ who: w, n: MAIN_N[w] }}
                    unit={1}
                    disabled={!active}
                    wiggle={active && (side === "right" || expected === w)}
                  />
                ),
              )
            )}
          </div>
          <Spot
            id={side}
            label={total ? T.bowl(total) : T.emptyBowl}
            accepts={active && list.length < 3}
            onClick={() => countBowl(side)}
            className="mt-bowl"
          >
            <Frames
              parts={parts}
              unit={1}
              cell={20}
              glow={pairTen}
              shown={on > 0 ? on : count.shown(side)}
              countFrom={on > 0 ? 9 : 0}
            />
            <BowlSvg />
          </Spot>
          <Steps values={parts.map((p) => p.n)} />
        </Card>
      </motion.div>
    );
  };

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <MarbleSvg size={60} color={MARBLE.dede} />
            <MarbleSvg size={60} color={MARBLE.babaanne} />
            <MarbleSvg size={60} color={MARBLE.mama} />
          </TitleCard>
        ) : (
          <>
            <Board piles={WRITTEN.map((w) => ({ who: w, n: MAIN_N[w] }))} unit={1} result={step === "done" ? 13 : null}>
              {step === "done" && (
                <>
                  <span>=</span>
                  <Num who="dede" n={6} /> + <Num who="mama" n={4} /> + <Num who="babaanne" n={3} />
                </>
              )}
            </Board>
            <PickPlace onPlace={place}>
              <div className="mt-panels">
                {panel("left")}
                {panel("right")}
              </div>
            </PickPlace>
          </>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {(step === "kitty" || step === "own") && <Hint line={T.doMain} />}
        {step === "retry" && (
          <BigButton tone="sun" onClick={retry}>
            <Txt line={T.retry} />
          </BigButton>
        )}
        {step === "easier" && (
          <>
            <BigButton tone="plain" onClick={() => pickEasier("kitty")}>
              <Txt line={T.kittyWay} />
            </BigButton>
            <BigButton tone="sun" onClick={() => pickEasier("mine")}>
              <Txt line={T.myWay} />
            </BigButton>
            <p className="mt-small">
              <Txt line={T.countHint} />
            </p>
          </>
        )}
        {step === "claim" && (
          <>
            <BigButton tone="same" onClick={() => pickClaim("allowed")}>
              <Txt line={T.allowed} />
            </BigButton>
            <BigButton tone="diff" onClick={() => pickClaim("cheated")}>
              <Txt line={T.cheated} />
            </BigButton>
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
        {step === "done" && (
          <>
            <BigButton tone="sun" onClick={() => setMode(0)}>
              <Txt line={T.exMore} />
            </BigButton>
            <PracticeBar practice={bar} />
          </>
        )}
      </Actions>
      <style href="ki-tty-make-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

/**
 * One extra worked example: the same idea with coins or eggs. Shorter than the first scene: she
 * fills one box by hand, gets the missing-to-ten help if the first pair is not 10, and no WHY round.
 */
function ExampleScene({ ex, onMore, practice }: { ex: Example; onMore: () => void; practice: Practice<K> }) {
  const k = useKitty();
  const count = useCounting();
  const { piles, t, item, look } = ex;
  const [inBox, setInBox] = useState<readonly number[]>([]);
  const [help, setHelp] = useState<{ have: Named; need: number } | null>(null);
  const [done, setDone] = useState(false);
  const v = piles.map((p) => p.n);

  useEffect(() => {
    k.setHat(null);
    k.say(t.scene, { mood: "curious", then: () => k.say(t.same, { mood: "proud" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string) => {
    const i = Number(piece.split(":")[1]);
    if (done || spot !== "box" || inBox.includes(i) || inBox.length >= 3) return;
    sfx.clack();
    const list = [...inBox, i];
    setInBox(list);
    setHelp(null);
    count.clear();
    const s = list.length >= 2 ? v[list[0]] + v[list[1]] : 0;
    if (list.length === 2) {
      if (s === 10) {
        k.react("cheer");
        k.say(t.ten(v[list[0]], v[list[1]]), { mood: "happy" });
      } else {
        k.setMood("thinking");
        const c = list.find((a) => v.some((x, j) => !list.includes(j) && v[a] + x === 10));
        const p = c === undefined ? -1 : v.findIndex((x, j) => !list.includes(j) && v[c] + x === 10);
        if (c !== undefined && p >= 0) {
          setHelp({ have: piles[c], need: v[p] });
          k.say(T.pMissing(v[c], v[p], 10), { then: () => count.run("help", v[p]) });
        } else k.say(T.pNoPartner);
      }
    }
    if (list.length === 3) {
      setDone(true);
      setHelp(null);
      const total = s + v[list[2]];
      k.say(T.add(s, v[list[2]]), { queue: true });
      if (s === 10) {
        k.later(900, () => k.react("dance"));
        k.say(t.done(total), { mood: "proud", queue: true });
      } else k.say(T.pDoneOther(total), { mood: "curious", queue: true });
    }
  };

  const empty = () => {
    sfx.whoosh();
    count.clear();
    setHelp(null);
    setInBox([]);
  };

  const countBox = () => {
    const n = inBox.reduce((a, i) => a + v[i], 0);
    if (n === 0) return;
    count.clear();
    count.run("box", n, { speak: true });
  };

  const parts = inBox.map((i) => piles[i]);
  const n = parts.reduce((a, p) => a + p.n, 0);
  const open = !done && inBox.length < 3;
  return (
    <>
      <Scene>
        <Board piles={piles} unit={1} result={done ? v.reduce((a, x) => a + x, 0) : null} />
        <PickPlace onPlace={place}>
          <div className="mt-row mt-prow">
            {piles.map((p, i) =>
              inBox.includes(i) ? (
                <div key={i} className="mt-slot" />
              ) : (
                <HeapPiece
                  key={i}
                  id={`e:${i}`}
                  pile={p}
                  unit={1}
                  disabled={done}
                  wiggle={!done && help?.need === p.n}
                  item={item}
                  label={t.heap(p.who, p.n)}
                />
              ),
            )}
            {help && <HelpFrame have={help.have} need={help.need} unit={1} shown={count.shown("help")} item={item} look={look} />}
          </div>
          <div className="mt-pbowls" data-n={1}>
            <Card active={open} className="mt-card">
              <h3>
                <Txt line={t.box} />
              </h3>
              <Spot id="box" label={n ? t.full(n) : t.empty} accepts={open} onClick={countBox} className="mt-bowl">
                <Frames parts={parts} unit={1} cell={20} glow={inBox.length >= 2 && v[inBox[0]] + v[inBox[1]] === 10} shown={count.shown("box")} item={item} look={look} />
              </Spot>
              <div className="mt-under">
                <Steps values={parts.map((p) => p.n)} />
                {!done && inBox.length > 0 && (
                  <button type="button" className="mt-empty" onClick={empty}>
                    <Txt line={t.clear} />
                  </button>
                )}
              </div>
            </Card>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {!done && <Hint line={t.doIt} />}
        {done && (
          <>
            <BigButton tone="sun" onClick={onMore}>
              <Txt line={T.exMore} />
            </BigButton>
            <PracticeBar practice={practice} />
          </>
        )}
      </Actions>
      <style href="ki-tty-make-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

/** A practice round: piles on top, one bowl (three piles) or two bowls (four piles, two pairs). */
function Round({ draw, band }: { draw: Draw<K>; band: Band }) {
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

  useEffect(() => {
    k.setHat(null);
    k.say(steep ? T.pSceneSteep(real) : T.pScene(real), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (piece: string, spot: string) => {
    const i = Number(piece.split(":")[1]);
    if (done || used(i) || !(spot in inB) || inB[spot].length >= cap) return;
    sfx.clack();
    const list = [...inB[spot], i];
    const next = { ...inB, [spot]: list };
    setInB(next);
    setHelp(null);
    count.clear();
    if (list.length === 2) {
      const s = v[list[0]] + v[list[1]];
      if (round(s)) {
        k.react("cheer");
        k.say(T.pRound(s * unit), { mood: "happy" });
      } else {
        k.setMood("thinking");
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
          k.say(T.pMissing(have * unit, need * unit, (have + need) * unit), { then: () => count.run("help", need) });
        } else k.say(T.pNoPartner);
      }
    }
    const finished = steep ? next.b0.length === 2 && next.b1.length === 2 : list.length === 3;
    if (!finished) return;
    setDone(true);
    setHelp(null);
    if (steep) {
      const s1 = v[next.b0[0]] + v[next.b0[1]];
      const s2 = v[next.b1[0]] + v[next.b1[1]];
      if (round(s1) && round(s2)) {
        k.later(900, () => k.react("cheer"));
        k.say(T.pBoth(s1 * unit, s2 * unit), { mood: "proud", queue: true });
      } else k.say(T.pDoneOther((s1 + s2) * unit), { mood: "curious", queue: true });
    } else {
      const s = v[list[0]] + v[list[1]];
      const t = s + v[list[2]];
      k.say(T.add(s * unit, v[list[2]] * unit), { queue: true });
      if (round(s)) {
        k.later(900, () => k.react("dance"));
        k.say(T.pDone(t * unit), { mood: "proud", queue: true });
      } else k.say(T.pDoneOther(t * unit), { mood: "curious", queue: true });
    }
  };

  const empty = (b: string) => {
    sfx.whoosh();
    count.clear();
    setHelp(null);
    setInB((x) => ({ ...x, [b]: [] }));
  };

  const countBowl = (b: string) => {
    const n = inB[b].reduce((s, i) => s + v[i], 0);
    if (n === 0) return;
    count.clear();
    count.run(b, n, { speak: unit === 1 });
  };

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
              <HeapPiece key={i} id={`p:${i}`} pile={p} unit={unit} disabled={done} wiggle={!done && help?.need === p.n} />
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
              <Card key={b} active={!done && list.length < cap} className="mt-card">
                <Spot id={b} label={n ? T.bowl(n) : T.emptyBowl} accepts={!done && list.length < cap} onClick={() => countBowl(b)} className="mt-bowl">
                  <Frames parts={parts} unit={unit} cell={cell} glow={list.length >= 2 && round(v[list[0]] + v[list[1]])} shown={count.shown(b)} />
                  <BowlSvg />
                </Spot>
                <div className="mt-under">
                  <Steps values={parts.map((p) => p.n * unit)} />
                  {!done && list.length > 0 && (
                    <button type="button" className="mt-empty" onClick={() => empty(b)}>
                      <Txt line={T.empty} />
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </PickPlace>
      {!done && <Hint line={steep ? T.pDoSteep : T.pDo} />}
      <style href="ki-tty-make-ten" precedence="default">
        {LOOK}
      </style>
    </Scene>
  );
}

function Num({ who, n }: { who: Who; n: number }) {
  return <span style={{ color: MARBLE[who] }}>{n}</span>;
}

/** The sum as written, on a chalkboard. */
function Board({ piles, unit, result, children }: { piles: readonly Named[]; unit: number; result: number | null; children?: ReactNode }) {
  return (
    <div className="mt-board" aria-live="polite">
      {piles.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="mt-plus">+</span>}
          <Num who={p.who} n={p.n * unit} />
        </span>
      ))}
      <span>=</span>
      <span>{result ?? "?"}</span>
      {children}
    </div>
  );
}

/** A person's pile of marbles: tens as sticks (or bags of ten), ones in rows of five. */
function HeapPiece({
  id,
  pile,
  unit,
  disabled,
  wiggle,
  item,
  label,
}: {
  id: string;
  pile: Named;
  unit: number;
  disabled: boolean;
  wiggle: boolean;
  item?: Item;
  label?: Bi;
}) {
  const color = MARBLE[pile.who];
  const tens = unit === 1 ? Math.floor(pile.n / 10) : 0;
  const ones = unit === 1 ? pile.n % 10 : 0;
  return (
    <Piece id={id} label={label ?? T.heap(pile.who, pile.n * unit)} disabled={disabled} wiggle={wiggle} className="mt-heap">
      <Person who={pile.who} size={34} />
      <div className="mt-heap-col">
        {Array.from({ length: tens }, (_, i) => (
          <TenStickSvg key={i} dot={7} color={color} />
        ))}
        <div className="mt-heap-grid">
          {unit === 10
            ? Array.from({ length: pile.n }, (_, i) => <TenTokenSvg key={i} size={16} color={color} />)
            : Array.from({ length: ones }, (_, i) => <span key={i}>{item ? item(pile.who, 14) : <MarbleSvg size={14} color={color} />}</span>)}
        </div>
      </div>
    </Piece>
  );
}

/**
 * Ten-frames filled in order, pile by pile. Full frames glow when `glow`. Counted cells show their
 * number, from `countFrom` on; `ghost` dashed cells show what is still missing.
 */
function Frames({
  parts,
  unit,
  cell,
  glow,
  shown = 0,
  countFrom = 0,
  ghost = 0,
  relative = false,
  item,
  look,
}: {
  parts: readonly Named[];
  unit: number;
  cell: number;
  glow: boolean;
  shown?: number;
  countFrom?: number;
  ghost?: number;
  relative?: boolean;
  item?: Item;
  look?: Look;
}) {
  const { calm } = useKitty();
  const cells: (Who | "ghost")[] = [...parts.flatMap((p) => Array<Who>(p.n).fill(p.who)), ...Array<"ghost">(ghost).fill("ghost")];
  const frames = Math.max(1, Math.ceil(cells.length / 10));
  return (
    <div className="mt-frames" style={{ "--mt-cell": `${cell}px` } as CSSProperties}>
      {Array.from({ length: frames }, (_, f) => {
        const slice = cells.slice(f * 10, f * 10 + 10);
        const full = slice.length === 10 && slice.every((c) => c !== "ghost");
        return (
          <div key={f} className="mt-frame" data-glow={glow && full} data-look={look}>
            {Array.from({ length: 10 }, (_, j) => {
              const i = f * 10 + j;
              const c = cells[i];
              const counted = shown > 0 && i >= countFrom && i < countFrom + shown;
              const label = (relative ? i - countFrom + 1 : i + 1) * unit;
              return (
                <span key={j} className="mt-cell">
                  {c === "ghost"
                    ? !counted && <span className="mt-ghost">?</span>
                    : c && (
                        <motion.span
                          key={c}
                          className="mt-in"
                          initial={calm ? { opacity: 0 } : { scale: 0 }}
                          animate={calm ? { opacity: 1 } : { scale: 1 }}
                          transition={calm ? undefined : { ...SPRING, delay: j * 0.03 }}
                        >
                          {unit !== 1 ? (
                            <TenTokenSvg size={cell - 2} color={MARBLE[c]} />
                          ) : item ? (
                            item(c, cell - 3)
                          ) : (
                            <MarbleSvg size={cell - 3} color={MARBLE[c]} />
                          )}
                        </motion.span>
                      )}
                  {counted && <span className="mt-num">{label}</span>}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/** The visual help: "have + ? = target", with the missing cells dashed and counted. */
function HelpFrame({ have, need, unit, shown, item, look }: { have: Named; need: number; unit: number; shown: number; item?: Item; look?: Look }) {
  return (
    <div className="mt-help">
      <span className="mt-help-eq">
        <Num who={have.who} n={have.n * unit} /> + ? = {(have.n + need) * unit}
      </span>
      <Frames parts={[have]} unit={unit} cell={18} glow={false} ghost={need} shown={shown} countFrom={have.n} relative item={item} look={look} />
    </div>
  );
}

/** "6 + 4 = 10   10 + 3 = 13": a sum that makes whole tens is marked. */
function Steps({ values }: { values: readonly number[] }) {
  if (values.length < 2) return <div className="mt-steps" />;
  const s = values[0] + values[1];
  return (
    <div className="mt-steps">
      <span>
        {values[0]} + {values[1]} = <span className={s % 10 === 0 ? "mt-ten" : undefined}>{s}</span>
      </span>
      {values.length > 2 && (
        <span>
          {s} + {values[2]} = {s + values[2]}
        </span>
      )}
    </div>
  );
}

const LOOK = `
.mt-board { align-self: center; display: flex; align-items: center; gap: 10px; padding: 2px 22px; font-size: 32px; font-weight: 700; color: #fff; background: #2f4a3a; border: 6px solid #a8743c; border-radius: 14px; }
.mt-board > span { display: inline-flex; gap: 10px; }
.mt-board span[style] { filter: brightness(1.35); }
.mt-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.pl-card.mt-card { padding: 8px 12px 6px; }
.pl-card.mt-card h3 { margin: 0 0 2px; font-size: 22px; }
.mt-row { display: flex; justify-content: center; align-items: flex-end; gap: 10px; min-height: 84px; }
.mt-prow { flex-wrap: wrap; }
.mt-heap { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 8px; background: #fff7e6; border: 3px solid #d99a55; border-radius: 18px; }
.mt-heap-col { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.mt-heap-grid { display: grid; grid-template-columns: repeat(5, auto); gap: 1px; justify-content: center; }
.mt-slot { width: 80px; min-height: 64px; border: 3px dashed #0000001a; border-radius: 18px; }
.pl-spot.mt-bowl { display: flex; flex-direction: column; align-items: center; width: 100%; min-height: 90px; padding: 6px 10px 0; }
.mt-bowl-svg { display: block; width: 100%; height: 24px; margin-top: -4px; }
.mt-frames { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.mt-frame { display: grid; grid-template-columns: repeat(5, var(--mt-cell)); grid-auto-rows: var(--mt-cell); gap: 2px; padding: 3px; background: #fff; border: 3px solid #c9cde8; border-radius: 8px; }
.mt-frame[data-glow="true"] { background: #fff6cf; border-color: #ffc93c; box-shadow: 0 0 0 4px #ffe58a, 0 0 18px 4px #ffd23f; }
.mt-frame[data-look="coin"] { background: #f4efe4; border-color: #9aa3b5; }
.mt-frame[data-look="egg"] { background: #e9cfa3; border-color: #b98a52; border-radius: 12px; }
.mt-frame[data-look="egg"] .mt-cell { background: #d9b47c; }
.mt-cell { position: relative; display: grid; place-items: center; background: #f1f2fa; border-radius: 50%; }
.mt-in { display: grid; place-items: center; }
.mt-ghost { display: grid; place-items: center; width: 100%; height: 100%; box-sizing: border-box; font-size: 11px; color: #6c7bd9; border: 2px dashed #6c7bd9; border-radius: 50%; }
.mt-num { position: absolute; inset: 0; display: grid; place-items: center; font-size: 10px; font-weight: 700; color: #fff; background: #6c7bd9dd; border-radius: 50%; }
.mt-steps { display: flex; justify-content: center; align-items: center; gap: 18px; min-height: 30px; font-size: 20px; font-weight: 700; }
.mt-ten { padding: 0 6px; color: #a86f00; background: #fff1b8; border-radius: 8px; }
.mt-help { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 10px; background: #eef0ff; border-radius: 16px; }
.mt-help-eq { font-size: 18px; font-weight: 700; }
.mt-pbowls { display: grid; grid-template-columns: minmax(0, 560px); justify-content: center; gap: 16px; }
.mt-pbowls[data-n="2"] { grid-template-columns: 1fr 1fr; }
.mt-under { display: flex; justify-content: center; align-items: center; gap: 12px; }
.mt-empty { min-height: 48px; padding: 6px 16px; font-size: 17px; background: #fff; border: 3px solid #c9cde8; border-radius: 999px; }
.mt-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
`;
