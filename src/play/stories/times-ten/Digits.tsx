// Digits in houses: a street that shows a number (digits fly when it changes), and the hands-on move
// where she drags every digit to its new house and then lays the zeros that keep the empty places.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BigButton, Decision, PickPlace, Piece, Spot, Txt, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { HOUSES, digitAt, houseVar } from "./parts.tsx";
import { T } from "./text.ts";

const SPRING = { type: "spring", stiffness: 260, damping: 20 } as const;
const houseName = (h: number): Bi => T.house[h] ?? T.title;

/** A number in the four houses. Digits keep their identity from the left, so times or divided by ten moves them. */
export function DigitStreet({ value, prefix, label }: { value: number; prefix: string; label: Bi }) {
  const k = useKitty();
  const len = String(value).length;
  return (
    <div className="tt-dstreet" role="img" aria-label={`${k.t(label)}: ${value}`}>
      {HOUSES.map((h) => {
        const d = digitAt(value, h);
        const i = len - 1 - h;
        return (
          <div key={h} className="tt-cell" style={houseVar(h)}>
            <span className="tt-dname">
              <Txt line={houseName(h)} />
            </span>
            <span className="tt-box">
              {d !== null && (
                <motion.span
                  key={k.calm ? `${value}-${h}` : `d${i}`}
                  layoutId={k.calm ? undefined : `${prefix}-d${i}`}
                  className="tt-digit"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={k.calm ? { duration: 0.4 } : SPRING}
                >
                  {d}
                </motion.span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

type Phase = "digits" | "zeros" | "done";

const DIGIT_HINT = { 1: T.dsHint1, 2: T.dsHint2, [-1]: T.dsHintR } as const;
const DIGIT_HELP = { 1: T.dsHelp1, 2: T.dsHelp2, [-1]: T.dsHelpR } as const;

/**
 * `from` moves `shift` houses (1 or 2 to the left, -1 to the right). For divided by ten the ones digit is a 0
 * and simply leaves. `onDone(result)` runs once, when the new number stands. `onHint` gets the hint for the
 * parent to show under the scene. With `demo`, KI-tty moves the first digit herself after "Zeig es mir".
 * With `free` (practice only) every empty «Nachher» house is open and the row is a Decision, so neither the
 * look of the houses nor the hand tells her where a digit goes.
 */
export function DigitShift({
  from,
  shift,
  demo,
  free = false,
  onHint,
  onDone,
}: {
  from: number;
  shift: 1 | 2 | -1;
  demo?: { readonly one: Bi; readonly two: Bi };
  free?: boolean;
  onHint: (line: Bi | null) => void;
  onDone: (result: number) => void;
}) {
  const k = useKitty();
  const [show, setShow] = useState<"wait" | "run" | "done">(demo ? "wait" : "done");
  const len = String(from).length;
  const movers = Array.from({ length: len }, (_, h) => h).filter((h) => shift > 0 || h >= 1);
  const zeros = shift > 0 ? Array.from({ length: shift }, (_, i) => `z${i}`) : [];
  const result = shift > 0 ? from * 10 ** shift : Math.floor(from / 10);
  const [placed, setPlaced] = useState<Readonly<Record<number, string>>>({});
  const [phase, setPhase] = useState<Phase>("digits");
  const [glow, setGlow] = useState<number | null>(null);
  const used = (id: string) => Object.values(placed).includes(id);
  const shown = (id: string): number => (id.startsWith("d") ? (digitAt(from, Number(id.slice(1))) ?? 0) : 0);
  // The next digit to move is the leftmost one still up. Without `free` only houses that can take something now
  // are open; with `free` every empty house is, and a wrong drop reaches `place` and hears its line.
  const nextH = phase === "digits" ? [...movers].reverse().find((h) => !used(`d${h}`)) : undefined;
  const open = (t: number): boolean =>
    show !== "wait" &&
    placed[t] === undefined &&
    (free
      ? phase === "digits" || phase === "zeros"
      : phase === "digits"
        ? movers.some((h) => !used(`d${h}`) && h + shift === t)
        : phase === "zeros" && t < shift);

  const zeroHint = shift === 1 ? T.zeroHint1 : T.zeroHint2;
  // "wait" is not yet (the digits wait for "Zeig es mir"); "run" is her show, locked by the kit.
  useWatch(show === "run");
  const hint = show === "wait" ? T.hintWatchDigit : show === "run" ? null : phase === "digits" ? DIGIT_HINT[shift] : phase === "zeros" ? zeroHint : null;
  useEffect(() => onHint(hint), [hint]); // eslint-disable-line react-hooks/exhaustive-deps
  useHelp(show === "wait" ? T.helpWatchDigit : phase === "digits" ? DIGIT_HELP[shift] : phase === "zeros" ? T.zeroHelp : null);

  const watch = () => {
    const h = movers[movers.length - 1];
    if (!demo || h === undefined) return;
    setShow("run");
    k.setMood("proud");
    k.say(demo.one, {
      then: () => {
        sfx.pickUp();
        k.later(500, () => {
          sfx.place();
          setPlaced((p) => ({ ...p, [h + shift]: `d${h}` }));
          k.later(900, () => {
            setShow("done");
            k.say(demo.two, { mood: "happy" });
          });
        });
      },
    });
  };

  const place = (piece: string, spot: string): boolean => {
    const t = Number(spot.slice(1));
    if (placed[t] !== undefined) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    if (piece.startsWith("d")) {
      const src = Number(piece.slice(1));
      if (phase !== "digits" || used(piece)) return false;
      if (t !== src + shift) {
        setGlow(src + shift);
        k.react("wrongPick");
        k.say(shift === 2 ? T.notThere.left2 : shift > 0 ? T.notThere.left1 : T.notThere.right1);
        return false;
      }
      const next = { ...placed, [t]: piece };
      setPlaced(next);
      setGlow(null);
      if (movers.every((h) => Object.values(next).includes(`d${h}`))) {
        sfx.group();
        if (shift > 0) {
          setPhase("zeros");
          k.say(shift === 1 ? T.zeroNow1 : T.zeroNow2, { mood: "curious" });
        } else {
          setPhase("done");
          k.say(T.zeroGone, { mood: "curious", then: () => onDone(result) });
        }
      }
      return true;
    }
    if (phase !== "zeros" || t >= shift) {
      setGlow(0);
      k.react("wrongPick");
      k.say(T.zeroWhere);
      return false;
    }
    const next = { ...placed, [t]: piece };
    setPlaced(next);
    setGlow(null);
    if (zeros.every((z) => Object.values(next).includes(z))) {
      setPhase("done");
      onDone(result);
    }
    return true;
  };

  // `free` never changes within a mount, so the row does not switch between a Decision and a div.
  const afterRow = (children: ReactNode) =>
    free ? <Decision className="tt-srow">{children}</Decision> : <div className="tt-srow">{children}</div>;

  return (
    <PickPlace onPlace={place}>
      <div className="tt-shift">
        <div className="tt-srow">
          <span className="tt-rowlabel">
            <Txt line={T.before} />
          </span>
          {HOUSES.map((h) => {
            const d = digitAt(from, h);
            const id = `d${h}`;
            const mover = movers.includes(h);
            let body = null;
            if (d !== null) {
              if (mover && phase === "digits" && !used(id)) {
                body = (
                  <Piece
                    id={id}
                    label={T.digitIn(d, h)}
                    layoutId={k.calm ? undefined : id}
                    disabled={show === "wait"}
                    guide={show === "done" && h === nextH}
                    wiggle={show === "done" && h === nextH}
                    className="tt-dpiece"
                  >
                    {d}
                  </Piece>
                );
              } else if (!mover) {
                body = (
                  <motion.span className="tt-digit" animate={{ opacity: phase === "done" ? 0.12 : 1 }} transition={{ duration: 0.6 }}>
                    {d}
                  </motion.span>
                );
              } else body = <span className="tt-digit tt-ghost">{d}</span>;
            }
            return (
              <div key={h} className="tt-cell" style={houseVar(h)}>
                <span className="tt-dname">
                  <Txt line={houseName(h)} />
                </span>
                <div className="tt-box">{body}</div>
              </div>
            );
          })}
          <span className="tt-tray" />
        </div>
        <div className="tt-arrow">
          {shift > 0 ? "◀ " : ""}
          <Txt line={shift > 0 ? T.shiftLeft(shift) : T.shiftRight} />
          {shift > 0 ? "" : " ▶"}
        </div>
        {afterRow(
          <>
          <span className="tt-rowlabel">
            <Txt line={T.after} />
          </span>
          {HOUSES.map((h) => {
            const p = placed[h];
            return (
              <div key={h} className="tt-cell" style={houseVar(h)}>
                <Spot
                  id={`t${h}`}
                  label={T.newHouse(h)}
                  accepts={open(h)}
                  guide={!free && open(h) && nextH !== undefined && h === nextH + shift}
                  className={`tt-tspot${glow === h ? " tt-glow" : ""}`}
                >
                  {p !== undefined && (
                    <motion.span
                      layoutId={k.calm ? undefined : p}
                      className="tt-digit"
                      transition={SPRING}
                      initial={k.calm ? { opacity: 0 } : undefined}
                      animate={k.calm ? { opacity: 1 } : undefined}
                    >
                      {shown(p)}
                    </motion.span>
                  )}
                </Spot>
              </div>
            );
          })}
          <div className="tt-tray">
            {phase === "zeros" &&
              zeros
                .filter((z) => !used(z))
                .map((z, i) => (
                  <Piece key={z} id={z} label={T.zeroLabel} layoutId={k.calm ? undefined : z} wiggle={i === 0} className="tt-dpiece">
                    0
                  </Piece>
                ))}
          </div>
          </>,
        )}
      </div>
      {show === "wait" && (
        <div className="tt-btns">
          <span data-guide="tap" style={{ display: "inline-flex" }}>
            <BigButton tone="sun" onClick={watch}>
              <Txt line={T.showBtn} />
            </BigButton>
          </span>
        </div>
      )}
    </PickPlace>
  );
}
