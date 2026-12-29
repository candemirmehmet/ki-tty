import { useRef, useState } from "react";
import {
  Actions,
  BigButton,
  Hint,
  KIT,
  Person,
  PracticeBar,
  PractiseButton,
  SameOrDifferent,
  Scene,
  StartButton,
  TitleCard,
  Txt,
  WhyChooser,
  celebrate,
  sfx,
  useHelp,
  useKitty,
  usePractice,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, Practice, StepDef } from "../../kit/index.ts";
import { PRACTICE } from "./draws.ts";
import {
  Choices,
  CutBed,
  LOOK,
  Legend,
  NavBtn,
  SeedlingSvg,
  Side,
  askFor,
  askTotalFor,
  colSpanOf,
  fitPitch,
  goodCut,
  makePatches,
  nearGood,
  num,
  pRows,
  pValue,
  partialSums,
  runSums,
  upTo,
  useTalkCount,
} from "./parts.tsx";
import type { Ask, Axis } from "./parts.tsx";
import { EXAMPLES, GardenExample } from "./Example.tsx";
import { GardenRound } from "./Round.tsx";
import { T, gentleProduct } from "./text.ts";

/** The steps of the step bar: the title, the parts of the scene, the decision, the why, the idea, the extra examples, practice. */
type Step = "intro" | "count" | "cut1" | "cut2" | "decide" | "why" | "idea" | "example" | "practice";
/** Where she is inside a step. "try": her own first cut, not at the tens, and the question for its larger piece. */
type Phase = "intro" | "count" | "cut1" | "try" | "p1" | "cut2" | "p2" | "p3" | "total" | "claim" | "why" | "idea";

const R = 13;
const C = 14;
const PITCH = fitPitch(R, C);
const CUT = 10;
const WHOLE = R * C;
/** After the first string: 10 x 14 (known) and the thin strip. */
const HALF_BIG = makePatches(R, C, CUT, null, false)[0]?.key ?? "";
/** After both strings: 10 x 14, 3 x 10 and 3 x 4. */
const FULL_KEYS = makePatches(R, C, CUT, CUT, false).map((p) => p.key);

// The total question is the end of cut2 (phase "total"), not a step of its own: nine steps.
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro, mood: "curious" },
  { id: "count", kind: "show", line: T.scene, help: T.helpCount },
  { id: "cut1", kind: "show", line: T.stringIdea, help: T.helpCut1 },
  { id: "cut2", kind: "show", line: T.stripHard, help: T.helpCut2 },
  { id: "decide", kind: "decide", mood: "proud", help: T.helpDecide }, // onEnter says the claim and the question
  { id: "why", kind: "why", help: T.helpWhy }, // onEnter, or the "same" verdict, says KIT.whyPrompt
  { id: "idea", kind: "show", mood: "proud", help: T.helpNext }, // onEnter says the idea and the use
  { id: "example", kind: "examples" }, // the example says its own opening line
  { id: "practice", kind: "practice" }, // the round says its own opening line
];

