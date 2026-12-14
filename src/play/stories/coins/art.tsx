// Pictures of the coins story: cat and mouse coins, stamps, the purse clasp, a bus, and the tile icon.
// Home coins and notes are the kit's CoinSvg and NoteSvg.
import { CoinSvg } from "../../kit/index.ts";

const INK = "#3b2f2f";

/** A Katzenland coin (cat ears) or a Mäuseland coin (round mouse ears), with its value. */
export function CatCoinSvg({ value, ears = "cat", size = 52 }: { value: number; ears?: "cat" | "mouse"; size?: number }) {
  const fill = ears === "cat" ? "#c9b6f0" : "#9fd8c8";
  const rim = ears === "cat" ? "#8f78d0" : "#5fae98";
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
      {ears === "cat" ? (
        <g fill={rim}>
          <path d="M9 20 L12 3 L24 13 Z" />
          <path d="M43 20 L40 3 L28 13 Z" />
        </g>
      ) : (
        <g fill={rim}>
          <circle cx="11" cy="11" r="8" />
          <circle cx="41" cy="11" r="8" />
        </g>
      )}
      <circle cx="26" cy="31" r="20" fill={rim} />
      <circle cx="26" cy="29" r="20" fill={fill} />
      <circle cx="26" cy="29" r="15" fill="none" stroke={rim} strokeWidth="1.6" />
      <text x="26" y="36" textAnchor="middle" fontSize="20" fontWeight="bold" fill={INK} fontFamily="inherit">
        {value}
      </text>
    </svg>
  );
}

/** A Katzenpost stamp with its value, 52 x 60, with a perforated edge and a small cat. */
export function StampSvg({ value, width = 52 }: { value: number; width?: number }) {
  return (
    <svg width={width} height={Math.round((width * 60) / 52)} viewBox="0 0 52 60" aria-hidden="true">
      <rect x="2" y="2" width="48" height="56" rx="2" fill="#fff" stroke="#c9cde8" strokeWidth="3" strokeDasharray="3 3" />
      <rect x="7" y="7" width="38" height="46" rx="3" fill="#ffd9a8" />
      <path d="M14 22 L16 13 L21 18 L31 18 L36 13 L38 22 Z" fill="#e0913a" />
      <text x="26" y="45" textAnchor="middle" fontSize="20" fontWeight="bold" fill={INK} fontFamily="inherit">
        {value}
      </text>
    </svg>
  );
}

/** The kiss-lock clasp on top of a purse: open (balls apart) or closed (balls touching). */
export function ClaspSvg({ closed }: { closed: boolean }) {
  const l = closed ? 25 : 14;
  const r = closed ? 35 : 46;
  return (
    <svg width="60" height="26" viewBox="0 0 60 26" aria-hidden="true">
      <path d={`M${l} 22 Q${l} 12 ${l + 3} 8 M${r} 22 Q${r} 12 ${r - 3} 8`} stroke="#c9952a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx={l + 3} cy="7" r="5.5" fill="#ffd23f" stroke="#c9952a" strokeWidth="1.5" />
      <circle cx={r - 3} cy="7" r="5.5" fill="#ffd23f" stroke="#c9952a" strokeWidth="1.5" />
    </svg>
  );
}

/** A small cat face: marks KI-tty's purse. */
export function CatMarkSvg({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <path d="M4 12 L5 2 L11 7 L15 7 L21 2 L22 12 Q22 23 13 23 Q4 23 4 12 Z" fill="#ffb347" stroke={INK} strokeWidth="1.2" />
      <circle cx="9.5" cy="13" r="1.6" fill={INK} />
      <circle cx="16.5" cy="13" r="1.6" fill={INK} />
      <path d="M11 17 Q13 19 15 17" stroke={INK} strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A city bus at its stop, for the title card. */
export function BusSvg({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 120 84" aria-hidden="true">
      <rect x="104" y="6" width="5" height="72" rx="2" fill="#9aa3b5" />
      <rect x="96" y="6" width="20" height="14" rx="3" fill="#2ec4b6" />
      <rect x="4" y="22" width="92" height="46" rx="10" fill="#ffd23f" stroke="#c9952a" strokeWidth="2" />
      {[12, 34, 56].map((x) => (
        <rect key={x} x={x} y="29" width="18" height="16" rx="3" fill="#bfe6ff" />
      ))}
      <rect x="76" y="29" width="14" height="32" rx="3" fill="#bfe6ff" />
      <circle cx="24" cy="70" r="9" fill={INK} />
      <circle cx="74" cy="70" r="9" fill={INK} />
      <circle cx="24" cy="70" r="3.5" fill="#c9cde8" />
      <circle cx="74" cy="70" r="3.5" fill="#c9cde8" />
    </svg>
  );
}

/** Tile icon: an open red purse with a 5 and a 2 coin sticking out. Three layers: the clasp behind the
 * coins, so the digits stay readable, then the coins, then the body over their lower edge. */
export function PurseIcon({ size = 110 }: { size?: number }) {
  const s = size / 100;
  const layer = { position: "absolute", inset: 0 } as const;
  return (
    <span style={{ position: "relative", display: "inline-block", width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 100 100" style={layer}>
        <path d="M34 46 Q34 36 41 34 M66 46 Q66 36 59 34" stroke="#c9952a" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="41" cy="33" r="4.5" fill="#ffd23f" stroke="#c9952a" strokeWidth="1.5" />
        <circle cx="59" cy="33" r="4.5" fill="#ffd23f" stroke="#c9952a" strokeWidth="1.5" />
      </svg>
      <span style={{ position: "absolute", left: 20 * s, top: 14 * s, transform: "rotate(-12deg)" }}>
        <CoinSvg size={38 * s} value={5} />
      </span>
      <span style={{ position: "absolute", left: 46 * s, top: 20 * s, transform: "rotate(10deg)" }}>
        <CoinSvg size={36 * s} value={2} />
      </span>
      <svg width={size} height={size} viewBox="0 0 100 100" style={layer}>
        <path d="M18 50 H82 L78 82 Q77 86 72 86 H28 Q23 86 22 82 Z" fill="#E4572E" />
        <rect x="16" y="46" width="68" height="8" rx="4" fill="#b83f1c" />
        <path d="M28 64 H72" stroke="#ff8a66" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}
