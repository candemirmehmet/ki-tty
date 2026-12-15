import { motion } from "motion/react";

/** One square of apple cake. `lit`: the light rim of a piece she has not counted yet. */
export function CakePieceSvg({ size = 44, lit = false }: { size?: number; lit?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="5" fill="#F2C063" stroke={lit ? "#FFFBEA" : "#C98A2E"} strokeWidth={lit ? 4 : 2} />
      <rect x="6" y="6" width="36" height="9" rx="3" fill="#E5A445" opacity="0.55" />
      <path d="M9 31 Q16 19 23 31 Z" fill="#FFF4D6" stroke="#D9534F" strokeWidth="2" strokeLinejoin="round" />
      <path d="M25 38 Q32 26 39 38 Z" fill="#FFF4D6" stroke="#D9534F" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** One square of Blechpizza. */
export function PizzaSliceSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="1.5" y="1.5" width="45" height="45" rx="4" fill="#E9B866" stroke="#C98A3E" strokeWidth="2" />
      <rect x="5" y="5" width="38" height="38" rx="4" fill="#E2553F" />
      <path d="M8 14 Q16 8 24 14 T40 14 L40 36 Q32 42 24 36 T8 36 Z" fill="#FFD966" opacity="0.9" />
      <circle cx="16" cy="18" r="4.5" fill="#B83227" />
      <circle cx="32" cy="30" r="4.5" fill="#B83227" />
      <path d="M28 14 q4 -3 6 1 q-4 2 -6 -1 Z" fill="#4CAF50" />
    </svg>
  );
}

/** Mama's dough bowl. */
export function BowlSvg({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <ellipse cx="24" cy="20" rx="20" ry="7" fill="#FFF1D0" stroke="#C99A55" strokeWidth="2" />
      <path d="M5 21 Q8 42 24 42 Q40 42 43 21 Q36 27 24 27 Q12 27 5 21 Z" fill="#6FB7E9" stroke="#3E86BD" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 19 Q24 12 34 19" fill="none" stroke="#E8CF9A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Oma's spool of red kitchen string. */
export function SpoolSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="10" y="8" width="44" height="9" rx="4" fill="#C08A55" stroke="#8A5A2E" strokeWidth="2" />
      <rect x="10" y="47" width="44" height="9" rx="4" fill="#C08A55" stroke="#8A5A2E" strokeWidth="2" />
      <rect x="16" y="17" width="32" height="30" fill="#D8342C" />
      {[21, 26, 31, 36, 41].map((y) => (
        <line key={y} x1="16" y1={y} x2="48" y2={y + 2} stroke="#A9221C" strokeWidth="1.6" />
      ))}
      <path d="M48 32 Q58 34 60 46" fill="none" stroke="#D8342C" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** A nail head on the tray rim. */
export function NailSvg({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="11" fill="#B7BEC7" stroke="#5E6670" strokeWidth="2.5" />
      <circle cx="12" cy="12" r="3.5" fill="#FFFFFF" opacity="0.8" />
    </svg>
  );
}

// Isometric cubes for the watched cube box: edge E px, x to the right and down, y to the left and down, z up.
const E = 36;
const CX = E * Math.cos(Math.PI / 6);
const CY = E / 2;
type Pt = readonly [number, number];
const iso = (o: Pt, x: number, y: number, z: number): Pt => [o[0] + (x - y) * CX, o[1] + (x + y) * CY - z * E];
const poly = (pts: readonly Pt[]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

function CubeFaces({ o, x, y, z }: { o: Pt; x: number; y: number; z: number }) {
  const p = (dx: number, dy: number, dz: number) => iso(o, x + dx, y + dy, z + dz);
  return (
    <g stroke="#8D96BE" strokeWidth="1.5" strokeLinejoin="round">
      <polygon points={poly([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)])} fill="#FFFFFF" />
      <polygon points={poly([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)])} fill="#E4E8F4" />
      <polygon points={poly([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)])} fill="#CBD2E8" />
    </g>
  );
}

