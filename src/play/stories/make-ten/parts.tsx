import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { Person, Piece, useKitty } from "../../kit/index.ts";
import type { Bi, Counting, Kitty, Mood, Who } from "../../kit/index.ts";
import { MARBLE, MarbleSvg, TenStickSvg, TenTokenSvg } from "./art.tsx";
import { T } from "./text.ts";
import type { Named } from "./text.ts";

const SPRING = { type: "spring", stiffness: 320, damping: 14 } as const;

/** How one thing is drawn: a marble by default, a coin or an egg in the extra examples. */
export type Item = (who: Who, size: number) => ReactNode;
export type Look = "coin" | "egg";

const num = (x: number): Bi => ({ de: String(x), tr: String(x) });

/**
 * Counting aloud where the number on a cell is not simply 1, 2, 3 (counting on from 10, or bags of ten):
 * the kit's counting ticks the cells, KI-tty says each number at the same beat.
 */
export function countAloud(k: Kitty, c: Counting, key: string, n: number, label: (i: number) => number, then?: () => void) {
  c.run(key, n, { then });
  const beat = n > 12 ? 350 : 650;
  for (let i = 1; i <= n; i++) k.later(i * beat, () => k.say(num(label(i)), { queue: true }));
}

/**
 * Say a line, then go on. A `then` alone is dropped when another line cuts in (the help button), and the
 * flow would stop halfway; so a fallback wait goes on too, whichever comes first. Cancelled on leaving.
 */
export function sayThen(k: Kitty, line: Bi, fn: () => void, opts: { mood?: Mood; queue?: boolean } = {}) {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    fn();
  };
  k.say(line, { ...opts, then: go });
  k.later((opts.queue ? 6000 : 3000) + k.t(line).length * 80, go);
}

/** The show-me hand clicks here next (a kit button cannot carry the mark itself). */
export function Tap({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="mt-tap" data-guide={on ? "tap" : undefined}>
      {children}
    </span>
  );
}

export function Num({ who, n }: { who: Who; n: number }) {
  return <span style={{ color: MARBLE[who] }}>{n}</span>;
}

/** The sum as written, on a chalkboard. */
export function Board({ piles, unit, result, children }: { piles: readonly Named[]; unit: number; result: number | null; children?: ReactNode }) {
  return (
    <div className="mt-board" aria-live="polite">
      {piles.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="mt-plus">+</span>}
          <Num who={p.who} n={p.n * unit} />
        </span>
      ))}
      <span>=</span>
      <span>{result ?? "?"}</span>
      {children}
    </div>
  );
}

/** A person's pile of marbles: tens as sticks (or bags of ten), ones in rows of five. */
export function HeapPiece({
  id,
  pile,
  unit,
  disabled,
  wiggle,
  guide = false,
  item,
  label,
}: {
  id: string;
  pile: Named;
  unit: number;
  disabled: boolean;
  wiggle: boolean;
  guide?: boolean;
  item?: Item;
  label?: Bi;
}) {
  const color = MARBLE[pile.who];
  const tens = unit === 1 ? Math.floor(pile.n / 10) : 0;
  const ones = unit === 1 ? pile.n % 10 : 0;
  return (
    <Piece id={id} label={label ?? T.heap(pile.who, pile.n * unit)} disabled={disabled} wiggle={wiggle} guide={guide} className="mt-heap">
      <Person who={pile.who} size={34} />
      <div className="mt-heap-col">
        {Array.from({ length: tens }, (_, i) => (
          <TenStickSvg key={i} dot={7} color={color} />
        ))}
        <div className="mt-heap-grid">
          {unit === 10
            ? Array.from({ length: pile.n }, (_, i) => <TenTokenSvg key={i} size={16} color={color} />)
            : Array.from({ length: ones }, (_, i) => <span key={i}>{item ? item(pile.who, 14) : <MarbleSvg size={14} color={color} />}</span>)}
        </div>
      </div>
    </Piece>
  );
}

