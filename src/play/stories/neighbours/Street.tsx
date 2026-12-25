// The street of four houses, the written sum beside it, and the digit pad.
import type { ReactNode } from "react";
import { Decision, Spot, nudgeWatch, pieceCaption, useKitty, useWatching } from "../../kit/index.ts";
import { MoneyPieces, Pieces, color } from "./art.tsx";
import type { StreetKind } from "./lines.ts";
import { linesFor } from "./lines.ts";
import { HOUSES, digits, get, width } from "./logic.ts";
import type { Sum } from "./logic.ts";
import { HOUSES as MONEY_HOUSES } from "./money.ts";
import { T } from "./text.ts";

const LEFT_TO_RIGHT = Array.from({ length: HOUSES }, (_, i) => HOUSES - 1 - i);

export interface StreetProps {
  /** The digit on each house (may be 10 or more for a moment). */
  readonly h: readonly number[];
  /** The pieces drawn inside; differs from `h` while some wait on the porch. */
  readonly body?: readonly number[];
  readonly cur?: number | null;
  readonly ten?: (p: number) => boolean;
  readonly accepts?: (p: number) => boolean;
  readonly onHouse: (p: number) => void;
  readonly shown?: (p: number) => number;
  readonly top?: (p: number) => ReactNode;
  readonly porch?: (p: number) => ReactNode;
  /** The house she should look at next (in the digit phase, the one whose digit she writes): the show-me hand points at it. */
  readonly tap?: number | null;
  /** X01: coins and notes instead of blocks. */
  readonly street?: StreetKind;
  /** X01 "Nur im Kopf": a sleeping house is pale and `inert` (no tab stop, no tap). */
  readonly asleep?: (p: number) => boolean;
  /** The house whose pieces just changed in an exchange: they pop in. */
  readonly swap?: number | null;
}

/** Must sit inside a PickPlace: each house body is a Spot with id `house<p>`. */
export function Street({ h, body = h, cur = null, ten, accepts, onHouse, shown, top, porch, tap = null, street = "blocks", asleep, swap = null }: StreetProps) {
  const k = useKitty();
  const money = street === "money";
  const L = linesFor(street);
  return (
    <div className="nb-street">
      {LEFT_TO_RIGHT.map((p) => {
        const n = get(h, p);
        const c = color(p);
        const counted = shown?.(p) ?? 0;
        const sleeps = asleep?.(p) ?? false;
        const piece = MONEY_HOUSES[k.lang][p];
        return (
          <div key={p} className="nb-house" data-place={p} data-cur={cur === p} data-asleep={sleeps} data-swap={swap === p} inert={sleeps}>
            <div className="nb-top">{top?.(p)}</div>
            <div className="nb-roof" style={{ background: c }} />
            <div className="nb-head" style={{ background: c }}>
              <span className="nb-name">
                <b>{k.t(money ? T.money.label.name(p) : T.unit(p))}</b>
                <span>{money && piece ? pieceCaption(k.lang, piece) : T.value(p)}</span>
              </span>
              <span className="nb-digit" data-over={n >= 10}>
                {n}
              </span>
            </div>
            <div data-guide={tap === p ? "tap" : undefined}>
              <Spot
                id={`house${p}`}
                label={L.houseLabel(p, n)}
                accepts={accepts?.(p) ?? false}
                onClick={() => onHouse(p)}
                className="nb-body"
                style={{ borderColor: c, background: `${c}1f` }}
              >
                {money ? (
                  <MoneyPieces lang={k.lang} place={p} n={get(body, p)} ten={ten?.(p) ?? false} />
                ) : (
                  <Pieces place={p} n={get(body, p)} ten={ten?.(p) ?? false} />
                )}
                {counted > 0 && <span className="nb-count">{counted}</span>}
              </Spot>
            </div>
            <div className="nb-porch">{porch?.(p)}</div>
          </div>
        );
      })}
    </div>
  );
}

export interface WrittenProps {
  readonly sum: Sum;
  readonly res: readonly (number | null)[];
  readonly carry?: readonly number[];
  readonly marks?: readonly (readonly number[])[];
  readonly cur?: number | null;
  /** X01: a point (de) or comma (tr) before the Rappen column and a fixed grey 0 after it, "30.50". */
  readonly money?: boolean;
  /** A column lit for a moment (the steep claim's marks). */
  readonly lit?: number | null;
}

