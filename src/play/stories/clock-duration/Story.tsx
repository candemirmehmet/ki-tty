import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  ClockFace,
  KIT,
  Person,
  PracticeBar,
  PractiseButton,
  Scene,
  TitleCard,
  Txt,
  WhyChooser,
  sfx,
  useKitty,
  usePractice,
  useSteps,
} from "../../kit/index.ts";
import type { Band, Practice, StepDef } from "../../kit/index.ts";
import { CORAL, CakeSvg, ClockDurationIcon, TEAL, TrainSvg, UsePic, VIOLET } from "./art.tsx";
import { BakeStep } from "./bake.tsx";
import { ARRIVE, ClaimStep, DEPART, OpaStation } from "./claim.tsx";
import { EXAMPLES, ExampleScene } from "./examples.tsx";
import { ClockDurationStyle, HintTap, SumStrip, TimeLine, lineScale } from "./parts.tsx";
import { PracticeRound, SETTINGS, SPEC, buildRound, newSlotCycle } from "./practice.tsx";
import type { K, RoundMeta, Slot } from "./practice.tsx";
import { SplitStep, TRIP_SUM, tripFlags, tripSegs } from "./split.tsx";
import { T, digital, durShort } from "./text.ts";

/** intro, the slow way (bake), KI-tty's claim, the trick found piece by piece (split), WHY, the idea, examples, practice. */
type Step = "intro" | "bake" | "claim" | "split" | "why" | "idea" | "examples" | "practice";
const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", line: T.intro, mood: "curious", help: T.helpIntro },
  { id: "bake", line: T.bakeNames }, // the phases bring their own help
  { id: "claim", mood: "proud" }, // onEnter: the claim and the test
  { id: "split", line: T.splitFind },
  { id: "why", line: T.whyAsk, help: T.helpWhy },
  { id: "idea", mood: "proud", help: T.helpIdea }, // onEnter: the idea and its use
  { id: "examples" }, // each example says its own line and help
  { id: "practice" }, // each round says its own line and help
];

const H1 = 900;
const H2 = 960;
const END = 1000;

