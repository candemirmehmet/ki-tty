import type { ReactNode } from "react";
import { KIT } from "./text.ts";
import type { Bi, CategoryId } from "./types.ts";

export interface Category {
  readonly id: CategoryId;
  readonly title: Bi;
  /** The door's colour. */
  readonly color: string;
  /** The sign on the door, drawn in a 60 by 60 box. */
  readonly sign: ReactNode;
}

/** The ink of every sign and door outline. */
export const DOOR_INK = "#3b2f2f";
const INK = { stroke: DOOR_INK, strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const INK4 = { ...INK, strokeWidth: 4 } as const;
const dot = (cx: number, cy: number, r = 5) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#3b2f2f" />;

/** The doors of the home screen, in the order they hang. A door with no story behind it is left out. */
export const CATEGORIES: readonly Category[] = [
  { id: "plus", title: KIT.doorPlus, color: "#ffd166", sign: <path d="M30 10v40M10 30h40" {...INK} /> },
  { id: "minus", title: KIT.doorMinus, color: "#ff9e80", sign: <path d="M10 30h40" {...INK} /> },
  { id: "mal", title: KIT.doorMal, color: "#9bdeac", sign: <path d="M14 14l32 32M46 14L14 46" {...INK} /> },
  {
    id: "teilen",
    title: KIT.doorTeilen,
    color: "#a0c4ff",
    sign: (
      <>
        <path d="M10 30h40" {...INK} />
        {dot(30, 14)}
        {dot(30, 46)}
      </>
    ),
  },
  {
    id: "zahlen",
    title: KIT.doorZahlen,
    color: "#ffc6ff",
    sign: (
      <text x="30" y="42" textAnchor="middle" fontSize="34" fontWeight="700" fill="#3b2f2f">
        123
      </text>
    ),
  },
  {
    id: "geheimzahlen",
    title: KIT.doorGeheimzahlen,
    color: "#cdb4db",
    sign: (
      <text x="30" y="46" textAnchor="middle" fontSize="46" fontWeight="700" fill="#3b2f2f">
        ?
      </text>
    ),
  },
  {
    id: "muster",
    title: KIT.doorMuster,
    color: "#fdffb6",
    sign: (
      <>
        {dot(12, 30, 7)}
        <rect x="23" y="23" width="14" height="14" fill="#3b2f2f" />
        {dot(48, 30, 7)}
      </>
    ),
  },
  // Three plane shapes: triangle, square, circle.
  {
    id: "formen",
    title: KIT.doorFormen,
    color: "#bde0fe",
    sign: (
      <>
        <path d="M16 6l12 20H4z" {...INK4} />
        <rect x="34" y="6" width="20" height="20" {...INK4} />
        <circle cx="30" cy="44" r="11" {...INK4} />
      </>
    ),
  },
  {
    id: "zeit-geld",
    title: KIT.doorZeitGeld,
    color: "#ffe5b4",
    sign: (
      <>
        {/* A clock and a coin. */}
        <circle cx="22" cy="24" r="17" {...INK4} />
        <path d="M22 14v10l7 4" {...INK4} />
        <circle cx="42" cy="44" r="13" fill="#f6c453" stroke={DOOR_INK} strokeWidth="4" />
        <text x="42" y="49" textAnchor="middle" fontSize="14" fontWeight="800" fill={DOOR_INK}>
          1
        </text>
      </>
    ),
  },
  // A ruler: length, weight and capacity all live behind this door.
  {
    id: "messen",
    title: KIT.doorMessen,
    color: "#a3e4db",
    sign: (
      <>
        <rect x="4" y="20" width="52" height="20" rx="3" {...INK4} />
        <path d="M14 20v8M24 20v12M34 20v8M44 20v12" {...INK4} />
      </>
    ),
  },
  {
    id: "knobeln",
    title: KIT.doorKnobeln,
    color: "#caffbf",
    // A puzzle piece.
    sign: <path d="M10 14h12a6 6 0 1 1 12 0h12v12a6 6 0 1 1 0 12v12H34a6 6 0 1 0-12 0H10z" {...INK4} />,
  },
  {
    id: "gross-klein",
    title: KIT.doorGrossKlein,
    color: "#ffadad",
    sign: (
      <>
        {/* One half of a circle filled: halves and fractions. */}
        <circle cx="30" cy="30" r="22" {...INK} />
        <path d="M30 8a22 22 0 0 1 0 44z" fill={DOOR_INK} />
        <path d="M30 8v44" {...INK} />
      </>
    ),
  },
];

/** A door with its sign, for the home screen and the head of a category. */
export function DoorIcon({ category, size = 110 }: { category: Category; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 110 110" aria-hidden="true">
      <path d="M22 106V40a33 33 0 0 1 66 0v66z" fill={category.color} stroke="#3b2f2f" strokeWidth="5" strokeLinejoin="round" />
      <g transform="translate(25 30)">{category.sign}</g>
    </svg>
  );
}
