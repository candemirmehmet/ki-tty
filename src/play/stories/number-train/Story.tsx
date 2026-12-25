// P03 Der Zahlenzug im Tunnel: she finds the jump between neighbours, checks it on every pair, fills wagons under
// snow, catches KI-tty's "20 times the jump" on wagon 2 and finds wagon 20 as the start plus 19 jumps. Every step part
// mounts fresh per visit (key s.visit) and builds its board in its own state, as if the steps before it were done.
import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  Actions,
  BigButton,
  Hint,
  JudgeButtons,
  KIT,
  NUMBERS,
  NumberChoices,
  PractiseButton,
  Scene,
  StartButton,
  Txt,
  WhyChooser,
  answerOptions,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useSteps,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, StepDef } from "../../kit/index.ts";
import { MAIN, wagonAt } from "./draws.ts";
import { JumpStrip } from "./Strip.tsx";
import { LOOK, Train, arcLabel } from "./Train.tsx";
import type { Arc } from "./Train.tsx";
import { PracticeView } from "./Practice.tsx";
import { T } from "./text.ts";

type Step = "intro" | "jumps" | "snow" | "claim" | "tunnel" | "why" | "idea" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro.line, mood: "curious", help: T.intro.help },
  { id: "jumps", kind: "show", help: T.jumps.askHelp },
  { id: "snow", kind: "examples", line: T.snow.one, help: T.snow.help },
  { id: "claim", kind: "decide", line: T.claim.line, mood: "proud", help: T.claim.help },
  { id: "tunnel", kind: "show", line: T.tunnel.count, help: T.tunnel.countHelp },
  { id: "why", kind: "why", help: T.why.help },
  { id: "idea", kind: "show", mood: "proud", help: T.idea.help },
  { id: "practice", kind: "practice", help: T.practice.farHelp },
];

/** The whole roll-out, whatever the far wagon: slow enough to watch and to leave with "Nochmal". */
export const ROLL_MS = 2400;

const main = (k: number) => wagonAt(MAIN.a, MAIN.d, k);
const plus5: Arc = { label: arcLabel(5) };
const arcsOf = (gaps: readonly number[], a: Arc): Map<number, Arc> => new Map(gaps.map((i) => [i, a]));

export function Look() {
  return (
    <style href="ki-tty-number-train" precedence="default">
      {LOOK}
    </style>
  );
}

/** Moves focus into `ref` (the first match of `sel`) when `key` changes and focus fell to the page. */
export function useFocusIn(ref: RefObject<HTMLElement | null>, sel: string, key: unknown): void {
  useLayoutEffect(() => {
    const a = document.activeElement;
    if (a && a !== document.body && a.isConnected) return;
    ref.current?.querySelector<HTMLElement>(sel)?.focus();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

function NextButton({ onClick }: { onClick: () => void }) {
  const { t } = useKitty();
  return (
    <BigButton guide onClick={onClick}>
      {t(KIT.next)} ▶
    </BigButton>
  );
}

/** The roll-out of a train to wagon `far`: `from` moves one wagon at a time under KI-tty's watch (calm: at once). */
export function useRollOut(): { from: number; running: boolean; run: (to: number, then?: () => void) => void } {
  const k = useKitty();
  const [from, setFrom] = useState(1);
  const [running, setRunning] = useState(false);
  useWatch(running);
  const run = (to: number, then?: () => void) => {
    if (k.calm || to <= 1) {
      setFrom(Math.max(1, to));
      then?.();
      return;
    }
    setRunning(true);
    const ms = Math.round(ROLL_MS / (to - 1));
    for (let f = 2; f <= to; f++) k.later((f - 2) * ms, () => setFrom(f));
    k.later((to - 1) * ms, () => {
      setRunning(false);
      then?.();
    });
  };
  return { from, running, run };
}

export function NumberTrainStory() {
  const k = useKitty();
  const sayIdea = () => k.say(T.idea.idea, { mood: "proud", then: () => k.say(T.idea.idea2, { then: () => k.say(T.idea.useful, { mood: "happy" }) }) });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      if (id === "jumps") k.say(T.jumps.watch, { then: () => k.say(T.jumps.ask) });
      if (id === "why") k.say(T.why.lead, { mood: "thinking", then: () => k.say(KIT.whyPrompt, { mood: "curious" }) });
      if (id === "idea") sayIdea();
    },
  });
  const next = () => s.next();
  const part = (() => {
    switch (s.step) {
      case "intro":
        return (
          <IntroPart
            key={s.visit}
            onStart={() => {
              sfx.meow();
              s.go("jumps");
            }}
          />
        );
      case "jumps":
        return <JumpsPart key={s.visit} onNext={next} />;
      case "snow":
        return <SnowPart key={s.visit} onNext={next} />;
      case "claim":
        return <ClaimPart key={s.visit} onNext={next} />;
      case "tunnel":
        return <TunnelPart key={s.visit} onNext={next} />;
      case "why":
        return (
          <WhyPart
            key={s.visit}
            onRight={() => {
              s.to("idea");
              k.say(T.why.right, { mood: "happy", then: sayIdea });
            }}
          />
        );
      case "idea":
        return <IdeaPart key={s.visit} onPractise={() => s.go("practice")} />;
      case "practice":
        return <PracticeView key={s.visit} onBack={() => s.go("idea")} />;
    }
  })();
  return (
    <>
      {part}
      <Look />
    </>
  );
}

