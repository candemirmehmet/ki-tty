// Practice: which bead is at the tag (normal, steep A), where two bracelets are blue together (steep B), and KI-tty's
// end-digit claim (steep C). The view owns the round: a language switch keeps it as it is (only the text follows), and a
// band switch starts with the claim. Decisions sit in the Scene; Actions holds the back arrow and the optional stamp, then
// the PracticeBar from her answer on, so "Nochmal" also leaves a running show.
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  Actions,
  BackArrow,
  FLY_MS,
  Hint,
  JudgeButtons,
  KIT,
  NumberChoices,
  PracticeBar,
  Scene,
  celebrate,
  must,
  sfx,
  useFocusRecovery,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { CLAIM_VARIANTS, beadAt, bothRight, firstRound, nextRound } from "./draws.ts";
import type { Bead, BothRound, EndRound, PickRound, Round } from "./draws.ts";
import { PLACES, Thread } from "./Board.tsx";
import { BeadChoices, StampButton } from "./Story.tsx";
import { Strip } from "./Strip.tsx";
import { T } from "./text.ts";
import { endHelp } from "./help.ts";
import type { EndPhase } from "./help.ts";

/** One block of the auto-stamp; slow enough to watch, and to catch with "Nochmal". */
const STAMP_MS = 200;
/** The thread pulling out (the board's flight), before KI-tty speaks over it. */
const PULL_MS = FLY_MS;
/** Steep B always shows places 1 to 18, so the screen does not tell the pair apart. */
const BOTH_PLACES = 18;

export function PracticeView({ onBack }: { onBack: () => void }) {
  const k = useKitty();
  const [st, setSt] = useState(() => ({ round: firstRound() as Round, n: 0, first: true, done: false }));
  const practice: Practice<"far"> = {
    nums: null,
    band: st.round.band,
    round: st.n,
    next: (band) => {
      k.cut();
      setSt((p) => {
        const b = band ?? p.round.band;
        return { round: nextRound(p.round, b, b !== p.round.band), n: p.n + 1, first: false, done: false };
      });
    },
  };
  const props: RoundProps = {
    practice,
    back: { label: KIT.back, onClick: onBack },
    first: st.first,
    onDone: () => setSt((p) => ({ ...p, done: true })),
  };
  const r = st.round;
  return r.kind === "both" ? (
    <BothView key={st.n} round={r} {...props} />
  ) : r.kind === "end" ? (
    <EndView key={st.n} round={r} {...props} />
  ) : (
    <PickView key={st.n} round={r} {...props} />
  );
}

interface RoundProps {
  readonly practice: Practice<"far">;
  readonly back: { readonly label: Bi; readonly onClick: () => void };
  readonly first: boolean;
  readonly onDone: () => void;
}

/** Stamps frames from `from` to `to` one by one under KI-tty's watch (calm: at once), then `then`. */
function useAutoStamp(setFrames: (f: number) => void): { running: boolean; run: (from: number, to: number, then: () => void) => void } {
  const k = useKitty();
  const [running, setRunning] = useState(false);
  useWatch(running);
  const run = (from: number, to: number, then: () => void) => {
    const end = () => {
      setRunning(false);
      then();
    };
    if (k.calm || from >= to) {
      setFrames(Math.max(from, to));
      end();
      return;
    }
    setRunning(true);
    for (let f = from + 1; f <= to; f++) {
      k.later((f - from - 1) * STAMP_MS, () => {
        sfx.place();
        setFrames(f);
      });
    }
    k.later((to - from) * STAMP_MS + 150, end);
  };
  return { running, run };
}

function Bar({ practice, back, done, bar }: { practice: Practice<"far">; back: RoundProps["back"]; done: boolean; bar: RefObject<HTMLDivElement | null> }) {
  return (
    <Actions compact>
      <div ref={bar} style={{ display: "contents" }}>
        <PracticeBar practice={practice} back={back} guide={done} />
      </div>
    </Actions>
  );
}

type PickPhase = "pick" | "show" | "done";

