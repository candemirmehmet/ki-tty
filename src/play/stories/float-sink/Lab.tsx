// The hands-on part of every float-sink scene: guess in the table, drop into the tub, see, and the table fills.
// It tells the parent its phase (for the Hint) and sets KI-tty's help line itself.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, PickPlace, Piece, Txt, sfx, showMe, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LevelIcon, ThingPic } from "./art.tsx";
import type { ThingId } from "./art.tsx";
import { Outcome, ResultTable, TubView, floats } from "./parts.tsx";
import type { Row, Thing } from "./parts.tsx";
import { NAMES, T } from "./text.ts";

export type Guess = "float" | "sink";
type Guesses = Readonly<Partial<Record<ThingId, Guess>>>;
/** show: nothing to do here. watch: KI-tty is showing the first move. */
export type LabPhase = "guess" | "drop" | "watch" | "done" | "show";

export function labHint(phase: LabPhase, mode: LabProps["mode"]): Bi | null {
  if (phase === "guess") return mode === "allFirst" ? T.hintGuessAll : T.hintGuess;
  if (phase === "drop") return T.hintDrop;
  if (phase === "watch") return T.hintWatch;
  return null;
}

function labHelp(phase: LabPhase, mode: LabProps["mode"]): Bi | null {
  if (phase === "guess") return mode === "allFirst" ? T.helpGuessAll : T.helpGuess;
  if (phase === "drop") return T.helpDrop;
  // While KI-tty shows it, no help line of our own: k.say would drop her `then` chain and the demo
  // would stop half way. The kit then reads the hint aloud, which leaves the chain running.
  return null;
}

function GuessButtons({ id, mark, onGuess }: { id: ThingId; mark: boolean; onGuess: (g: Guess) => void }) {
  const k = useKitty();
  return (
    <span className="fs-guess" data-guide={mark ? "tap" : undefined}>
      {(["float", "sink"] as const).map((g) => (
        <button
          key={g}
          type="button"
          className="fs-gbtn"
          aria-label={k.t(T.guessBtn(id, g))}
          onClick={() => {
            sfx.tap();
            onGuess(g);
          }}
        >
          <LevelIcon level={g === "float" ? 0 : 2} size={20} />
          <Txt line={g === "float" ? T.float : T.sink} />
        </button>
      ))}
    </span>
  );
}

export interface LabProps {
  readonly things: readonly Thing[];
  /** each: guess, then drop, one by one. allFirst: every guess before any test. locked: only show. */
  readonly mode: "each" | "allFirst" | "locked";
  readonly guesses?: Guesses;
  readonly tested?: readonly ThingId[];
  /** An extra line after a thing's result. */
  readonly after?: (t: Thing) => Bi | undefined;
  readonly onDone?: (g: Guesses) => void;
  readonly onPhase?: (p: LabPhase) => void;
  /** A "Zeig es mir" button: KI-tty guesses and drops the first thing herself. Its lines name the cork. */
  readonly teach?: boolean;
  readonly highlight?: ThingId | null;
  readonly swap?: Readonly<Partial<Record<ThingId, ThingId>>>;
  /** Shown in place of the table. */
  readonly side?: ReactNode;
}

