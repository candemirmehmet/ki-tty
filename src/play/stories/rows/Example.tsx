// NEW: two shorter worked examples of the same idea (a chocolate bar 4 x 3, a muffin tray 2 x 5).
// She fills the last row by hand, turns the picture, says same or different. No WHY round:
// KI-tty says in one line that it is the same idea as the chairs.
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Actions,
  BigButton,
  CountBadge,
  Hint,
  KIT,
  MathCard,
  Person,
  PickPlace,
  Piece,
  FLY,
  POP,
  SameOrDifferent,
  Scene,
  Spot,
  TapButton,
  Txt,
  calmMotion,
  celebrate,
  sfx,
  useCounting,
  useHelp,
  useKitty,
  useWatch,
} from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { LOOK, TurnIcon, fitCell, rowColor, seatsOriginal, seatsTurned } from "./parts.tsx";
import { T } from "./text.ts";

type Pic = (size: number, tint: string, ghost?: boolean) => ReactNode;

/** A chocolate piece seen from above; `tint` is a little sugar heart, so rows stay visible after the turn. */
export function ChocoSvg({ size = 48, tint = "#FF7A6B", ghost = false }: { size?: number; tint?: string; ghost?: boolean }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      {ghost ? (
        <rect x="3" y="3" width="34" height="38" rx="6" fill="#efe6dc" stroke="#c8b8a6" strokeWidth="2" strokeDasharray="3 3" />
      ) : (
        <>
          <rect x="2" y="2" width="36" height="40" rx="6" fill="#5B341F" />
          <rect x="6" y="6" width="28" height="32" rx="4" fill="#7A4A2C" />
          <rect x="9" y="9" width="22" height="5" rx="2.5" fill="#9A6440" opacity="0.8" />
          <path d="M20 33 C12 27 13 21 17 21 C19 21 20 23 20 23 C20 23 21 21 23 21 C27 21 28 27 20 33 Z" fill={tint} />
        </>
      )}
    </svg>
  );
}

/** A muffin in a paper cup; `tint` colours the cup. A ghost is an empty mould. */
export function MuffinSvg({ size = 48, tint = "#FF7A6B", ghost = false }: { size?: number; tint?: string; ghost?: boolean }) {
  if (ghost) {
    return (
      <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
        <ellipse cx="20" cy="26" rx="16" ry="14" fill="#9aa3ad" stroke="#7d8690" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <path d="M7 22 L33 22 L29 42 L11 42 Z" fill={tint} stroke="#00000033" strokeWidth="1.5" />
      <path d="M14 22 L15.5 42 M20 22 L20 42 M26 22 L24.5 42" stroke="#ffffff88" strokeWidth="1.5" />
      <path d="M4 24 C4 12 12 5 20 5 C28 5 36 12 36 24 Z" fill="#C98A55" stroke="#9C6436" strokeWidth="2" />
      <circle cx="14" cy="15" r="2" fill="#5B341F" />
      <circle cx="23" cy="11" r="2" fill="#5B341F" />
      <circle cx="27" cy="18" r="2" fill="#5B341F" />
      <ellipse cx="13" cy="10" rx="4" ry="2" fill="#fff" opacity="0.35" />
    </svg>
  );
}

export interface Example {
  readonly id: "choco" | "muffin";
  readonly rows: number;
  readonly cols: number;
  readonly who: "papa" | "mama";
  readonly pic: Pic;
  readonly text: (typeof T.ex)["choco"];
}

export const EXAMPLES: readonly Example[] = [
  {
    id: "choco",
    rows: 4,
    cols: 3,
    who: "papa",
    pic: (size, tint, ghost) => <ChocoSvg size={size} tint={tint} ghost={ghost} />,
    text: T.ex.choco,
  },
  {
    id: "muffin",
    rows: 2,
    cols: 5,
    who: "mama",
    pic: (size, tint, ghost) => <MuffinSvg size={size} tint={tint} ghost={ghost} />,
    text: T.ex.muffin,
  },
];

/** Like ChairGrid, for any picture: count badges in reading order and running totals per row. */
function ThingGrid({ rows, cols, cell, pic, tint, shown = 0 }: { rows: number; cols: number; cell: number; pic: Pic; tint: (r: number, c: number) => string; shown?: number }) {
  return (
    <div className="rw-grid">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="rw-row">
          {Array.from({ length: cols }, (_, c) => {
            const i = r * cols + c;
            return (
              <span key={c} className="rw-chair" style={{ width: cell }}>
                {pic(cell, tint(r, c))}
                {shown > i && <CountBadge n={i + 1} />}
              </span>
            );
          })}
          <span className="rw-total" data-on={shown >= (r + 1) * cols} style={{ fontSize: Math.max(13, Math.min(18, cell * 0.5)) }}>
            {(r + 1) * cols}
          </span>
        </div>
      ))}
    </div>
  );
}

