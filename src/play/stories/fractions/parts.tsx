// Pictures and small pieces for the fractions story.
import { useId } from "react";
import type { ReactNode } from "react";
import { KIT, sfx, useKitty } from "../../kit/index.ts";

/** NEW: the way back inside an extra example or a practice round, to where she came from. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const k = useKitty();
  return (
    <button
      type="button"
      className="fr-back"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      <span aria-hidden="true">◀ </span>
      {k.t(KIT.back)}
    </button>
  );
}

/**
 * NEW: "Noch ein Beispiel". Not a kit BigButton on purpose: the show-me hand points at a lone BigButton,
 * and this one is a choice beside the practice bar, never the next move.
 */
export function MoreButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      className="fr-back fr-more"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
    >
      {children}
    </button>
  );
}

/** A written fraction, number over number. */
export function Frac({ n, d, big = false }: { n: number | string; d: number; big?: boolean }) {
  return (
    <span className="fr-frac" data-big={big} role="img" aria-label={`${n}/${d}`}>
      <span>{n}</span>
      <span>{d}</span>
    </span>
  );
}

// Two salami slices in every quarter, so a half holds 4 and a quarter 2.
const SALAMI = [
  [62, 48], [40, 80], [140, 50], [160, 84], [56, 128], [82, 162], [126, 152], [158, 122],
] as const;
const BASIL = [[80, 70], [124, 76], [74, 124], [124, 126]] as const;

function Toppings() {
  return (
    <>
      <circle cx="100" cy="100" r="92" fill="#E0A458" stroke="#B9772F" strokeWidth="3" />
      <circle cx="100" cy="100" r="80" fill="#D9482B" />
      <circle cx="100" cy="100" r="76" fill="#FFD66B" />
      {SALAMI.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" fill="#B5302A" />
          <circle cx={x - 3} cy={y - 2} r="2" fill="#E8897F" />
          <circle cx={x + 4} cy={y + 3} r="1.6" fill="#E8897F" />
        </g>
      ))}
      {BASIL.map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="6" ry="3" fill="#3E9B4F" transform={`rotate(35 ${x} ${y})`} />
      ))}
    </>
  );
}

function SvgFrac({ x, y, n, d }: { x: number; y: number; n: number; d: number }) {
  return (
    <g>
      <rect x={x - 16} y={y - 25} width="32" height="50" rx="9" fill="#fffaf0" stroke="#6c7bd9" strokeWidth="2" />
      <text x={x} y={y - 5} textAnchor="middle" fontSize="19" fontWeight="700" fill="#2b2b3a">{n}</text>
      <line x1={x - 9} y1={y + 1} x2={x + 9} y2={y + 1} stroke="#2b2b3a" strokeWidth="2.5" />
      <text x={x} y={y + 20} textAnchor="middle" fontSize="19" fontWeight="700" fill="#2b2b3a">{d}</text>
    </g>
  );
}

export type Cut = "v" | "h";

/** A whole pizza with its cuts drawn as white lines; with `labels` each piece carries its fraction. */
export function PizzaSvg({ size = 200, cuts = [], labels = true }: { size?: number; cuts?: readonly Cut[]; labels?: boolean }) {
  const v = cuts.includes("v");
  const h = cuts.includes("h");
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <Toppings />
      {v && <line x1="100" y1="5" x2="100" y2="195" stroke="#fffaf0" strokeWidth="6" />}
      {h && <line x1="5" y1="100" x2="195" y2="100" stroke="#fffaf0" strokeWidth="6" />}
      {labels && v && !h && (
        <>
          <SvgFrac x={52} y={100} n={1} d={2} />
          <SvgFrac x={148} y={100} n={1} d={2} />
        </>
      )}
      {labels && v && h && [[56, 58], [144, 58], [56, 142], [144, 142]].map(([x, y]) => <SvgFrac key={`${x}${y}`} x={x ?? 0} y={y ?? 0} n={1} d={4} />)}
    </svg>
  );
}