export function GardenStory() {
  const k = useKitty();
  const count = useTalkCount();
  const practice = usePractice(PRACTICE);
  const [phase, setPhase] = useState<Phase>("intro");
  const [tapped, setTapped] = useState(0);
  const [joined, setJoined] = useState(false);
  const [rowCut, setRowCut] = useState<number | null>(null);
  const [colCut, setColCut] = useState<number | null>(null);
  const [knownList, setKnownList] = useState<readonly string[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [whole, setWhole] = useState<number | null>(null);
  const [glowKey, setGlowKey] = useState<string | null>(null);
  // KI-tty's own cut, shown once before hers: where the dashed string is, and whether she has seen it.
  const [demoGap, setDemoGap] = useState<number | null>(null);
  const [demoRun, setDemoRun] = useState(false);
  const [seen, setSeen] = useState(false);
  // Her one free cut per visit of cut1, and whether it began before T.stringIdea was heard to its end.
  const [freeTried, setFreeTried] = useState(false);
  const [tryEarly, setTryEarly] = useState(false);
  // A ref, not state: it is set in a `then`, and a `then` changes no state (kit rule 2). k.cut() drops that `then`.
  const ideaHeard = useRef(true);
  const [exIdx, setExIdx] = useState(0);
  const [exRound, setExRound] = useState(0);
  const [exFrom, setExFrom] = useState<"idea" | "practice">("idea");
  const [prFrom, setPrFrom] = useState<"idea" | "example">("idea");
  // The step on screen before a step change: onEnter runs before the new step renders.
  const shown = useRef<Step>("intro");

  const setBed = (rc: number | null, cc: number | null, keys: readonly string[]) => {
    setRowCut(rc);
    setColCut(cc);
    setKnownList(keys);
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      const prev = shown.current;
      count.clear();
      setTapped(0);
      setJoined(false);
      setGlowKey(null);
      setAsk(null);
      setTotal(null);
      setWhole(null);
      setDemoGap(null);
      setDemoRun(false);
      setSeen(false);
      setFreeTried(false);
      setTryEarly(false);
      // A fresh start of cut1: she heard T.stringIdea on an earlier visit, so a tap during the step line is a late try.
      if (id === "cut1") ideaHeard.current = true;
      if (id === "intro" || id === "count" || id === "cut1") {
        setBed(null, null, []);
        setPhase(id);
        return;
      }
      if (id === "cut2") {
        setBed(CUT, null, [HALF_BIG]);
        setPhase("cut2");
        return;
      }
      setBed(CUT, CUT, FULL_KEYS);
      setTotal(WHOLE);
      if (id === "decide") {
        setPhase("claim");
        k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) });
      } else if (id === "why") {
        setPhase("why");
        k.say(KIT.whyPrompt, { mood: "curious" });
      } else {
        setPhase("idea");
        setWhole(WHOLE);
      }
      if (id === "idea") k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) });
      if (id === "example") {
        setExFrom(prev === "practice" ? "practice" : "idea");
        setExRound((r) => r + 1);
      }
      if (id === "practice") {
        setPrFrom(prev === "example" ? "example" : "idea");
        practice.next();
      }
    },
  });
  shown.current = s.step;

  const asking = ask !== null && ask.key !== "total";
  // After the demo, or after a free try begun once T.stringIdea was over, the cut1 Hint and help say "cut at 10".
  const toCut = seen || (freeTried && !tryEarly);
  useHelp(
    s.step === "example" || s.step === "practice"
      ? null
      : asking
        ? T.helpPick
        : phase === "total"
          ? T.helpTotal
          : phase === "cut1" && !toCut
            ? T.helpShow
            : null,
  );
  useWatch(demoRun);
  const stray = () => {
    if (!ask) return;
    // In the free try the cutting is not over, so "the cutting is done" (T.strayPick) would be untrue there.
    k.say(phase === "try" ? T.doPick : T.strayPick, { mood: "curious" });
  };

  const known = new Set(knownList);
  const patches = makePatches(R, C, rowCut, colCut, false);
  const values = patches.map(pValue);

  /** The story's own flow moves to the next step. */
  const flowTo = (id: Step, p: Phase) => {
    sfx.page();
    setPhase(p);
    s.to(id);
  };

  // The step changes at once (kit rule 2); the bed is hers while KI-tty is still dizzy.
  // T.stringIdea follows in a speech-only `then`, not queued: a queued k.say takes the bubble and the face at once.
  const dizzy = () => {
    count.clear();
    setTapped(0);
    ideaHeard.current = false;
    flowTo("cut1", "cut1");
    k.react("tumble", { item: <SeedlingSvg size={44} /> });
    k.say(T.dizzy, {
      mood: "confused",
      then: () =>
        k.say(T.stringIdea, {
          queue: true,
          mood: "curious",
          then: () => {
            ideaHeard.current = true;
          },
        }),
    });
  };

  // She counts three by hand, each number said aloud; then KI-tty joins, counts fast and gets dizzy.
  const tap = () => {
    if (phase !== "count" || joined) return;
    const n = tapped + 1;
    setTapped(n);
    sfx.ding(n);
    k.say(num(n), { mood: "happy" });
    if (n < 3) return;
    setJoined(true);
    k.say(T.countJoin, { mood: "happy", queue: true });
    count.run("slow", upTo(12).map((i) => i + 3), 420, { delay: 1400, then: dizzy });
  };

  const refuse = (line: Bi, key: string, n: number) => {
    k.react("wrongPick");
    count.clear();
    k.say(line);
    count.run(key, upTo(n), 650, { delay: 1400 });
  };

  // "Schau zu": KI-tty counts 10 rows down with the dashed string, then hands over (from a click).
  const showCut = () => {
    if (phase !== "cut1" || demoRun) return;
    count.clear();
    // Her free-try string goes: the dashed demo string runs on a whole bed.
    setRowCut(null);
    setKnownList([]);
    setGlowKey(null);
    setDemoRun(true);
    setDemoGap(null);
    k.say(T.showWatch, {
      mood: "curious",
      then: () => {
        // The string moves one row per counted number (the count below ticks every 600 ms).
        if (k.calm) setDemoGap(CUT);
        else upTo(CUT).forEach((i) => k.later(i * 600, () => setDemoGap(i)));
        count.run("rails", upTo(CUT), 600, {
          then: () => {
            setDemoGap(CUT);
            setDemoRun(false);
            setSeen(true);
            k.say(T.showNow, { mood: "happy" });
          },
        });
      },
    });
  };

  const cut = (axis: Axis, at: number, tap = false) => {
    k.cut();
    setDemoRun(false);
    if (phase === "cut1" && axis === "row") {
      // Before her free try every gap is her own choice, so a tap is only widened once that try is over.
      const gap = tap && (seen || freeTried) ? nearGood(R, at) : at;
      if (!goodCut(R, gap)) {
        if (!freeTried && !seen) {
          // Her free try: the string stays where she put it, and she works out the larger piece. No hop, no praise.
          const big = makePatches(R, C, gap, null, false)[0];
          if (!big) return;
          count.clear();
          sfx.snip();
          setRowCut(gap);
          setKnownList([]);
          setFreeTried(true);
          setTryEarly(!ideaHeard.current);
          setAsk(askFor(big));
          setPhase("try");
          k.say(T.askProduct, { mood: "curious" });
          return;
        }
        setRowCut(null);
        setKnownList([]);
        setGlowKey(null);
        return refuse(T.cutHint, "rails", 10);
      }
      setKnownList([]);
      setGlowKey(null);
      sfx.snip();
      count.clear();
      setRowCut(gap);
      k.react("hop");
      const big = makePatches(R, C, gap, null, false)[0];
      if (!big) return;
      const a = askFor(big);
      setAsk(a);
      setPhase("p1");
      k.say(T.cut1Done, { mood: "happy", then: () => k.say(T.askProduct, { mood: "curious" }) });
      return;
    }
    if (phase === "cut2" && axis === "col" && rowCut !== null) {
      const gap = tap ? nearGood(C, at) : at;
      if (!goodCut(C, gap)) return refuse(T.cutHintCol, "railc", 10);
      sfx.snip();
      count.clear();
      setColCut(gap);
      k.react("hop");
      const first = makePatches(R, C, rowCut, gap, false).filter((p) => !known.has(p.key))[0];
      if (!first) return;
      const a = askFor(first);
      setAsk(a);
      setPhase("p2");
      k.say(T.cut2Done, { mood: "happy", then: () => k.say(T.askProduct, { mood: "curious" }) });
    }
  };

  const pickTotal = (n: number) => {
    const sum = values.reduce((x, y) => x + y, 0);
    if (n !== sum) {
      k.react("wrongPick");
      k.say(T.gentleTotal);
      count.run("sum", partialSums(values), 1500, { delay: 1500 });
      return;
    }
    sfx.group();
    setTotal(sum);
    setAsk(null);
    flowTo("decide", "claim");
    k.say(T.rightTotal, {
      mood: "happy",
      then: () => k.say(T.claim, { mood: "proud", then: () => k.say(T.question, { mood: "thinking" }) }),
    });
  };

  const pick = (n: number) => {
    if (!ask) return;
    k.cut();
    if (ask.key === "total") return pickTotal(n);
    const a = ask;
    const v = a.p * a.q;
    if (n !== v) {
      // The question stays up until she finds it; only the right pick closes it.
      k.react("wrongPick");
      setGlowKey(a.key);
      k.say(gentleProduct(a.p, a.q));
      count.run("g", runSums(a.q, a.p), 850, { delay: 1600 });
      return;
    }
    sfx.group();
    setGlowKey(null);
    const nextKnown = new Set(known).add(a.key);
    setKnownList([...nextKnown]);
    const right = T.rightProduct;
    if (phase === "try") {
      // The spool is hers again. After an early try she hears T.stringIdea, which the cut stopped.
      setAsk(null);
      setPhase("cut1");
      // Speech-only `then`: the praise keeps the bubble and the happy face until it is over.
      const after = tryEarly ? T.stringIdea : T.cutHint;
      k.say(right, { mood: "happy", then: () => k.say(after, { queue: true, mood: tryEarly ? "curious" : "thinking" }) });
      return;
    }
    if (phase === "p1") {
      setAsk(null);
      flowTo("cut2", "cut2");
      k.react("hop");
      k.say(right, { mood: "happy", then: () => k.say(T.stripHard, { mood: "curious" }) });
      return;
    }
    const next = patches.find((p) => !nextKnown.has(p.key));
    if (next) {
      const b = askFor(next);
      setAsk(b);
      setPhase("p3");
      k.say(right, { mood: "happy", then: () => k.say(T.askProduct, { mood: "curious" }) });
      return;
    }
    // The total is the end of cut2, not a step: the phase changes, the step stays.
    setAsk(askTotalFor(values));
    setPhase("total");
    k.say(right, {
      mood: "happy",
      then: () => k.say(T.stripSum, { then: () => k.say(T.askTotal, { mood: "curious" }) }),
    });
  };

  const decide = (choice: "same" | "different") => {
    k.cut();
    if (choice === "same") {
      k.react("tumble", { item: <SeedlingSvg size={44} /> });
      flowTo("why", "why");
      k.say(T.fixedMe, { mood: "happy", then: () => k.say(KIT.whyPrompt, { queue: true }) });
      return;
    }
    k.react("wrongPick");
    k.say(T.gentleDiff);
    count.run("rails", upTo(R), 600, {
      delay: 1800,
      then: () =>
        count.run("railc", upTo(C), 600, { then: () => k.say(T.counted, { mood: "curious", queue: true }) }),
    });
  };

  const why = (id: string) => {
    k.cut();
    setGlowKey(null);
    if (id === "a") {
      celebrate(k, "task");
      setWhole(WHOLE);
      flowTo("idea", "idea");
      k.say(T.right, { mood: "happy", then: () => k.say(T.idea, { mood: "proud", then: () => k.say(T.useful, { mood: "happy" }) }) });
      return;
    }
    k.react("wrongPick");
    if (id === "b") {
      k.say(T.gentleB);
      count.run("rails", upTo(R), 600, { delay: 1600 });
    } else {
      const small = patches[patches.length - 1];
      k.say(T.gentleC);
      if (small) {
        setGlowKey(small.key);
        count.run("g", runSums(small.c1 - small.c0, pRows(small)), 900, { delay: 1600 });
      }
    }
    // Her face only: thinking while the explanation's counting runs (about 6 s), then curious again.
    k.later(6000, () => k.setMood("curious"));
  };

  const nextExample = () => {
    k.cut();
    sfx.page();
    setExIdx((i) => i + 1);
    setExRound((r) => r + 1);
  };

  const style = (
    <style href="ki-tty-garden" precedence="default">
      {LOOK}
    </style>
  );

  if (s.step === "example") {
    const ex = EXAMPLES[exIdx % EXAMPLES.length] ?? EXAMPLES[0];
    if (!ex) return null;
    return (
      <GardenExample
        key={exRound}
        ex={ex}
        nav={
          <>
            <NavBtn dir="back" line={exFrom === "practice" ? T.backPractice : T.backIdea} onClick={() => s.go(exFrom)} />
            <NavBtn dir="on" line={T.moreBtn} onClick={nextExample} />
          </>
        }
      >
        {/* Hand-made, not MoreExamples: the kit's visible "▶" would change this button's label (R-A1, FT47). */}
        <BigButton tone="sun" quiet onClick={nextExample}>
          <Txt line={T.moreBtn} />
        </BigButton>
        <PractiseButton onClick={() => s.go("practice")} />
      </GardenExample>
    );
  }

  if (s.step === "practice" && practice.nums) {
    // The kit's bar starts the new round; the old round's lines and laters must stop first.
    const newRound: Practice<"a" | "b"> = {
      ...practice,
      next: (band) => {
        k.cut();
        practice.next(band);
      },
    };
    return (
      <GardenRound
        key={practice.round}
        a={practice.nums.a}
        b={practice.nums.b}
        steep={practice.band === "steep"}
        nav={
          <>
            <NavBtn dir="back" line={prFrom === "example" ? T.backExample : T.backIdea} onClick={() => s.go(prFrom)} />
            <NavBtn dir="on" line={T.moreBtn} onClick={() => s.go("example")} />
          </>
        }
      >
        {/* GardenRound mounts its children only once the round is done, and no decision is left then. */}
        <PracticeBar practice={newRound} guide />
      </GardenRound>
    );
  }

  const lit = phase === "count" ? tapped + count.shown("slow") : 0;
  const glow = glowKey ? { key: glowKey, rows: count.shown("g") } : null;
  const active: Axis | null = phase === "cut1" ? "row" : phase === "cut2" ? "col" : null;

  return (
    <>
      <Scene>
        {phase === "intro" ? (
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
              onBedClick={phase === "count" ? tap : undefined}
              onStray={stray}
              guide={phase === "cut1" || phase === "try" || phase === "cut2"}
              demo={phase === "cut1" ? demoGap : null}
              locked={demoRun}
            />
            <Side>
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
                counter={phase === "count" ? lit : undefined}
              />
            </Side>
          </div>
        )}
      </Scene>
      <Actions>
        {phase === "intro" && (
          <StartButton
            onClick={() => {
              sfx.meow();
              s.go("count");
            }}
          />
        )}
        {phase === "count" && (
          <>
            <Hint line={T.doCount} />
            <BigButton tone="sun" quiet onClick={tap} disabled={joined}>
              <Txt line={T.countBtn} />
            </BigButton>
          </>
        )}
        {phase === "cut1" && (
          <>
            {/* After a free try the Hint is shown, not spoken: the queued line is the last she hears. */}
            {!demoRun && <Hint line={toCut ? T.doCutTen : T.hintWatch} silent={freeTried && !seen} />}
            {/* Yellow: T.helpShow names "ein gelber Knopf". The hand never rings it; it shows the spool and the rail. */}
            <BigButton tone="sun" quiet onClick={showCut} disabled={demoRun}>
              <Txt line={T.showBtn} />
            </BigButton>
          </>
        )}
        {phase === "cut2" && <Hint line={T.doCutCol} />}
        {ask && <Hint line={asking ? T.doPick : T.doTotal} />}
        {ask && <Choices ask={ask} values={values} onPick={pick} />}
        {phase === "claim" && (
          <>
            <Hint line={T.doDecide} />
            <SameOrDifferent onPick={decide} />
          </>
        )}
        {phase === "why" && <Hint line={T.doWhy} />}
        {phase === "why" && (
          <WhyChooser
            key={s.visit}
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
            prompt={null}
            right="a"
          />
        )}
        {phase === "idea" && (
          <>
            <Hint line={T.doNext} />
            <BigButton tone="sun" quiet onClick={() => s.go("example")}>
              <Txt line={T.moreBtn} />
            </BigButton>
            <PractiseButton onClick={() => s.go("practice")} />
          </>
        )}
      </Actions>
      {style}
    </>
  );
}