type Phase = "build" | "turn" | "decide" | "done";

/**
 * One worked example. `back` is the way back to where she came from, always shown; `children` are the
 * ways on (next example, practice), shown when it is done.
 */
export function RowsExample({ ex, back, children }: { ex: Example; back: ReactNode; children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const { rows: R, cols: C, text: X } = ex;
  const n = R * C;
  const last = R - 1;
  const slots = Array.from({ length: C }, (_, i) => `${ex.id}-s${i}`);
  const pieces = Array.from({ length: C }, (_, i) => `${ex.id}-p${i}`);
  const [phase, setPhase] = useState<Phase>("build");
  const [placed, setPlaced] = useState<Readonly<Record<string, string>>>({});
  const [turning, setTurning] = useState(false);
  // While KI-tty counts after "anders" the verdict is locked, so a second tap repeats nothing.
  const [checking, setChecking] = useState(false);
  const checkingNow = useRef(false);
  useWatch(checking);
  useHelp(phase === "build" ? X.helpPlace : phase === "turn" ? T.exHelpTurn : phase === "decide" ? T.helpCompare : T.helpNext);

  useEffect(() => {
    k.setHat(null);
    k.say(X.intro, { mood: "curious" });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount-only intro; each example is keyed by its visit

  const place = (piece: string, spot: string): boolean => {
    if (phase !== "build" || !slots.includes(spot) || placed[spot] || Object.values(placed).includes(piece)) {
      k.say(T.taken, { mood: "thinking" });
      return false;
    }
    const next = { ...placed, [spot]: piece };
    setPlaced(next);
    if (Object.keys(next).length === C) {
      k.cut();
      sfx.group();
      k.react("dance");
      setPhase("turn");
      k.say(X.built, { mood: "curious" });
    }
    return true;
  };

  const turn = () => {
    if (turning) return;
    k.cut();
    sfx.whoosh();
    const after = () => {
      setTurning(false);
      setPhase("decide");
      k.say(X.turned, { mood: "thinking", then: () => k.say(T.countHint, { mood: "thinking" }) });
    };
    if (k.calm) after();
    else {
      setTurning(true);
      // 1000: the picture's quarter turn (0.95 s) ends first.
      k.later(1000, after);
    }
  };

  const countPic = (key: "before" | "after") => {
    if (phase === "decide") count.run(key, n, { speak: true });
  };

  const decide = (choice: "same" | "different") => {
    if (checkingNow.current) return;
    k.cut();
    if (choice === "same") {
      celebrate(k, "task");
      setPhase("done");
      k.say(X.same, { mood: "proud", then: () => k.say(T.moreOrPractice, { mood: "happy" }) });
    } else {
      k.react("wrongPick");
      checkingNow.current = true;
      setChecking(true);
      k.say(T.gentleDiff, {
        then: () =>
          count.run("before", n, {
            speak: true,
            then: () =>
              count.run("after", n, {
                speak: true,
                then: () => {
                  checkingNow.current = false;
                  setChecking(false);
                  k.say(X.counted, { mood: "curious", queue: true });
                },
              }),
          }),
      });
    }
  };

  const cmp = (rows: number, cols: number) => fitCell(rows, cols, 300, 205, 46);
  const comparing = phase === "decide" || phase === "done";

  const frame = (key: "before" | "after", what: Bi, rows: number, cols: number, tint: (r: number, c: number) => string) => (
    <div className="rw-frame">
      <h3>
        <Txt line={what} />
      </h3>
      <TapButton
        quiet
        className="rw-gridbtn"
        aria-label={k.t(T.exCountPic(what, rows, cols, X.unit))}
        disabled={phase !== "decide"}
        onClick={() => countPic(key)}
      >
        <ThingGrid rows={rows} cols={cols} cell={cmp(rows, cols)} pic={ex.pic} tint={tint} shown={count.shown(key)} />
      </TapButton>
    </div>
  );

  return (
    <>
      <Scene>
        {!comparing && (
          <PickPlace onPlace={place}>
            <div className="rw-build">
              <span className="rw-who">
                <Person who={ex.who} size={64} />
                <Txt line={KIT[ex.who]} />
              </span>
              <motion.div
                className={`rw-pic rw-x-${ex.id}`}
                animate={{ rotate: turning ? 90 : 0 }}
                transition={{ duration: 0.95, ease: "easeInOut" }}
              >
                {Array.from({ length: R }, (_, row) => (
                  <div key={row} className="rw-pic-row rw-xrow">
                    {row < last
                      ? Array.from({ length: C }, (_, col) => (
                          <span key={col} className="rw-xcell">
                            {ex.pic(50, rowColor(row))}
                          </span>
                        ))
                      : slots.map((s) => {
                          const p = placed[s];
                          return (
                            <Spot key={s} id={s} label={p ? X.pieceIn(row + 1) : T.slot(row + 1)} accepts={phase === "build" && !p} className="rw-xcell">
                              {p ? (
                                <motion.span layoutId={k.calm ? undefined : p} transition={calmMotion(k.calm, FLY)}>
                                  {ex.pic(50, rowColor(row))}
                                </motion.span>
                              ) : (
                                ex.pic(46, "#ccc", true)
                              )}
                            </Spot>
                          );
                        })}
                  </div>
                ))}
              </motion.div>
              {phase === "build" && (
                <div className="rw-pile rw-xpile">
                  {pieces
                    .filter((id) => !Object.values(placed).includes(id))
                    .map((id, i) => (
                      <Piece key={id} id={id} label={X.piece} layoutId={k.calm ? undefined : id} wiggle={i === 0} className="rw-xcell">
                        {ex.pic(46, rowColor(last))}
                      </Piece>
                    ))}
                </div>
              )}
            </div>
          </PickPlace>
        )}

        {comparing && (
          <>
            <div className="rw-compare">
              {frame("before", T.before, R, C, seatsOriginal)}
              <motion.div
                initial={k.calm ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                animate={k.calm ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                transition={calmMotion(k.calm, POP)}
              >
                {frame("after", T.after, C, R, seatsTurned(R))}
              </motion.div>
            </div>
            {phase === "done" && (
              <div className="rw-eqs">
                <MathCard delay={0.2}>
                  {R} × {C} = {n}
                </MathCard>
                <MathCard delay={0.6}>=</MathCard>
                <MathCard delay={0.4}>
                  {C} × {R} = {n}
                </MathCard>
              </div>
            )}
          </>
        )}
      </Scene>
      <Actions>
        {back}
        {phase === "build" && <Hint line={X.doPlace} />}
        {phase === "turn" && (
          <>
            <BigButton tone="sun" onClick={turn} disabled={turning}>
              <span className="rw-turnlabel">
                <TurnIcon /> <Txt line={X.turnBtn} />
              </span>
            </BigButton>
            <Hint line={X.doTurn} />
          </>
        )}
        {phase === "decide" && (
          <>
            <SameOrDifferent onPick={decide} />
            {/* spoken after the turned line; a click says it again */}
            <Hint line={T.countHint} silent />
          </>
        )}
        {phase === "done" && (
          <>
            {children}
            <Hint line={T.doNext} silent />
          </>
        )}
      </Actions>
      <style href="ki-tty-rows" precedence="default">
        {LOOK}
      </style>
      <style href="ki-tty-rows-ex" precedence="default">
        {EX_LOOK}
      </style>
    </>
  );
}

const EX_LOOK = `
.rw-xrow { gap: 6px; padding: 3px 6px; }
.rw-xcell { display: grid; place-items: center; width: 58px; height: 60px; padding: 0; border-radius: 12px; }
.rw-xpile { grid-template-columns: repeat(2, 62px); min-width: 136px; min-height: 140px; }
.rw-x-choco { gap: 4px; background: #e4e7ec; border-color: #b7bec8; }
.rw-x-muffin { gap: 6px; background: #c3cad2; border-color: #8e979f; }
.rw-x-muffin .rw-xcell { background: radial-gradient(circle at 50% 55%, #8e979f 0 22px, transparent 23px); }
`;
