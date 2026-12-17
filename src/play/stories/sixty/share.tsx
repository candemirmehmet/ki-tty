// Step "share": one hour shared fairly. Two is the worked example on the right; she shares for four (15 each, the
// quarter words light up), then predicts and shares for three (20 each, 4 numbers each).
import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, ClockFace, GOLD, KIT, NumberChoices, Scene, Txt, pick as pickLine, randInt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockSlice, ClockSpoke } from "../../kit/index.ts";
import { Board, FACE, FamilyPanel, HintBox, LABELS60, MARGIN, Nudges, PCOLOR, Pie, nextNum, useLive } from "./parts.tsx";
import { T } from "./text.ts";
import type { Pid } from "./text.ts";

const START = 16 * 60;
const END = START + 60;
const FAMILY4: readonly Pid[] = ["papa", "mama", "dede", "babaanne"];
const FAMILY3: readonly Pid[] = ["papa", "mama", "dede"];
// The right answer 20 sits in the middle, smallest or largest, drawn per visit.
const SETS: readonly (readonly number[])[] = [
  [15, 20, 30],
  [20, 25, 30],
  [12, 15, 20],
];
const QUARTER_WORDS = [T.quarterLabel, T.halfLabel, T.threeQLabel] as const;

const badge = (n: number): ReactNode => <span className="sixty-badge">{n}</span>;