function PickView({ round, practice, back, first, onDone }: RoundProps & { round: PickRound }) {
  const k = useKitty();
  const { core, far } = round;
  const L = core.length;
  const need = Math.ceil(far / L);
  const [frames, setFrames] = useState(0);
  const [phase, setPhase] = useState<PickPhase>("pick");
  const [picked, setPicked] = useState<Bead | null>(null);
  const [out, setOut] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const auto = useAutoStamp(setFrames);
  useHelp(T.practice.help);
  useFocusRecovery(phase === "pick" ? scene : bar, phase === "pick" ? ".pl-decision button" : ".pl-practice .pl-big", phase);
  useEffect(() => {
    if (round.claim) k.say(T.practice.ask, { mood: "curious", then: () => k.say(T.practice.kittyGuess[round.claim!.guess], { mood: "proud" }) });
    else if (first) k.say(T.practice.scene, { mood: "curious", then: () => k.say(T.practice.ask) });
    else k.say(T.practice.ask, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opener, once per round
  const stamp = () => {
    k.cut();
    sfx.place();
    setFrames(Math.min(need, frames + 1));
  };
  const pick = (b: Bead) => {
    k.cut();
    const right = b === beadAt(core, far);
    if (!right) k.react("wrongPick");
    setPicked(b);
    setPhase("show");
    auto.run(frames, need, () => {
      setOut(true);
      k.later(k.calm ? 0 : PULL_MS, () => {
        if (right) celebrate(k, "task");
        const after = () => k.say(T.practice.next, { then: () => {} });
        const verdict = () => {
          setPhase("done");
          onDone();
          // The pulled-out bead shows KI-tty's guess was wrong (B18): the tumble, with its own sound.
          if (round.claim && !round.claim.right) k.react("tumble");
          if (round.claim) k.say(round.claim.right ? T.practice.kittyGood : T.practice.kittyOops, { mood: round.claim.right ? "proud" : "confused", then: after });
          else after();
        };
        k.say(right ? T.practice.right : T.practice.look, { mood: right ? "happy" : "thinking", then: verdict });
      });
    });
  };
  const from = out ? Math.max(1, far - 8) : 1;
  const hint: Bi = T.any.pickHint;
  return (
    <>
      <Scene>
        <div
          ref={scene}
          className={`bc-stage bead-chain-round-${round.kind}`}
          data-places={PLACES}
          data-blocks={frames}
          data-phase={phase}
        >
          <Thread
            from={from}
            bead={(n) => (out || n <= round.shown ? beadAt(core, n) : null)}
            len={L}
            frames={frames}
            tag={far}
            rings={new Map(out ? [[far, "strong"]] : [])}
            label={T.board.label}
            scope={`bc-p${practice.round}`}
            fly={out ? { key: "out", order: [], stagger: 0 } : null}
          />
          <Strip core={core} blocks={frames} tag={far} ring={frames >= need ? [far] : []} />
          <BeadChoices beads={round.options} onPick={pick} kept picked={picked} disabled={phase !== "pick"} />
          {phase === "pick" && <Hint line={hint} />}
        </div>
      </Scene>
      {phase === "pick" ? (
        <Actions compact>
          <BackArrow label={back.label} onClick={back.onClick} />
          {/* The help line names the stamp first, so the hand goes there and not to the decision. */}
          {frames < need && <StampButton guide onClick={stamp} />}
        </Actions>
      ) : (
        <Bar practice={practice} back={back} done={phase === "done"} bar={bar} />
      )}
    </>
  );
}

function BothView({ round, practice, back, onDone }: RoundProps & { round: BothRound }) {
  const k = useKitty();
  const { l1, l2, cores, options } = round;
  const right = bothRight(l1, l2);
  const need = Math.ceil(BOTH_PLACES / Math.min(l1, l2));
  const [frames, setFrames] = useState(0);
  const [phase, setPhase] = useState<PickPhase>("pick");
  const [picked, setPicked] = useState<number | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const auto = useAutoStamp(setFrames);
  useHelp(T.steep.bothHelp);
  useFocusRecovery(phase === "pick" ? scene : bar, phase === "pick" ? ".pl-decision button" : ".pl-practice .pl-big", phase);
  useEffect(() => {
    k.say(T.steep.both, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opener, once per round
  const stamp = () => {
    k.cut();
    sfx.place();
    setFrames(Math.min(need, frames + 1));
  };
  const pick = (n: number) => {
    k.cut();
    setPicked(n);
    const ok = n === right;
    if (!ok) k.react("wrongPick");
    setPhase("show");
    auto.run(frames, need, () => {
      setPhase("done");
      onDone();
      if (ok) celebrate(k, "task");
      const line = ok ? T.steep.bothRight : n === right - 1 ? T.steep.bothEnd : (n - 1) % l1 === 0 || (n - 1) % l2 === 0 ? T.steep.bothOne : T.steep.bothGentle;
      k.say(line, { mood: ok ? "happy" : "thinking", then: () => k.say(T.practice.next) });
    });
  };
  const ring = new Map<number, "on" | "strong">(phase === "done" ? [[right, "strong"]] : []);
  const thread = (i: 0 | 1) => {
    const L = i === 0 ? l1 : l2;
    return (
      <Thread
        key={i}
        from={1}
        places={BOTH_PLACES}
        basket={false}
        maxPitch={48}
        bead={(n) => beadAt(cores[i], n)}
        len={L}
        frames={frames}
        rings={ring}
        label={T.board.label}
        scope={`bc-b${i}-${practice.round}`}
      />
    );
  };
  return (
    <>
      <Scene>
        <div ref={scene} className="bc-stage bc-both bead-chain-round-both" data-pair={`${l1},${l2}`} data-places={BOTH_PLACES} data-blocks={frames} data-phase={phase}>
          {thread(0)}
          <Strip core={cores[0]} blocks={Math.min(frames, Math.ceil(BOTH_PLACES / l1))} ring={phase === "done" ? [right] : []} />
          {thread(1)}
          <Strip core={cores[1]} blocks={Math.min(frames, Math.ceil(BOTH_PLACES / l2))} ring={phase === "done" ? [right] : []} />
          <div className="bc-choices">
            <NumberChoices options={options} onPick={pick} picked={picked} disabled={phase !== "pick"} />
          </div>
          {phase === "pick" && <Hint line={T.steep.bothHint} />}
        </div>
      </Scene>
      {phase === "pick" ? (
        <Actions compact>
          <BackArrow label={back.label} onClick={back.onClick} />
          {frames < need && <StampButton onClick={stamp} />}
        </Actions>
      ) : (
        <Bar practice={practice} back={back} done={phase === "done"} bar={bar} />
      )}
    </>
  );
}

const CLAIM_LINE: Readonly<Record<number, Bi>> = { 12: T.steep.claim.n12, 13: T.steep.claim.n13, 14: T.steep.claim.n14, 23: T.steep.claim.n23 };

function EndView({ round, practice, back, onDone }: RoundProps & { round: EndRound }) {
  const k = useKitty();
  const v = CLAIM_VARIANTS[round.variant];
  const { core, far, said } = v;
  const L = core.length;
  const need = Math.ceil(far / L);
  const shown = Math.min(2 * L, far - 1);
  const [frames, setFrames] = useState(0);
  const [phase, setPhase] = useState<EndPhase>("verdict");
  const [out, setOut] = useState(false);
  const verdictRef = useRef<"yes" | "no" | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const act = useRef<HTMLDivElement>(null);
  useHelp(endHelp(phase));
  useFocusRecovery(phase === "verdict" ? scene : act, phase === "done" ? ".pl-practice .pl-big" : phase === "verdict" ? ".pl-decision button" : "button:not(.pl-back)", phase);
  useEffect(() => {
    k.say(must(CLAIM_LINE[far], "claim line"), { mood: "proud" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: KI-tty's claim, once per round
  const verdict = (id: "yes" | "no") => {
    k.cut();
    verdictRef.current = id;
    setPhase("stamp");
    k.say(T.claim.checkYes);
  };
  const reveal = () => {
    setPhase("done");
    setOut(true);
    onDone();
    const after = () => k.say(T.practice.next);
    if (v.right) {
      k.say(T.steep.claimTrueSee, { mood: "happy", then: () => k.say(T.practice.kittyGood, { mood: "proud", then: after }) });
    } else {
      k.react("tumble");
      k.say(T.steep.claimOops, {
        mood: "confused",
        then: () =>
          k.say(verdictRef.current === "no" ? T.claim.youRight : T.claim.weBoth, {
            mood: "happy",
            then: () => k.say(L === 4 ? T.steep.claimFix.n4 : T.steep.claimFix.n3, { then: after }),
          }),
      });
    }
  };
  const stamp = () => {
    k.cut();
    sfx.place();
    const f = Math.min(need, frames + 1);
    setFrames(f);
    if (f >= need) reveal();
  };
  // Pulled out so the tag is the last place on screen: for the small claims bead d stays in view next to bead F.
  const from = out ? Math.max(1, far - (PLACES - 1)) : 1;
  const rings = new Map<number, "on" | "strong">(out ? [[said, "strong"], [far, "strong"]] : []);
  return (
    <>
      <Scene>
        <div ref={scene} className="bc-stage bead-chain-round-end" data-places={PLACES} data-blocks={frames} data-phase={phase}>
          <Thread
            from={from}
            bead={(n) => (out || n <= shown ? beadAt(core, n) : null)}
            len={L}
            frames={frames}
            tag={far}
            rings={rings}
            label={T.board.label}
            scope={`bc-e${practice.round}`}
            fly={out ? { key: "out", order: [], stagger: 0 } : null}
          />
          <Strip core={core} blocks={frames} tag={far} ring={out ? [said, far] : []} />
          {phase === "verdict" ? (
            <div className="bc-choices">
              <JudgeButtons
                size="compact"
                label={T.steep.claimLabel}
                choices={[
                  { id: "yes", line: T.steep.claimYes },
                  { id: "no", line: T.steep.claimNo },
                ]}
                onPick={verdict}
              />
            </div>
          ) : (
            <div className="bc-picked" />
          )}
          {phase !== "done" && <Hint line={phase === "verdict" ? T.claim.hint : T.any.stampHint} />}
        </div>
      </Scene>
      {phase === "done" ? (
        <Bar practice={practice} back={back} done bar={act} />
      ) : (
        <Actions compact>
          <div ref={act} style={{ display: "contents" }}>
            <BackArrow label={back.label} onClick={back.onClick} />
            {phase === "stamp" && <StampButton guide onClick={stamp} />}
          </div>
        </Actions>
      )}
    </>
  );
}
