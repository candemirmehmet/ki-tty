// Digits in houses: a street that shows a number (digits fly when it changes), and the hands-on move
// where she drags every digit to its new house and then lays the zeros that keep the empty places.
import { motion } from "motion/react";
import { useState } from "react";
import { PickPlace, Piece, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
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

/**
 * `from` moves `shift` houses (1 or 2 to the left, -1 to the right). For divided by ten the ones digit is a 0
 * and simply leaves. `onDone(result)` runs once, when the new number stands.
 */
export function DigitShift({ from, shift, onDone }: { from: number; shift: 1 | 2 | -1; onDone: (result: number) => void }) {
  const k = useKitty();
  const len = String(from).length;
  const movers = Array.from({ length: len }, (_, h) => h).filter((h) => shift > 0 || h >= 1);
  const zeros = shift > 0 ? Array.from({ length: shift }, (_, i) => `z${i}`) : [];
  const result = shift > 0 ? from * 10 ** shift : Math.floor(from / 10);
  const [placed, setPlaced] = useState<Readonly<Record<number, string>>>({});
  const [phase, setPhase] = useState<Phase>("digits");
  const [glow, setGlow] = useState<number | null>(null);
  const used = (id: string) => Object.values(placed).includes(id);
  const shown = (id: string): number => (id.startsWith("d") ? (digitAt(from, Number(id.slice(1))) ?? 0) : 0);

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
        k.say(T.notThere(Math.abs(shift), shift > 0), { mood: "thinking" });
        return false;
      }
      const next = { ...placed, [t]: piece };
      setPlaced(next);
      setGlow(null);
      if (movers.every((h) => Object.values(next).includes(`d${h}`))) {
        sfx.group();
        if (shift > 0) {
          setPhase("zeros");
          k.say(T.zeroNow(shift), { mood: "curious" });
        } else {
          setPhase("done");
          k.say(T.zeroGone, { mood: "curious", then: () => onDone(result) });
        }
      }
      return true;
    }
    if (phase !== "zeros" || t >= shift) {
      setGlow(0);
      k.say(T.zeroWhere, { mood: "thinking" });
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

  let firstMover = true;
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
                  <Piece id={id} label={T.digitIn(d, h)} layoutId={k.calm ? undefined : id} wiggle={firstMover} className="tt-dpiece">
                    {d}
                  </Piece>
                );
                firstMover = false;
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
        <div className="tt-srow">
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
                  accepts={p === undefined && phase !== "done"}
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
        </div>
      </div>
    </PickPlace>
  );
}
