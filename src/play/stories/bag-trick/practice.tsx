import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  FLY,
  Hint,
  JudgeButtons,
  MathCard,
  NumberChoices,
  Person,
  PickPlace,
  Scene,
  calmMotion,
  celebrate,
  joined,
  pick as pickLine,
  sfx,
  useCounting,
  useHelp,
  useKitty,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { ClothBagSvg } from "./art.tsx";
import { BagTrickLook, NutRow, Table, TrickCards, Trails } from "./parts.tsx";
import { T, whoKey } from "./text.ts";
import { addOf, cfgOf, readLine, readOptions, tipLine, tipOptions } from "./draws.ts";
import type { RoundSpec } from "./draws.ts";
import { groups, move, numberTrail, pictureTrail, progress, start } from "./trick.ts";
import type { Play } from "./trick.ts";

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
  // Each row with a right answer is drawn once per question: the tip at mount (or when she picks the add card
  // in example A), the reading row at mount. Only rounds that ask draw, so the place rule per key holds.
  const [tipRow, setTipRow] = useState<number[] | null>(() => (spec.choose || !(kind === "normal" || kind === "triple") ? null : tipOptions(spec.k, addOf(spec))));
  const [readRow] = useState<number[] | null>(() => (kind === "read" ? readOptions(s, s + spec.k, spec.k) : null));
  const predicts = kind === "normal" || kind === "triple";
  const locked = predicts ? tip === null : kind === "contrast" ? choice === null : false;
  const stage =
    add === null ? "choose" : ended ? "done" : predicts && tip === null ? "tip" : kind === "contrast" && choice === null ? "answer" : play?.phase === "end" ? "read" : "play";

  useEffect(() => {
    k.say(opening(spec), { mood: "curious" });
    // Mount only: the round's opening line, once per round (a new round is a new mount; spec is fixed for it).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: the round's opening line (spec is fixed for the round)

  const end = () => {
    setEnded(true);
    onDone?.();
  };
  const last = () => k.say(endLine, { mood: "curious" });

  const choose = (a: number) => {
    k.cut();
    setAdd(a);
    setTipRow(tipOptions(a / groups(cfgOf(kind, s, a)), a));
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
      celebrate(k, "task");
      k.say(T.tipRight, { mood: "proud", then: after });
      return;
    }
    k.react("wrongPick");
    k.say(T[tipLine(kind, t, share, add ?? 0)], { then: () => c.run("plate", share, { speak: true, then: after }) });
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
              celebrate(k, "task");
              k.say(T.cRight, { mood: "proud", then: last });
            } else {
              k.react("wrongPick");
              k.say(T.cAlwaysGentle, { then: () => c.run("cBags", 2 * s, { speak: true, then: last }) });
            }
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
      celebrate(k, "step");
      setOpen("bag");
      end();
      k.say(pickLine(T.readRight, whoKey(who)), { mood: "proud", then: last });
      return;
    }
    k.react("wrongPick");
    k.say(T[readLine(n, r)], { then: () => c.run("korbRow", share, { speak: true }) });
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
  const showNumbers = cfg && open && kind !== "triple";

  return (
    <Scene>
      <div className="bt-board">
        <TrickCards cards={cards} active={playing ? progress(play) : -1} />
        {/* While the contrast question waits the trails are empty; their rows would push the board past 768 px
            (the two long answers take two compact rows). They come in with the play, as the question goes. */}
        {stage !== "answer" && (
          <Trails numbers={showNumbers ? numberTrail(cfg) : null} pictures={playing && cfg ? pictureTrail(cfg).slice(0, progress(play) + 1) : null} tip={tip} />
        )}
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
                  <motion.span layoutId={`${prefix}-own`} className="bt-still" transition={calmMotion(k.calm, FLY)}>
                    <ClothBagSvg size={40} />
                  </motion.span>
                )}
              </span>
            }
          />
        </PickPlace>
        <div className="bt-under">
          {stage === "choose" && <NumberChoices options={[8, 12, 14]} onPick={choose} text={(a) => T.card.add(a)} label={T.label.addChoice} />}
          {stage === "tip" && tipRow && <NumberChoices options={tipRow} onPick={pickTip} label={T.label.tipRow} />}
          {stage === "answer" && (
            <JudgeButtons
              size="compact"
              choices={[
                { id: "always", line: T.cAlways },
                { id: "depends", line: T.cDepends },
              ]}
              onPick={answer}
            />
          )}
          {kind === "read" && phase === "end" && readRow && <NumberChoices options={readRow} onPick={read} picked={pick} label={T.label.bagClosed} disabled={ended} />}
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