function IntroPart({ onStart }: { onStart: () => void }) {
  return (
    <>
      <Scene>
        <div className="nt-stage number-train-intro">
          <Train num={main} tag={20} scope="nt-intro" />
        </div>
      </Scene>
      <Actions compact>
        <StartButton guide onClick={onStart} />
      </Actions>
    </>
  );
}

type JPhase = "ask" | "gaps" | "done";

function JumpsPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [phase, setPhase] = useState<JPhase>("ask");
  const [open, setOpen] = useState<readonly number[]>([3, 4, 5]);
  const [options] = useState(() => answerOptions(5, [6, 4], { key: "p03-jump1", min: 1, max: 9 }));
  const act = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useHelp(phase === "ask" ? null : phase === "gaps" ? T.jumps.gapHelp : null);
  useFocusIn(phase === "gaps" ? scene : act, phase === "gaps" ? ".nt-gap" : "button:not(.pl-hint)", phase);
  const pick = (n: number) => {
    k.cut();
    if (n !== 5) {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(T.jumps.gentle, { then: () => c.run("jump", 5, { speak: true }) });
      return;
    }
    c.clear();
    sfx.place();
    setPhase("gaps");
    k.say(T.jumps.right, { mood: "happy" });
  };
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    const rest = open.filter((x) => x !== i);
    setOpen(rest);
    if (rest.length === 0) {
      sfx.group();
      setPhase("done");
      k.say(T.jumps.see, { mood: "proud" });
    }
  };
  const drawn = phase === "ask" ? [1] : [1, 2, ...[3, 4, 5].filter((i) => !open.includes(i))];
  const arcs = arcsOf(drawn, plus5);
  if (phase === "ask" && c.shown("jump") > 0) arcs.set(2, { dashed: true, badge: c.shown("jump") });
  const hint: Bi = phase === "ask" ? T.any.pickHint : phase === "gaps" ? T.any.gapHint : T.any.next;
  return (
    <>
      <Scene>
        <div ref={scene} className="nt-stage number-train-jumps" data-phase={phase}>
          <Train
            num={main}
            tag={20}
            arcs={arcs}
            lupe={phase === "ask" ? [1, 2] : []}
            gaps={phase === "gaps" ? open : []}
            onGap={gap}
            guideGap={phase === "gaps"}
            sign={phase === "done" ? T.jumps.sign : null}
            scope="nt-main"
          />
          <Hint line={hint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {phase === "ask" && <NumberChoices options={options} onPick={pick} />}
          {phase === "done" && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

interface SnowTrain {
  readonly a: number;
  readonly d: number;
  readonly hidden: readonly number[];
}
const SNOW1: SnowTrain = { a: 5, d: 4, hidden: [4] };
const SNOW2: SnowTrain = { a: 4, d: 3, hidden: [3, 4] };

function SnowPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [part, setPart] = useState<1 | 2>(1);
  const [opts] = useState(() => ({
    1: [answerOptions(17, [18, 21], { key: "p03-snow1" })],
    2: [answerOptions(10, [11, 12], { key: "p03-snow2a" }), answerOptions(13, [12, 14], { key: "p03-snow2b" })],
  }));
  const [solved, setSolved] = useState(0);
  const [asking, setAsking] = useState(false);
  const [checked, setChecked] = useState<readonly number[]>([]);
  const [ring, setRing] = useState<number | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const act = useRef<HTMLDivElement>(null);
  const t = part === 1 ? SNOW1 : SNOW2;
  const done = solved >= t.hidden.length;
  const current = done ? null : t.hidden[solved];
  const num = (k: number) => wagonAt(t.a, t.d, k);
  const hidden = new Set(t.hidden.slice(solved));
  const visibleGaps = [1, 2, 3, 4, 5].filter((i) => !hidden.has(i) && !hidden.has(i + 1) && !checked.includes(i));
  useHelp(T.snow.help);
  useFocusIn(asking ? act : scene, asking ? "button" : ".nt-wagon-tap:not([aria-disabled='true'])", `${part}-${solved}-${asking}`);
  const tapWagon = () => {
    k.cut();
    setAsking(true);
    setRing(null);
  };
  const pick = (n: number) => {
    k.cut();
    if (current === null) return;
    if (n !== num(current)) {
      sfx.lookAgain();
      k.react("wrongPick");
      setRing(1);
      k.say(part === 1 ? T.snow.gentle1 : T.snow.gentle2);
      return;
    }
    sfx.place();
    setRing(null);
    setAsking(false);
    const s = solved + 1;
    setSolved(s);
    if (part === 1) k.say(T.snow.right1, { mood: "happy" });
    else if (s === 1) k.say(T.snow.twoNext);
    else {
      sfx.group();
      k.say(T.snow.see, { mood: "proud" });
    }
  };
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    setChecked([...checked, i]);
  };
  const toPart2 = () => {
    k.cut();
    setPart(2);
    setSolved(0);
    setAsking(false);
    setChecked([]);
    setRing(null);
    k.say(T.snow.two);
  };
  const arcs = new Map<number, Arc>(checked.map((i) => [i, { label: arcLabel(t.d) }]));
  if (ring === 1) arcs.set(1, { label: arcLabel(t.d), lit: true });
  if (part === 2) {
    const all = solved >= 2;
    for (const i of [2, 3, 4]) arcs.set(i, all ? { label: arcLabel(3), lit: true } : { dashed: true });
  }
  const hint: Bi = done ? T.any.next : asking ? T.any.pickHint : T.snow.tapHint;
  return (
    <>
      <Scene>
        <div ref={scene} className="nt-stage number-train-snow" data-part={part} data-phase={done ? "done" : asking ? "pick" : "tap"}>
          <Train
            num={num}
            hidden={hidden}
            arcs={arcs}
            wagons={current !== null && !asking ? [current] : []}
            live={new Set(current !== null ? [current] : [])}
            onWagon={tapWagon}
            guideWagon={current}
            rings={new Map(current !== null && !asking ? [[current, "on"]] : [])}
            gaps={asking ? visibleGaps : []}
            onGap={gap}
            scope={`nt-snow${part}`}
          />
          <Hint line={hint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {asking && current !== null && <NumberChoices key={`${part}-${solved}`} options={opts[part][solved]} onPick={pick} />}
          {done && <NextButton onClick={part === 1 ? toPart2 : onNext} />}
        </div>
      </Actions>
    </>
  );
}

type CPhase = "verdict" | "check" | "done";

function ClaimPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<CPhase>("verdict");
  const said = useRef<"yes" | "no">("yes");
  const scene = useRef<HTMLDivElement>(null);
  const act = useRef<HTMLDivElement>(null);
  useHelp(phase === "check" ? T.claim.tapHelp : null);
  useFocusIn(phase === "check" ? scene : act, phase === "check" ? ".nt-wagon-tap:not([aria-disabled='true'])" : "button:not(.pl-hint)", phase);
  const verdict = (id: "yes" | "no") => {
    k.cut();
    said.current = id;
    setPhase("check");
    k.say(id === "yes" ? T.claim.checkYes : T.claim.checkNo);
  };
  const tap = (n: number) => {
    k.cut();
    if (n !== 2) return;
    setPhase("done");
    k.react("tumble");
    k.say(T.claim.oops, {
      mood: "confused",
      then: () => k.say(said.current === "no" ? T.claim.youRight : T.claim.weBoth, { mood: "happy", then: () => k.say(T.claim.fix) }),
    });
  };
  const arcs = arcsOf([1, 2, 3, 4, 5], plus5);
  if (phase === "done") arcs.set(1, { label: arcLabel(5), lit: true });
  const hint: Bi = phase === "verdict" ? T.claim.hint : phase === "check" ? T.claim.tapHint : T.any.next;
  return (
    <>
      <Scene>
        <div ref={scene} className="nt-stage number-train-claim" data-phase={phase}>
          <Train
            num={main}
            tag={20}
            arcs={arcs}
            sign={T.jumps.sign}
            card={phase === "done" ? { at: 2, text: "2 × 5 = 10" } : null}
            rings={new Map(phase === "done" ? [[2, "strong"], [1, "on"]] : [])}
            wagons={phase === "check" ? [1, 2, 3, 4, 5, 6] : []}
            live={new Set([2])}
            onWagon={tap}
            guideWagon={phase === "check" ? 2 : null}
            scope="nt-main"
          />
          <Hint line={hint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {phase === "verdict" && (
            <JudgeButtons
              size="compact"
              choices={[
                { id: "yes", line: T.claim.yes },
                { id: "no", line: T.claim.no },
              ]}
              onPick={verdict}
            />
          )}
          {phase === "done" && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

type TPhase = "count" | "gaps" | "far" | "done";
const FAR_GENTLE: Readonly<Record<number, Bi>> = { 100: T.tunnel.gentle100, 95: T.tunnel.gentle95, 102: T.tunnel.gentle102, 92: T.tunnel.gentle92 };

function TunnelPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<TPhase>("count");
  const [counted, setCounted] = useState<readonly number[]>([]);
  const [ringFour, setRingFour] = useState(false);
  const [opts] = useState(() => ({
    gaps: answerOptions(19, [20, 18], { key: "p03-gaps" }),
    far: answerOptions(97, [100, 95, 102, 92], { count: 3, key: "p03-far", min: 80, max: 110 }),
  }));
  const roll = useRollOut();
  const scene = useRef<HTMLDivElement>(null);
  const act = useRef<HTMLDivElement>(null);
  useHelp(phase === "gaps" ? T.tunnel.gapsHelp : phase === "far" ? T.tunnel.farHelp : null);
  // Keyed on the roll-out too: Weiter appears only when the train is out, after the phase change.
  useFocusIn(phase === "count" ? scene : act, phase === "count" ? ".nt-gap" : "button:not(.pl-hint)", `${phase}-${roll.running}`);
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    const c = [...counted, i];
    setCounted(c);
    if (c.length < 3) {
      k.say(NUMBERS[`n${c.length}`]);
      return;
    }
    setPhase("gaps");
    k.say(NUMBERS.n3, { then: () => k.say(T.tunnel.three, { then: () => k.say(T.tunnel.gapsAsk) }) });
  };
  const pickGaps = (n: number) => {
    k.cut();
    if (n !== 19) {
      sfx.lookAgain();
      k.react("wrongPick");
      setRingFour(true);
      k.say(T.tunnel.gapsGentle);
      return;
    }
    sfx.place();
    setRingFour(false);
    setPhase("far");
    k.say(T.tunnel.gapsRight, { mood: "happy", then: () => k.say(T.tunnel.farAsk) });
  };
  const pickFar = (n: number) => {
    k.cut();
    if (n !== 97) {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(FAR_GENTLE[n] ?? T.tunnel.gentle100);
      return;
    }
    sfx.place();
    setPhase("done");
    k.react("cheer");
    k.say(T.tunnel.farRight, { mood: "happy", then: () => k.say(T.tunnel.see, { mood: "proud" }) });
    roll.run(15);
  };
  const arcs = new Map<number, Arc>(counted.map((i, j) => [i, { label: arcLabel(5), badge: j + 1, lit: ringFour }]));
  const rings = new Map<number, "on" | "strong">(ringFour ? [[1, "on"], [2, "on"], [3, "on"], [4, "on"]] : phase === "done" ? [[20, "strong"]] : []);
  const hint: Bi = phase === "count" ? T.any.gapHint : phase === "done" && !roll.running ? T.any.next : T.any.pickHint;
  return (
    <>
      <Scene>
        <div ref={scene} className="nt-stage number-train-tunnel" data-phase={phase} data-wagons={20}>
          <Train
            from={roll.from}
            num={main}
            tag={20}
            tagMark={phase === "done" ? "97" : "?"}
            arcs={arcs}
            rings={rings}
            gaps={phase === "count" ? [1, 2, 3].filter((i) => !counted.includes(i)) : []}
            onGap={gap}
            glowGaps
            guideGap={phase === "count"}
            scope="nt-tunnel"
          />
          {phase !== "count" && <JumpStrip n={20} draw numbers={new Map(phase === "done" ? [[1, 2], [20, 97]] : [[1, 2]])} lit={ringFour ? 3 : 0} rings={new Set(ringFour ? [1, 2, 3, 4] : [])} />}
          <Hint line={hint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {phase === "gaps" && <NumberChoices key="gaps" options={opts.gaps} onPick={pickGaps} />}
          {phase === "far" && <NumberChoices key="far" options={opts.far} onPick={pickFar} />}
          {phase === "done" && !roll.running && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

const WHY_NUMBERS = new Map([1, 2, 3, 4, 17, 18, 19, 20].map((k) => [k, main(k)]));

function WhyPart({ onRight }: { onRight: () => void }) {
  const k = useKitty();
  const why = (id: string) => {
    k.cut();
    if (id === "a") {
      k.react("cheer");
      onRight();
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(id === "b" ? T.why.gentleB : T.why.gentleC, { then: () => k.say(T.why.once) });
  };
  return (
    <>
      <Scene>
        <div className="nt-stage number-train-why">
          <JumpStrip n={20} numbers={WHY_NUMBERS} dots={[4, 17]} rings={new Set([1, 20])} />
          <JumpStrip n={20} numbers={new Map([[1, 2], [20, 97]])} />
          <Hint line={T.why.hint} />
        </div>
      </Scene>
      <Actions>
        <WhyChooser
          reasons={[
            { id: "a", text: T.why.a },
            { id: "b", text: T.why.b },
            { id: "c", text: T.why.c },
          ]}
          onPick={why}
          prompt={null}
          right="a"
        />
      </Actions>
    </>
  );
}

function IdeaPart({ onPractise }: { onPractise: () => void }) {
  return (
    <>
      <Scene>
        <div className="nt-stage number-train-idea">
          <JumpStrip n={20} numbers={new Map([[1, main(1)], [10, main(10)], [20, main(20)]])} lit={9} rings={new Set([10, 20])} />
          <div className="nt-idea-card">
            <Txt line={T.idea.card} />
          </div>
          <Hint line={T.idea.hint} />
        </div>
      </Scene>
      <Actions compact>
        <PractiseButton guide onClick={onPractise} />
      </Actions>
    </>
  );
}
