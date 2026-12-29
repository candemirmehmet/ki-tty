// P01 practice: in or out (normal and steep A), in both rows (steep B), KI-tty's even-number claim (steep C, the first
// round after each "Steiler"). One control group in Actions at a time: the verdict, then "Fertig malen", then the bar.
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BackArrow,
  Hint,
  HundredBoard,
  JudgeButtons,
  KIT,
  NumberChoices,
  PracticeBar,
  Scene,
  multiplesOf,
  must,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Band, BoardLayer, HundredBoardProps, Kitty, Practice } from "../../kit/index.ts";
import { COLOR, PencilSvg, RowSign } from "./art.tsx";
import { claimC, guessOf, nextNormal, nextSteep, pairOptions } from "./draws.ts";
import type { Round } from "./draws.ts";
import { pairAt } from "./rows.ts";
import { FillButton, Stage, useActionsFocus, useIdleTap, useKeys } from "./stage.tsx";
import { T } from "./text.ts";

type Paint = NonNullable<HundredBoardProps["paint"]>;
type Rings = NonNullable<HundredBoardProps["ringSeq"]>;
type Focus = NonNullable<HundredBoardProps["focus"]>;

interface PState {
  readonly round: Round;
  readonly guess: "in" | "out" | null;
  readonly band: Band;
  /** Goes up with every round: the round's key. */
  readonly n: number;
}

export interface TimesPractice {
  readonly st: PState | null;
  /** The first round after "Jetzt üben", with the scene line. */
  start(): void;
  /** For PracticeBar: "Nochmal" keeps the band, "Steiler" switches it. */
  readonly bar: Practice<"n">;
}

const rowName = (r: number) => T.practice.rowLabel[r] ?? must(T.practice.rowLabel[2], "row label");

/** Says a new round's first part: the ask (and KI-tty's guess), the pair line, or the claim. */
function sayRound(k: Kitty, st: PState, first: boolean): void {
  const { round, guess } = st;
  if (round.kind === "B") {
    const p = pairAt(round.pair ?? 0);
    k.say(T.steep.both[`${p.b}_${p.a}`] ?? T.steep.bothHint);
    return;
  }
  if (round.kind === "C") {
    k.say(round.n === 8 ? T.steep.claimTrue : T.steep.claim, { mood: "proud" });
    return;
  }
  const ask = () => k.say(T.practice.ask[round.r] ?? T.practice.hint, guess ? { then: () => k.say(guess === "in" ? T.practice.kittyIn : T.practice.kittyOut, { mood: "proud" }) } : undefined);
  if (first) k.say(T.practice.scene, { then: ask });
  else ask();
}

export function useTimesPractice(): TimesPractice {
  const k = useKitty();
  const [st, setSt] = useState<PState | null>(null);
  const cur = useRef(st);
  cur.current = st;
  const begin = (next: PState, first: boolean) => {
    cur.current = next;
    setSt(next);
    sayRound(k, next, first);
  };
  const next = (band?: Band) => {
    const was = cur.current;
    const b = band ?? was?.band ?? "normal";
    const prev = was?.round ?? null;
    // "Steiler" from the normal band always opens with the claim round.
    const round = b === "steep" ? (was?.band !== "steep" ? claimC() : nextSteep(prev)) : nextNormal(prev);
    begin({ round, guess: guessOf(round), band: b, n: (was?.n ?? 0) + 1 }, false);
  };
  return {
    st,
    start() {
      const round = nextNormal(cur.current?.round ?? null);
      begin({ round, guess: guessOf(round), band: "normal", n: (cur.current?.n ?? 0) + 1 }, true);
    },
    bar: { nums: null, band: st?.band ?? "normal", round: st?.n ?? 0, next },
  };
}

export function PracticeView({ p, onBack }: { p: TimesPractice; onBack: () => void }) {
  const st = p.st;
  if (!st) return null;
  const bar = (guide: boolean) => <PracticeBar practice={p.bar} back={{ label: KIT.back, onClick: onBack }} guide={guide} />;
  // A way out from the first moment of a round; the bar brings its own arrow once it shows.
  const back = <BackArrow label={KIT.back} onClick={onBack} />;
  if (st.round.kind === "B") return <BothRound key={st.n} round={st.round} bar={bar} back={back} />;
  if (st.round.kind === "C") return <ClaimRound key={st.n} round={st.round} bar={bar} back={back} />;
  return <InOutRound key={st.n} round={st.round} guess={st.guess} bar={bar} back={back} />;
}

