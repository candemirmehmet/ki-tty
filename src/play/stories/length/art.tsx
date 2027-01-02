// Pictures of the length story. All aria-hidden: the Piece, slider or group around a picture carries its name.
// The things on the ruler are drawn in CSS so they stretch to any length: their ends must sit on the ticks, which
// a fixed-aspect SVG cannot do.
import type { ObjId } from "./draws.ts";

const INK = "#3b2f2f";

/** A thing lying on the ruler: a fixed cap left, a stretching body, a fixed end right. */
export function Stick({ obj }: { obj: ObjId }) {
  return (
    <span className={`ln-stick ln-${obj}`} aria-hidden="true">
      <span className="ln-cap" />
      <span className="ln-body" />
      <span className="ln-end" />
    </span>
  );
}

export const STICK_CSS = `
.ln-stick { display: flex; align-items: center; width: 100%; height: 100%; pointer-events: none; }
.ln-stick > span { display: block; height: 60%; }
.ln-body { flex: 1; }
.ln-cap, .ln-end { flex: none; }
.ln-pencil .ln-cap { width: 14px; background: linear-gradient(90deg, #f29bb0 60%, #b9b9c4 60%); border-radius: 6px 0 0 6px; }
.ln-pencil .ln-body { background: repeating-linear-gradient(180deg, #ffd23f 0 33%, #f2b705 33% 66%, #ffd23f 66% 100%); }
.ln-pencil .ln-end { width: 24px; height: 60%; background: linear-gradient(90deg, #f0cf9c 70%, ${INK} 70%); clip-path: polygon(0 0, 100% 50%, 0 100%); }
.ln-crayon .ln-cap { width: 8px; background: #2e86de; border-radius: 6px 0 0 6px; }
.ln-crayon .ln-body { background: linear-gradient(90deg, #2e86de 0 20%, #dfe9f7 20% 80%, #2e86de 80%); }
.ln-crayon .ln-end { width: 18px; background: #2e86de; clip-path: polygon(0 0, 100% 45%, 100% 55%, 0 100%); }
.ln-eraser .ln-cap, .ln-eraser .ln-end { width: 6px; }
.ln-eraser .ln-cap { background: #ff8fab; border-radius: 6px 0 0 6px; }
.ln-eraser .ln-body { background: linear-gradient(90deg, #ff8fab 50%, #6cb4ee 50%); }
.ln-eraser .ln-end { background: #6cb4ee; border-radius: 0 6px 6px 0; }
.ln-key .ln-cap { width: 28px; height: 80%; border: 7px solid #c9a227; border-radius: 50%; box-sizing: border-box; }
.ln-key .ln-body { height: 18%; background: #c9a227; }
.ln-key .ln-end { width: 16px; height: 50%; background: #c9a227; clip-path: polygon(0 0, 100% 0, 100% 36%, 60% 36%, 60% 64%, 100% 64%, 100% 100%, 0 100%); }
.ln-spoon .ln-cap { width: 8px; height: 24%; background: #9aa3ad; border-radius: 6px 0 0 6px; }
.ln-spoon .ln-body { height: 20%; background: #9aa3ad; }
.ln-spoon .ln-end { width: 34px; height: 64%; background: #c3cad2; border: 2px solid #9aa3ad; border-radius: 50%; box-sizing: border-box; }
.ln-comb .ln-cap, .ln-comb .ln-end { width: 6px; background: #8e5ea2; }
.ln-comb .ln-body { background: repeating-linear-gradient(90deg, #8e5ea2 0 3px, transparent 3px 7px), linear-gradient(180deg, #8e5ea2 0 35%, transparent 35%); background-blend-mode: normal; }
.ln-straw .ln-cap, .ln-straw .ln-end { width: 4px; background: #e63946; }
.ln-straw .ln-body { height: 30%; background: repeating-linear-gradient(90deg, #e63946 0 10px, #fff 10px 20px); }
.ln-brush .ln-cap { width: 8px; height: 40%; background: #2ec4b6; border-radius: 6px 0 0 6px; }
.ln-brush .ln-body { height: 40%; background: #2ec4b6; }
.ln-brush .ln-end { width: 30px; height: 70%; background: linear-gradient(180deg, repeating-linear-gradient(90deg, #fff 0 3px, #cfe8ff 3px 5px) 0 0 / 100% 55% no-repeat, #2ec4b6); border-radius: 0 4px 4px 0; }
.ln-paw .ln-cap { width: 10px; height: 60%; background: #e8a35c; border-radius: 10px 0 0 10px; }
.ln-paw .ln-body { height: 60%; background: #e8a35c; }
.ln-paw .ln-end { width: 30px; height: 80%; background: radial-gradient(circle at 70% 20%, #f7c6c6 0 14%, transparent 15%), radial-gradient(circle at 80% 50%, #f7c6c6 0 14%, transparent 15%), radial-gradient(circle at 70% 80%, #f7c6c6 0 14%, transparent 15%), #e8a35c; border-radius: 0 50% 50% 0; }
`;