/** The written sum, columns aligned with the houses. German puts the carry under the second number, Turkish above the first. */
export function Written({ sum, res, carry = [], marks = [], cur = null, money = false, lit = null }: WrittenProps) {
  const k = useKitty();
  const n = Math.max(money ? 2 : 1, sum.op === "+" ? Math.max(width(sum.a), width(sum.b), sum.resLen) : width(sum.a));
  const cols = Array.from({ length: n }, (_, i) => n - 1 - i);
  const da = digits(sum.a);
  // Money writes every digit from the Franken column on: 0.20, never .20.
  const wa = money ? Math.max(2, width(sum.a)) : width(sum.a);
  const wb = money ? Math.max(2, width(sum.b)) : width(sum.b);
  const cell = (c: number, inner: ReactNode) => (
    <span key={c} className="nb-wcell" data-cur={cur === c} data-lit={lit === c} style={{ color: color(c) }}>
      {inner}
    </span>
  );
  // In money, a column of its own between Franken and Rappen, and the grey second Rappen digit at the end.
  const row = (each: (c: number) => ReactNode, point: ReactNode = "", zero: ReactNode = "") => {
    const out: ReactNode[] = [];
    for (const c of cols) {
      if (money && c === 0)
        out.push(
          <span key="sep" className="nb-sep">
            {point}
          </span>,
        );
      out.push(cell(c, each(c)));
    }
    if (money)
      out.push(
        <span key="zero" className="nb-wcell nb-grey">
          {zero}
        </span>,
      );
    return out;
  };
  const sep = k.lang === "de" ? "." : ",";
  const carryRow = (
    <div className="nb-wrow" data-small="true">
      <span />
      {row((c) => (get(carry, c) > 0 ? get(carry, c) : ""))}
    </div>
  );
  const label = money ? T.money.label.sum(sum.a, sum.b, sum.op) : T.sumLabel(sum.a, sum.b, sum.op);
  return (
    <div className="nb-written" role="img" aria-label={k.t(label)}>
      {sum.op === "−" && (
        <div className="nb-wrow" data-small="true">
          <span />
          {row((c) => {
            const m = marks[c] ?? [];
            return (
              <span className="nb-marks">
                {m.map((v, i) => (
                  <span key={i} className={i < m.length - 1 ? "nb-x" : undefined}>
                    {v}
                  </span>
                ))}
              </span>
            );
          })}
        </div>
      )}
      {sum.op === "+" && k.lang === "tr" && carryRow}
      <div className="nb-wrow" data-big="true">
        <span />
        {row((c) => (c < wa ? <span className={(marks[c]?.length ?? 0) > 0 ? "nb-x" : undefined}>{get(da, c)}</span> : ""), sep, "0")}
      </div>
      <div className="nb-wrow" data-big="true">
        <span>{sum.op}</span>
        {row((c) => (c < wb ? get(sum.bd, c) : ""), sep, "0")}
      </div>
      {sum.op === "+" && k.lang === "de" && carryRow}
      <div className="nb-line" />
      <div className="nb-wrow" data-big="true">
        <span />
        {/* A digit past resLen is the Franken 0 written while the round was seen as money: blocks write no leading 0. */}
        {row((c) => (c < sum.resLen ? res[c] ?? "" : ""), res[1] != null ? sep : "", res[0] != null ? "0" : "")}
      </div>
    </div>
  );
}

/** Her digit is a decision: no digit carries the hand (it rings the house or the whole pad). Still during KI-tty's show. */
export function DigitPad({ onPick }: { onPick: (d: number) => void }) {
  const k = useKitty();
  const watching = useWatching();
  return (
    <Decision className="nb-pad-wrap">
      <div className="nb-pad" data-pop role="group" aria-label={k.t(T.digitsLabel)}>
        {Array.from({ length: 10 }, (_, d) => (
          <button
            key={d}
            type="button"
            aria-disabled={watching}
            onClick={() => {
              if (watching) {
                nudgeWatch();
                return;
              }
              onPick(d);
            }}
          >
            {d}
          </button>
        ))}
      </div>
    </Decision>
  );
}
