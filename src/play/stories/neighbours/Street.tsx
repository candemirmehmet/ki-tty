// The street of four houses, the written sum below it, and the digit pad.
import type { ReactNode } from "react";
import { Decision, Spot, nudgeWatch, useKitty, useWatching } from "../../kit/index.ts";
import { Pieces, color } from "./art.tsx";
import { HOUSES, digits, get, width } from "./logic.ts";
import type { Sum } from "./logic.ts";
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
}

/** Must sit inside a PickPlace: each house body is a Spot with id `house<p>`. */
export function Street({ h, body = h, cur = null, ten, accepts, onHouse, shown, top, porch, tap = null }: StreetProps) {
  const k = useKitty();
  return (
    <div className="nb-street">
      {LEFT_TO_RIGHT.map((p) => {
        const n = get(h, p);
        const c = color(p);
        const counted = shown?.(p) ?? 0;
        return (
          <div key={p} className="nb-house" data-cur={cur === p}>
            <div className="nb-top">{top?.(p)}</div>
            <div className="nb-roof" style={{ background: c }} />
            <div className="nb-head" style={{ background: c }}>
              <span className="nb-name">
                <b>{k.t(T.unit(p))}</b>
                <span>{T.value(p)}</span>
              </span>
              <span className="nb-digit" data-over={n >= 10}>
                {n}
              </span>
            </div>
            <div data-guide={tap === p ? "tap" : undefined}>
              <Spot
                id={`house${p}`}
                label={T.houseLabel(p, n)}
                accepts={accepts?.(p) ?? false}
                onClick={() => onHouse(p)}
                className="nb-body"
                style={{ borderColor: c, background: `${c}1f` }}
              >
                <Pieces place={p} n={get(body, p)} ten={ten?.(p) ?? false} />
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
}

/** The written sum, columns aligned with the houses. German puts the carry under the second number, Turkish above the first. */
export function Written({ sum, res, carry = [], marks = [], cur = null }: WrittenProps) {
  const k = useKitty();
  const n = sum.op === "+" ? Math.max(width(sum.a), width(sum.b), sum.resLen) : width(sum.a);
  const cols = Array.from({ length: n }, (_, i) => n - 1 - i);
  const da = digits(sum.a);
  const wa = width(sum.a);
  const wb = width(sum.b);
  const cell = (c: number, inner: ReactNode) => (
    <span key={c} className="nb-wcell" data-cur={cur === c} style={{ color: color(c) }}>
      {inner}
    </span>
  );
  const carryRow = (
    <div className="nb-wrow" data-small="true">
      <span />
      {cols.map((c) => cell(c, get(carry, c) > 0 ? get(carry, c) : ""))}
    </div>
  );
  return (
    <div className="nb-written" role="img" aria-label={k.t(T.sumLabel(sum.a, sum.b, sum.op))}>
      {sum.op === "−" && (
        <div className="nb-wrow" data-small="true">
          <span />
          {cols.map((c) => {
            const m = marks[c] ?? [];
            return cell(
              c,
              <span className="nb-marks">
                {m.map((v, i) => (
                  <span key={i} className={i < m.length - 1 ? "nb-x" : undefined}>
                    {v}
                  </span>
                ))}
              </span>,
            );
          })}
        </div>
      )}
      {sum.op === "+" && k.lang === "tr" && carryRow}
      <div className="nb-wrow" data-big="true">
        <span />
        {cols.map((c) => cell(c, c < wa ? <span className={(marks[c]?.length ?? 0) > 0 ? "nb-x" : undefined}>{get(da, c)}</span> : ""))}
      </div>
      <div className="nb-wrow" data-big="true">
        <span>{sum.op}</span>
        {cols.map((c) => cell(c, c < wb ? get(sum.bd, c) : ""))}
      </div>
      {sum.op === "+" && k.lang === "de" && carryRow}
      <div className="nb-line" />
      <div className="nb-wrow" data-big="true">
        <span />
        {cols.map((c) => cell(c, res[c] ?? ""))}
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