export function Lab({ things, mode, guesses: g0 = {}, tested: t0 = [], after, onDone, onPhase, teach = false, highlight = null, swap, side }: LabProps) {
  const k = useKitty();
  const [guesses, setGuessState] = useState<Guesses>(g0);
  const [tested, setTestedState] = useState<readonly ThingId[]>(t0);
  const [demo, setDemo] = useState<"off" | "run" | "used">("off");
  // The demo's later chain reads these, not the closure of the click that started it.
  const gRef = useRef(guesses);
  const tRef = useRef(tested);
  const setGuesses = (g: Guesses) => {
    gRef.current = g;
    setGuessState(g);
  };
  const setTested = (t: readonly ThingId[]) => {
    tRef.current = t;
    setTestedState(t);
  };

  const open = things.filter((t) => !tested.includes(t.id));
  const allGuessed = things.every((t) => guesses[t.id]);
  const active = mode === "each" ? open[0] : undefined;
  const phase: LabPhase =
    mode === "locked"
      ? "show"
      : demo === "run"
        ? "watch"
        : open.length === 0
          ? "done"
          : mode === "each"
            ? active && guesses[active.id]
              ? "drop"
              : "guess"
            : allGuessed
              ? "drop"
              : "guess";
  // The one thing to do next: its row is yellow and the show-me hand points at it.
  const target = mode === "each" ? active : phase === "guess" ? things.find((t) => !guesses[t.id]) : open[0];
  const canDrop = (t: Thing): boolean =>
    mode !== "locked" && demo !== "run" && !tested.includes(t.id) && !!guesses[t.id] && (mode === "allFirst" ? allGuessed : t === active);

  useEffect(() => onPhase?.(phase), [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(labHelp(phase, mode));

  const guess = (t: Thing, g: Guess) => {
    if (demo === "run") return;
    const next = { ...guesses, [t.id]: g };
    setGuesses(next);
    if (mode === "each") k.say(T.tipNow(g), { mood: "curious" });
    else if (things.every((x) => next[x.id])) k.say(T.pTest, { mood: "curious" });
  };

  const drop = (t: Thing, byKitty: boolean) => {
    const before = tRef.current;
    const nextTested = [...before, t.id];
    setTested(nextTested);
    if (floats(t)) {
      sfx.pop();
      k.react("hop");
    } else {
      sfx.tumble();
      k.react("squash");
    }
    const left = things.some((x) => !nextTested.includes(x.id));
    const finish = () => {
      if (byKitty) {
        setDemo("used");
        k.say(T.demoYou, { mood: "happy" });
      } else if (left && mode === "each" && before.length === t0.length) k.say(T.nextOne, { mood: "curious" });
      if (!left) onDone?.(gRef.current);
    };
    const extra = after?.(t);
    k.say(floats(t) ? T.floats(t.id) : T.sinks(t.id), {
      mood: floats(t) ? "happy" : "curious",
      then: () => (extra ? k.say(extra, { mood: "confused", then: finish }) : finish()),
    });
  };

  const place = (piece: string, spot: string): boolean => {
    const t = things.find((x) => x.id === piece);
    if (demo === "run") return false; // KI-tty is showing it: do not talk over her
    if (spot !== "tub" || !t || !canDrop(t)) {
      k.say(T.guessFirst, { mood: "thinking" });
      return false;
    }
    drop(t, false);
    return true;
  };

  // KI-tty makes the first move once: her guess, the hand from the thing to the tub, the drop.
  const runDemo = () => {
    const t = target;
    if (!t) return;
    setDemo("run");
    k.say(T.demoGuess, {
      mood: "proud",
      then: () => {
        showMe();
        k.later(1600, () => {
          sfx.tap();
          setGuesses({ ...gRef.current, [t.id]: floats(t) ? "float" : "sink" });
          k.later(600, () => {
            showMe();
            k.say(T.demoDrop, { then: () => k.later(500, () => drop(t, true)) });
          });
        });
      },
    });
  };
  const showTeach = teach && demo === "off" && phase === "guess" && tested.length === t0.length;

  const rows: Row[] = things.map((t) => {
    const g = guesses[t.id];
    const done = tested.includes(t.id);
    const pic =
      canDrop(t) || (demo === "run" && t === target && g) ? (
        <Piece id={t.id} label={{ de: NAMES[t.id].de, tr: NAMES[t.id].tr }} wiggle={t === target} guide={t === target} className="fs-piece">
          <ThingPic id={t.id} size={38} />
        </Piece>
      ) : (
        <span className={done || mode === "locked" ? "" : "fs-dim"}>
          <ThingPic id={t.id} size={38} />
        </span>
      );
    const wantsGuess = !g && mode !== "locked" && !done && (mode === "allFirst" || t === active);
    const tip = wantsGuess ? (
      <GuessButtons id={t.id} mark={t === target} onGuess={(x) => guess(t, x)} />
    ) : g ? (
      <Outcome level={g === "float" ? 0 : 2} />
    ) : (
      <span className="fs-dash">·</span>
    );
    return { t, pic, tip, got: done ? <Outcome level={t.level} /> : null, hi: highlight === t.id || (mode !== "locked" && t === target) };
  });

  return (
    <PickPlace onPlace={place}>
      <div className="fs-lab">
        <TubView order={things} inTub={tested} accepts={mode !== "locked" && (things.some(canDrop) || demo === "run")} swap={swap} highlight={highlight} />
        <div className="fs-labcol">
          {side ?? <ResultTable rows={rows} tipHead={T.yourTip} />}
          {showTeach && (
            <BigButton tone="plain" onClick={runDemo}>
              <Txt line={T.showBtn} />
            </BigButton>
          )}
        </div>
      </div>
    </PickPlace>
  );
}
