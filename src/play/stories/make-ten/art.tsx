// Pictures of the make-ten story: marbles, a ten-stick, a "10" token, the bowl, a Franken coin, an egg and the tile icon.
import type { Who } from "../../kit/index.ts";

export const MARBLE: Readonly<Record<Who, string>> = {
  dede: "#6C7BD9",
  babaanne: "#2EC4B6",
  mama: "#FF7A6B",
  papa: "#F2A81D",
};

/** One glass marble with a shine. */
export function MarbleSvg({ size = 18, color = MARBLE.dede }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill={color} stroke="#00000033" strokeWidth="1.2" />
      <path d="M4.5 12.5 q5.5 -4.5 11 0" stroke="#ffffff66" strokeWidth="1.5" fill="none" />
      <ellipse cx="7" cy="6.3" rx="3" ry="2" fill="#fff" opacity="0.8" />
    </svg>
  );
}

/** Ten marbles in a tube: one ten. */
export function TenStickSvg({ dot = 7, color = MARBLE.dede }: { dot?: number; color?: string }) {
  const w = dot * 10 + 4;
  const h = dot + 4;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect x="0.6" y="0.6" width={w - 1.2} height={h - 1.2} rx={h / 2} fill="#fff" stroke={color} strokeWidth="1.2" />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={2 + dot / 2 + i * dot} cy={h / 2} r={dot / 2 - 0.5} fill={color} />
      ))}
    </svg>
  );
}

/** A little bag that holds ten marbles, marked 10. */
export function TenTokenSvg({ size = 18, color = MARBLE.dede }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="1" width="18" height="18" rx="5" fill={color} stroke="#00000033" strokeWidth="1.2" />
      <text x="10" y="14" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="inherit">
        10
      </text>
    </svg>
  );
}

/** The wooden bowl under the ten-frames. */
export function BowlSvg() {
  return (
    <svg className="mt-bowl-svg" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 2 H196 Q190 28 100 28 Q10 28 4 2 Z" fill="#e8b77a" stroke="#b9824a" strokeWidth="2.5" />
      <path d="M22 9 Q100 20 178 9" stroke="#f6d3a3" strokeWidth="3" fill="none" />
    </svg>
  );
}

/** Tile icon: a full ten-frame, six from Dede and four from Mama. */
export function TenFrameIcon({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.5} viewBox="0 0 110 55" aria-hidden="true">
      <rect x="2" y="2" width="106" height="51" rx="8" fill="#fff6cf" stroke="#ffc93c" strokeWidth="4" />
      {Array.from({ length: 10 }, (_, i) => {
        const cx = 15 + (i % 5) * 20;
        const cy = 16 + Math.floor(i / 5) * 22;
        const color = i < 6 ? MARBLE.dede : MARBLE.mama;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="8" fill={color} stroke="#00000033" />
            <ellipse cx={cx - 3} cy={cy - 3} rx="2.6" ry="1.7" fill="#fff" opacity="0.8" />
          </g>
        );
      })}
    </svg>
  );
}

/** One Swiss franc coin, its rim in the colour of whoever brought it. */
export function FrankenSvg({ size = 18, color = MARBLE.papa }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9.2" fill={color} />
      <circle cx="10" cy="10" r="7" fill="#dfe3ea" stroke="#9aa3b5" strokeWidth="0.8" />
      <text x="10" y="13.6" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b6475" fontFamily="inherit">
        1
      </text>
      <ellipse cx="7" cy="6" rx="2.2" ry="1.2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

/** One egg, with a little dot in the colour of whoever brought it. */
export function EggSvg({ size = 18, color = MARBLE.babaanne }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 1.2 C14.6 1.2 17.2 7.6 17.2 11.6 C17.2 16 14 18.8 10 18.8 C6 18.8 2.8 16 2.8 11.6 C2.8 7.6 5.4 1.2 10 1.2 Z" fill="#fff8ec" stroke="#c9a77a" strokeWidth="1.1" />
      <circle cx="10" cy="12.5" r="3" fill={color} />
      <ellipse cx="7.2" cy="6.5" rx="1.6" ry="2.4" fill="#fff" opacity="0.9" />
    </svg>
  );
}
