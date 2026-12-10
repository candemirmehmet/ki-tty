// NEW: two shorter worked examples. A chocolate bar of 12 (a third against a quarter) and a jug
// with 4 marks (fill it three quarters). No WHY round.
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, CountBadge, Hint, KIT, MathCard, Person, PickPlace, Piece, Scene, Spot, Txt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import { ChocoCell, Frac, GlassSvg, JugSvg, LOOK } from "./parts.tsx";
import { T, frac } from "./text.ts";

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
    <button type="button" className="fr-tap" aria-label={label} onClick={onClick} disabled={disabled} data-guide={guide ? "tap" : undefined}>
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
    </button>
  );
}

function Choco({ back, children }: { back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const X = T.ex.choco;
  const [third, setThird] = useState(false);
  const [quarter, setQuarter] = useState(false);
  const [done, setDone] = useState(false);
  // While KI-tty cuts and counts, both bars wait, so a second click cannot cut into her counting.
  const [busy, setBusy] = useState(false);
  useHelp(done ? T.helpNext : third && quarter ? X.helpPick : X.helpOpen);

  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const both = (t: boolean, q: boolean) => {
    if (t && q) k.say(X.ask, { mood: "thinking", queue: true });
  };
  const open = (which: "third" | "quarter") => {
    sfx.snip();
    setBusy(true);
    const end = (t: boolean, q: boolean) => {
      setBusy(false);
      both(t, q);
    };
    if (which === "third") {
      setThird(true);
      k.say(X.third, { then: () => count.run("t", 4, { speak: true, then: () => k.say(X.thirdIs, { mood: "happy", then: () => end(true, quarter) }) }) });
    } else {
      setQuarter(true);
      k.say(X.quarter, { then: () => count.run("q", 3, { speak: true, then: () => k.say(X.quarterIs, { mood: "happy", then: () => end(third, true) }) }) });
    }
  };

  const pick = (which: "third" | "quarter") => {
    count.clear();
    if (which === "third") {
      setDone(true);
      sfx.done();
      k.react("cheer");
      k.say(X.right, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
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
            <Bar split={third ? "third" : null} cells={THIRD} shown={count.shown("t")} label={k.t(X.barThird)} onClick={() => open("third")} disabled={third || busy} guide={!busy && !third} />
            <Frac n={1} d={3} />
          </div>
          <div className="fr-col">
            <Bar split={quarter ? "quarter" : null} cells={QUARTER} shown={count.shown("q")} label={k.t(X.barQuarter)} onClick={() => open("quarter")} disabled={quarter || busy} guide={!busy && third && !quarter} />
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
        {busy && <Hint line={X.doWatch} silent />}
        {!busy && !third && !quarter && <Hint line={X.doFirst} silent />}
        {!busy && third !== quarter && <Hint line={X.doOther} />}
        {!busy && third && quarter && !done && (
          <>
            <Hint line={X.doPick} silent />
            <BigButton tone="plain" onClick={() => pick("third")}>
              <Txt line={X.pickThird} />
            </BigButton>
            <BigButton tone="plain" onClick={() => pick("quarter")}>
              <Txt line={X.pickQuarter} />
            </BigButton>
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pour = (): boolean => {
    if (done || full >= 4) return false;
    const n = full + 1;
    setFull(n);
    sfx.whoosh();
    sfx.ding(n);
    count.clear();
    const said = T.cap(frac(n, 4));
    if (n === 4) {
      k.say(said, {
        then: () =>
          k.say(X.over, {
            mood: "thinking",
            then: () => {
              sfx.whoosh();
              setFull(3);
            },
          }),
      });
    } else k.say(said, { mood: "happy" });
    return true;
  };

  const enough = () => {
    if (full === 3) {
      setDone(true);
      sfx.done();
      k.react("cheer");
      k.say(X.right, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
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
              <Spot id="jug" label={X.jug(full)} accepts={!done && full < 4} className="fr-jugspot">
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
                <Piece key={g} id={g} label={X.glass} wiggle={i === 0 && !done} disabled={done} className="fr-glass">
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
        {!done && full > 0 && (
          // At three quarters the right move is «Genug», not one more glass: the hand rings it.
          <span data-guide={full === 3 ? "tap" : undefined} style={{ display: "inline-block" }}>
            <BigButton tone="go" onClick={enough}>
              <Txt line={X.enough} />
            </BigButton>
          </span>
        )}
        {done && children}
      </Actions>
    </>
  );
}
