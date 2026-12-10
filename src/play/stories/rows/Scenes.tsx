// The pictures of the main chair story: the board she fills, the two pictures to compare, Oma's egg box.
import { motion } from "motion/react";
import { KIT, MathCard, Person, PickPlace, Piece, Spot, Txt, useKitty } from "../../kit/index.ts";
import type { Counting } from "../../kit/index.ts";
import { ChairGrid, ChairSvg, EggBoxSvg, rowColor, seatsOriginal, seatsTurned } from "./parts.tsx";
import { T } from "./text.ts";

export const R = 3;
export const C = 2;
export const SLOTS = Array.from({ length: R * C }, (_, i) => ({ id: `s${i}`, row: Math.floor(i / C) }));
const CHAIRS = Array.from({ length: R * C }, (_, i) => `c${i}`);
const FAMILY = ["papa", "mama", "dede", "babaanne"] as const;
const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

/** The first row with a free place (R when all are full). Rows are filled top to bottom. */
export const openRow = (placed: Readonly<Record<string, string>>): number => SLOTS.find((x) => !placed[x.id])?.row ?? R;

/**
 * The 3 x 2 board. While building only the open row takes chairs; it is outlined, later rows are faded
 * and a click on them says which row comes first (`notYet`).
 */
export function ChairBoard({
  building,
  placed,
  demo,
  turning,
  visit,
  onPlace,
  notYet,
}: {
  building: boolean;
  placed: Readonly<Record<string, string>>;
  demo: boolean;
  turning: boolean;
  visit: number;
  onPlace: (piece: string, spot: string) => boolean;
  notYet: () => void;
}) {
  const k = useKitty();
  const open = openRow(placed);
  return (
    <PickPlace onPlace={onPlace}>
      <div className="rw-build">
        <div className="rw-family">
          {FAMILY.map((who) => (
            <span key={who} className="rw-who">
              <Person who={who} size={46} />
              <Txt line={KIT[who]} />
            </span>
          ))}
          <small>
            <Txt line={T.waiting} />
          </small>
        </div>
        <motion.div key={visit} className="rw-pic" animate={{ rotate: turning ? 90 : 0 }} transition={{ duration: 0.95, ease: "easeInOut" }}>
          {Array.from({ length: R }, (_, row) => {
            const isOpen = building && row === open;
            return (
              <div key={row} className="rw-pic-row" data-now={isOpen} style={{ background: `${rowColor(row)}${isOpen ? "55" : "22"}` }}>
                {SLOTS.filter((x) => x.row === row).map((x) => {
                  const chair = placed[x.id];
                  const later = building && !chair && !isOpen;
                  return (
                    <Spot
                      key={x.id}
                      id={x.id}
                      label={chair ? T.chairIn(row + 1) : T.slot(row + 1)}
                      accepts={isOpen && !chair}
                      onClick={later ? notYet : undefined}
                      className={`rw-slot${later ? " rw-later" : ""}`}
                    >
                      {chair ? (
                        <motion.span layoutId={k.calm ? undefined : chair} transition={SPRING}>
                          <ChairSvg size={56} seat={rowColor(row)} />
                        </motion.span>
                      ) : (
                        <ChairSvg size={52} ghost />
                      )}
                    </Spot>
                  );
                })}
              </div>
            );
          })}
        </motion.div>
        {building && (
          <div className="rw-pile">
            {CHAIRS.filter((id) => !Object.values(placed).includes(id)).map((id, i) => (
              <Piece key={id} id={id} label={T.chair} layoutId={k.calm ? undefined : id} wiggle={i === 0 && !demo} disabled={demo} className="rw-piece">
                <ChairSvg size={52} seat="#e9dccb" />
              </Piece>
            ))}
          </div>
        )}
      </div>
    </PickPlace>
  );
}

/** Before and turned, side by side; a click on a picture counts it. */
export function ComparePics({ count, onCount }: { count: Counting; onCount: (key: "before" | "after") => void }) {
  const k = useKitty();
  return (
    <div className="rw-compare">
      <div className="rw-frame">
        <h3>
          <Txt line={T.before} />
        </h3>
        <button type="button" className="rw-gridbtn" aria-label={k.t(T.countPic(T.before, R, C))} onClick={() => onCount("before")}>
          <ChairGrid rows={R} cols={C} cell={54} seat={seatsOriginal} shown={count.shown("before")} rowsShown={count.shown("beforeRows")} />
        </button>
      </div>
      <motion.div
        className="rw-frame"
        initial={k.calm ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
        animate={k.calm ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h3>
          <Txt line={T.after} />
        </h3>
        <button type="button" className="rw-gridbtn" aria-label={k.t(T.countPic(T.after, C, R))} onClick={() => onCount("after")}>
          <ChairGrid rows={C} cols={R} cell={54} seat={seatsTurned(R)} shown={count.shown("after")} rowsShown={count.shown("afterRows")} />
        </button>
      </motion.div>
    </div>
  );
}

/** Oma's egg box, turned a quarter at each click. In calm mode the new view fades in instead. */
export function EggScene({ turns, visit }: { turns: number; visit: number }) {
  const k = useKitty();
  const side = turns % 2 === 1;
  return (
    <>
      <div className="rw-egg">
        <Person who="babaanne" size={80} />
        <div className="rw-eggbox" role="img" aria-label={k.t(side ? T.eggSide : T.eggFront)}>
          {k.calm ? (
            <motion.div key={side ? "side" : "front"} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <EggBoxSvg rows={side ? 3 : 2} cols={side ? 2 : 3} size={0.95} />
            </motion.div>
          ) : (
            <motion.div key={visit} animate={{ rotate: turns * 90 }} transition={{ duration: 0.8, ease: "easeInOut" }}>
              <EggBoxSvg rows={2} cols={3} size={0.95} />
            </motion.div>
          )}
        </div>
      </div>
      <div className="rw-eqs">
        <MathCard delay={0.3}>3 × 2 = 6</MathCard>
        <MathCard delay={0.9}>=</MathCard>
        <MathCard delay={0.6}>2 × 3 = 6</MathCard>
      </div>
    </>
  );
}
