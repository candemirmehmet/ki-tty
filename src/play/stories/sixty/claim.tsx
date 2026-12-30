// Steps "claim" and "why": KI-tty's clock of 100 shares into 2 and 4, she tries 3 and judges the claim; then
// the 60 and the 100 side by side, and the reason.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, ClockFace, GOLD, JudgeButtons, Scene, Txt, WhyChooser, at, celebrate, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { ClockLabels, ClockSlice, ClockSpoke } from "../../kit/index.ts";
import { Board, FACE, FamilyPanel, HintBox, LABELS60, MARGIN, Nudges, PCOLOR, Pie, SixtyLook, colorAt, gaps, nextNum, useLive } from "./parts.tsx";
import { T } from "./text.ts";
import type { Pid } from "./text.ts";

const PEOPLE: readonly Pid[] = ["papa", "mama", "dede"];
const LABELS100: ClockLabels = { face: T.ring100Label, knob: T.grip100, valueText: T.marksAria, number: T.mark100 };
const badge = (n: number): ReactNode => <span className="sixty-badge">{n}</span>;

export function ClaimBoard({ onProof }: { onProof: () => void }) {
  const k = useKitty();
  const [phase, setPhase] = useState<"turn" | "judge">("turn");
  const [cuts, setCuts] = useState<readonly number[]>([0]);
  const [v, setV] = useState(0);
  const L = useLive(0);
  // A double tap on «Mit 100 klappt es» says its line once: a repeat waits until the line is over.
  const worksRun = useRef(false);
  const last = at(cuts, cuts.length - 1, "cuts");
  const active = cuts.length - 1;

  const reset = () => {
    setCuts([0]);
    setV(0);
    L.setLive(0);
    worksRun.current = false;
    setPhase("turn");
  };

  const finish = (all: readonly number[]) => {
    setCuts(all);
    setPhase("judge");
    k.say(T.claimUneven, { mood: "thinking" });
    k.say(T.claimJudge, { queue: true });
  };

  const switchTurn = () => {
    k.cut();
    if (v <= last) {
      k.react("wrongPick");
      k.say(T.zeroSlice, { mood: "thinking" });
      return;
    }
    const next = [...cuts, v];
    if (next.length === PEOPLE.length || v >= 100) {
      // Opa gets the rest; with nothing left the others get 0 and the badges show it.
      const all = [...next];
      while (all.length < PEOPLE.length + 1) all.push(100);
      finish(all);
      return;
    }
    setCuts(next);
  };

  const set = (x: number) => {
    const to = Math.max(last, Math.min(100, x));
    setV(to);
    L.setLive(to);
  };

  const slices: ClockSlice[] = cuts.slice(1).map((x, i) => {
    const from = at(cuts, i, "cut");
    return { id: `p${i}`, from, to: x, color: colorAt(PEOPLE, i), badge: badge(x - from) };
  });
  if (phase === "turn") slices.push({ id: "live", from: last, to: "hand", color: colorAt(PEOPLE, active), badge: L.live > last ? badge(L.live - last) : undefined });
  const spokes: ClockSpoke[] = cuts.map((x, i) => ({ id: `c${i}`, at: x, look: "solid", r: [0, 0.93] }));

  useHelp(phase === "judge" ? T.helpJudge : null);

  return (
    <>
      <Scene>
        <Board
          clock={
            <ClockFace
              size={FACE}
              margin={MARGIN}
              ring={100}
              value={v}
              min={last}
              max={100}
              drive="long"
              disabled={phase !== "turn"}
              numberTap="forward"
              pace={200}
              labels={LABELS100}
              onChange={(x, how) => {
                setV(x);
                L.onChange(x, how);
              }}
              onStep={L.onStep}
              slices={slices}
              spokes={spokes}
              guide={phase === "turn" ? { knob: "from", number: { n: nextNum(L.live, 100), kind: "to" } } : undefined}
            />
          }
          under={
            <Nudges back={T.nudgeBack100} on={T.nudgeOn100} onBack={() => set(v - 1)} onOn={() => set(v + 1)} disabled={phase !== "turn"}>
              <span className="sixty-tag">{k.t(T.ring100Label)}</span>
            </Nudges>
          }
          answer={
            phase === "judge" ? (
              <BigButton
                tone="plain"
                onClick={() => {
                  k.cut();
                  reset();
                }}
              >
                <Txt line={T.btnReshare} />
              </BigButton>
            ) : null
          }
          right={
            <>
              <div className="sixty-row">
                <div className="sixty-mini">
                  <Pie
                    size={108}
                    total={100}
                    parts={[
                      { v: 50, color: PCOLOR.papa, label: 50 },
                      { v: 50, color: PCOLOR.mama, label: 50 },
                    ]}
                  />
                  <span>{k.t(T.miniFor2)}</span>
                </div>
                <div className="sixty-mini">
                  <Pie size={108} total={100} parts={(["papa", "mama", "dede", "babaanne"] as const).map((p) => ({ v: 25, color: PCOLOR[p], label: 25 }))} />
                  <span>{k.t(T.miniFor4)}</span>
                </div>
              </div>
              <FamilyPanel people={PEOPLE} active={phase === "turn" ? active : null} cols={3} size={52} minutes={gaps(cuts)} />
              <HintBox line={phase === "judge" ? T.hintJudge : T.hintClaim} guide={phase === "judge"} />
            </>
          }
        />
      </Scene>
      <Actions compact>
        {phase === "turn" && (
          <BigButton tone="plain" pop onClick={switchTurn}>
            <Txt line={T.btnSwitch} />
          </BigButton>
        )}
        {phase === "judge" && (
          <div className="sixty-act">
            <JudgeButtons
              choices={[
                { id: "works", line: T.btnWorks },
                { id: "more", line: T.btnMore },
              ]}
              onPick={(o) => {
                if (o === "works" && worksRun.current) return;
                k.cut();
                if (o === "more") {
                  onProof();
                  return;
                }
                worksRun.current = true;
                k.react("wrongPick");
                k.say(T.judgeWorks, {
                  then: () => {
                    worksRun.current = false;
                  },
                });
              }}
            />
          </div>
        )}
      </Actions>
      <SixtyLook />
    </>
  );
}

