// P02 Omas Perlenarmband: she threads the bracelet, finds its core, stamps the cores to a far tag and checks KI-tty's
// even-number claim. Every step part mounts fresh per visit (key s.visit) and builds its board in its own state, as if
// the steps before it were done (resume and step dots).
import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  Actions,
  BigButton,
  Decision,
  Hint,
  JudgeButtons,
  KIT,
  Person,
  PractiseButton,
  Scene,
  StartButton,
  Txt,
  WhyChooser,
  sfx,
  useHelp,
  useKitty,
  useSteps,
} from "../../kit/index.ts";
import type { Bi, JudgeChoice, StepDef } from "../../kit/index.ts";
import { BeadSvg, StampSvg } from "./art.tsx";
import { KITTY, MAIN, beadAt } from "./draws.ts";
import type { Bead } from "./draws.ts";
import { LOOK, PLACES, Thread } from "./Board.tsx";
import { PracticeView } from "./Practice.tsx";
import { Strip } from "./Strip.tsx";
import { T, placeName } from "./text.ts";

type Step = "intro" | "thread" | "core" | "kitty" | "claim" | "why" | "idea" | "practice";

const STEPS: readonly StepDef<Step>[] = [
  { id: "intro", kind: "intro", line: T.intro.line, mood: "curious", help: T.intro.help },
  { id: "thread", kind: "show", line: T.thread.line, help: T.thread.help },
  { id: "core", kind: "show", line: T.core.ask, help: T.core.help },
  { id: "kitty", kind: "examples", line: T.kitty.line, mood: "happy", help: T.kitty.help },
  { id: "claim", kind: "decide", line: T.claim.line, mood: "proud", help: T.claim.help },
  { id: "why", kind: "why", help: T.why.help },
  { id: "idea", kind: "show", mood: "proud", help: T.idea.help },
  { id: "practice", kind: "practice", help: T.practice.help },
];

