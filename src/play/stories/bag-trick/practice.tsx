import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { BigButton, Hint, MathCard, NumberChoices, Person, PickPlace, Scene, Txt, joined, pick as pickLine, randInt, sfx, useCounting, useHelp, useKitty } from "../../kit/index.ts";
import type { Bi, Draw, PracticeSpec, Who } from "../../kit/index.ts";
import { ClothBagSvg } from "./art.tsx";
import { BagTrickLook, NutRow, Table, TrickCards, Trails } from "./parts.tsx";
import { T, whoKey } from "./text.ts";
import { groups, move, numberTrail, pictureTrail, progress, start, unitsFor } from "./trick.ts";
import type { Cfg, Play } from "./trick.ts";

// kind 0 normal; Steiler: 1 the tripling trick, 2 the reading trick, 3 the contrast (the bag stays).
// k is one share of the add-amount (the end of the trick), s the person's secret number.
export type K = "kind" | "k" | "s" | "who";
export const SPEC: PracticeSpec<K> = {
  normal: { kind: [0, 0], k: [2, 10], s: [4, 20], who: [0, 3] },
  // Raw draws: specOf folds k and s into each kind's own range, so the three kinds come up equally often
  // (a `where` filter made the reading trick two rounds in three).
  steep: { kind: [1, 3], k: [0, 11], s: [0, 119], who: [0, 3] },
};

/** Each Steiler kind's range: [k min, k count, s min, s count]. Triple k 2 to 3, s 4 to 15; read s 10 to 40; contrast s 3 to 12. */
const STEEP: Readonly<Record<number, readonly [number, number, number, number]>> = { 1: [2, 2, 4, 12], 2: [2, 4, 10, 31], 3: [2, 4, 3, 10] };

export type Kind = "normal" | "triple" | "read" | "contrast";
export interface RoundSpec {
  readonly kind: Kind;
  readonly who: Who;
  readonly s: number;
  /** One share; ignored while she still chooses the add card (example A). */
  readonly k: number;
  /** Example A: she chooses the add card first. */
  readonly choose?: boolean;
}

const WHO: readonly Who[] = ["papa", "mama", "dede", "babaanne"];
const KINDS: readonly Kind[] = ["normal", "triple", "read", "contrast"];

export function specOf(d: Draw<K>): RoundSpec {
  const r = STEEP[d.kind];
  if (!r) return { kind: KINDS[d.kind], who: WHO[d.who], s: d.s, k: d.k };
  return { kind: KINDS[d.kind], who: WHO[d.who], k: r[0] + (d.k % r[1]), s: r[2] + (d.s % r[3]) };
}

function cfgOf(kind: Kind, s: number, add: number): Cfg {
  const copies = kind === "triple" ? 2 : 1;
  return { open: false, n: s, copies, add, units: unitsFor(add, copies + 1), last: kind === "read" ? "read" : kind === "contrast" ? "addOwn" : "away" };
}

const addOf = (spec: RoundSpec) => (spec.kind === "triple" ? 3 : 2) * spec.k;

function opening(spec: RoundSpec): Bi {
  if (spec.choose) return T.exAScene;
  const w = whoKey(spec.who);
  return pickLine(spec.kind === "triple" ? T.pTriple : spec.kind === "read" ? T.pRead : spec.kind === "contrast" ? T.pContrast : T.pScene, w);
}

/**
 * One play with a closed bag: example A (she chooses the add card) and every practice round. The tip,
 * the answer (Steiler C) or nothing (Steiler B) comes first; then the cards; then the end.
 */
