// NEW: two shorter worked examples. A chocolate bar of 12 (a third against a quarter) and a jug
// with 4 marks (fill it three quarters). No WHY round.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, CountBadge, Decision, Hint, JudgeButtons, KIT, MathCard, Person, PickPlace, Piece, Scene, Spot, TapButton, Txt, celebrate, pick as pickLine, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { ChocoCell, Frac, GlassSvg, JugSvg, LOOK } from "./parts.tsx";
import { T, fracKey } from "./text.ts";

export type ExampleId = "choco" | "juice";
export const EXAMPLES: readonly ExampleId[] = ["choco", "juice"];

export function FractionsExample({ ex, back, children }: { ex: ExampleId; back: ReactNode; children: ReactNode }) {
  return (
    <>
      {ex === "choco" ? <Choco back={back}>{children}</Choco> : <Juice back={back}>{children}</Juice>}
      <style href="ki-tty-fractions" precedence="default">
        {LOOK}
      </style>
    </>
  );
}

// 12 squares, 4 per row and 3 per column: a third is the first row, a quarter the first column.
const THIRD = [0, 1, 2, 3];
const QUARTER = [0, 4, 8];

function Bar({ split, shown, cells, label, onClick, disabled, guide }: { split: "third" | "quarter" | null; shown: number; cells: readonly number[]; label: string; onClick: () => void; disabled: boolean; guide: boolean }) {
  return (
    <TapButton className="fr-tap" quiet aria-label={label} onClick={onClick} disabled={disabled} data-guide={guide ? "tap" : undefined}>
      <span className="fr-choco" data-split={split ?? "none"}>
        {Array.from({ length: 12 }, (_, i) => {
          const at = cells.indexOf(i);
          return (
            <span key={i} className="fr-cell">
              <ChocoCell lit={split !== null && at >= 0} />
              {at >= 0 && at < shown && <CountBadge n={at + 1} />}
            </span>
          );
        })}
      </span>
    </TapButton>
  );
}