export function ClockDurationStory() {
  const k = useKitty();
  const practice = usePractice(SPEC);
  const [exIdx, setExIdx] = useState(0);
  const exStart = useRef(0);
  const lastEx = useRef(EXAMPLES.length - 1);
  const from = useRef<"idea" | "examples">("examples");
  const nextFrom = useRef<"idea" | "examples" | null>(null);
  const [doneRound, setDoneRound] = useState(-1);
  // Per practice visit: the settings rotate, the right answer's slot cycles, the first steep round asks "how long".
  const turns = useRef({ n: 0, cycle: newSlotCycle(), steepSeen: false });
  const meta = useRef<RoundMeta>({ setting: "train", slot: "middle", cycle: ["middle"], forceAsk0: false });

  const startRound = (band?: Band) => {
    const b = band ?? practice.band;
    const t = turns.current;
    const list = SETTINGS[b];
    const forceAsk0 = b === "steep" && !t.steepSeen;
    if (b === "steep") t.steepSeen = true;
    // A fresh order every third round keeps the slots balanced without a pattern she can learn; the new
    // order never starts where the last one ended, so the slot never repeats across the seam.
    if (t.n > 0 && t.n % 3 === 0) {
      const last = t.cycle[t.cycle.length - 1];
      let c = newSlotCycle();
      while (c[0] === last) c = newSlotCycle();
      t.cycle = c;
    }
    const slot: Slot = t.cycle[t.n % t.cycle.length];
    meta.current = { setting: list[t.n % list.length], slot, cycle: t.cycle, forceAsk0 };
    t.n += 1;
    practice.next(band);
  };

  const s = useSteps(STEPS, {
    onEnter: (id) => {
      if (id === "claim") {
        k.say(T.claim, { mood: "proud" });
        k.say(T.claimTest, { queue: true });
      }
      if (id === "idea") {
        k.say(T.idea, { mood: "proud" });
        k.say(T.ideaUse, { queue: true });
      }
      if (id === "examples") {
        const i = exStart.current;
        exStart.current = 0;
        setExIdx(i);
        k.say(EXAMPLES[i].line, { mood: "curious" });
      }
      if (id === "practice") {
        from.current = nextFrom.current ?? "examples";
        if (nextFrom.current === null) lastEx.current = EXAMPLES.length - 1;
        nextFrom.current = null;
        turns.current = { n: 0, cycle: newSlotCycle(), steepSeen: false };
        setDoneRound(-1);
        startRound("normal");
      }
    },
  });
  const step = s.step;

  const openExample = (i: number) => {
    if (step === "examples") {
      k.cut();
      setExIdx(i);
      k.say(EXAMPLES[i].line, { mood: "curious" });
    } else {
      exStart.current = i;
      s.go("examples");
    }
  };
  const toPractice = () => {
    nextFrom.current = step === "examples" ? "examples" : "idea";
    lastEx.current = exIdx;
    s.go("practice");
  };
  const newRound: Practice<K> = {
    ...practice,
    next: (band) => {
      k.cut();
      startRound(band);
    },
  };

  if (step === "bake") return <BakeStep key={s.visit} onNext={() => s.go("claim")} />;
  if (step === "claim") return <ClaimStep key={s.visit} onNext={() => s.go("split")} />;
  if (step === "split") return <SplitStep key={s.visit} onNext={() => s.go("why")} />;
  if (step === "why") return <WhyStep key={s.visit} onNext={() => s.go("idea")} />;

  if (step === "examples")
    return (
      <ExampleScene
        key={`${s.visit}:${exIdx}`}
        idx={exIdx}
        onBack={() => (exIdx === 0 ? s.go("idea") : openExample(exIdx - 1))}
        onMore={exIdx < EXAMPLES.length - 1 ? () => openExample(exIdx + 1) : null}
        onPractise={toPractice}
      />
    );

  if (step === "practice") {
    const round = practice.round;
    const bar = (
      <Actions compact>
        <PracticeBar
          practice={newRound}
          guide={doneRound === round}
          back={{ label: KIT.back, onClick: () => (from.current === "idea" ? s.go("idea") : openExample(lastEx.current)) }}
        />
      </Actions>
    );
    if (!practice.nums)
      return (
        <>
          <Scene>{null}</Scene>
          {bar}
        </>
      );
    return (
      <PracticeRoundHost key={round} roundKey={round} nums={practice.nums} meta={meta.current} band={practice.band} onDone={() => setDoneRound(round)} actions={bar} />
    );
  }

  if (step === "idea")
    return (
      <>
        <Scene>
          <IdeaBoard />
        </Scene>
        <Actions compact>
          <div className="cd-row">
            <BigButton tone="sun" quiet guide onClick={() => {
                sfx.page();
                openExample(0);
              }}
            >
              <Txt line={T.btnExamples} /> ▶
            </BigButton>
            <PractiseButton onClick={toPractice} />
          </div>
        </Actions>
      </>
    );

  return (
    <>
      <Scene>
        <TitleCard title={T.title}>
          <span className="cd-intro-pic">
            <Person who="babaanne" size={80} />
            <CakeSvg size={44} />
          </span>
          <ClockDurationIcon size={180} />
          <span className="cd-intro-pic">
            <TrainSvg w={112} />
            <Person who="dede" size={80} />
          </span>
        </TitleCard>
        <ClockDurationStyle />
      </Scene>
      <Actions compact>
        <BigButton
          quiet
          guide
          onClick={() => {
            sfx.meow();
            s.go("bake");
          }}
        >
          {k.t(KIT.start)} ▶
        </BigButton>
      </Actions>
    </>
  );
}

/** The round is built once, at mount, from the draw and what Story decided for it. */
function PracticeRoundHost({ roundKey, nums, meta, band, onDone, actions }: { roundKey: number; nums: NonNullable<Practice<K>["nums"]>; meta: RoundMeta; band: Band; onDone: () => void; actions: ReactNode }) {
  const [r] = useState(() => buildRound(nums, meta));
  return <PracticeRound r={r} roundKey={roundKey} setting={meta.setting} band={band} onDone={onDone} actions={actions} />;
}