export function ShareBoard({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const [round, setRound] = useState<"b" | "c">("b");
  const [phase, setPhase] = useState<"predict" | "turn" | "result">("turn");
  const [cuts, setCuts] = useState<readonly number[]>([START]);
  const [v, setV] = useState(START);
  const L = useLive(START);
  const [pick, setPick] = useState<number | null>(null);
  const [even, setEven] = useState(false);
  const [opts] = useState(() => SETS[randInt(0, SETS.length - 1)]);
  const people = round === "b" ? FAMILY4 : FAMILY3;
  const last = cuts[cuts.length - 1];
  const active = cuts.length - 1;

  const reset = () => {
    setCuts([START]);
    setV(START);
    L.setLive(START);
    setEven(false);
    c.clear();
  };

  const finish = (all: readonly number[]) => {
    setCuts(all);
    setPhase("result");
    const parts = all.slice(1).map((x, i) => x - all[i]);
    const ok = parts.every((p) => p === parts[0]);
    setEven(ok);
    if (!ok) {
      k.say(T.shareUneven, { mood: "thinking", queue: true });
      return;
    }
    if (round === "b") {
      sfx.group();
      // The outlines start once shareEqual4 is over, so each word is said as its outline appears.
      k.say(T.shareEqual4, { mood: "happy", queue: true, then: () => c.run("q", 3, { say: (i) => QUARTER_WORDS[i - 1][k.lang], step: 1300 }) });
      return;
    }
    sfx.done();
    k.react("hop");
    if (pick === 20) k.say(T.predRight, { mood: "happy", queue: true });
    k.say(T.shareEqual3, { mood: "happy", queue: true });
    k.say(T.share3Trick, { queue: true });
  };

  const switchTurn = () => {
    k.cut();
    if (v <= last) {
      sfx.lookAgain();
      k.say(T.zeroSlice, { mood: "thinking" });
      return;
    }
    const next = [...cuts, v];
    if (next.length === people.length) {
      k.say(pickLine(T.restIs, people.length));
      finish([...next, END]);
      return;
    }
    if (v >= END) {
      // Nothing is left for the others: they get 0, the badges show it.
      const all = [...next];
      while (all.length < people.length + 1) all.push(END);
      finish(all);
      return;
    }
    setCuts(next);
  };

  const set = (x: number) => {
    const to = Math.max(last, Math.min(END, x));
    setV(to);
    L.setLive(to);
  };

  const qSaid = round === "b" && even ? c.shown("q") : 0;
  const qShown = k.calm && qSaid > 0 ? 3 : qSaid;
  const slices: ClockSlice[] = cuts.slice(1).map((x, i) => ({ id: `p${i}`, from: cuts[i], to: x, color: PCOLOR[people[i]], badge: badge(x - cuts[i]) }));
  if (phase === "turn") slices.push({ id: "live", from: last, to: "hand", color: PCOLOR[people[active]], badge: L.live > last ? badge(L.live - last) : undefined });
  if (round === "c" && even) cuts.slice(1).forEach((x, i) => slices.push({ id: `tint${i}`, from: cuts[i], to: x, color: PCOLOR[people[i]], band: [0.6, 0.8], opacity: 0.6 }));
  for (let i = 0; i < qShown; i++) slices.push({ id: `q${i}`, from: START, to: START + 15 * (i + 1), color: GOLD, opacity: 0, outline: "gold" });
  // The word of the outline just said sits under the clock; on the face it would land inside one person's 15.
  const qWord = qSaid > 0 ? QUARTER_WORDS[qSaid - 1] : null;
  const spokes: ClockSpoke[] = cuts.map((x, i) => ({ id: `c${i}`, at: x, look: "solid", r: [0, 0.93] }));

  const hint = phase === "predict" ? T.hintPredict : phase === "turn" ? pickLine(T.hintShareWho, active) : even ? T.hintNext : T.hintReshare;
  useHelp(phase === "predict" ? T.helpPredict3 : phase === "result" ? (even ? T.helpShareDone : T.shareUneven) : null);

  return (
    <>
      <Scene>
        <Board
          clock={
            <ClockFace
              size={FACE}
              margin={MARGIN}
              value={v}
              hands={{ short: false }}
              min={last}
              max={END}
              drive="long"
              disabled={phase !== "turn"}
              numberTap="forward"
              pace={200}
              labels={LABELS60}
              onChange={(x, how) => {
                setV(x);
                L.onChange(x, how);
              }}
              onStep={L.onStep}
              slices={slices}
              spokes={spokes}
              guide={phase === "turn" ? { knob: "from", number: { n: nextNum(L.live), kind: "to" } } : undefined}
            />
          }
          under={
            <Nudges back={T.nudgeBack} on={T.nudgeOn} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={phase !== "turn"}>
              {qWord && <span className="sixty-tag">{k.t(qWord)}</span>}
            </Nudges>
          }
          right={
            <>
              <div className="sixty-mini">
                <Pie
                  size={104}
                  parts={[
                    { v: 30, color: PCOLOR.papa, label: 30 },
                    { v: 30, color: PCOLOR.mama, label: 30 },
                  ]}
                />
                <span>{k.t(T.miniShare2)}</span>
                <span className="sixty-legend">
                  <span className="sixty-tag" style={{ borderColor: PCOLOR.papa }}>
                    {k.t(T.halfLabel)}
                  </span>
                  <span className="sixty-tag" style={{ borderColor: PCOLOR.mama }}>
                    {k.t(T.halfLabel)}
                  </span>
                </span>
              </div>
              <FamilyPanel people={people} active={phase === "turn" ? active : null} minutes={cuts.slice(1).map((x, i) => x - cuts[i])} />
              <HintBox line={hint} />
            </>
          }
        />
      </Scene>
      <Actions compact>
        {phase === "predict" && (
          <NumberChoices
            options={opts}
            picked={pick}
            guide
            onPick={(x) => {
              k.cut();
              setPick(x);
              setPhase("turn");
              k.say(T.predicted);
            }}
          />
        )}
        {phase === "turn" && (
          <BigButton tone="plain" pop onClick={switchTurn}>
            <Txt line={T.btnSwitch} />
          </BigButton>
        )}
        {phase === "result" && !even && (
          <BigButton
            tone="plain"
            guide
            onClick={() => {
              k.cut();
              reset();
              setPhase("turn");
            }}
          >
            <Txt line={T.btnReshare} />
          </BigButton>
        )}
        {phase === "result" && even && (
          <BigButton
            tone="go"
            guide
            onClick={() => {
              k.cut();
              if (round === "b") {
                reset();
                setRound("c");
                setPick(null);
                setPhase("predict");
                k.say(T.share3Predict);
                return;
              }
              onNext();
            }}
          >
            <Txt line={KIT.next} /> ▶
          </BigButton>
        )}
      </Actions>
    </>
  );
}