export type Quarter = "tl" | "tr" | "bl" | "br";
const Q_BOX: Readonly<Record<Quarter, readonly [number, number]>> = { tl: [0, 0], tr: [100, 0], bl: [0, 100], br: [100, 100] };
const Q_PATH: Readonly<Record<Quarter, string>> = {
  tl: "M100 100 L100 6 A94 94 0 0 0 6 100 Z",
  tr: "M100 100 L194 100 A94 94 0 0 0 100 6 Z",
  bl: "M100 100 L6 100 A94 94 0 0 0 100 194 Z",
  br: "M100 100 L100 194 A94 94 0 0 0 194 100 Z",
};
const LEFT_HALF = "M100 6 A94 94 0 0 0 100 194 Z";

/** One quarter of a pizza, drawn on its own, with "1/4" on it. */
export function QuarterSvg({ q, size = 92 }: { q: Quarter; size?: number }) {
  const id = useId();
  const [x, y] = Q_BOX[q];
  const lx = x + (q.endsWith("l") ? 58 : 42);
  const ly = y + (q.startsWith("t") ? 58 : 42);
  return (
    <svg width={size} height={size} viewBox={`${x} ${y} 100 100`} aria-hidden="true">
      <clipPath id={id}>
        <path d={Q_PATH[q]} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Toppings />
      </g>
      <SvgFrac x={lx} y={ly} n={1} d={4} />
    </svg>
  );
}

/** The left half of the first pizza; `laid` quarters lie on it (top left first, then bottom left). */
export function HalfSvg({ size = 200, laid = 0 }: { size?: number; laid?: number }) {
  const id = useId();
  const on: Quarter[] = (["tl", "bl"] as const).slice(0, laid);
  return (
    <svg width={size / 2 + 6} height={size} viewBox="0 0 106 200" aria-hidden="true">
      <clipPath id={`${id}h`}>
        <path d={LEFT_HALF} />
      </clipPath>
      <g clipPath={`url(#${id}h)`}>
        <Toppings />
      </g>
      {laid === 0 && <SvgFrac x={52} y={100} n={1} d={2} />}
      {on.map((q) => (
        <g key={q}>
          <clipPath id={`${id}${q}`}>
            <path d={Q_PATH[q]} />
          </clipPath>
          <g clipPath={`url(#${id}${q})`} opacity="0.96">
            <Toppings />
            <rect x="0" y="0" width="200" height="200" fill="#6c7bd9" opacity="0.18" />
          </g>
          <path d={Q_PATH[q]} fill="none" stroke="#6c7bd9" strokeWidth="4" strokeLinejoin="round" />
          <SvgFrac x={56} y={q === "tl" ? 58 : 142} n={1} d={4} />
        </g>
      ))}
    </svg>
  );
}

/** A kitchen knife standing upright. */
export function KnifeSvg({ size = 104 }: { size?: number }) {
  return (
    <svg width={size * 0.36} height={size} viewBox="0 0 36 104" aria-hidden="true">
      <path d="M12 4 C24 10 26 30 24 62 L12 62 Z" fill="#DDE3EA" stroke="#8C96A3" strokeWidth="2" />
      <path d="M14 10 L14 58" stroke="#fff" strokeWidth="2" opacity="0.7" />
      <rect x="9" y="62" width="18" height="38" rx="6" fill="#7A4A24" />
      <circle cx="18" cy="72" r="2.2" fill="#E8D9BF" />
      <circle cx="18" cy="88" r="2.2" fill="#E8D9BF" />
    </svg>
  );
}