/** One sugar cube on its own. */
export function SugarCubeSvg({ size = 64 }: { size?: number }) {
  const o: Pt = [CX, E];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${2 * CX} ${2 * E}`} aria-hidden="true">
      <CubeFaces o={o} x={0} y={0} z={0} />
    </svg>
  );
}

const SUGAR: Pt = [80, 150];
const BOX: Pt = [300, 120];
// Bottom layer first, back to front, then the top layer.
const SLOTS: readonly (readonly [number, number, number])[] = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
];

/**
 * Opa's sugar cube and his open cube box with edges twice as long. `n` cubes (0 to 8) sit in the box; a new
 * one flies over from the sugar cube (calm: it fades in).
 */
export function CubeDemoSvg({ n, calm }: { n: number; calm: boolean }) {
  const b = (x: number, y: number, z: number) => iso(BOX, x, y, z);
  return (
    <svg width={420} height={230} viewBox="0 0 420 230" aria-hidden="true">
      <CubeFaces o={SUGAR} x={0} y={0} z={0} />
      {/* The box: floor and the two back walls, then the cubes, then the see-through front walls. */}
      <polygon points={poly([b(0, 0, 0), b(2, 0, 0), b(2, 2, 0), b(0, 2, 0)])} fill="#C99A5E" stroke="#8A5A2E" strokeWidth="2" />
      <polygon points={poly([b(0, 0, 0), b(2, 0, 0), b(2, 0, 2), b(0, 0, 2)])} fill="#D9B27C" stroke="#8A5A2E" strokeWidth="2" />
      <polygon points={poly([b(0, 0, 0), b(0, 2, 0), b(0, 2, 2), b(0, 0, 2)])} fill="#CFA56C" stroke="#8A5A2E" strokeWidth="2" />
      {SLOTS.slice(0, n).map(([x, y, z], i) => {
        const at = b(x, y, z);
        const from = iso(SUGAR, 0, 0, 0);
        return (
          <motion.g
            key={i}
            initial={calm ? { opacity: 0 } : { x: from[0] - at[0], y: from[1] - at[1], opacity: 0.6 }}
            animate={calm ? { opacity: 1 } : { x: 0, y: 0, opacity: 1 }}
            transition={calm ? { duration: 0.3 } : { type: "spring", visualDuration: 0.4, bounce: 0.2 }}
          >
            <CubeFaces o={BOX} x={x} y={y} z={z} />
          </motion.g>
        );
      })}
      <polygon points={poly([b(2, 0, 0), b(2, 2, 0), b(2, 2, 2), b(2, 0, 2)])} fill="#E8C690" fillOpacity="0.25" stroke="#8A5A2E" strokeWidth="2" />
      <polygon points={poly([b(0, 2, 0), b(2, 2, 0), b(2, 2, 2), b(0, 2, 2)])} fill="#E8C690" fillOpacity="0.25" stroke="#8A5A2E" strokeWidth="2" />
    </svg>
  );
}

/** Home tile: Mama's small tray and Oma's tray twice as long and wide, split by two strings, one field filled. */
export function TrayIcon({ size = 110 }: { size?: number }) {
  const cake = (x: number, y: number, k: string) => <rect key={k} x={x + 0.8} y={y + 0.8} width={8.4} height={8.4} rx={1.5} fill="#F2C063" stroke="#C98A2E" strokeWidth={0.8} />;
  const small = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) small.push(cake(3.2 + c * 10, 52 + r * 10, `s${r}${c}`));
  const field = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) field.push(cake(44 + c * 10, 34 + r * 10, `b${r}${c}`));
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <rect x="0" y="0" width="110" height="110" rx="22" fill="#D6ECFF" />
      <rect x="1" y="48" width="36" height="28" rx="4" fill="#B7BEC7" />
      {small}
      <rect x="40" y="30" width="68" height="48" rx="5" fill="#B7BEC7" />
      <rect x="44" y="34" width="60" height="40" fill="#F6EFE2" />
      {field}
      <line x1="74" y1="27" x2="74" y2="81" stroke="#D8342C" strokeWidth="2" strokeLinecap="round" />
      <line x1="40" y1="54" x2="108" y2="54" stroke="#D8342C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
