// Pictures for the neighbours story: the four kinds of pieces, a group of them, and the look.

export const COLORS = ["#FF7A6B", "#2EC4B6", "#6C7BD9", "#F4B942"] as const;
const DARK = ["#C9483A", "#1C8C82", "#4652A8", "#B9831A"] as const;
export const color = (p: number): string => COLORS[p] ?? "#FF7A6B";
const dark = (p: number): string => DARK[p] ?? "#C9483A";

/** One piece of place p: a cube (1), a stick (10), a plate (100) or a block (1000). */
export function PlaceSvg({ place, s = 1 }: { place: number; s?: number }) {
  const c = color(place);
  const d = dark(place);
  if (place === 0) {
    return (
      <svg width={16 * s} height={16 * s} viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1" y="1" width="14" height="14" rx="3" fill={c} stroke={d} strokeWidth="1.5" />
        <rect x="4" y="3.5" width="6" height="2.5" rx="1.2" fill="#fff" opacity="0.55" />
      </svg>
    );
  }
  if (place === 1) {
    return (
      <svg width={9 * s} height={44 * s} viewBox="0 0 9 44" aria-hidden="true">
        <rect x="0.75" y="0.75" width="7.5" height="42.5" rx="2" fill={c} stroke={d} strokeWidth="1.5" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1="1" x2="8" y1={4.4 * (i + 1) + 0.4} y2={4.4 * (i + 1) + 0.4} stroke={d} strokeWidth="0.8" />
        ))}
      </svg>
    );
  }
  if (place === 2) {
    return (
      <svg width={24 * s} height={24 * s} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1" y="1" width="22" height="22" rx="2.5" fill={c} stroke={d} strokeWidth="1.5" />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} stroke={d} strokeWidth="0.5" opacity="0.8">
            <line x1={1 + 2.2 * (i + 1)} x2={1 + 2.2 * (i + 1)} y1="1.5" y2="22.5" />
            <line y1={1 + 2.2 * (i + 1)} y2={1 + 2.2 * (i + 1)} x1="1.5" x2="22.5" />
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg width={28 * s} height={28 * s} viewBox="0 0 28 28" aria-hidden="true">
      <path d="M2 9 L14 3 L26 9 L14 15 Z" fill="#FFE29A" stroke={d} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M2 9 L14 15 L14 27 L2 21 Z" fill={c} stroke={d} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M26 9 L14 15 L14 27 L26 21 Z" fill={d} stroke={d} strokeWidth="1.5" strokeLinejoin="round" opacity="0.85" />
      <path d="M6 11 L6 23 M10 13 L10 25 M18 13 L18 25 M22 11 L22 23" stroke="#fff" strokeWidth="0.6" opacity="0.5" />
    </svg>
  );
}

const PER_ROW = [5, 10, 5, 4] as const;

/** n pieces of place p. With `ten`, the first ten sit in a frame: a bundle waiting to happen. */
export function Pieces({ place, n, s = 1, ten = false }: { place: number; n: number; s?: number; ten?: boolean }) {
  const cols = PER_ROW[place] ?? 5;
  const grid = (count: number, key: string) => (
    <span key={key} className="nb-pieces" style={{ gridTemplateColumns: `repeat(${Math.min(cols, Math.max(1, count))}, auto)` }}>
      {Array.from({ length: count }, (_, i) => (
        <PlaceSvg key={i} place={place} s={s} />
      ))}
    </span>
  );
  if (n <= 0) return null;
  if (n < 10) return grid(n, "all");
  return (
    <>
      <span className="nb-ten" data-on={ten}>
        {grid(10, "ten")}
      </span>
      {n > 10 && grid(n - 10, "rest")}
    </>
  );
}

/** The home tile: four little houses with their pieces. */
export function StreetIcon() {
  return (
    <span style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
      {[3, 2, 1, 0].map((p) => (
        <span key={p} style={{ display: "grid", justifyItems: "center", gap: 2 }}>
          <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
            <path d="M1 12 L13 1 L25 12 Z" fill={color(p)} />
          </svg>
          <span style={{ display: "grid", placeItems: "center", width: 26, height: 50, background: `${color(p)}33`, borderRadius: 4 }}>
            <PlaceSvg place={p} s={p === 1 ? 1 : 0.8} />
          </span>
        </span>
      ))}
    </span>
  );
}

