import type { ReactNode } from "react";
import type { Bi, CategoryId } from "./types.ts";

export interface Category {
  readonly id: CategoryId;
  readonly title: Bi;
  /** The door's colour. */
  readonly color: string;
  /** The sign on the door, drawn in a 60 by 60 box. */
  readonly sign: ReactNode;
}

const INK = { stroke: "#3b2f2f", strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const dot = (cx: number, cy: number, r = 5) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#3b2f2f" />;

/** The doors of the home screen, in the order they hang. A door with no story behind it is left out. */
export const CATEGORIES: readonly Category[] = [
  { id: "plus", title: { de: "Plus", tr: "Toplama" }, color: "#ffd166", sign: <path d="M30 10v40M10 30h40" {...INK} /> },
  { id: "minus", title: { de: "Minus", tr: "Çıkarma" }, color: "#ff9e80", sign: <path d="M10 30h40" {...INK} /> },
  { id: "mal", title: { de: "Mal", tr: "Çarpma" }, color: "#9bdeac", sign: <path d="M14 14l32 32M46 14L14 46" {...INK} /> },
  {
    id: "teilen",
    title: { de: "Teilen", tr: "Bölme" },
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
    title: { de: "Zahlen", tr: "Sayılar" },
    color: "#ffc6ff",
    sign: (
      <text x="30" y="42" textAnchor="middle" fontSize="34" fontWeight="700" fill="#3b2f2f">
        123
      </text>
    ),
  },
  {
    id: "geheimzahlen",
    title: { de: "Geheimzahlen", tr: "Gizli sayılar" },
    color: "#cdb4db",
    sign: (
      <text x="30" y="46" textAnchor="middle" fontSize="46" fontWeight="700" fill="#3b2f2f">
        ?
      </text>
    ),
  },
  {
    id: "muster",
    title: { de: "Muster", tr: "Örüntüler" },
    color: "#fdffb6",
    sign: (
      <>
        {dot(12, 30, 7)}
        <rect x="23" y="23" width="14" height="14" fill="#3b2f2f" />
        {dot(48, 30, 7)}
      </>
    ),
  },
  { id: "formen", title: { de: "Formen", tr: "Şekiller" }, color: "#bde0fe", sign: <path d="M30 10l22 38H8z" {...INK} /> },
  {
    id: "zeit-geld",
    title: { de: "Zeit und Geld", tr: "Zaman ve para" },
    color: "#ffe5b4",
    sign: (
      <>
        <circle cx="30" cy="30" r="22" {...INK} />
        <path d="M30 16v14l10 6" {...INK} />
      </>
    ),
  },
  {
    id: "knobeln",
    title: { de: "Knobeln", tr: "Akıl oyunları" },
    color: "#caffbf",
    sign: <path d="M30 8l6 15h16l-13 10 5 16-14-10-14 10 5-16L8 23h16z" {...INK} />,
  },
  {
    id: "gross-klein",
    title: { de: "Gross in klein", tr: "Büyüğü küçült" },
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