/** One strip of 10 cm, for the metre. */
export function StripSvg({ w = 52, h = 22 }: { w?: number; h?: number }) {
  return (
    <svg width={w} height={h} viewBox="0 0 52 22" aria-hidden="true">
      <rect x="1" y="1" width="50" height="20" rx="3" fill="#ffd23f" stroke="#c9a227" strokeWidth="2" />
      {[10, 20, 30, 40].map((x) => (
        <line key={x} x1={x + 1} x2={x + 1} y1="1" y2={x === 20 ? 9 : 6} stroke={INK} strokeWidth="1.2" />
      ))}
    </svg>
  );
}

/** The story's icon and title picture: a ruler with a pencil on it. */
export function LengthIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="8" y="58" width="94" height="30" rx="5" fill="#fff1a8" stroke="#c9a227" strokeWidth="3" />
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={14 + i * 8.2} x2={14 + i * 8.2} y1="58" y2={i % 5 === 0 ? 74 : 66} stroke={INK} strokeWidth="2" />
      ))}
      <text x="14" y="85" fontSize="10" fontWeight="700" fill={INK} textAnchor="middle">0</text>
      <rect x="14" y="36" width="62" height="14" fill="#ffd23f" stroke="#c9a227" strokeWidth="2" />
      <rect x="8" y="36" width="8" height="14" rx="3" fill="#f29bb0" />
      <path d="M76 36 L96 43 L76 50 Z" fill="#f0cf9c" stroke="#c9a227" strokeWidth="2" />
      <path d="M90 41 L96 43 L90 45 Z" fill={INK} />
    </svg>
  );
}

/** The bed of example 2: 120 cm long, the cushion 90 cm, the rest empty. */
export function BedPic({ width = 480 }: { width?: number }) {
  const k = width / 120;
  return (
    <svg width={width} height={104} viewBox={`0 0 ${width} 104`} aria-hidden="true">
      <rect x="0" y="30" width={120 * k} height="36" rx="6" fill="#c98b4f" stroke={INK} strokeWidth="2" />
      <rect x="4" y="22" width={90 * k - 8} height="20" rx="8" fill="#ffb3c6" stroke={INK} strokeWidth="2" />
      <text x={(90 * k) / 2} y="16" fontSize="18" fontWeight="700" fill={INK} textAnchor="middle">90 cm</text>
      <text x={90 * k + 15 * k} y="50" fontSize="24" fontWeight="800" fill={INK} textAnchor="middle">?</text>
      <line x1="0" x2={120 * k} y1="82" y2="82" stroke={INK} strokeWidth="2" />
      <line x1="1" x2="1" y1="76" y2="88" stroke={INK} strokeWidth="2" />
      <line x1={120 * k - 1} x2={120 * k - 1} y1="76" y2="88" stroke={INK} strokeWidth="2" />
      <text x={60 * k} y="100" fontSize="15" fontWeight="700" fill={INK} textAnchor="middle">1 m 20 cm</text>
    </svg>
  );
}