type Bar = (guide: boolean) => ReactNode;

const rowLayer = (id: string, cells: readonly number[]): BoardLayer => ({ id, cells, look: "fill", color: COLOR.row, state: T.cell.painted });

function InOutRound({ round, guess, bar, back }: { round: Round; guess: "in" | "out" | null; bar: Bar; back: ReactNode }) {
  const k = useKitty();
  const key = useKeys();
  const act = useRef<HTMLDivElement>(null);
  const { r, n } = round;
  const [phase, setPhase] = useState<"verdict" | "fill" | "paint" | "done">("verdict");
  const [picked, setPicked] = useState<"in" | "out" | null>(null);
  const [painted, setPainted] = useState<readonly number[]>([r, 2 * r, 3 * r]);
  const [paint, setPaint] = useState<Paint | null>(null);
  useActionsFocus(act, phase);
  // Paint and done: the bar is the live part, so the help says "Nochmal" or "Steiler" (not the verdict help).
  useHelp(phase === "verdict" ? T.practice.help : phase === "fill" ? T.any.fillHint : T.practice.next);

  const pick = (id: "in" | "out") => {
    k.cut();
    setPicked(id);
    setPhase("fill");
    k.say(T.any.fillHint);
  };
  const fill = () => {
    k.cut();
    const all = multiplesOf(r);
    const rest = all.filter((x) => x > 3 * r);
    setPainted(all);
    // At least 1.5 s of painting, so the Schau zu reads as a show for every row (and "Nochmal" can meet it).
    setPaint({
      key: key(),
      layer: "row",
      cells: rest,
      stagger: Math.max(60, Math.round(1500 / Math.max(rest.length, 1))),
      onDone: () => {
        setPhase("done");
        const right = picked === round.verdict;
        const line = round.verdict === "in" ? (right ? T.practice.rightIn : T.practice.lookIn) : right ? T.practice.rightOut : T.practice.lookOut;
        const after = () => k.say(T.practice.next);
        const kitty = () => {
          if (guess !== round.verdict && right) k.react("tumble", { item: <PencilSvg size={40} /> });
          k.say(guess === round.verdict ? T.practice.kittyGood : T.practice.kittyOops, { then: after });
        };
        k.say(line, { then: guess ? kitty : after });
      },
    });
    setPhase("paint");
  };

  return (
    <>
      <Scene>
        <Stage
          className={`times-board-round-${round.kind}${guess ? " times-board-claim" : ""}`}
          sign={<RowSign name={rowName(r)} nums={[r, 2 * r, 3 * r]} />}
          col={phase === "verdict" ? <Hint line={T.practice.hint} silent /> : phase === "fill" ? <Hint line={T.any.fillHint} silent /> : phase === "done" ? <Hint line={T.practice.next} silent /> : null}
        >
          {(pitch) => <HundredBoard pitch={pitch} label={T.board.label} layers={[rowLayer("row", painted)]} rings={[{ n, strong: true }]} paint={paint} />}
        </Stage>
      </Scene>
      <Actions compact>
        <div ref={act} className="tb-act">
          {(phase === "verdict" || phase === "fill") && back}
          {phase === "verdict" && (
            <JudgeButtons
              size="compact"
              choices={[
                { id: "in", line: T.practice.yes },
                { id: "out", line: T.practice.no },
              ]}
              onPick={pick}
            />
          )}
          {phase === "fill" && <FillButton onClick={fill} />}
          {(phase === "paint" || phase === "done") && bar(phase === "done")}
        </div>
      </Actions>
    </>
  );
}

