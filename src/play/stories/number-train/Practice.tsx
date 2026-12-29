// Practice: the far wagon (normal far, steep far2 and fall), wagons under snow (normal snow, steep big) and KI-tty's
// "plus 3 everywhere" claim (steep check). The view owns the round; a language switch keeps it as it is (B2: the
// numbers are the same in both languages, only the text follows) and "Steiler" starts with the claim. Decisions sit in the Scene; Actions holds the back arrow until her answer, then the
// PracticeBar, so "Nochmal" also leaves a running roll-out.
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Actions, BackArrow, Hint, JudgeButtons, KIT, NumberChoices, PracticeBar, Scene, at, sfx, useFocusRecovery, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Practice } from "../../kit/index.ts";
import { WagonSvg } from "./art.tsx";
import { CHECK_TRAINS, firstRound, nextRound, wagonAt } from "./draws.ts";
import type { CheckRound, FallRound, FarRound, Round, SnowRound } from "./draws.ts";
import { Choices, Train, arcLabel } from "./Train.tsx";
import type { Arc } from "./Train.tsx";
import { useRollOut } from "./Story.tsx";
import { T } from "./text.ts";

export function PracticeView({ onBack }: { onBack: () => void }) {
  const k = useKitty();
  const [st, setSt] = useState(() => ({ round: firstRound() as Round, n: 0, first: true, fallSaid: false }));
  const practice: Practice<"far"> = {
    nums: null,
    band: st.round.band,
    round: st.n,
    next: (band) => {
      k.cut();
      setSt((p) => {
        const b = band ?? p.round.band;
        return { round: nextRound(p.round, b, b !== p.round.band), n: p.n + 1, first: false, fallSaid: p.fallSaid || p.round.kind === "fall" };
      });
    },
  };
  const props: RoundProps = { practice, back: { label: KIT.back, onClick: onBack }, first: st.first };
  const r = st.round;
  switch (r.kind) {
    case "check":
      return <CheckView key={st.n} round={r} {...props} />;
    case "snow":
    case "big":
      return <SnowView key={st.n} round={r} {...props} />;
    default:
      return <FarView key={st.n} round={r} {...props} fallFirst={r.kind === "fall" && !st.fallSaid} />;
  }
}