export function Round({ spec, prefix, endLine, doneHelp, onDone }: { spec: RoundSpec; prefix: string; endLine: Bi; doneHelp: Bi; onDone?: () => void }) {
  const k = useKitty();
  const c = useCounting();
  const { kind, who, s } = spec;
  const [add, setAdd] = useState<number | null>(spec.choose ? null : addOf(spec));
  const cfg = add === null ? null : cfgOf(kind, s, add);
  const share = cfg ? add! / groups(cfg) : spec.k;
  const r = s + share;
  // joined() adds no full stop, so r ends each bubble: said, readSays then readSaysTail; as help, the tail first.
  const readSays = joined(pickLine(T.readSaysLead, whoKey(who)), r);
  const readSaysHelp = joined(T.readSaysTail, pickLine(T.readSaysLead, whoKey(who)), r);
  const [play, setPlay] = useState<Play | null>(() => (spec.choose ? null : start(cfgOf(kind, s, addOf(spec)))));
  const [tip, setTip] = useState<number | null>(null);
  const [choice, setChoice] = useState<"always" | "depends" | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [open, setOpen] = useState<"bag" | "pile" | undefined>(undefined);
  const [near] = useState(() => [-1, 1, 2][randInt(0, 2)]);
  const predicts = kind === "normal" || kind === "triple";
  const locked = predicts ? tip === null : kind === "contrast" ? choice === null : false;
  const stage =
    add === null ? "choose" : ended ? "done" : predicts && tip === null ? "tip" : kind === "contrast" && choice === null ? "answer" : play?.phase === "end" ? "read" : "play";

  useEffect(() => {
    k.say(opening(spec), { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const end = () => {
    setEnded(true);
    onDone?.();
  };
  const last = () => k.say(endLine, { mood: "curious" });

  const choose = (a: number) => {
    k.cut();
    setAdd(a);
    k.say(T.predict);
  };

  const pickTip = (t: number) => {
    k.cut();
    setTip(t);
    if (!play && cfg) setPlay(start(cfg));
    if (kind === "triple") k.say(pickLine(T.tipSetPlay, whoKey(who)), { then: () => k.say(T.cardTriple) });
    else k.say(pickLine(T.tipSet, whoKey(who)));
  };

  const answer = (a: "always" | "depends") => {
    k.cut();
    setChoice(a);
    k.say(T.hintBagDouble);
  };

  const verdict = () => {
    const t = tip ?? 0;
    const after = kind === "normal" ? () => k.say(pickLine(T.reveal, whoKey(who)), { then: last }) : last;
    if (t === share) {
      sfx.done();
      k.react("cheer");
      k.say(T.tipRight, { mood: "proud", then: after });
      return;
    }
    k.setMood("thinking");
    const line = kind === "triple" ? T.tipThird : t === add ? T.tipAll : t === 5 ? T.tipFive : T.tipOther;
    k.say(line, { then: () => c.run("plate", share, { speak: true, then: after }) });
  };

  const place = (piece: string, spot: string): boolean => {
    if (!play || locked || ended) return false;
    const { play: next, ev } = move(play, piece, spot);
    if (ev === "none") return false;
    if (ev === "wrongDouble" || ev === "halfWrong" || ev === "awayWrong" || ev === "readBagStays") {
      k.cut();
      const triple = kind === "triple";
      k.say(
        ev === "wrongDouble"
          ? triple
            ? T.cardTriple
            : T.wrongDouble
          : ev === "halfWrong"
            ? triple
              ? T.cardThirds
              : T.halfWrong
            : ev === "awayWrong"
              ? T.bagAwayWrong
              : T.readBagStays,
      );
      return false;
    }
    setPlay(next);
    if (ev === "doubled") {
      k.cut();
      k.say(T.cardAdd);
    } else if (ev === "added") {
      k.cut();
      sfx.group();
      k.say(kind === "triple" ? T.cardThirds : T.cardHalve);
    } else if (ev === "halved") {
      k.cut();
      sfx.group();
      if (kind === "read") k.say(readSays, { then: () => k.say(T.readSaysTail) });
      else k.say(kind === "contrast" ? T.cardAddOwn : T.cardAway);
    } else if (ev === "done") {
      k.cut();
      if (kind === "read") {
        // The cut may have stopped readSays before its pick sentence: say it again.
        k.say(T.hintReadPick);
        return true;
      }
      end();
      if (kind === "contrast") {
        setOpen("pile");
        k.say(pickLine(T.cEnd, whoKey(who)), {
          then: () => {
            if (choice === "depends") {
              k.react("cheer");
              k.say(T.cRight, { mood: "proud", then: last });
            } else k.say(T.cAlwaysGentle, { mood: "thinking", then: () => c.run("cBags", 2 * s, { speak: true, then: last }) });
          },
        });
        return true;
      }
      if (kind === "normal") setOpen("bag");
      k.say(T.endCount, { then: () => c.run("plate", share, { speak: true, then: verdict }) });
    }
    return true;
  };

  const read = (n: number) => {
    k.cut();
    setPick(n);
    if (n === s) {
      sfx.done();
      setOpen("bag");
      end();
      k.say(pickLine(T.readRight, whoKey(who)), { mood: "proud", then: last });
      return;
    }
    sfx.lookAgain();
    k.setMood("thinking");
    k.say(T.readOther, { then: () => c.run("korbRow", share, { speak: true }) });
  };

  // What to do now, in one sentence (hint) and in KI-tty's patient words (help).
  const phase = play?.phase;
  const fives = cfg?.units.includes("five") ?? false;
  const [hint, help]: [Bi | null, Bi] =
    stage === "choose"
      ? [T.hintChoose, T.helpChoose]
      : stage === "tip"
        ? [T.hintPredict, spec.choose ? T.helpPredict : T.helpP]
        : stage === "answer"
          ? [T.hintAnswer, T.helpContrast]
          : stage === "done"
            ? [null, doneHelp]
            : stage === "read"
              ? [T.hintReadPick, joined(T.helpReadPickTail, pickLine(T.helpReadPickLead, whoKey(who)), r)]
              : phase === "double"
                ? kind === "triple"
                  ? [T.cardTriple, T.cardTriple]
                  : [T.hintBagDouble, T.helpBagDouble]
                : phase === "add"
                  ? [T.hintAdd, fives ? T.helpAddFives : T.helpAdd]
                  : phase === "halve"
                    ? kind === "triple"
                      ? [T.cardThirds, T.cardThirds]
                      : [T.hintBagHalve, T.helpBagHalve]
                    : kind === "read"
                      ? [T.hintRead, readSaysHelp]
                      : kind === "contrast"
                        ? [T.cardAddOwn, T.cardAddOwn]
                        : [T.hintBagAway, T.cardAway];
  useHelp(help);

  const addCard = add === null ? null : T.card.add(add);
  const cards: (Bi | null)[] =
    kind === "triple"
      ? [T.card.triple, addCard, T.card.third, T.card.awayThe]
      : kind === "read"
        ? [T.card.double, addCard, T.card.halve]
        : kind === "contrast"
          ? [T.card.double, addCard, T.card.halve, T.card.addOwn]
          : [T.card.double, addCard, T.card.halve, T.card.awayThe];
  const playing = play && !locked;
  // One neighbour only, drawn once: with k - 1, k and k + 1 the answer was always the middle of a run.
  const options = [...new Set([share, share + near, add ?? 0, 5])].filter((x) => x >= 1);
  const readOptions = [s, s + (near === 2 ? 1 : near), r, r + share];
  const showNumbers = cfg && open && kind !== "triple";

  return (
    <Scene>
      <div className="bt-board">
        <TrickCards cards={cards} active={playing ? progress(play) : -1} />
        <Trails numbers={showNumbers ? numberTrail(cfg) : null} pictures={playing && cfg ? pictureTrail(cfg).slice(0, progress(play) + 1) : null} tip={tip} />
        <PickPlace onPlace={place}>
          <Table
            play={play}
            prefix={prefix}
            plateTo="kitty"
            shown={c.shown}
            open={open}
            locked={locked}
            left={
              <span className="bt-person">
                <Person who={who} size={64} />
                {!play && (
                  <motion.span layoutId={k.calm ? undefined : `${prefix}-own`} className="bt-still">
                    <ClothBagSvg size={40} />
                  </motion.span>
                )}
              </span>
            }
          />
        </PickPlace>
        <div className="bt-under">
          {stage === "choose" && <NumberChoices options={[8, 12, 14]} onPick={choose} text={(a) => T.card.add(a)} label={T.label.addChoice} guide />}
          {stage === "tip" && <NumberChoices options={options} onPick={pickTip} label={T.label.tipRow} guide />}
          {stage === "answer" && (
            <>
              <BigButton tone="plain" pop onClick={() => answer("always")}>
                <Txt line={T.cAlways} />
              </BigButton>
              <BigButton tone="plain" pop onClick={() => answer("depends")}>
                <Txt line={T.cDepends} />
              </BigButton>
            </>
          )}
          {kind === "read" && phase === "end" && (
            <NumberChoices options={readOptions} onPick={read} picked={pick} label={T.label.bagClosed} guide={!ended} disabled={ended} />
          )}
          {kind === "read" && ended && (
            <>
              <NutRow n={s} size={12} cols={10} />
              <MathCard>
                {r} − {share} = {s}
              </MathCard>
            </>
          )}
          {kind === "contrast" && ended && (
            <MathCard>
              {s} + {s} + {share} = {2 * s + share}
            </MathCard>
          )}
        </div>
        {hint && <Hint line={hint} />}
      </div>
      <BagTrickLook />
    </Scene>
  );
}
