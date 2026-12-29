// The digital display of the time stories (split from clock.tsx).
import type { ReactNode } from "react";
import { HTML_LANG } from "../../ui/lang.ts";
import { clockDigits } from "./clock-math.ts";
import { useKitty } from "./kitty.tsx";
import type { Bi } from "./types.ts";

interface DigitalClockProps {
  /** Minutes; null shows '--:--'. */
  readonly value: number | null;
  /** What a screen reader hears; the story builds the time in words. */
  readonly label: Bi;
  /** Default true. */
  readonly h24?: boolean;
  /** A leading zero, default false: '9:35', '15:00'. */
  readonly pad?: boolean;
  /** Px, default 56; the width follows the digits. */
  readonly height?: number;
  /** Default true; false: a dark panel with dim digits. */
  readonly lit?: boolean;
}

const SEGS: Readonly<Record<string, string>> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abged",
  "3": "abgcd",
  "4": "fgbc",
  "5": "afgcd",
  "6": "afgedc",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
};

function segment(x0: number, y0: number, x1: number, y1: number, t: number): string {
  const h = t / 2;
  if (y0 === y1) return `${x0},${y0} ${x0 + h},${y0 - h} ${x1 - h},${y0 - h} ${x1},${y0} ${x1 - h},${y0 + h} ${x0 + h},${y0 + h}`;
  return `${x0},${y0} ${x0 + h},${y0 + h} ${x0 + h},${y1 - h} ${x0},${y1} ${x0 - h},${y1 - h} ${x0 - h},${y0 + h}`;
}

function Digit({ ch, x, dh, on, off }: { ch: string; x: number; dh: number; on: string; off: string }) {
  const dw = 0.54 * dh;
  const t = 0.13 * dh;
  const g = t * 0.2;
  const L = t / 2;
  const Rr = dw - t / 2;
  const m = dh / 2;
  const B = dh - t / 2;
  const seg: Record<string, string> = {
    a: segment(L + g, L, Rr - g, L, t),
    b: segment(Rr, L + g, Rr, m - g, t),
    c: segment(Rr, m + g, Rr, B - g, t),
    d: segment(L + g, B, Rr - g, B, t),
    e: segment(L, m + g, L, B - g, t),
    f: segment(L, L + g, L, m - g, t),
    g: segment(L + g, m, Rr - g, m, t),
  };
  const lit = SEGS[ch] ?? "";
  return (
    <g transform={`translate(${x} 0)`}>
      {Object.entries(seg).map(([k, pts]) => (
        <polygon key={k} points={pts} fill={lit.includes(k) ? on : off} />
      ))}
    </g>
  );
}

/** A dark panel with warm digits, a steady colon, no seconds. Not a target; the story wraps it in its picture. */
export function DigitalClock({ value, label, h24 = true, pad = false, height = 56, lit = true }: DigitalClockProps) {
  const { lang } = useKitty();
  const text = value === null ? "--:--" : clockDigits(value, { h24, pad });
  const H = height;
  const dh = 0.6 * H;
  const dw = 0.54 * dh;
  const gap = 0.16 * dh;
  const colon = 0.3 * dh;
  const padX = 0.26 * H;
  let x = padX;
  const parts: ReactNode[] = [];
  text.split("").forEach((ch, i) => {
    if (ch === ":") {
      const r = Math.max(1.5, 0.065 * dh);
      parts.push(
        <g key={i} fill={lit ? "#FFD27A" : "#ffffff26"}>
          <circle cx={x + colon / 2 - gap / 2} cy={0.3 * dh} r={r} />
          <circle cx={x + colon / 2 - gap / 2} cy={0.7 * dh} r={r} />
        </g>,
      );
      x += colon;
      return;
    }
    parts.push(<Digit key={i} ch={ch} x={x} dh={dh} on={lit ? "#FFD27A" : "#ffffff26"} off={lit ? "#ffffff12" : "#ffffff0a"} />);
    x += dw + gap;
  });
  const W = x - gap + padX;
  return (
    <span className="pl-clock-digital" data-lit={lit || undefined} role="img" aria-label={label[lang]} lang={HTML_LANG[lang]} style={{ height: H, width: W, borderRadius: 0.22 * H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <g transform={`translate(0 ${(H - dh) / 2}) skewX(-6)`}>{parts}</g>
      </svg>
    </span>
  );
}