/** A jug with 4 marks, `full` quarters of juice in it. */
export function JugSvg({ full, height = 240 }: { full: number; height?: number }) {
  const id = useId();
  const top = 30;
  const bottom = 214;
  const level = bottom - ((bottom - top) * full) / 4;
  return (
    <svg width={height * 0.75} height={height} viewBox="0 0 180 240" aria-hidden="true">
      <clipPath id={id}>
        <path d="M30 24 L130 24 L124 214 Q122 226 110 226 L50 226 Q38 226 36 214 Z" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x="0" y={level} width="180" height={240 - level} fill="#FF9F43" />
        <rect x="0" y={level} width="180" height="6" fill="#FFC27A" />
      </g>
      <path d="M30 24 L130 24 L124 214 Q122 226 110 226 L50 226 Q38 226 36 214 Z" fill="none" stroke="#4FA3E0" strokeWidth="5" />
      <path d="M128 60 C170 64 170 140 125 150" fill="none" stroke="#4FA3E0" strokeWidth="9" strokeLinecap="round" />
      {[1, 2, 3, 4].map((m) => {
        const y = bottom - ((bottom - top) * m) / 4;
        return (
          <g key={m}>
            <line x1="34" y1={y} x2="56" y2={y} stroke="#2b2b3a" strokeWidth="3" />
            <text x="60" y={y + 6} fontSize="16" fontWeight="700" fill="#2b2b3a">{`${m}/4`}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function GlassSvg({ size = 56 }: { size?: number }) {
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 40 50" aria-hidden="true">
      <path d="M5 4 L35 4 L31 46 L9 46 Z" fill="#FF9F43" stroke="#4FA3E0" strokeWidth="3" strokeLinejoin="round" />
      <path d="M5 4 L35 4 L34.4 12 L5.6 12 Z" fill="#fff" opacity="0.7" />
    </svg>
  );
}

/** A chocolate square seen from above; `lit` marks it as counted. */
export function ChocoCell({ lit = false }: { lit?: boolean }) {
  return (
    <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
      <rect x="1" y="1" width="36" height="36" rx="5" fill={lit ? "#9A6440" : "#5B341F"} />
      <rect x="5" y="5" width="28" height="28" rx="3" fill={lit ? "#C08257" : "#7A4A2C"} />
    </svg>
  );
}

export const LOOK = `
.fr-row { display: flex; align-items: center; justify-content: center; gap: 26px; }
.fr-col { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 16px; text-align: center; }
.fr-board { position: relative; width: 220px; height: 220px; }
.fr-board > svg { position: absolute; inset: 0; }
.fr-board .pl-spot.fr-cut { position: absolute; background: transparent; border-radius: 12px; }
.fr-board .pl-spot.fr-cut.is-ready { background: rgba(255, 247, 209, 0.35); }
@media (hover: hover) { .fr-board .pl-spot.fr-cut:hover { background: rgba(255, 247, 209, 0.35); } }
.fr-line { position: absolute; border: 0 dashed #6c7bd9; pointer-events: none; }
.fr-cut-v { top: 0; width: 48px; height: 220px; }
.fr-cut-v .fr-line { left: 20px; top: 6px; bottom: 6px; border-left-width: 4px; }
.fr-cut-h { left: 0; top: 86px; width: 220px; height: 48px; }
.fr-cut-h .fr-line { top: 20px; left: 6px; right: 6px; border-top-width: 4px; }
.fr-knives { display: flex; gap: 12px; min-width: 110px; min-height: 130px; align-items: center; justify-content: center; padding: 10px; background: #f3ede3; border-radius: 22px; }
.fr-knife { display: grid; place-items: center; width: 52px; height: 116px; }
.fr-half { display: grid; place-items: center; width: 132px; height: 216px; }
.fr-quarters { display: grid; grid-template-columns: repeat(2, 100px); grid-template-rows: repeat(2, 100px); gap: 8px; padding: 8px; background: #f3ede3; border-radius: 22px; }
.fr-quarters > * { width: 100px; height: 100px; }
.fr-qpiece { display: grid; place-items: center; width: 100px; height: 100px; padding: 0; }
.fr-mini { position: relative; display: inline-block; }
.fr-mark { position: absolute; width: 0; height: 0; }
.fr-frac { display: inline-grid; justify-items: center; padding: 2px 10px; font-weight: 700; font-size: 22px; line-height: 1.15; background: #fffaf0; border: 2px solid #6c7bd9; border-radius: 10px; }
.fr-frac[data-big="true"] { font-size: 30px; }
.fr-frac > span:first-child { border-bottom: 3px solid currentColor; padding: 0 4px; }
.fr-eqs { display: flex; justify-content: center; align-items: center; gap: 16px; flex-wrap: wrap; }
.fr-back { display: inline-flex; align-items: center; min-width: 48px; min-height: 56px; padding: 8px 20px; font: inherit; font-size: 22px; background: #fff; border: 3px solid #e8d9bf; border-radius: 999px; cursor: pointer; }
.fr-back:focus-visible, .fr-tap:focus-visible, .fr-seg:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.fr-tap { display: grid; place-items: center; min-width: 48px; min-height: 48px; padding: 10px; font: inherit; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 20px; cursor: pointer; }
.fr-tap:not(:disabled) { border-color: #6c7bd9; box-shadow: 0 4px 0 #c9cff3; }
@media (hover: hover) { .fr-tap:not(:disabled):hover { background: #fff7d1; } }
.fr-tap:disabled { cursor: default; }
.fr-more { font-size: 24px; font-weight: 700; }
.fr-ghost { position: absolute; pointer-events: none; opacity: 0.85; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.25)); }
.fr-ghost-v { left: 90px; top: 58px; }
.fr-ghost-h { left: 92px; top: 58px; transform: rotate(90deg); }
.fr-ghost-move { animation: fr-ghost-in 1.1s ease-out both; }
.fr-ghost-h.fr-ghost-move { animation-name: fr-ghost-in-h; }
@keyframes fr-ghost-in { from { transform: translate(240px, 0); opacity: 0; } to { transform: none; opacity: 0.85; } }
@keyframes fr-ghost-in-h { from { transform: translate(240px, 0) rotate(90deg); opacity: 0; } to { transform: rotate(90deg); opacity: 0.85; } }
.fr-bar[data-wait="true"] { opacity: 0.45; }
.fr-choco { position: relative; display: grid; grid-template-columns: repeat(4, 40px); gap: 2px; padding: 6px; background: #3E2413; border-radius: 8px; }
.fr-choco .fr-cell { position: relative; display: grid; place-items: center; }
.fr-choco[data-split="third"] .fr-cell:nth-child(n+5) { box-shadow: 0 -4px 0 #fffaf0; }
.fr-choco[data-split="quarter"] .fr-cell:not(:nth-child(4n+1)) { box-shadow: -4px 0 0 #fffaf0; }
.fr-jug { display: flex; align-items: flex-end; gap: 26px; }
.fr-glasses { display: grid; grid-template-columns: repeat(2, 60px); gap: 8px; padding: 10px; background: #f3ede3; border-radius: 22px; min-height: 150px; min-width: 140px; align-content: center; }
.fr-glass { display: grid; place-items: center; width: 60px; height: 64px; }
.fr-jugspot { display: grid; place-items: end center; padding: 4px; }
.fr-bars { display: grid; gap: 14px; justify-items: center; }
.fr-barrow { display: flex; align-items: center; gap: 14px; }
.fr-barrow > b { width: 70px; font-size: 18px; text-align: right; }
.fr-bar { position: relative; display: flex; width: 432px; height: 58px; border: 3px solid #8C6A45; border-radius: 10px; overflow: hidden; background: #FFF4DC; }
.fr-seg { flex: 1; min-width: 48px; padding: 0; font: inherit; background: transparent; border: 0; border-left: 2px solid #C9A77C; cursor: pointer; }
.fr-seg:first-child { border-left: 0; }
.fr-seg[data-on="true"] { background: #F48FB1; }
.fr-seg[data-on="true"][data-row="1"] { background: #6c7bd9; }
.fr-seg:disabled { cursor: default; }
.fr-guide { position: absolute; top: -6px; bottom: -6px; width: 0; border-left: 4px dashed #2b2b3a; pointer-events: none; }
.fr-barswrap { position: relative; }
.fr-cutdec, .fr-bardec, .fr-enough { display: flex; justify-content: center; align-items: center; }
.fr-controls { display: flex; justify-content: center; align-items: center; gap: 14px; flex-wrap: wrap; }
`;