function Choco({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const X = T.ex.choco;
  const [third, setThird] = useState(false);
  const [quarter, setQuarter] = useState(false);
  const [done, setDone] = useState(false);
  // The bar KI-tty is counting, from her first line to "... is a third/quarter". The other bar is "not yet"
  // for that span only: a tap on it would start a new line and drop the pending count. Not a show (no useWatch).
  // Leaving the step remounts this example (key = visit), which drops the lock with it.
  const [counting, setCounting] = useState<"third" | "quarter" | null>(null);
  // Which bars are open, read when a count ends (the closures of the first tap would see stale state).
  const opened = useRef({ third: false, quarter: false });
  useHelp(done ? T.helpNext : third && quarter ? X.helpPick : X.helpOpen);

  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: an example remounts (key) for each visit

  const end = () => {
    setCounting(null);
    if (opened.current.third && opened.current.quarter) k.say(X.ask, { mood: "thinking", queue: true });
  };
  const open = (which: "third" | "quarter") => {
    if (counting !== null || opened.current[which]) return;
    k.cut();
    sfx.snip();
    opened.current[which] = true;
    setCounting(which);
    if (which === "third") {
      setThird(true);
      k.say(X.third, { then: () => count.run("t", 4, { speak: true, then: () => k.say(X.thirdIs, { mood: "happy", then: end }) }) });
    } else {
      setQuarter(true);
      k.say(X.quarter, { then: () => count.run("q", 3, { speak: true, then: () => k.say(X.quarterIs, { mood: "happy", then: end }) }) });
    }
  };

  const pick = (which: "third" | "quarter") => {
    k.cut();
    setCounting(null);
    if (which === "third") {
      setDone(true);
      celebrate(k, "task");
      k.say(X.right, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
      return;
    }
    k.react("wrongPick");
    k.say(X.gentle, {
      then: () => count.run("t", 4, { speak: true, then: () => count.run("q", 3, { speak: true, then: () => k.say(X.gentleEnd, { mood: "curious", queue: true }) }) }),
    });
  };

  return (
    <>
      <Scene>
        <div className="fr-row">
          <span className="fr-col">
            <Person who="papa" size={64} />
            <Txt line={KIT.papa} />
          </span>
          <div className="fr-col">
            <Bar split={third ? "third" : null} cells={THIRD} shown={count.shown("t")} label={k.t(X.barThird)} onClick={() => open("third")} disabled={third || counting !== null} guide={!third && counting === null} />
            <Frac n={1} d={3} />
          </div>
          <div className="fr-col">
            <Bar split={quarter ? "quarter" : null} cells={QUARTER} shown={count.shown("q")} label={k.t(X.barQuarter)} onClick={() => open("quarter")} disabled={quarter || counting !== null} guide={third && !quarter && counting === null} />
            <Frac n={1} d={4} />
          </div>
        </div>
        {done && (
          <div className="fr-eqs">
            <MathCard delay={0.2}>
              <Frac n={1} d={3} big /> &gt; <Frac n={1} d={4} big />
            </MathCard>
          </div>
        )}
      </Scene>
      <Actions>
        {back}
        {!third && !quarter && <Hint line={X.doFirst} silent />}
        {third !== quarter && counting === null && <Hint line={X.doOther} />}
        {third && quarter && !done && (
          <>
            <Hint line={X.doPick} silent />
            <JudgeButtons
              choices={[
                { id: "third", line: X.pickThird },
                { id: "quarter", line: X.pickQuarter },
              ]}
              onPick={pick}
            />
          </>
        )}
        {done && children}
      </Actions>
    </>
  );
}

const GLASSES = ["g0", "g1", "g2", "g3"];

function Juice({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const X = T.ex.juice;
  const [full, setFull] = useState(0);
  const [done, setDone] = useState(false);
  useHelp(done ? T.helpNext : X.helpPour);

  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: an example remounts (key) for each visit

  const pour = (): boolean => {
    if (done || full >= 4) return false;
    k.cut();
    const n = full + 1;
    sfx.whoosh();
    sfx.ding(n);
    if (n === 4) {
      // Poured back at once, so «Genug» never meets an overfull jug; the line only tells it.
      setFull(3);
      k.say(X.over, { mood: "thinking" });
      return true;
    }
    setFull(n);
    k.say(pickLine(T.fracSaid, fracKey(n, 4)), { mood: "happy" });
    return true;
  };

  const enough = () => {
    k.cut();
    if (full === 3) {
      setDone(true);
      celebrate(k, "task");
      k.say(X.right, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
      return;
    }
    k.react("wrongPick");
    k.say(X.less, { then: () => count.run("m", full, { speak: true, then: () => k.say(X.lessEnd, { mood: "curious", queue: true }) }) });
  };

  return (
    <>
      <Scene>
        <PickPlace onPlace={() => pour()}>
          <div className="fr-row">
            <span className="fr-col">
              <Person who="mama" size={64} />
              <Txt line={KIT.mama} />
            </span>
            <div className="fr-jug">
              {/* At three quarters the jug still takes a fourth glass (X.over pours it back), but unmarked: no ring, and
                  the hand rings «Genug» instead of showing that pour. */}
              <Spot id="jug" label={X.jug(full)} accepts={!done && full < 4} unmarked={full === 3} className="fr-jugspot">
                <span style={{ position: "relative", display: "inline-block" }}>
                  <JugSvg full={full} height={250} />
                  {Array.from({ length: count.shown("m") }, (_, i) => (
                    <span key={i} className="fr-mark" style={{ left: "26%", top: `${86 - i * 25}%` }}>
                      <CountBadge n={i + 1} />
                    </span>
                  ))}
                </span>
              </Spot>
              {full > 0 && <Frac n={full} d={4} big />}
            </div>
            <div className="fr-glasses">
              {GLASSES.slice(full).map((g, i) => (
                <Piece key={g} id={g} label={X.glass} wiggle={i === 0 && !done && full < 3} disabled={done} className="fr-glass">
                  <GlassSvg size={56} />
                </Piece>
              ))}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {back}
        {!done && full === 0 && <Hint line={X.doPour} />}
        {!done && full > 0 && full < 4 && <Hint line={X.doMore} />}
        {!done && full > 0 && full < 4 && (
          // «Genug» is her verdict on the jug: a Decision, so the hand never taps it; at three quarters it is ringed whole.
          <Decision className="fr-enough">
            <BigButton tone="go" onClick={enough}>
              <Txt line={X.enough} />
            </BigButton>
          </Decision>
        )}
        {done && children}
      </Actions>
    </>
  );
}
