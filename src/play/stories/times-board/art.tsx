// P01 pictures: Oma with her pencils, the row sign, the digit strip of step `nine`, the three path pictures, the trick card.
import { EMPH, Person, Txt } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";

const INK = "#2B1D12";
/** The board colours. Digits stay dark ink on every fill (4.5:1 or more). */
export const COLOR = {
  row: "#ffb347",
  second: "#1f9e8f",
  dots: "#a9d8f5",
  dotsRim: "#3d8fd1",
} as const;

export function PencilSvg({ size = 40, color = "#ff7a6b" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <g transform="rotate(-35 20 20)">
        <rect x="16" y="4" width="8" height="24" rx="1" fill={color} stroke={INK} strokeWidth="1.2" />
        <path d="M16 28 L24 28 L20 36 Z" fill="#f2c9a0" stroke={INK} strokeWidth="1.2" />
        <path d="M18.6 33.2 L21.4 33.2 L20 36 Z" fill={INK} />
      </g>
    </svg>
  );
}

/** Oma with a cup of coloured pencils, at most 120 px. */
export function Oma({ size = 96 }: { size?: number }) {
  return (
    <div className="tb-oma" aria-hidden="true">
      <Person who="babaanne" size={size * 0.72} />
      <svg width={size * 0.4} height={size * 0.62} viewBox="0 0 32 50">
        <path d="M9 8 L8 2" stroke="#ff7a6b" strokeWidth="4" strokeLinecap="round" />
        <path d="M16 8 L16 0" stroke="#2ec4b6" strokeWidth="4" strokeLinecap="round" />
        <path d="M23 8 L25 2" stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" />
        <path d="M4 12 L28 12 L25 48 L7 48 Z" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/** "Zweierreihe: 2, 4, 6"; with `sought`, steep B's two lines "bunt: ..." and "gesucht: ...". */
export function RowSign({ name, nums, sought }: { name: Bi; nums?: readonly number[]; sought?: { painted: Bi; sought: Bi; row: Bi } }) {
  if (sought)
    return (
      <div className="tb-sign" data-two="">
        <span>
          <Txt line={sought.painted} />: <Txt line={name} />
        </span>
        <span>
          <Txt line={sought.sought} />: <Txt line={sought.row} />
        </span>
      </div>
    );
  return (
    <div className="tb-sign">
      <Txt line={name} />
      {nums && nums.length > 0 && <>: {nums.join(", ")}</>}
    </div>
  );
}

const NINES = [9, 18, 27, 36, 45, 54, 63, 72, 81, 90] as const;

/** 09 18 27 ... 90, the tens in one ink, the ones in another. Each new `ringOnes` rings the ones 9, 8, 7 one after the other (calm: together). */
export function DigitStrip({ ringOnes, calm }: { ringOnes: number; calm: boolean }) {
  return (
    <div className="tb-strip" role="img" aria-label={NINES.map((n) => String(n).padStart(2, "0")).join(", ")}>
      {NINES.map((n, i) => {
        const s = String(n).padStart(2, "0");
        return (
          <span key={n} className="tb-strip-n">
            <span className="tb-tens">{s[0]}</span>
            <span
              key={ringOnes > 0 && i < 3 ? `r${ringOnes}` : "o"}
              className="tb-ones"
              data-ring={ringOnes > 0 && i < 3 ? i : undefined}
              style={ringOnes > 0 && i < 3 && !calm ? { animationDelay: `${i * EMPH.durationS}s` } : undefined}
            >
              {s[1]}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export type Way = "left" | "right" | "two";

/** A 3 x 3 cell drawing with the path from the top middle cell: one down then left, one down then right, two down. */
export function WayPicture({ way }: { way: Way }) {
  const c = 18;
  const mid = (i: number) => i * c + c / 2 + 1;
  const end: readonly [number, number] = way === "left" ? [0, 1] : way === "right" ? [2, 1] : [1, 2];
  const pts = [
    [1, 0] as const,
    [1, 1] as const,
    end,
  ].map(([x, y]) => `${mid(x)},${mid(y)}`);
  return (
    <svg width={3 * c + 2} height={3 * c + 2} viewBox={`0 0 ${3 * c + 2} ${3 * c + 2}`} aria-hidden="true">
      {[0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => <rect key={`${x}${y}`} x={x * c + 1} y={y * c + 1} width={c} height={c} fill="#fff" stroke="#b9b1a4" />))}
      <rect x={c + 1} y={1} width={c} height={c} fill={COLOR.row} stroke="#b9b1a4" />
      <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={mid(end[0])} cy={mid(end[1])} r="4.5" fill={INK} />
    </svg>
  );
}

export function TrickCard({ line }: { line: Bi }) {
  return (
    <div className="tb-card">
      <Txt line={line} />
    </div>
  );
}

/** The home tile: a small board with the 2 row's straight streets. */
export function TimesBoardIcon() {
  const c = 11;
  return (
    <svg width={10 * c + 2} height={10 * c + 2} viewBox={`0 0 ${10 * c + 2} ${10 * c + 2}`} aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => {
        const x = i % 10;
        const y = Math.floor(i / 10);
        const on = (i + 1) % 2 === 0;
        const nine = (i + 1) % 9 === 0;
        return <rect key={i} x={x * c + 1} y={y * c + 1} width={c} height={c} fill={nine ? COLOR.second : on ? COLOR.row : "#fff"} stroke="#d8d0c4" strokeWidth="0.6" />;
      })}
    </svg>
  );
}
