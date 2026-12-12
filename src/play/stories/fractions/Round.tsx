// Practice: two strips of cake, the same whole. Normal: build two fractions (halves, thirds,
// quarters) and compare. Steep: sixths and eighths, or find an equal partner such as 3/6 = 1/2.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Hint, MathCard, Scene, Txt, sfx, useHelp, useKitty } from "../../kit/index.ts";
import type { Band, Practice } from "../../kit/index.ts";
import { Frac, LOOK } from "./parts.tsx";
import { T, frac } from "./text.ts";

export type Task =
  | { readonly kind: "compare"; readonly a: number; readonly b: number; readonly c: number; readonly d: number }
  | { readonly kind: "equal"; readonly a: number; readonly b: number; readonly d: number };

const fractions = (dens: readonly number[]): [number, number][] => dens.flatMap((d) => Array.from({ length: d - 1 }, (_, i): [number, number] => [i + 1, d]));
const pairs = (fs: [number, number][], keep: (p: [number, number], q: [number, number]) => boolean): Task[] =>
  fs.flatMap((p) => fs.filter((q) => q !== p && keep(p, q)).map((q): Task => ({ kind: "compare", a: p[0], b: p[1], c: q[0], d: q[1] })));

const COMPARE_N = pairs(fractions([2, 3, 4]), () => true);
const COMPARE_S = pairs(fractions([2, 3, 4, 6, 8]), (p, q) => p[1] >= 6 || q[1] >= 6);
const EQUAL_S: readonly Task[] = (
  [[1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [2, 4, 8], [3, 4, 8]] as const
).map(([a, b, d]) => ({ kind: "equal", a, b, d }));

const keyOf = (t: Task): string => (t.kind === "compare" ? `${t.a}/${t.b}-${t.c}/${t.d}` : `e${t.a}/${t.b}-${t.d}`);
const pick = <X,>(xs: readonly X[]): X | undefined => xs[Math.floor(Math.random() * xs.length)];

/** Like the kit's usePractice, over task lists: never the same task twice in a row. Steep is half equal-partner rounds. */
export function useFracPractice(): Practice<"t"> & { readonly task: Task | null } {
  const [state, setState] = useState<{ task: Task | null; band: Band; round: number }>({ task: null, band: "normal", round: 0 });
  const ref = useRef(state);
  ref.current = state;
  return {
    nums: state.task ? { t: state.round } : null,
    band: state.band,
    round: state.round,
    task: state.task,
    next(band) {
      const b = band ?? ref.current.band;
      const pool = b === "normal" ? COMPARE_N : Math.random() < 0.5 ? EQUAL_S : COMPARE_S;
      const last = ref.current.task ? keyOf(ref.current.task) : "";
      let task = pick(pool) ?? COMPARE_N[0]!;
      for (let i = 0; i < 50 && keyOf(task) === last; i++) task = pick(pool) ?? task;
      const next = { task, band: b, round: ref.current.round + 1 };
      ref.current = next;
      setState(next);
    },
  };
}

function Bar({ row, d, filled, onSeg, disabled, wait, guides, tap }: { row: 0 | 1; d: number; filled: number; onSeg: (i: number) => void; disabled: boolean; wait: boolean; guides: readonly number[]; tap: number | null }) {
  const k = useKitty();
  return (
    <div className="fr-bar" data-wait={wait}>
      {Array.from({ length: d }, (_, i) => (
        <button
          key={i}
          type="button"
          className="fr-seg"
          data-on={i < filled}
          data-row={row}
          disabled={disabled}
          aria-pressed={i < filled}
          aria-label={k.t(T.segment(i + 1, d))}
          data-guide={i === tap ? "tap" : undefined}
          onClick={() => onSeg(i)}
        />
      ))}
      {guides.map((g) => (
        <span key={g} className="fr-guide" style={{ left: `calc(${g * 100}% - 2px)` }} />
      ))}
    </div>
  );
}

type Phase = "build" | "decide" | "done";
type Rel = "top" | "bottom" | "same";

export function FractionsRound({ task, children }: { task: Task; children: ReactNode }) {
  const k = useKitty();
  const equal = task.kind === "equal";
  const { a, b, d } = task;
  const c = task.kind === "compare" ? task.c : 0;
  const [top, setTop] = useState(equal ? a : 0);
  const [bottom, setBottom] = useState(0);
  const [phase, setPhase] = useState<Phase>("build");
  const [guide, setGuide] = useState(false);

  useEffect(() => {
    k.setHat(null);
    if (task.kind === "compare") k.say(T.pCompare(frac(a, b), frac(task.c, d)), { mood: "curious" });
    else k.say(T.pEqual(frac(a, b), d), { mood: "curious", then: () => k.say(T.pEqualHint, { mood: "thinking" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fill = (row: 0 | 1, i: number) => {
    if (phase !== "build" || (equal && row === 0)) return;
    k.cut();
    const cur = row === 0 ? top : bottom;
    const n = cur === i + 1 ? i : i + 1;
    const den = row === 0 ? b : d;
    const nt = row === 0 ? n : top;
    const nb = row === 1 ? n : bottom;
    if (row === 0) setTop(n);
    else setBottom(n);
    if (n > 0) sfx.ding(n);
    else sfx.pop();
    const said = n > 0 ? frac(n, den) : { de: "0", tr: "0" };
    if (equal) {
      if (nb * b > a * d) k.say(T.cap(said), { mood: "thinking", then: () => k.say(T.pPastLine, { mood: "curious" }) });
      else if (nb * b === a * d) {
        setPhase("done");
        sfx.done();
        k.react("cheer");
        k.say(T.pEqualRight(frac(a, b), frac(nb, d)), { mood: "proud", then: () => k.say(T.pMore, { mood: "curious" }) });
      } else k.say(T.cap(said), { mood: "thinking" });
      return;
    }
    if (nt === a && nb === c) {
      sfx.group();
      setPhase("decide");
      k.say(T.cap(said), { mood: "happy", then: () => k.say(T.pAsk, { mood: "thinking" }) });
    } else if ((row === 0 && nt > a) || (row === 1 && nb > c)) k.say(T.cap(said), { mood: "thinking", then: () => k.say(T.pTooMany, { mood: "curious" }) });
    else if (row === 0 && nt === a) k.say(T.cap(said), { mood: "happy", then: () => k.say(T.pNowBottom, { mood: "curious" }) });
    else k.say(T.cap(said), { mood: "curious" });
  };

  const truth: Rel = a * d > c * b ? "top" : a * d < c * b ? "bottom" : "same";
  const decide = (rel: Rel) => {
    k.cut();
    if (rel === truth) {
      setPhase("done");
      sfx.done();
      k.react("cheer");
      k.say(T.pRight(frac(a, b), frac(c, d), truth), { mood: "happy", then: () => k.say(T.pMore, { mood: "curious" }) });
    } else {
      sfx.lookAgain();
      setGuide(true);
      k.say(T.pGentle, { mood: "thinking" });
    }
  };

  const guides = equal ? [a / b] : guide ? [a / b, c / d] : [];
  // Top first, then bottom: the bottom strip waits until the top is right. The hand rings the next part.
  const goal = equal ? (a * d) / b : c;
  const topDone = equal || top === a;
  const next = (have: number, want: number): number => (have < want ? have : want - 1);
  const tapTop = phase === "build" && !topDone ? next(top, a) : null;
  const tapBottom = phase === "build" && topDone && bottom !== goal ? next(bottom, goal) : null;
  useHelp(phase === "done" ? T.helpNext : phase === "decide" ? T.pHelpDecide : equal ? T.pHelpEqual : topDone ? T.pHelpBottom : T.pHelpTop);
  const hint = phase === "done" ? null : phase === "decide" ? T.pDoDecide : equal ? T.pDoEqual : topDone ? T.pDoBottom : T.pDoTop;
  const sign = truth === "top" ? ">" : truth === "bottom" ? "<" : "=";
  const row = (r: 0 | 1, target: [number | string, number], filled: number, den: number, wait: boolean, tap: number | null) => (
    <div className="fr-barrow">
      <b>
        <Txt line={r === 0 ? T.top : T.bottom} />
      </b>
      <Frac n={target[0]} d={target[1]} />
      <Bar row={r} d={den} filled={filled} onSeg={(i) => fill(r, i)} disabled={phase !== "build" || (equal && r === 0) || wait} wait={wait} guides={guides} tap={tap} />
      <span style={{ minWidth: 56 }}>{filled > 0 && <Frac n={filled} d={den} />}</span>
    </div>
  );

  return (
    <>
      <Scene>
        <div className="fr-bars">
          {row(0, [a, b], top, b, false, tapTop)}
          {row(1, equal ? [phase === "done" ? bottom : "?", d] : [c, d], bottom, d, phase === "build" && !topDone, tapBottom)}
        </div>
        <div className="fr-controls">
          {phase === "decide" && (
            <>
              <BigButton tone="plain" onClick={() => decide("top")}>
                <Txt line={T.pTop} />
              </BigButton>
              <BigButton tone="plain" onClick={() => decide("bottom")}>
                <Txt line={T.pBottom} />
              </BigButton>
              <BigButton tone="same" onClick={() => decide("same")}>
                <Txt line={T.pSame} />
              </BigButton>
            </>
          )}
          {phase === "done" && (
            <MathCard delay={0.2}>
              {equal ? (
                <>
                  <Frac n={bottom} d={d} big /> = <Frac n={a} d={b} big />
                </>
              ) : (
                <>
                  <Frac n={a} d={b} big /> {sign} <Frac n={c} d={d} big />
                </>
              )}
            </MathCard>
          )}
        </div>
      </Scene>
      <Actions>
        {hint && <Hint line={hint} silent={phase === "decide"} />}
        {children}
      </Actions>
      <style href="ki-tty-fractions" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
