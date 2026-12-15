// Pictures of this story: the tile, the paw, the sun, the ice skate, the cat grass pot and the '?' bubble.
import { motion } from "motion/react";
import { GOLD } from "../../kit/index.ts";

const INK = "#3b2f2f";

/** The home tile: a month sheet, one glowing column, a paw that drops one row and hops on to the sun. Still. */
export function CalendarJumpIcon({ size = 90 }: { size?: number }) {
  const cell = (c: number, r: number) => ({ x: 26 + c * 21, y: 74 + r * 26 });
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <rect x="14" y="30" width="172" height="160" rx="16" fill="#fff" stroke={INK} strokeWidth="6" />
      <path d="M14 46a16 16 0 0 1 16-16h140a16 16 0 0 1 16 16v16H14z" fill="#E0503F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <rect x="52" y="18" width="10" height="26" rx="5" fill="#8a8a95" stroke={INK} strokeWidth="3" />
      <rect x="138" y="18" width="10" height="26" rx="5" fill="#8a8a95" stroke={INK} strokeWidth="3" />
      <path d="M100 38v16M93 42l14 8M93 50l14-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <rect x={cell(3, 0).x - 2} y={cell(3, 0).y - 2} width="23" height="108" rx="6" fill="#F5C54255" stroke={GOLD} strokeWidth="3" />
      {Array.from({ length: 28 }, (_, i) => {
        const p = cell(i % 7, Math.floor(i / 7));
        return <rect key={i} x={p.x} y={p.y} width="17" height="21" rx="4" fill={i % 7 >= 5 ? "#FFE3D3" : "#EEF2F8"} stroke="#c9cfdc" strokeWidth="1.5" />;
      })}
      <g transform={`translate(${cell(3, 0).x + 8.5} ${cell(3, 0).y + 11})`}>
        <PawGlyph r={8} />
      </g>
      <path d={`M${cell(3, 0).x + 22} ${cell(3, 0).y + 8} q 16 18 0 34`} fill="none" stroke="#2459A6" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${cell(3, 1).x + 18} ${cell(3, 1).y + 20} l 4 4 l 5 -6`} fill="none" stroke="#2459A6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => {
        const a = cell(3 + i, 1);
        return <path key={i} d={`M${a.x + 10} ${a.y + 2} q 10 -10 21 0`} fill="none" stroke={GOLD} strokeWidth="3.5" strokeLinecap="round" />;
      })}
      <g transform={`translate(${cell(6, 1).x + 8.5} ${cell(6, 1).y + 11})`}>
        <circle r="6" fill={GOLD} stroke="#E0A800" strokeWidth="2" />
      </g>
    </svg>
  );
}

/** A cat paw centred on (0, 0), for SVG: the hand tip of the week wheel and the tile. */
export function PawGlyph({ r = 10 }: { r?: number }) {
  const t = r * 0.36;
  return (
    <g>
      <ellipse cx={0} cy={r * 0.3} rx={r * 0.62} ry={r * 0.52} fill="#fff" stroke={INK} strokeWidth={Math.max(1.5, r * 0.16)} />
      {[-0.62, -0.21, 0.21, 0.62].map((x, i) => (
        <circle key={i} cx={x * r} cy={(i === 0 || i === 3 ? -0.18 : -0.48) * r} r={t} fill="#fff" stroke={INK} strokeWidth={Math.max(1.2, r * 0.13)} />
      ))}
      <ellipse cx={0} cy={r * 0.34} rx={r * 0.3} ry={r * 0.22} fill="#F7A8C4" />
    </g>
  );
}

/** The paw token on the sheet. */
export function PawSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true">
      <PawGlyph r={10} />
    </svg>
  );
}

export function SunSvg({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="20" y1="3" x2="20" y2="9" stroke="#E0A800" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="10" fill={GOLD} stroke="#E0A800" strokeWidth="2.5" />
    </svg>
  );
}

export function SkateSvg({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M10 6h10l2 14 10 3c3 1 4 3 4 6v2H8z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M12 12h8M12 16h8" stroke="#E0503F" strokeWidth="2" strokeLinecap="round" />
      <path d="M5 35h30c2 0 3-1 3-3" fill="none" stroke="#8a8a95" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 31v4M30 31v4" stroke="#8a8a95" strokeWidth="2.5" />
    </svg>
  );
}

/** Katzengras: a seed pot, or the grown grass (it grows up; calm: it is there). */
export function PotSvg({ grown = false, size = 40, calm = false }: { grown?: boolean; size?: number; calm?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {grown ? (
        <motion.g
          initial={calm ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.5 }}
          style={{ transformOrigin: "20px 24px" }}
        >
          {[-9, -5, -1, 3, 7, 10].map((x, i) => (
            <path key={i} d={`M${20 + x * 0.6} 24 Q ${20 + x} ${12 - (i % 2) * 3} ${20 + x * 1.4} ${3 + (i % 3) * 2}`} fill="none" stroke="#4CAF50" strokeWidth="3" strokeLinecap="round" />
          ))}
        </motion.g>
      ) : (
        <g fill="#8B5A2B">
          <circle cx="15" cy="22" r="1.6" />
          <circle cx="20" cy="21" r="1.6" />
          <circle cx="25" cy="22" r="1.6" />
        </g>
      )}
      <path d="M8 24h24l-3 13H11z" fill="#E07A4F" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="6" y="21" width="28" height="5" rx="2" fill="#F0946A" stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

/** A thought bubble with '?', for the day nobody has worked out yet. */
export function AskSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="21" cy="18" r="15" fill="#fff" stroke="#6c7bd9" strokeWidth="3" />
      <circle cx="8" cy="35" r="3" fill="#fff" stroke="#6c7bd9" strokeWidth="2" />
      <text x="21" y="25" textAnchor="middle" fontSize="21" fontWeight="800" fill="#4b58b8">
        ?
      </text>
    </svg>
  );
}
