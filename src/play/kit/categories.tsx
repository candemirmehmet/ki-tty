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
  { id: "formen", title: KIT.doorFormen, color: "#bde0fe", sign: <path d="M30 10l22 38H8z" {...INK} /> },
  {
    id: "zeit-geld",
    title: KIT.doorZeitGeld,
    color: "#ffe5b4",
    sign: (
      <>
        <circle cx="30" cy="30" r="22" {...INK} />
        <path d="M30 16v14l10 6" {...INK} />
      </>
    ),
  },
  // A kitchen weight: a trapezoid with a handle ring.
  { id: "messen", title: KIT.doorMessen, color: "#a3e4db", sign: <path d="M22 20a8 8 0 0 1 16 0M14 50l6-30h20l6 30z" {...INK} /> },
  {
    id: "knobeln",
    title: KIT.doorKnobeln,
    color: "#caffbf",
    sign: <path d="M30 8l6 15h16l-13 10 5 16-14-10-14 10 5-16L8 23h16z" {...INK} />,
  },
  {
    id: "gross-klein",
    title: KIT.doorGrossKlein,
    color: "#ffadad",
    sign: (
      <>
        <rect x="8" y="8" width="44" height="44" {...INK} />
        <path d="M30 8v44M8 30h44" {...INK} />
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
      <circle cx="79" cy="74" r="4" fill="#3b2f2f" />
    </svg>
  );
}
