// The street of four houses with real pieces. Times ten: she moves every piece one house to the left, and
// on arrival it becomes the next bigger piece (cube to stick, stick to plate, plate to block).
// With `demo`, KI-tty makes the first move herself after "Zeig es mir"; the pieces wait until then.
import { motion } from "motion/react";
import { useState } from "react";
import { Actions, BigButton, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import { HOUSES, LOOK, PieceArt, digitAt, houseVar } from "./parts.tsx";
import { T } from "./text.ts";

const SPRING = { type: "spring", stiffness: 260, damping: 20 } as const;
const WIDE = [0, 0, 84, 82]; // plates and blocks overlap a little so five fit in a house

type Demo = "wait" | "run" | "done";

/** `start[i]` is the house piece i lives in. `onDone` runs once every piece has moved. */
export function Street({ start, demo = false, onDone }: { start: readonly number[]; demo?: boolean; onDone: () => void }) {
  const k = useKitty();
  const [pos, setPos] = useState<readonly number[]>(start);
  const [glow, setGlow] = useState<number | null>(null);
  const [show, setShow] = useState<Demo>(demo ? "wait" : "done");
  const moved = (i: number) => pos[i] !== start[i];
  const all = pos.every((_, i) => moved(i));
  const value = pos.reduce((s, h) => s + 10 ** h, 0);
  // The piece the hand, hint and help point at: one from the highest house that still has to move.
  const left = pos.map((_, i) => i).filter((i) => !moved(i));
  const nextI = left.reduce<number | null>((b, i) => (b === null || (start[i] ?? 0) > (start[b] ?? 0) ? i : b), null);
  const nextH = nextI === null ? null : (start[nextI] ?? 0);
  const open = (h: number) => show !== "wait" && left.some((i) => (start[i] ?? 0) + 1 === h);

  // "wait" is not yet (the pieces wait for "Zeig es mir"); "run" is her show, locked by the kit.
  useWatch(show === "run");
  const hint = show === "wait" ? T.hintWatch : show === "run" || nextH === null ? null : (T.moveHint[nextH] ?? null);
  const help = show === "wait" ? T.helpWatch : nextH === null ? null : (T.moveHelp[nextH] ?? null);
  useHelp(help);

  const watch = () => {
    setShow("run");
    k.setMood("proud");
    k.say(T.demo1, {
      then: () => {
        const i = start.findIndex((h) => h === 1);
        sfx.pickUp();
        k.later(500, () => {
          sfx.place();
          setPos((p) => p.map((h, j) => (j === i ? h + 1 : h)));
          k.later(900, () => {
            setShow("done");
            k.say(T.demo2, { mood: "happy" });
          });
        });
      },
    });
  };

  const place = (piece: string, spot: string): boolean => {
    const i = Number(piece.slice(1));
    const h = Number(spot.slice(1));
    const from = start[i];
    if (from === undefined || moved(i)) return false;
    if (h !== from + 1) {
      setGlow(from + 1);
      k.say(T.oneLeft, { mood: "thinking" });
      return false;
    }
    const next = pos.map((p, j) => (j === i ? h : p));
    setPos(next);
    setGlow(null);
    if (next.every((p, j) => p !== start[j])) {
      sfx.group();
      sfx.done();
      k.react("dance");
      onDone();
    } else if (start.every((s, j) => s !== from || next[j] !== s)) {
      sfx.group();
      k.react("hop");
      k.say(T.houseMoved, { mood: "happy" });
    }
    return true;
  };

  const lowest = Math.min(...pos);
  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="tt-street">
            {HOUSES.map((h) => {
              const here = pos.map((p, i) => ({ p, i })).filter((x) => x.p === h);
              const w = WIDE[h] ?? 0;
              const stepX = w && here.length > 1 ? Math.min(30, (136 - w) / (here.length - 1)) : 0;
              const ml = (n: number) => (w && n > 0 ? stepX - w - 4 : 0);
              // Only the first unmoved piece of a house can be taken (5.4): overlapping plates left a 30 px strip.
              // Unmoved pieces always come before moved ones here (pieces move into higher houses, which hold
              // lower indices), so the live piece sits at n 0 with its full width, drawn above the rest.
              const live = here.find(({ i }) => !moved(i))?.i;
              return (
                <div key={h} className="tt-house" style={houseVar(h)}>
                  <div className="tt-roof">
                    <Txt line={T.house[h] ?? T.title} />
                  </div>
                  <Spot
                    id={`h${h}`}
                    label={T.houseSpot(h)}
                    accepts={open(h)}
                    guide={open(h) && nextH !== null && h === nextH + 1}
                    className={`tt-floor${glow === h ? " tt-glow" : ""}`}
                  />
                  <div className="tt-in">
                    {here.map(({ i }, n) =>
                      i !== live ? (
                        <motion.span
                          key={`p${i}`}
                          layoutId={k.calm ? undefined : `p${i}`}
                          className="tt-placed"
                          style={{ marginLeft: ml(n) }}
                          transition={SPRING}
                          initial={k.calm ? { opacity: 0 } : undefined}
                          animate={k.calm ? { opacity: 1 } : undefined}
                        >
                          <PieceArt h={h} />
                        </motion.span>
                      ) : (
                        <Piece
                          key={`p${i}`}
                          id={`p${i}`}
                          label={T.pieceIn(h)}
                          disabled={show === "wait"}
                          guide={show === "done" && i === nextI}
                          layoutId={k.calm ? undefined : `p${i}`}
                          wiggle={show === "done" && i === nextI}
                          className="tt-piece"
                          style={{ marginLeft: ml(n) }}
                        >
                          <PieceArt h={h} />
                        </Piece>
                      ),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="tt-digits" role="img" aria-label={k.t(T.streetPic(value))}>
            {HOUSES.map((h) => (
              <span key={h} style={houseVar(h)} data-new={all && h < lowest}>
                {all || left.length === start.length ? (digitAt(value, h) ?? "") : "·"}
              </span>
            ))}
          </div>
        </PickPlace>
        {show === "wait" && (
          <div className="tt-btns">
            <span data-guide="tap" style={{ display: "inline-flex" }}>
              <BigButton tone="sun" onClick={watch}>
                <Txt line={T.showBtn} />
              </BigButton>
            </span>
          </div>
        )}
      </Scene>
      <Actions>{hint && !all && <Hint line={hint} />}</Actions>
      <style href="ki-tty-times-ten" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