const SIXTY3: readonly number[] = [20, 20, 20];
const HUNDRED3: readonly number[] = [33, 33, 34];

/** The two clocks shared for three, the reason cards, and the counting help over the six slices. */
export function WhyBoard({ onRight }: { onRight: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const shown = c.shown("w");
  // A double tap on a wrong card says its reaction once: a repeat of that card waits until its counting is over.
  const whyRun = useRef<string | null>(null);
  const pieSlices = (sizes: readonly number[], lit: number): ClockSlice[] => {
    let at = 0;
    return sizes.map((s, i) => {
      const from = at;
      at += s;
      return { id: `w${i}`, from, to: at, color: colorAt(PEOPLE, i), badge: badge(s), outline: i < lit ? "gold" : null };
    });
  };
  const leftLit = Math.min(3, shown);
  const rightLit = Math.max(0, shown - 3);

  const pick = (id: string) => {
    if (id === whyRun.current) return;
    k.cut();
    if (id === "a") {
      celebrate(k, "task");
      onRight();
      return;
    }
    // Count once the gentle line is over, so each outline lights with its spoken number; whyOnce waits behind them.
    const said = [...SIXTY3, ...HUNDRED3];
    whyRun.current = id;
    const over = () => {
      whyRun.current = null;
      k.say(T.whyOnce, { queue: true });
    };
    k.react("wrongPick");
    k.say(id === "b" ? T.whyGentleB : T.whyGentleC, {
      then: () => c.run("w", 6, { say: (i) => String(said[i - 1]), step: 1000, then: over }),
    });
  };

  return (
    <>
      <Scene>
        <div className="sixty-why">
          <div className="sixty-row">
            <div className="sixty-mini">
              <ClockFace size={220} value={0} hands={{ short: false, long: false }} labels={{ ...LABELS60, face: T.whyLabel60 }} slices={pieSlices(SIXTY3, leftLit)} />
              <span>{k.t(T.whyLabel60)}</span>
            </div>
            <div className="sixty-mini">
              <ClockFace
                size={220}
                ring={100}
                value={0}
                hands={{ long: false }}
                labels={{ ...LABELS100, face: T.whyLabel100 }}
                slices={pieSlices(HUNDRED3, rightLit)}
                litMarks={[0]}
                around={[{ id: "extra", at: 100, r: 0.88, size: 18, pulse: true, pic: <svg width={14} height={14} aria-hidden="true"><circle cx={7} cy={7} r={6} fill={GOLD} /></svg> }]}
              />
              <span>{k.t(T.whyLabel100)}</span>
            </div>
          </div>
          <WhyChooser
            prompt={null}
            right="a"
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={pick}
          />
        </div>
      </Scene>
      <Actions compact>
        <HintBox line={T.hintWhy} guide />
      </Actions>
      <SixtyLook />
    </>
  );
}
