// Pictures for the pattern story: a Guetzli, the Guetzli jar, a crate of blocks, the magnifying glass.
import { BLOCK_COLORS } from "../../kit/index.ts";

export function GuetzliSvg({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill="#e9b765" stroke="#b9823a" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="12" fill="#f3cd85" />
      <circle cx="14" cy="15" r="2.4" fill="#6b3f1f" />
      <circle cx="25" cy="13" r="2" fill="#6b3f1f" />
      <circle cx="23" cy="24" r="2.6" fill="#6b3f1f" />
      <circle cx="13" cy="25" r="1.8" fill="#6b3f1f" />
    </svg>
  );
}

export function JarSvg({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 80 92" aria-hidden="true">
      <rect x="18" y="4" width="44" height="12" rx="4" fill="#d96b5a" />
      <rect x="22" y="14" width="36" height="6" fill="#bfe3f2" />
      <path d="M14 22 Q14 18 20 18 H60 Q66 18 66 22 V82 Q66 88 58 88 H22 Q14 88 14 82 Z" fill="#dff1fa" stroke="#8cc3db" strokeWidth="3" />
      <g>
        <circle cx="30" cy="72" r="10" fill="#e9b765" stroke="#b9823a" strokeWidth="2" />
        <circle cx="51" cy="74" r="10" fill="#e9b765" stroke="#b9823a" strokeWidth="2" />
        <circle cx="40" cy="56" r="10" fill="#e9b765" stroke="#b9823a" strokeWidth="2" />
        <circle cx="28" cy="70" r="1.8" fill="#6b3f1f" />
        <circle cx="52" cy="72" r="1.8" fill="#6b3f1f" />
        <circle cx="42" cy="54" r="1.8" fill="#6b3f1f" />
      </g>
      <path d="M22 30 V60" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function CrateSvg({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 90 80" aria-hidden="true">
      <rect x="14" y="10" width="18" height="18" rx="3" fill={BLOCK_COLORS[0]} stroke="#00000033" strokeWidth="2" />
      <rect x="36" y="6" width="18" height="18" rx="3" fill={BLOCK_COLORS[1]} stroke="#00000033" strokeWidth="2" />
      <rect x="57" y="12" width="18" height="18" rx="3" fill={BLOCK_COLORS[2]} stroke="#00000033" strokeWidth="2" />
      <rect x="6" y="26" width="78" height="48" rx="6" fill="#d99a55" stroke="#a96c2f" strokeWidth="3" />
      <path d="M6 42 H84 M6 58 H84" stroke="#a96c2f" strokeWidth="2.5" />
    </svg>
  );
}

export function MagnifierSvg({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M30 30 L43 43" stroke="#7a4b24" strokeWidth="7" strokeLinecap="round" />
      <circle cx="20" cy="20" r="14" fill="#e6f6ff" stroke="#6c7bd9" strokeWidth="5" />
      <path d="M12 16 Q14 11 19 10" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// NEW: a lily pad for the pond example; fresh ones are lighter, flower adds a pink blossom.
export function LilyPadSvg({ size = 30, fresh = false, flower = false }: { size?: number; fresh?: boolean; flower?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 20 L35 12 A17 17 0 1 0 37 22 Z" fill={fresh ? "#8fd16a" : "#5fae4a"} stroke="#3f7f32" strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 20 L8 11 M20 20 L5 25 M20 20 L17 36 M20 20 L30 33" stroke="#3f7f32" strokeWidth="1.3" opacity="0.6" />
      {flower && (
        <g>
          <circle cx="14" cy="14" r="4" fill="#f7a6c8" />
          <circle cx="19" cy="15" r="4" fill="#f48fb8" />
          <circle cx="16" cy="19" r="4" fill="#f7a6c8" />
          <circle cx="16.3" cy="16" r="2.2" fill="#ffd95a" />
        </g>
      )}
    </svg>
  );
}

// NEW: a small staircase of blocks, the icon of the staircase example.
export function StairsSvg({ size = 30 }: { size?: number }) {
  const b = (x: number, y: number, i: number) => (
    <rect key={`${x}-${y}`} x={x} y={y} width="11" height="11" rx="2" fill={BLOCK_COLORS[i % BLOCK_COLORS.length]} stroke="#00000033" strokeWidth="1.5" />
  );
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {b(2, 27, 0)}
      {b(14, 27, 1)}
      {b(14, 15, 1)}
      {b(26, 27, 2)}
      {b(26, 15, 2)}
      {b(26, 3, 2)}
    </svg>
  );
}