/** WHY: three mini clocks over the three parts on the rails, the reason cards below. */
function WhyStep({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [right, setRight] = useState(false);
  const [showB, setShowB] = useState(false);
  const x = lineScale(DEPART, END, [DEPART + 60, H1, H2, ARRIVE], 620, 56);
  const mini = [
    { id: "m1", at: (DEPART + H1) / 2, value: H1, from: DEPART, to: H1, color: CORAL },
    { id: "m2", at: (H1 + H2) / 2, value: H2, from: H1, to: H2, color: TEAL },
    { id: "m3", at: (H2 + ARRIVE) / 2, value: ARRIVE, from: H2, to: ARRIVE, color: VIOLET },
  ];
  const pick = (id: string) => {
    k.cut();
    setShowB(id === "b");
    if (id === "a") {
      sfx.group();
      setRight(true);
      k.say(T.whyRight, { mood: "happy" });
    } else k.say(id === "b" ? T.whyGentleB : T.whyGentleC, { mood: "thinking" });
  };
  return (
    <>
      <Scene>
        <div className="cd-why">
          <div className="cd-why-top">
            {mini.map((m, i) => (
              <div key={m.id} className="cd-why-mini" style={{ left: 14 + x(m.at) - 60 }}>
                <ClockFace
                  size={120}
                  value={m.value}
                  labels={{ face: T.ariaClock }}
                  slices={[
                    { id: "p", from: m.from, to: m.to, color: m.color, opacity: 0.6 },
                    ...(i === 0 && showB ? [{ id: "b", from: 890, to: H1, color: CORAL, look: "dashed" as const, outline: "gold" as const, badge: k.t(durShort(10)) }] : []),
                  ]}
                  ghosts={i === 0 && showB ? [{ id: "g", value: 890, hand: "long", chip: digital(890) }] : []}
                />
              </div>
            ))}
          </div>
          <TimeLine from={DEPART} to={END} marks={[DEPART + 60, H1, H2, ARRIVE]} look="rails" flags={[...tripFlags(true, false), { id: "opa", at: ARRIVE, label: k.t(T.stationOpa), icon: <OpaStation /> }]} segs={tripSegs(3, null, true)} compact />
          <div className="cd-why-cards">
            <WhyChooser
              prompt={null}
              reasons={[
                { id: "a", text: T.whyA },
                { id: "b", text: T.whyB },
                { id: "c", text: T.whyC },
              ]}
              onPick={pick}
            />
          </div>
        </div>
        <ClockDurationStyle />
      </Scene>
      <Actions compact>
        {right ? (
          <BigButton
            guide
            onClick={() => {
              k.cut();
              onNext();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        ) : (
          <HintTap line={T.hintWhy} guide />
        )}
      </Actions>
    </>
  );
}

/** The idea: three panels (to the full hour, whole hours, the rest), the sum, and what it is good for. */
function IdeaBoard() {
  const { lang } = useKitty();
  const panels = [
    { id: "i1", value: H1, from: DEPART, to: H1, color: CORAL, cap: T.ideaCap1, arrow: false },
    { id: "i2", value: H2, from: H1, to: H2, color: TEAL, cap: T.ideaCap2, arrow: true },
    { id: "i3", value: ARRIVE, from: H2, to: ARRIVE, color: VIOLET, cap: T.ideaCap3, arrow: false },
  ];
  const uses = [
    { kind: "train", cap: T.useTrain },
    { kind: "oven", cap: T.useCake },
    { kind: "film", cap: T.useFilm },
    { kind: "school", cap: T.useSchool },
  ] as const;
  return (
    <div className="cd-idea">
      <div className="cd-idea-panels">
        {panels.map((p, i) => (
          <div key={p.id} style={{ display: "contents" }}>
            {i > 0 && <span className="cd-idea-plus">+</span>}
            <div className="cd-idea-panel">
              <ClockFace size={128} margin={28} value={p.value} labels={{ face: p.cap }} arrow={p.arrow ? "cw" : null} slices={[{ id: "p", from: p.from, to: p.to, color: p.color, opacity: 0.6 }]} />
              <span className="cd-idea-cap">{p.cap[lang]}</span>
              <span className="cd-idea-bar" style={{ background: p.color }} />
            </div>
          </div>
        ))}
      </div>
      <SumStrip parts={[TRIP_SUM[0], TRIP_SUM[2], TRIP_SUM[1]]} total={ARRIVE - DEPART} />
      <div className="cd-idea-uses">
        {uses.map((u) => (
          <span key={u.kind} className="cd-idea-use">
            <UsePic kind={u.kind} />
            {u.cap[lang]}
          </span>
        ))}
      </div>
      <HintTap line={T.hintIdea} />
      <ClockDurationStyle />
    </div>
  );
}