function BothRound({ round, bar, back }: { round: Round; bar: Bar; back: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const key = useKeys();
  const idle = useIdleTap();
  const act = useRef<HTMLDivElement>(null);
  const P = pairAt(round.pair ?? 0);
  const { a, b } = P;
  const [phase, setPhase] = useState<"hunt" | "next" | "fill" | "paint" | "done">("hunt");
  const [big, setBig] = useState<readonly number[]>(() => multiplesOf(b, P.open));
  const [found, setFound] = useState<readonly number[]>([]);
  const [opts, setOpts] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [paint, setPaint] = useState<Paint | null>(() => ({ key: key(), layer: "big", cells: multiplesOf(b, P.open) }));
  const [rings, setRings] = useState<Rings | null>(null);
  const [focus] = useState<Focus>(() => ({ key: key() }));
  useActionsFocus(act, phase);
  useHelp(phase === "hunt" ? T.steep.bothHelp : phase === "next" ? T.steep.nextHelp : phase === "fill" ? T.any.fillHint : T.practice.next);

  const counted = count.shown("hop");
  const glow = Array.from({ length: counted }, (_, i) => (i + 1) * a).filter((x) => x <= 100);

  const tap = (n: number) => {
    if (phase === "done") {
      idle(T.practice.next);
      return;
    }
    if (phase !== "hunt" || found.includes(n)) return;
    k.cut();
    if (n % a === 0 && n % b === 0) {
      sfx.place();
      const next = [...found, n];
      setFound(next);
      if (next.length === 3) {
        setOpts(pairOptions(round.pair ?? 0));
        setPhase("next");
        k.say(T.steep.next);
      }
      return;
    }
    k.react("wrongPick");
    if (n % b === 0) {
      k.say(T.steep.bothGentle);
      // The smaller row hopped from 0 to just past her cell, each landing said.
      count.run("hop", Math.floor(n / a) + 1, { say: (i) => String(i * a) });
    } else k.say(T.steep.bothWhite);
  };
  const choose = (n: number) => {
    k.cut();
    if (n === P.right) {
      setPicked(null);
      setPhase("fill");
      k.say(T.steep.nextRight);
      return;
    }
    setPicked(n);
    k.react("wrongPick");
    setRings({ key: key(), cells: P.both });
    k.say(T.steep.nextGentle);
  };
  const fill = () => {
    k.cut();
    const allB = multiplesOf(b);
    const allA = multiplesOf(a);
    setBig(allB);
    setPhase("paint");
    setPaint({
      key: key(),
      layer: "big",
      cells: allB.filter((x) => x > P.open),
      onDone: () => {
        setFound(allA);
        setPaint({
          key: key(),
          layer: "found",
          cells: allA.filter((x) => !P.both.includes(x)),
          stagger: 40,
          onDone: () => {
            setPhase("done");
            k.say(T.steep.bothSee, { then: () => k.say(T.practice.next) });
          },
        });
      },
    });
  };

  // Hunt: the open lines are hers. Next and fill: no cell counts, so the board is closed and a tap gets the help.
  const open = phase === "hunt" ? (x: number) => x <= P.open : phase === "next" || phase === "fill" ? () => false : undefined;
  return (
    <>
      <Scene>
        <Stage
          className={`times-board-round-${round.kind}`}
          sign={<RowSign name={rowName(b)} sought={{ painted: T.sign.painted, sought: T.sign.sought, row: rowName(a) }} />}
          signLines={2}
          col={
            phase === "hunt" ? (
              <Hint line={T.steep.bothHint} />
            ) : phase === "next" ? (
              <Hint line={T.steep.nextHint} silent />
            ) : phase === "fill" ? (
              <Hint line={T.any.fillHint} />
            ) : phase === "done" ? (
              <Hint line={T.practice.next} silent />
            ) : null
          }
        >
          {(pitch) => (
            <div data-l={P.L} className="tb-pair">
              <HundredBoard
                pitch={pitch}
                label={T.board.label}
                layers={[rowLayer("big", big), { id: "found", cells: found, look: "rim", color: COLOR.second, state: T.cell.rim }]}
                glow={glow}
                ringSeq={rings}
                open={open}
                onTap={tap}
                paint={paint}
                focus={focus}
              />
            </div>
          )}
        </Stage>
      </Scene>
      <Actions compact>
        <div ref={act} className="tb-act">
          {(phase === "hunt" || phase === "next" || phase === "fill") && back}
          {phase === "next" && <NumberChoices options={opts} picked={picked} onPick={choose} />}
          {phase === "fill" && <FillButton onClick={fill} />}
          {(phase === "paint" || phase === "done") && bar(phase === "done")}
        </div>
      </Actions>
    </>
  );
}

function ClaimRound({ round, bar, back }: { round: Round; bar: Bar; back: ReactNode }) {
  const k = useKitty();
  const key = useKeys();
  const idle = useIdleTap();
  const act = useRef<HTMLDivElement>(null);
  const right = round.n === 8;
  const four = multiplesOf(4);
  const [phase, setPhase] = useState<"verdict" | "tap" | "done" | "shown">("verdict");
  const said = useRef<"yes" | "no">("yes");
  const [dots, setDots] = useState<readonly number[]>([]);
  const [eight, setEight] = useState<readonly number[]>([]);
  const [paint, setPaint] = useState<Paint | null>(null);
  // No board focus until her verdict: the verdict buttons are the round's live part.
  const [focus, setFocus] = useState<Focus | null>(null);
  useActionsFocus(act, phase === "shown" ? "done" : phase);
  const check = right ? T.steep.claimCheckTrue : T.steep.claimCheck;
  useHelp(phase === "verdict" ? (right ? T.steep.claimTrueHelp : T.steep.claimHelp) : phase === "tap" ? check : T.practice.next);

  const pick = (id: "yes" | "no") => {
    k.cut();
    said.current = id;
    setPhase("tap");
    setFocus({ key: key(), n: round.n });
    k.say(check);
  };
  const tap = (n: number) => {
    if (phase === "done" || phase === "shown") {
      idle(T.practice.next);
      return;
    }
    if (phase !== "tap" || n !== round.n) return;
    k.cut();
    sfx.place();
    setPhase("done");
    if (right) {
      const cells = multiplesOf(8);
      setEight(cells);
      setPaint({ key: key(), layer: "eight", cells, onDone: () => setPhase("shown") });
      k.say(T.steep.claimTrueSee, { then: () => k.say(T.practice.kittyGood, { then: () => k.say(T.practice.next) }) });
      return;
    }
    // 6 rings and stays white through claimOops and her answer line; the 2 row paints under the 4 row with claimFix
    // (script 2.2 C; calm: at once).
    const fix = () => {
      setDots(multiplesOf(2));
      setPaint({ key: key(), layer: "dots", cells: multiplesOf(2).filter((x) => x % 4 !== 0), onDone: () => setPhase("shown") });
      k.say(T.steep.claimFix, { then: () => k.say(T.practice.next) });
    };
    k.react("tumble", { item: <PencilSvg size={40} /> });
    k.say(T.steep.claimOops, {
      mood: "confused",
      then: () => k.say(said.current === "no" ? T.four.youRight : T.four.weBoth, { mood: "happy", then: fix }),
    });
  };

  return (
    <>
      <Scene>
        <Stage
          className={`times-board-round-${round.kind}`}
          sign={<RowSign name={rowName(4)} nums={[4, 8, 12]} />}
          col={phase === "verdict" ? <Hint line={T.four.hint} /> : phase === "tap" ? <Hint line={check} silent /> : phase === "shown" ? <Hint line={T.practice.next} silent /> : null}
        >
          {(pitch) => (
            <HundredBoard
              pitch={pitch}
              label={T.board.label}
              layers={[
                { id: "dots", cells: dots, look: "dots", color: COLOR.dots, state: T.cell.dots },
                rowLayer("four", four),
                { id: "eight", cells: eight, look: "rim", color: COLOR.second, state: T.cell.rim },
              ]}
              rings={phase === "verdict" || phase === "tap" ? [] : [{ n: round.n, strong: true }]}
              open={phase === "verdict" ? () => false : phase === "tap" ? (x) => x === round.n : undefined}
              onTap={tap}
              paint={paint}
              focus={focus}
            />
          )}
        </Stage>
      </Scene>
      <Actions compact>
        <div ref={act} className="tb-act">
          {(phase === "verdict" || phase === "tap") && back}
          {phase === "verdict" && (
            <JudgeButtons
              size="compact"
              choices={[
                { id: "yes", line: T.steep.claimYes },
                { id: "no", line: T.steep.claimNo },
              ]}
              onPick={pick}
            />
          )}
          {(phase === "done" || phase === "shown") && bar(phase === "shown")}
        </div>
      </Actions>
    </>
  );
}
