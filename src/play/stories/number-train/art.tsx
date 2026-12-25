// Story art: engine, wagon with its number, snow cap, tunnel mouth, magnifier and the home tile icon.
const INK = "#2b1d12";
const BODY = "#fff4dc";
const ROOF = "#c8553d";

export function EngineSvg({ w = 64, h = 60 }: { w?: number; h?: number }) {
  return (
    <svg width={w} height={h} viewBox="0 0 64 60" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
      <rect x="22" y="8" width="26" height="30" rx="4" fill="#3f7ad6" stroke={INK} strokeWidth="2" />
      <rect x="27" y="13" width="16" height="12" rx="2" fill="#d8ecff" stroke={INK} strokeWidth="2" />
      <path d="M4 28h44v18H10a6 6 0 0 1-6-6z" fill="#3f7ad6" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="10" y="18" width="8" height="10" fill="#555" stroke={INK} strokeWidth="2" />
      <circle cx="16" cy="50" r="7" fill="#555" stroke={INK} strokeWidth="2" />
      <circle cx="38" cy="50" r="7" fill="#555" stroke={INK} strokeWidth="2" />
      <rect x="48" y="38" width="16" height="4" fill={INK} />
    </svg>
  );
}

/** A wagon `w` px wide and 56 high. `n` null: snow over the number. */
export function WagonSvg({ w, n, snow = false, small = false }: { w: number; n: number | null; snow?: boolean; small?: boolean }) {
  const h = 56;
  const digits = n === null ? 0 : String(n).length;
  const font = small ? 14 : digits >= 3 ? 24 : 26;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <rect x="2" y="6" width={w - 4} height="36" rx="6" fill={BODY} stroke={INK} strokeWidth="2" />
      <rect x="2" y="2" width={w - 4} height="8" rx="3" fill={ROOF} stroke={INK} strokeWidth="2" />
      <circle cx={w * 0.27} cy="47" r="6" fill="#555" stroke={INK} strokeWidth="2" />
      <circle cx={w * 0.73} cy="47" r="6" fill="#555" stroke={INK} strokeWidth="2" />
      {n !== null && !snow && (
        <text x={w / 2} y="33" textAnchor="middle" fontSize={font} fontWeight="700" fill={INK}>
          {n}
        </text>
      )}
      {snow && <path d={`M2 18q${(w - 4) / 4} -14 ${(w - 4) / 2} -4t${(w - 4) / 2} 2v26H2z`} fill="#ffffff" stroke="#8fb3d9" strokeWidth="2" />}
    </svg>
  );
}

/** The tunnel mouth: a stone arch, dark inside. The tag hangs on its face (story markup). */
export function TunnelSvg({ w }: { w: number }) {
  return (
    <svg width={w} height={96} viewBox="0 0 96 96" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 94V40a46 38 0 0 1 92 0v54z" fill="#9c8f80" stroke={INK} strokeWidth="2" />
      <path d="M14 94V46a34 30 0 0 1 68 0v48z" fill="#2e2622" />
      <path d="M0 94h96" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

export function MagnifierSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="#ffffff44" stroke={INK} strokeWidth="3" />
      <path d="M30 30l12 12" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function TrainIcon({ size = 90 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden="true">
      <path d="M50 80V44a20 18 0 0 1 40 0v36z" fill="#9c8f80" stroke={INK} strokeWidth="2" />
      <path d="M56 80V48a14 13 0 0 1 28 0v32z" fill="#2e2622" />
      <rect x="4" y="44" width="22" height="22" rx="4" fill="#3f7ad6" stroke={INK} strokeWidth="2" />
      <rect x="28" y="44" width="24" height="22" rx="4" fill={BODY} stroke={INK} strokeWidth="2" />
      <text x="40" y="61" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>
        7
      </text>
      <circle cx="12" cy="70" r="4" fill="#555" />
      <circle cx="36" cy="70" r="4" fill="#555" />
      <circle cx="46" cy="70" r="4" fill="#555" />
      <path d="M0 76h90" stroke={INK} strokeWidth="2" />
    </svg>
  );
}