/**
 * Ten-frames filled in order, pile by pile. Full frames glow when `glow`. Counted cells show their
 * number, from `countFrom` on; `ghost` dashed cells show what is still missing.
 */
export function Frames({
  parts,
  unit,
  cell,
  glow,
  shown = 0,
  countFrom = 0,
  ghost = 0,
  relative = false,
  item,
  look,
}: {
  parts: readonly Named[];
  unit: number;
  cell: number;
  glow: boolean;
  shown?: number;
  countFrom?: number;
  ghost?: number;
  relative?: boolean;
  item?: Item;
  look?: Look;
}) {
  const { calm } = useKitty();
  const cells: (Who | "ghost")[] = [...parts.flatMap((p) => Array<Who>(p.n).fill(p.who)), ...Array<"ghost">(ghost).fill("ghost")];
  const frames = Math.max(1, Math.ceil(cells.length / 10));
  return (
    <div className="mt-frames" style={{ "--mt-cell": `${cell}px` } as CSSProperties}>
      {Array.from({ length: frames }, (_, f) => {
        const slice = cells.slice(f * 10, f * 10 + 10);
        const full = slice.length === 10 && slice.every((c) => c !== "ghost");
        return (
          <div key={f} className="mt-frame" data-glow={glow && full} data-look={look}>
            {Array.from({ length: 10 }, (_, j) => {
              const i = f * 10 + j;
              const c = cells[i];
              const counted = shown > 0 && i >= countFrom && i < countFrom + shown;
              const label = (relative ? i - countFrom + 1 : i + 1) * unit;
              return (
                <span key={j} className="mt-cell">
                  {c === "ghost"
                    ? !counted && <span className="mt-ghost">?</span>
                    : c && (
                        <motion.span
                          key={c}
                          className="mt-in"
                          initial={calm ? { opacity: 0 } : { scale: 0 }}
                          animate={calm ? { opacity: 1 } : { scale: 1 }}
                          transition={calm ? undefined : { ...SPRING, delay: j * 0.03 }}
                        >
                          {unit !== 1 ? (
                            <TenTokenSvg size={cell - 2} color={MARBLE[c]} />
                          ) : item ? (
                            item(c, cell - 3)
                          ) : (
                            <MarbleSvg size={cell - 3} color={MARBLE[c]} />
                          )}
                        </motion.span>
                      )}
                  {counted && <span className="mt-num">{label}</span>}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/** The visual help: "have + ? = target", with the missing cells dashed and counted. */
export function HelpFrame({ have, need, unit, shown, item, look }: { have: Named; need: number; unit: number; shown: number; item?: Item; look?: Look }) {
  return (
    <div className="mt-help">
      <span className="mt-help-eq">
        <Num who={have.who} n={have.n * unit} /> + ? = {(have.n + need) * unit}
      </span>
      <Frames parts={[have]} unit={unit} cell={18} glow={false} ghost={need} shown={shown} countFrom={have.n} relative item={item} look={look} />
    </div>
  );
}

/** "6 + 4 = 10   10 + 3 = 13": a sum that makes whole tens is marked. */
export function Steps({ values }: { values: readonly number[] }) {
  if (values.length < 2) return <div className="mt-steps" />;
  const s = values[0] + values[1];
  return (
    <div className="mt-steps">
      <span>
        {values[0]} + {values[1]} = <span className={s % 10 === 0 ? "mt-ten" : undefined}>{s}</span>
      </span>
      {values.length > 2 && (
        <span>
          {s} + {values[2]} = {s + values[2]}
        </span>
      )}
    </div>
  );
}

/** The story's CSS, once per screen. */
export function MakeTenLook() {
  return (
    <style href="ki-tty-make-ten" precedence="default">
      {LOOK}
    </style>
  );
}

const LOOK = `
.mt-board { align-self: center; display: flex; align-items: center; gap: 10px; padding: 2px 22px; font-size: 32px; font-weight: 700; color: #fff; background: #2f4a3a; border: 6px solid #a8743c; border-radius: 14px; }
.mt-board > span { display: inline-flex; gap: 10px; }
.mt-board span[style] { filter: brightness(1.35); }
.mt-panels { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.pl-card.mt-card { padding: 8px 12px 6px; }
.pl-card.mt-card h3 { margin: 0 0 2px; font-size: 22px; }
.mt-row { display: flex; justify-content: center; align-items: flex-end; gap: 10px; min-height: 84px; }
.mt-prow { flex-wrap: wrap; }
.mt-heap { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 8px; background: #fff7e6; border: 3px solid #d99a55; border-radius: 18px; }
.mt-heap[aria-disabled="true"] { background: #f3f1ec; border-color: #d8d2c6; }
.mt-heap-col { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.mt-heap-grid { display: grid; grid-template-columns: repeat(5, auto); gap: 1px; justify-content: center; }
.mt-slot { width: 80px; min-height: 64px; border: 3px dashed #0000001a; border-radius: 18px; }
.pl-spot.mt-bowl { display: flex; flex-direction: column; align-items: center; width: 100%; min-height: 90px; padding: 6px 10px 0; }
.mt-bowl-svg { display: block; width: 100%; height: 24px; margin-top: -4px; }
.mt-frames { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.mt-frame { display: grid; grid-template-columns: repeat(5, var(--mt-cell)); grid-auto-rows: var(--mt-cell); gap: 2px; padding: 3px; background: #fff; border: 3px solid #c9cde8; border-radius: 8px; }
.mt-frame[data-glow="true"] { background: #fff6cf; border-color: #ffc93c; box-shadow: 0 0 0 4px #ffe58a, 0 0 18px 4px #ffd23f; }
.mt-frame[data-look="coin"] { background: #f4efe4; border-color: #9aa3b5; }
.mt-frame[data-look="egg"] { background: #e9cfa3; border-color: #b98a52; border-radius: 12px; }
.mt-frame[data-look="egg"] .mt-cell { background: #d9b47c; }
.mt-cell { position: relative; display: grid; place-items: center; background: #f1f2fa; border-radius: 50%; }
.mt-in { display: grid; place-items: center; }
.mt-ghost { display: grid; place-items: center; width: 100%; height: 100%; box-sizing: border-box; font-size: 11px; color: #6c7bd9; border: 2px dashed #6c7bd9; border-radius: 50%; }
.mt-num { position: absolute; inset: 0; display: grid; place-items: center; font-size: 10px; font-weight: 700; color: #fff; background: #6c7bd9dd; border-radius: 50%; }
.mt-steps { display: flex; justify-content: center; align-items: center; gap: 18px; min-height: 30px; font-size: 20px; font-weight: 700; }
.mt-ten { padding: 0 6px; color: #a86f00; background: #fff1b8; border-radius: 8px; }
.mt-help { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 4px 10px; background: #eef0ff; border-radius: 16px; }
.mt-help-eq { font-size: 18px; font-weight: 700; }
.mt-pbowls { display: grid; grid-template-columns: minmax(0, 560px); justify-content: center; gap: 16px; }
.mt-pbowls[data-n="2"] { grid-template-columns: 1fr 1fr; }
.mt-under { display: flex; justify-content: center; align-items: center; gap: 12px; }
.mt-empty { min-height: 48px; padding: 6px 16px; font-size: 17px; font-weight: 700; color: #3d4aa8; background: #fff; border: 3px solid #6c7bd9; border-radius: 999px; cursor: pointer; box-shadow: 0 3px 0 #0002; }
.mt-empty:hover { background: #eef0ff; }
.mt-tap { display: inline-flex; }
.mt-small { flex-basis: 100%; margin: 0; font-size: 17px; text-align: center; }
`;