export function Look() {
  return (
    <style href="ki-tty-bead-chain" precedence="default">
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

/**
 * Bead pictures to pick one from, in the Scene under the strip: JudgeButtons, one tone. Shuffled per mount, or with
 * `kept` in the order of `beads` (practice: the draw places the right one, and a language switch remounts).
 * `picked` marks her pick while the choices stay on screen, `disabled` after it.
 */
export function BeadChoices({
  beads,
  onPick,
  kept = false,
  picked = null,
  disabled = false,
}: {
  beads: readonly Bead[];
  onPick: (b: Bead) => void;
  kept?: boolean;
  picked?: Bead | null;
  disabled?: boolean;
}) {
  // JudgeButtons takes 2 or 3 choices as a tuple; the draws never give more than 3.
  const choices = beads.map((b): JudgeChoice<Bead> => ({ id: b, line: T.bead[b], picture: <BeadSvg bead={b} size={48} /> })) as unknown as readonly [JudgeChoice<Bead>, JudgeChoice<Bead>];
  return (
    <div className="bc-choices" data-picked={picked === null ? undefined : beads.indexOf(picked)}>
      <JudgeButtons size="compact" choices={choices} onPick={onPick} disabled={disabled} order={kept ? beads.map((_, i) => i) : undefined} />
    </div>
  );
}

export function StampButton({ onClick, guide = false }: { onClick: () => void; guide?: boolean }) {
  return (
    <BigButton tone="sun" guide={guide} onClick={onClick}>
      <StampSvg /> <Txt line={T.any.stampBtn} />
    </BigButton>
  );
}

function NextButton({ onClick }: { onClick: () => void }) {
  const { t } = useKitty();
  return (
    <BigButton guide onClick={onClick}>
      {t(KIT.next)} ▶
    </BigButton>
  );
}

const main = (n: number) => beadAt(MAIN, n);
const CORE_PLACES = Array.from({ length: PLACES }, (_, i) => i + 1);
const upTo = (k: number) => (n: number) => (n <= k ? main(n) : null);

export function BeadChainStory() {
  const k = useKitty();
  // The long bar is scenery that idea2 explains, so it shows with that line. Its room is kept, so a lost `then`
  // only leaves it hidden and never blocks the step.
  const [long, setLong] = useState(false);
  const sayIdea = () =>
    k.say(T.idea.idea, {
      mood: "proud",
      then: () => {
        setLong(true);
        k.say(T.idea.idea2, { then: () => k.say(T.idea.useful, { mood: "happy" }) });
      },
    });
  const s = useSteps(STEPS, {
    onEnter: (id) => {
      k.setHat(null);
      setLong(false);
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
              s.go("thread");
            }}
          />
        );
      case "thread":
        return <ThreadPart key={s.visit} onNext={next} />;
      case "core":
        return <CorePart key={s.visit} onNext={next} />;
      case "kitty":
        return <KittyPart key={s.visit} onNext={next} />;
      case "claim":
        return <ClaimPart key={s.visit} onNext={next} />;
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
        return <IdeaPart key={s.visit} long={long} onPractise={() => s.go("practice")} />;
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

function Oma() {
  return <Person who="babaanne" size={96} />;
}

function IntroPart({ onStart }: { onStart: () => void }) {
  return (
    <>
      <Scene>
        <div className="bc-stage bead-chain-intro">
          <div className="bc-top">
            <Oma />
          </div>
          <Thread from={1} bead={upTo(6)} len={3} frames={0} label={T.board.label} scope="bc-main" />
        </div>
      </Scene>
      <Actions compact>
        <StartButton guide onClick={onStart} />
      </Actions>
    </>
  );
}

function ThreadPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [filled, setFilled] = useState(6);
  const [rings, setRings] = useState<ReadonlyMap<number, "on" | "strong">>(new Map());
  const act = useRef<HTMLDivElement>(null);
  const done = filled >= PLACES;
  useFocusIn(act, "button", done);
  const tap = (b: Bead) => {
    k.cut();
    if (done) return;
    setRings(new Map());
    if (b !== main(filled + 1)) {
      sfx.lookAgain();
      k.react("wrongPick");
      k.say(T.thread.gentle);
      if (k.calm) setRings(new Map([[1, "on"], [2, "on"], [3, "on"]]));
      else [1, 2, 3].forEach((n, i) => k.later(i * 350, () => setRings((r) => new Map(r).set(n, "on"))));
      return;
    }
    sfx.place();
    setFilled(filled + 1);
    if (filled + 1 === PLACES) {
      sfx.group();
      k.say(T.thread.done, { mood: "happy" });
    }
  };
  return (
    <>
      <Scene>
        <div className="bc-stage bead-chain-thread" data-places={filled}>
          <div className="bc-top">
            <Oma />
          </div>
          <Thread from={1} bead={upTo(filled)} len={3} frames={0} glow={done ? null : filled + 1} rings={rings} label={T.board.label} scope="bc-main" />
          {!done && (
            <Decision className="pl-decision bc-choices bc-tray">
              {(["blau", "gelb", "rot"] as const).map((b) => (
                <BigButton key={b} tone="plain" label={T.bead[b]} focusLine={T.bead[b]} onClick={() => tap(b)}>
                  <BeadSvg bead={b} size={48} />
                </BigButton>
              ))}
            </Decision>
          )}
          <Hint line={done ? T.any.next : T.thread.hint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {done && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

function CorePart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [found, setFound] = useState(false);
  const [frames, setFrames] = useState(0);
  const act = useRef<HTMLDivElement>(null);
  const done = frames >= 4;
  useHelp(found && !done ? T.core.stampHelp : null);
  useFocusIn(act, "button:not(.pl-hint)", `${found}-${done}`);
  const tapBead = (n: number) => {
    k.cut();
    if (n === 4) {
      sfx.place();
      setFound(true);
      // KI-tty frames the first core herself; she stamps the rest.
      setFrames(1);
      k.say(T.core.found, { mood: "happy", then: () => k.say(T.core.stamp) });
      return;
    }
    sfx.lookAgain();
    k.react("wrongPick");
    k.say(n === 1 ? T.core.hint : main(n) === "blau" ? T.core.gentleFar : T.core.gentleColour);
  };
  const stamp = () => {
    k.cut();
    sfx.place();
    const f = frames + 1;
    setFrames(f);
    if (f === 4) {
      sfx.group();
      k.say(T.core.see, { mood: "proud" });
    }
  };
  return (
    <>
      <Scene>
        <div className="bc-stage bead-chain-core" data-blocks={frames}>
          <div className="bc-top">{done && <CoreSign core={MAIN} />}</div>
          <Thread
            from={1}
            bead={main}
            len={3}
            frames={frames}
            lupe={found ? 4 : 1}
            label={T.board.label}
            scope="bc-main"
            taps={
              found
                ? undefined
                : { places: CORE_PLACES, onTap: tapBead, label: (n) => placeName(n, main(n)), decision: "pl-decision bc-taps" }
            }
          />
          <Strip core={MAIN} blocks={frames} />
          <Hint line={!found ? T.core.hint : done ? T.any.next : T.any.stampHint} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {found && !done && <StampButton guide onClick={stamp} />}
          {done && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

function CoreSign({ core }: { core: readonly Bead[] }) {
  return (
    <span className="bc-sign">
      <Txt line={T.core.sign} />
      {core.map((b, i) => (
        <BeadSvg key={i} bead={b} size={28} />
      ))}
    </span>
  );
}

type KPhase = "stamp" | "pick" | "done";

function KittyPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [frames, setFrames] = useState(0);
  const [phase, setPhase] = useState<KPhase>("stamp");
  const [ring, setRing] = useState<readonly number[]>([]);
  const [even, setEven] = useState(0);
  const act = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useFocusIn(phase === "pick" ? scene : act, "button:not(.pl-hint)", phase);
  const out = phase === "done";
  const stamp = () => {
    k.cut();
    sfx.place();
    const f = frames + 1;
    setFrames(f);
    if (f === 5) {
      setPhase("pick");
      setRing([10]);
      k.say(T.kitty.atTag);
    }
  };
  const pick = (b: Bead) => {
    k.cut();
    if (b !== "blau") {
      sfx.lookAgain();
      k.react("wrongPick");
      setRing([9, 10]);
      k.say(T.kitty.gentle);
      return;
    }
    setPhase("done");
    k.react("cheer");
    k.say(T.kitty.right, {
      mood: "happy",
      then: () => {
        // The even beads ring one after the other while KI-tty names them (calm: together).
        if (k.calm) setEven(5);
        else for (let i = 1; i <= 5; i++) k.later(i * 300, () => setEven(i));
        k.say(T.kitty.even, { mood: "proud" });
      },
    });
  };
  const rings = new Map<number, "on" | "strong">(out ? [[10, "strong"], ...[2, 4, 6, 8, 10].slice(0, even).map((n): [number, "on" | "strong"] => [n, n === 10 ? "strong" : "on"])] : []);
  return (
    <>
      <Scene>
        <div ref={scene} className="bc-stage bead-chain-kitty" data-blocks={frames}>
          <Thread
            from={out ? 2 : 1}
            bead={(n) => (out || n <= 6 ? beadAt(KITTY, n) : null)}
            len={2}
            frames={frames}
            tag={10}
            rings={rings}
            label={T.board.kittyLabel}
            scope="bc-kitty"
            fly={out ? { key: "out", order: [], stagger: 0 } : null}
          />
          <Strip core={KITTY} blocks={frames} tag={10} ring={ring} />
          {phase === "pick" && <BeadChoices beads={["gelb", "blau"]} onPick={pick} />}
          <Hint line={phase === "stamp" ? T.any.stampHint : phase === "pick" ? T.any.pickHint : T.any.next} />
        </div>
      </Scene>
      <Actions compact>
        <div ref={act} style={{ display: "contents" }}>
          {phase === "stamp" && <StampButton guide onClick={stamp} />}
          {phase === "done" && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

type CPhase = "verdict" | "stamp" | "pick" | "done";

function ClaimPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<CPhase>("verdict");
  const [said, setSaid] = useState<"yes" | "no" | null>(null);
  const [frames, setFrames] = useState(0);
  const [ring, setRing] = useState<readonly number[]>([]);
  const act = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  useHelp(phase === "verdict" ? null : T.claim.stampHelp);
  useFocusIn(phase === "pick" ? scene : act, "button:not(.pl-hint)", phase);
  const out = phase === "done";
  const verdict = (id: "yes" | "no") => {
    k.cut();
    setSaid(id);
    setPhase("stamp");
    k.say(id === "yes" ? T.claim.checkYes : T.claim.checkNo);
  };
  const stamp = () => {
    k.cut();
    sfx.place();
    const f = frames + 1;
    setFrames(f);
    if (f === 7) {
      setPhase("pick");
      setRing([20]);
      k.say(T.claim.inFrame);
    }
  };
  const pick = (b: Bead) => {
    k.cut();
    if (b !== "gelb") {
      sfx.lookAgain();
      k.react("wrongPick");
      setRing([20]);
      k.say(T.claim.gentle);
      return;
    }
    setPhase("done");
    setRing([2, 20]);
    k.react("tumble");
    k.say(T.claim.oops, {
      mood: "confused",
      then: () => k.say(said === "no" ? T.claim.youRight : T.claim.weBoth, { mood: "happy", then: () => k.say(T.claim.fix) }),
    });
  };
  const hint: Bi = phase === "verdict" ? T.claim.hint : phase === "stamp" ? T.any.stampHint : phase === "pick" ? T.any.pickHint : T.any.next;
  return (
    <>
      <Scene>
        <div ref={scene} className="bc-stage bead-chain-claim" data-blocks={frames}>
          <div className="bc-top">
            <Oma />
          </div>
          <Thread
            from={out ? 12 : 1}
            bead={main}
            len={3}
            frames={frames}
            tag={20}
            rings={new Map(out ? [[20, "strong"]] : [])}
            label={T.board.label}
            scope="bc-claim"
            fly={out ? { key: "out", order: [], stagger: 0 } : null}
          />
          <Strip core={MAIN} blocks={frames} tag={20} ring={ring} />
          {phase === "pick" && <BeadChoices beads={["blau", "gelb", "rot"]} onPick={pick} />}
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
          {phase === "stamp" && <StampButton guide onClick={stamp} />}
          {phase === "done" && <NextButton onClick={onNext} />}
        </div>
      </Actions>
    </>
  );
}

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
        <div className="bc-stage bead-chain-why">
          <Thread
            from={1}
            places={20}
            basket={false}
            maxPitch={30}
            bead={main}
            len={3}
            frames={7}
            rings={new Map([[2, "strong"], [20, "strong"]])}
            label={T.board.label}
            scope="bc-why"
          />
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

function IdeaPart({ long, onPractise }: { long: boolean; onPractise: () => void }) {
  return (
    <>
      <Scene>
        <div className="bc-stage bead-chain-idea">
          <div className="bc-top">
            <CoreSign core={MAIN} />
          </div>
          <Thread from={1} bead={main} len={3} frames={4} label={T.board.label} scope="bc-idea" />
          <Strip core={MAIN} blocks={7} long longShown={long} />
          <div className="bc-card">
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
