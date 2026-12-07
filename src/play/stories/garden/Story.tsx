import { useEffect, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  Person,
  PracticeBar,
  SameOrDifferent,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useCounting,
  useKitty,
  usePractice,
} from "../../kit/index.ts";
import type { Bi, PracticeSpec } from "../../kit/index.ts";
import { Choices, CutBed, LOOK, Legend, SeedlingSvg, askFor, askTotalFor, colSpanOf, fitPitch, goodCut, makePatches, pRows, pValue } from "./parts.tsx";
import type { Ask, Axis } from "./parts.tsx";
import { GardenRound } from "./Round.tsx";
import { T } from "./text.ts";

type Step = "intro" | "count" | "dizzy" | "cut1" | "p1" | "cut2" | "p2" | "p3" | "total" | "claim" | "fixed" | "why" | "done";

const R = 13;
const C = 14;
const PITCH = fitPitch(R, C);

// No side is a whole ten, so there is always a tens piece to cut off. Steep reaches 29 x 29.
export const PRACTICE: PracticeSpec<"a" | "b"> = {
  normal: { a: [11, 15], b: [11, 16] },
  steep: { a: [16, 29], b: [12, 29] },
  where: (n) => n.a % 10 !== 0 && n.b % 10 !== 0,
};

export function GardenStory() {
  const k = useKitty();
  const count = useCounting();
  const practice = usePractice(PRACTICE);
  const [step, setStep] = useState<Step>("intro");
  const [tapped, setTapped] = useState(0);
  const [joined, setJoined] = useState(false);
  const [rowCut, setRowCut] = useState<number | null>(null);
  const [colCut, setColCut] = useState<number | null>(null);
  const [knownList, setKnownList] = useState<readonly string[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [whole, setWhole] = useState<number | null>(null);
  const [glowKey, setGlowKey] = useState<string | null>(null);

  useEffect(() => {
    k.say(T.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const known = new Set(knownList);
  const patches = makePatches(R, C, rowCut, colCut, false);
  const values = patches.map(pValue);

  const start = () => {
    sfx.meow();
    setStep("count");
    k.say(T.scene, { mood: "curious" });
  };

  const dizzy = () => {
    count.clear();
    setTapped(0);
    setStep("dizzy");
    k.react("tumble", { item: <SeedlingSvg size={44} /> });
    k.say(T.dizzy, {
      mood: "confused",
      then: () => {
        setStep("cut1");
        k.say(T.stringIdea, { mood: "curious" });
      },
    });
  };

  // She counts three by hand; then KI-tty joins, counts fast and gets dizzy.
  const tap = () => {
    if (step !== "count" || joined) return;
    const n = tapped + 1;
    setTapped(n);
    sfx.ding(n);
    if (n < 3) return;
    setJoined(true);
    k.say(T.countJoin, { mood: "happy" });
    count.run("slow", 26, { step: 230, then: dizzy });
  };

  const refuse = (line: Bi, key: string, n: number) => {
    sfx.boing();
    count.clear();
    k.setMood("thinking");
    k.say(line);
    k.later(1400, () => count.run(key, n, { step: 300 }));
  };

  const cut = (axis: Axis, gap: number) => {
    if (step === "cut1" && axis === "row") {
      if (!goodCut(R, gap)) return refuse(T.cutHint(gap, R - gap, C), "rails", 10);
      sfx.snip();
      count.clear();
      setRowCut(gap);
      k.react("hop");
      const big = makePatches(R, C, gap, null, false)[0];
      if (!big) return;
      const a = askFor(big);
      setAsk(a);
      setStep("p1");
      k.say(T.cut1Done, { mood: "happy", then: () => k.say(T.askProduct(a.p, a.q), { mood: "curious" }) });
      return;
    }
    if (step === "cut2" && axis === "col" && rowCut !== null) {
      const [s0, s1] = colSpanOf(R, rowCut, false);
      if (!goodCut(C, gap)) return refuse(T.cutHintCol(s1 - s0, gap, C - gap), "railc", 10);
      sfx.snip();
      count.clear();
      setColCut(gap);
      k.react("hop");
      const first = makePatches(R, C, rowCut, gap, false).filter((p) => !known.has(p.key))[0];
      if (!first) return;
      const a = askFor(first);
      setAsk(a);
      setStep("p2");
      k.say(T.cut2Done, { mood: "happy", then: () => k.say(T.askProduct(a.p, a.q), { mood: "curious" }) });
    }
  };

  const pickTotal = (n: number) => {
    const s = values.reduce((x, y) => x + y, 0);
    count.clear();
    if (n !== s) {
      k.setMood("thinking");
      k.say(T.gentleTotal);
      k.later(1500, () => count.run("sum", patches.length, { step: 1100 }));
      return;
    }
    sfx.pop();
    setTotal(s);
    setAsk(null);
    setStep("claim");
    k.say(T.rightTotal(s), {
      mood: "happy",
      then: () => k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) }),
    });
  };

  const pick = (n: number) => {
    if (!ask) return;
    if (ask.key === "total") return pickTotal(n);
    const a = ask;
    const v = a.p * a.q;
    count.clear();
    if (n !== v) {
      k.setMood("thinking");
      setGlowKey(a.key);
      k.say(T.gentleProduct(a.p, a.q));
      k.later(1600, () => count.run("g", a.p, { step: 550 }));
      return;
    }
    sfx.pop();
    setGlowKey(null);
    const nextKnown = new Set(known).add(a.key);
    setKnownList([...nextKnown]);
    const right = T.rightProduct(a.p, a.q, v);
    if (step === "p1") {
      setAsk(null);
      setStep("cut2");
      k.react("hop");
      k.say(right, { mood: "happy", then: () => k.say(T.stripHard, { mood: "curious" }) });
      return;
    }
    const next = patches.find((p) => !nextKnown.has(p.key));
    if (next) {
      const b = askFor(next);
      setAsk(b);
      setStep("p3");
      k.say(right, { mood: "happy", then: () => k.say(T.askProduct(b.p, b.q), { mood: "curious" }) });
      return;
    }
    setAsk(askTotalFor(values));
    setStep("total");
    k.say(right, {
      mood: "happy",
      then: () => k.say(T.stripSum, { then: () => k.say(T.askTotal(values), { mood: "curious" }) }),
    });
  };

  const decide = (choice: "same" | "different") => {
    count.clear();
    if (choice === "same") {
      sfx.pop();
      setStep("fixed");
      k.say(T.fixedMe, { mood: "happy", then: () => setStep("why") });
      return;
    }
    const top = rowCut ?? 10;
    const left = colCut ?? 10;
    k.setMood("thinking");
    k.say(T.gentleDiff(top, R - top, left, C - left));
    k.later(1800, () =>
      count.run("rails", R, {
        step: 380,
        then: () => count.run("railc", C, { step: 320, then: () => k.say(T.counted(R, C), { mood: "curious" }) }),
      }),
    );
  };

  const why = (id: string) => {
    count.clear();
    setGlowKey(null);
    if (id === "a") {
      k.react("cheer");
      setWhole(R * C);
      setStep("done");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) }) });
      return;
    }
    k.setMood("confused");
    k.react("tumble", { item: <SeedlingSvg size={40} /> });
    if (id === "b") {
      k.say(T.gentleB);
      k.later(1600, () => count.run("rails", R, { step: 380 }));
    } else {
      const small = patches[patches.length - 1];
      k.say(T.gentleC);
      if (small) {
        setGlowKey(small.key);
        k.later(1600, () => count.run("g", pRows(small), { step: 900 }));
      }
    }
    k.later(6000, () => k.setMood("curious"));
  };

  if (practice.nums) {
    return (
      <GardenRound key={practice.round} a={practice.nums.a} b={practice.nums.b} steep={practice.band === "steep"}>
        <PracticeBar practice={practice} />
      </GardenRound>
    );
  }

  const lit = step === "count" ? tapped + count.shown("slow") : 0;
  const glow = glowKey ? { key: glowKey, rows: count.shown("g") } : null;
  const active: Axis | null = step === "cut1" ? "row" : step === "cut2" ? "col" : null;

  return (
    <>
      <Scene>
        {step === "intro" ? (
          <TitleCard title={T.title}>
            <Person who="dede" size={80} />
            <SeedlingSvg size={56} />
            <SeedlingSvg size={56} />
            <SeedlingSvg size={56} />
          </TitleCard>
        ) : (
          <div className="gd-board">
            <CutBed
              rows={R}
              cols={C}
              pitch={PITCH}
              patches={patches}
              rowCut={rowCut}
              colCut={colCut}
              colSpan={colSpanOf(R, rowCut, false)}
              active={active}
              known={known}
              lit={lit}
              glow={glow}
              railRows={count.shown("rails")}
              railCols={count.shown("railc")}
              onCut={cut}
              onBedClick={step === "count" ? tap : undefined}
            />
            <Legend
              rows={R}
              cols={C}
              patches={patches}
              known={known}
              asking={ask?.key ?? null}
              glow={glow}
              sumShown={count.shown("sum")}
              total={total}
              whole={whole}
              counter={step === "count" || step === "dizzy" ? lit : undefined}
            />
          </div>
        )}
      </Scene>
      <Actions>
        {step === "intro" && <BigButton onClick={start}>{k.t(KIT.start)} ▶</BigButton>}
        {step === "count" && (
          <>
            <Hint line={T.doCount} />
            <BigButton tone="sun" onClick={tap} disabled={joined}>
              <Txt line={T.countBtn} />
            </BigButton>
          </>
        )}
        {step === "cut1" && <Hint line={T.doCutRow} />}
        {step === "cut2" && <Hint line={T.doCutCol} />}
        {ask && <Choices ask={ask} values={values} onPick={pick} />}
        {step === "claim" && <SameOrDifferent onPick={decide} />}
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
        {step === "done" && <PracticeBar practice={practice} />}
      </Actions>
      <style href="ki-tty-garden" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