interface RoundProps {
  readonly practice: Practice<"far">;
  readonly back: { readonly label: Bi; readonly onClick: () => void };
  readonly first: boolean;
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

function Back({ back, act }: { back: RoundProps["back"]; act?: RefObject<HTMLDivElement | null> }) {
  return (
    <Actions compact>
      <div ref={act} style={{ display: "contents" }}>
        <BackArrow label={back.label} onClick={back.onClick} />
      </div>
    </Actions>
  );
}

const gapsOf = (cols: number): number[] => Array.from({ length: cols - 1 }, (_, i) => i + 1);

type FarPhase = "pick" | "show" | "done";

function FarView({ round, practice, back, first, fallFirst }: RoundProps & { round: FarRound | FallRound; fallFirst: boolean }) {
  const k = useKitty();
  const { a, d, f, options } = round;
  const claim = round.kind === "fall" ? null : round.claim;
  const right = wagonAt(a, d, f);
  const num = (n: number) => wagonAt(a, d, n);
  const [phase, setPhase] = useState<FarPhase>("pick");
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState<readonly number[]>([]);
  const roll = useRollOut();
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useHelp(T.practice.farHelp);
  useFocusRecovery(phase === "pick" ? scene : bar, phase === "pick" ? "[data-decision] button" : ".pl-practice .pl-big", phase);
  useEffect(() => {
    const ask = () => k.say(T.practice.farAsk, { mood: "curious", then: claim ? () => k.say(T.practice.kittyRule, { mood: "proud" }) : undefined });
    if (fallFirst) k.say(T.steep.fall, { mood: "curious", then: ask });
    else if (first) k.say(T.practice.scene, { mood: "curious", then: ask });
    else ask();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: the round's opening lines, once per round (keyed)
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    setChecked([...checked, i]);
  };
  const pick = (n: number) => {
    k.cut();
    const ok = n === right;
    if (!ok) k.react("wrongPick");
    setPicked(n);
    setPhase("show");
    roll.run(f - 5, () => {
      setPhase("done");
      if (ok) k.react("cheer");
      const after = () => k.say(T.practice.next);
      const verdict = () => {
        if (!claim) return after();
        if (claim.right) k.say(T.practice.kittyGoodWhy, { mood: "happy", then: () => k.say(T.practice.kittyGood, { mood: "proud", then: after }) });
        else {
          // Her check shows KI-tty's rule was wrong: the tumble (B18).
          k.react("tumble", { item: <WagonSvg w={44} n={null} small /> });
          k.say(T.practice.kittyOopsWhy, { mood: "confused", then: () => k.say(T.practice.kittyOops, { mood: "happy", then: after }) });
        }
      };
      k.say(ok ? T.practice.right : T.practice.look, { mood: ok ? "happy" : "thinking", then: verdict });
    });
  };
  const view = phase === "pick" ? checked : gapsOf(f);
  const arcs = new Map<number, Arc>(view.map((i) => [i, { label: arcLabel(d), lit: phase === "done" && !(picked === right) }]));
  return (
    <>
      <Scene>
        <div ref={scene} className={`nt-stage number-train-round-${round.kind}`} data-wagons={6} data-far={f} data-checked={checked.length} data-phase={phase}>
          <Train
            from={roll.from}
            num={num}
            tag={f}
            tagMark={phase === "done" ? String(right) : "?"}
            arcs={arcs}
            rings={new Map(phase === "done" ? [[f, "strong"]] : [])}
            card={claim ? { at: "tag", text: `${f} × ${d} = ${f * d}` } : null}
            gaps={phase === "pick" ? gapsOf(6).filter((i) => !checked.includes(i)) : []}
            onGap={gap}
            scope={`nt-p${practice.round}`}
          />
          <Choices>
            <NumberChoices options={options} onPick={pick} picked={picked} disabled={phase !== "pick"} />
          </Choices>
          {phase === "pick" && <Hint line={T.any.pickHint} />}
        </div>
      </Scene>
      {phase === "pick" ? <Back back={back} /> : <Bar practice={practice} back={back} done={phase === "done"} bar={bar} />}
    </>
  );
}

function SnowView({ round, practice, back, first }: RoundProps & { round: SnowRound }) {
  const k = useKitty();
  const { a, d, hidden, cols, options } = round;
  const num = (n: number) => wagonAt(a, d, n);
  const [solved, setSolved] = useState(0);
  const [asking, setAsking] = useState(false);
  const [checked, setChecked] = useState<readonly number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const done = solved >= hidden.length;
  const current = hidden[solved] ?? null;
  const snow = new Set(hidden.slice(solved));
  const visible = gapsOf(cols).filter((i) => !snow.has(i) && !snow.has(i + 1));
  useHelp(T.snow.help);
  useFocusRecovery(done ? bar : scene, done ? ".pl-practice .pl-big" : asking ? "[data-decision] button" : ".nt-wagon-tap", `${solved}-${asking}`);
  useEffect(() => {
    const ask = hidden.length === 1 ? T.practice.snowAsk : hidden.length === 2 ? T.practice.snowAsk2 : T.practice.snowAsk3;
    if (first) k.say(T.practice.scene, { mood: "curious", then: () => k.say(ask) });
    else k.say(ask, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: the round's opening lines, once per round (keyed)
  const tapWagon = () => {
    k.cut();
    setAsking(true);
  };
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    setChecked([...checked, i]);
  };
  const pick = (n: number) => {
    k.cut();
    if (current === null) return;
    if (n !== num(current)) {
      k.react("wrongPick");
      setLit(visible[0] ?? null);
      k.say(T.practice.snowGentle);
      return;
    }
    sfx.place();
    setLit(null);
    setAsking(false);
    const s = solved + 1;
    setSolved(s);
    if (s < hidden.length) {
      k.say(T.practice.right, { mood: "happy", then: () => k.say(s === 1 ? T.practice.snowNext : T.practice.snowNext3) });
      return;
    }
    sfx.group();
    k.react("cheer");
    k.say(T.practice.right, { mood: "happy", then: () => k.say(T.practice.next) });
  };
  const arcs = new Map<number, Arc>(checked.map((i) => [i, { label: arcLabel(d) }]));
  if (lit !== null) arcs.set(lit, { label: arcLabel(d), lit: true });
  if (done) for (const i of gapsOf(cols)) arcs.set(i, { label: arcLabel(d) });
  return (
    <>
      <Scene>
        <div ref={scene} className={`nt-stage number-train-round-${round.kind}`} data-wagons={cols} data-hidden={hidden.length} data-solved={solved} data-checked={checked.length} data-phase={done ? "done" : asking ? "pick" : "tap"}>
          <Train
            cols={cols}
            num={num}
            hidden={snow}
            arcs={arcs}
            wagons={current !== null && !asking ? [current] : []}
            live={new Set(current !== null ? [current] : [])}
            onWagon={tapWagon}
            guideWagon={current}
            rings={new Map(current !== null && !asking ? [[current, "on"]] : [])}
            gaps={asking ? visible.filter((i) => !checked.includes(i)) : []}
            onGap={gap}
            scope={`nt-p${practice.round}`}
          />
          <Choices>{asking && current !== null && <NumberChoices key={solved} options={at(options, solved, "options")} onPick={pick} />}</Choices>
          {!done && <Hint line={asking ? T.any.pickHint : T.snow.tapHint} />}
        </div>
      </Scene>
      {done ? <Bar practice={practice} back={back} done bar={bar} /> : <Back back={back} />}
    </>
  );
}

type CheckPhase = "verdict" | "check" | "done";

function CheckView({ round, practice, back }: RoundProps & { round: CheckRound }) {
  const k = useKitty();
  const train = round.right ? CHECK_TRAINS.right : CHECK_TRAINS.wrong;
  const num = (n: number): number => at(train, n - 1, "check train");
  const [phase, setPhase] = useState<CheckPhase>("verdict");
  const [open, setOpen] = useState<readonly number[]>([2, 3, 4, 5]);
  const said = useRef<"yes" | "no">("yes");
  const scene = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useHelp(phase === "check" ? T.jumps.gapHelp : T.steep.claimHelp);
  useFocusRecovery(phase === "done" ? bar : scene, phase === "verdict" ? "[data-decision] button" : phase === "check" ? ".nt-gap" : ".pl-practice .pl-big", phase);
  useEffect(() => {
    k.say(T.steep.claim, { mood: "proud" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only: KI-tty's claim, once per round (keyed)
  const verdict = (id: "yes" | "no") => {
    k.cut();
    said.current = id;
    setPhase("check");
    k.say(T.steep.claimCheck);
  };
  const gap = (i: number) => {
    k.cut();
    sfx.place();
    const rest = open.filter((x) => x !== i);
    setOpen(rest);
    if (rest.length > 0) return;
    sfx.group();
    setPhase("done");
    const after = () => k.say(T.practice.next);
    if (round.right) {
      k.say(T.steep.claimTrueSee, { mood: "happy", then: () => k.say(T.practice.kittyGood, { mood: "proud", then: after }) });
      return;
    }
    k.react("tumble", { item: <WagonSvg w={44} n={null} small /> });
    k.say(T.steep.claimOops, {
      mood: "confused",
      then: () => k.say(said.current === "no" ? T.claim.youRight : T.claim.weBoth, { mood: "happy", then: () => k.say(T.steep.claimFix, { then: after }) }),
    });
  };
  const drawn = [1, ...[2, 3, 4, 5].filter((i) => !open.includes(i))];
  const arcs = new Map<number, Arc>(drawn.map((i) => [i, { label: arcLabel(num(i + 1) - num(i)), lit: phase === "done" && !round.right && i > 1 }]));
  const hint: Bi = phase === "verdict" ? T.claim.hint : T.any.gapHint;
  return (
    <>
      <Scene>
        <div ref={scene} className="nt-stage number-train-round-check" data-wagons={6} data-phase={phase}>
          <Train
            num={num}
            hidden={new Set(phase === "done" ? [] : [6])}
            arcs={arcs}
            rings={new Map(phase === "done" ? [[6, "strong"]] : [])}
            gaps={phase === "check" ? open : []}
            onGap={gap}
            guideGap={phase === "check"}
            scope={`nt-p${practice.round}`}
          />
          {phase === "verdict" && (
            <Choices>
              <JudgeButtons
                size="compact"
                choices={[
                  { id: "yes", line: T.steep.claimYes },
                  { id: "no", line: T.claim.no },
                ]}
                onPick={verdict}
              />
            </Choices>
          )}
          {phase !== "done" && <Hint line={hint} />}
        </div>
      </Scene>
      {phase === "done" ? <Bar practice={practice} back={back} done bar={bar} /> : <Back back={back} />}
    </>
  );
}