export const LOOK = `
.nb-wrap { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.nb-street { display: flex; gap: 8px; }
.nb-house { display: flex; flex-direction: column; align-items: stretch; width: 132px; }
.nb-house[data-cur="true"] .nb-body { box-shadow: 0 0 0 4px #ffd23f; }
.nb-top { display: grid; place-items: center; height: 66px; margin-bottom: 4px; }
.nb-roof { height: 18px; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.nb-head { display: flex; align-items: center; justify-content: space-between; height: 42px; padding: 0 8px; color: var(--ink); border-radius: 6px 6px 0 0; }
.nb-name { display: grid; font-size: 13px; line-height: 1.1; }
.nb-name b { font-size: 14px; }
.nb-digit { min-width: 30px; font-size: 30px; font-weight: 700; text-align: center; }
.nb-digit[data-over="true"] { padding: 0 4px; color: #c9483a; background: #fff; border-radius: 10px; }
.nb-frame button.nb-body, .nb-body {
  position: relative; display: flex; flex-wrap: wrap; align-content: flex-start; justify-content: center; gap: 4px;
  box-sizing: border-box; width: 100%; height: 136px; padding: 6px; font: inherit; cursor: pointer;
  border: 3px solid; border-top: 0; border-radius: 0 0 12px 12px;
}
.nb-body:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.nb-pieces { display: grid; gap: 3px; justify-items: center; align-items: end; }
.nb-ten { display: inline-grid; padding: 2px; border: 2px dashed transparent; border-radius: 6px; }
.nb-ten[data-on="true"] { border-color: #3b3b3b; background: #ffffffaa; }
.nb-count { position: absolute; top: 4px; right: 4px; display: grid; place-items: center; min-width: 34px; height: 34px; color: #fff; font-size: 20px; font-weight: 700; background: #6c7bd9; border-radius: 17px; }
.nb-porch { display: grid; place-items: center; height: 58px; margin-top: 4px; }
/* The claim board (decide and why): a low street, so the three WHY cards fit under it at 1024 x 768. Its porch is
   empty, its bags are labels, and 1234's pieces need one 44 px stick row (body 136 -> 76, top 66 -> 44: 144 px). */
.nb-wrap[data-low] .nb-top { height: 44px; }
.nb-wrap[data-low] .nb-bag { min-height: 40px; }
.nb-wrap[data-low] .nb-body { height: 76px; }
.nb-wrap[data-low] .nb-porch { display: none; }
.nb-act { display: inline-flex; align-items: center; gap: 6px; min-width: 48px; min-height: 48px; padding: 4px 10px; font: inherit; font-size: 16px; font-weight: 700; background: #ffd23f; border: 0; border-radius: 14px; box-shadow: 0 4px 0 #0002; cursor: pointer; }
.nb-act:focus-visible, .nb-grab:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.nb-grab { display: grid; place-items: center; min-width: 48px; min-height: 48px; padding: 4px 8px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 14px; }
.nb-cart { display: grid; place-items: center; min-width: 60px; min-height: 54px; padding: 4px 8px 10px; background: #fffaf0; border: 3px solid #b98a5a; border-radius: 10px 10px 4px 4px;
  background-image: radial-gradient(circle at 25% 100%, #555 5px, transparent 6px), radial-gradient(circle at 75% 100%, #555 5px, transparent 6px); }
.nb-cart[data-off="true"] { opacity: 0.45; }
.nb-cart[data-empty="true"] { opacity: 0.3; }
.nb-frame button.nb-bag, .nb-bag { display: grid; place-items: center; gap: 2px; min-width: 76px; min-height: 58px; padding: 4px 8px; font: inherit; font-size: 15px; font-weight: 700; background: #f3ede3; border: 3px dashed #b98a5a; border-radius: 18px 18px 24px 24px; }
.nb-bag[data-paid="true"] { border-style: solid; }
.nb-written { display: grid; justify-items: end; gap: 2px; padding: 12px 16px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.nb-wrow { display: grid; grid-auto-flow: column; grid-auto-columns: 40px; align-items: end; justify-items: center; }
.nb-wrow[data-small="true"] { min-height: 22px; font-size: 18px; }
.nb-wrow[data-big="true"] { font-size: 34px; font-weight: 700; line-height: 1.1; }
.nb-wcell { position: relative; display: grid; justify-items: center; min-height: 1em; }
.nb-wcell[data-cur="true"] { background: #ffd23f55; border-radius: 8px; }
.nb-x { text-decoration: line-through; text-decoration-color: #c9483a; text-decoration-thickness: 3px; }
.nb-marks { display: flex; gap: 2px; font-size: 16px; font-weight: 700; line-height: 1; }
.nb-line { justify-self: stretch; height: 0; border-top: 4px solid #3b3b3b; }
.nb-right { display: flex; align-items: flex-start; justify-content: center; gap: 14px; }
.nb-side { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.nb-pad-wrap { display: grid; place-items: center; }
.nb-pad { display: grid; grid-template-columns: repeat(5, 48px); gap: 6px; }
.nb-frame .nb-pad button, .nb-pad button { width: 48px; height: 48px; min-width: 48px; min-height: 48px; padding: 0; font: inherit; font-size: 26px; font-weight: 700; background: #fff; border: 3px solid #e8d9bf; border-radius: 14px; cursor: pointer; }
.nb-pad button:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 2px; }
.nb-pad button[aria-disabled="true"] { opacity: 0.5; cursor: default; }
.nb-menu { display: grid; justify-items: center; gap: 10px; }
.nb-menu h3 { margin: 0; font-size: 26px; }
.nb-group { display: grid; justify-items: start; gap: 6px; }
.nb-group h4 { display: flex; align-items: baseline; gap: 10px; margin: 0; font-size: 22px; }
.nb-scale { font-size: 16px; font-weight: 400; opacity: 0.75; }
.nb-cards { display: grid; grid-template-columns: repeat(3, 176px); gap: 8px; }
.nb-hintbox .pl-hint { max-width: 280px; padding: 8px 14px; font-size: 17px; border-radius: 18px; }
.nb-idea { display: grid; gap: 12px; padding: 12px 16px; background: #fffaf0; border: 3px solid #e8d9bf; border-radius: 22px; }
.nb-eq { display: flex; align-items: center; gap: 12px; font-size: 30px; font-weight: 700; }
.nb-eq .nb-ten { border-color: transparent; }
.nb-frame .nb-card, .nb-card { min-height: 56px; padding: 0 10px; font: inherit; font-size: 23px; font-weight: 700; background: #fff8dd; border: 0; border-radius: 24px; box-shadow: 0 6px 0 #0001; cursor: pointer; }
@media (hover: hover) { .nb-card:hover { background: #fff1b8; } }
.nb-card:focus-visible { outline: 4px solid #6c7bd9; outline-offset: 3px; }
.nb-ops { display: inline-flex; gap: 8px; }
.nb-frame .nb-op, .nb-op { min-width: 64px; min-height: 64px; font: inherit; font-size: 30px; font-weight: 700; background: #fff; border: 3px solid #6c7bd9; border-radius: 999px; cursor: pointer; }
/* Pressed: white on the kit's pressed violet #4b58b8 (about 6.2 to 1), as the pressed «Steiler». */
.nb-op[aria-pressed="true"] { color: #fff; background: #4b58b8; border-color: #4b58b8; }
.nb-tap { display: inline-flex; }
.nb-act[aria-disabled="true"] { opacity: 0.5; cursor: default; box-shadow: none; }
.pl-spot.nb-bag:not(.nb-on):not(.nb-paid) { opacity: 0.5; }
.nb-frame .nb-card[data-seen="true"], .nb-card[data-seen="true"] { background: #fffcf0; box-shadow: 0 6px 0 #0001, inset 0 0 0 3px #e8d9bf; }
.nb-frame .nb-card, .nb-card { border: 3px solid #e8c766; }
.nb-row { display: flex; align-items: center; justify-content: center; gap: 16px; flex-wrap: wrap; }
/* Practice: the text back button wraps the row onto two lines, so the row gap and the written sum's padding give the
   17 px the page scrolled by at 1024 x 768 (row gap 16 -> 8, padding 12 -> 5 top and bottom: 22 px). */
.nb-prow { row-gap: 8px; }
.pl-story:has(.nb-prow) .nb-written { padding-block: 5px; }
`;
