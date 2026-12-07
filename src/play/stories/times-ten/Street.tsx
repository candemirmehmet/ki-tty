// The street of four houses with real pieces. Times ten: she moves every piece one house to the left, and
// on arrival it becomes the next bigger piece (cube to stick, stick to plate, plate to block).
import { motion } from "motion/react";
import { useState } from "react";
import { PickPlace, Piece, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import { HOUSES, PieceArt, digitAt, houseVar } from "./parts.tsx";
import { T } from "./text.ts";

const SPRING = { type: "spring", stiffness: 260, damping: 20 } as const;
const WIDE = [0, 0, 84, 82]; // plates and blocks overlap a little so five fit in a house

/** `start[i]` is the house piece i lives in. `onDone` runs once every piece has moved. */
export function Street({ start, onDone }: { start: readonly number[]; onDone: () => void }) {
  const k = useKitty();
  const [pos, setPos] = useState<readonly number[]>(start);
  const [glow, setGlow] = useState<number | null>(null);
  const moved = (i: number) => pos[i] !== start[i];
  const all = pos.every((_, i) => moved(i));
  const none = pos.every((_, i) => !moved(i));
  const value = pos.reduce((s, h) => s + 10 ** h, 0);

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
    <PickPlace onPlace={place}>
      <div className="tt-street">
        {HOUSES.map((h) => {
          const here = pos.map((p, i) => ({ p, i })).filter((x) => x.p === h);
          const w = WIDE[h] ?? 0;
          const stepX = w && here.length > 1 ? Math.min(30, (136 - w) / (here.length - 1)) : 0;
          const ml = (n: number) => (w && n > 0 ? stepX - w - 4 : 0);
          return (
            <div key={h} className="tt-house" style={houseVar(h)}>
              <div className="tt-roof">
                <Txt line={T.house[h] ?? T.title} />
              </div>
              <Spot id={`h${h}`} label={T.houseSpot(h)} accepts={!all} className={`tt-floor${glow === h ? " tt-glow" : ""}`} />
              <div className="tt-in">
                {here.map(({ i }, n) =>
                  moved(i) ? (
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
                      layoutId={k.calm ? undefined : `p${i}`}
                      wiggle={none && n === 0 && h === Math.max(...start)}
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
            {all || none ? (digitAt(value, h) ?? "") : "·"}
          </span>
        ))}
      </div>
    </PickPlace>
  );
}
