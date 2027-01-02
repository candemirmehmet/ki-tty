// Everyday things for the measuring stories, drawn once so a pencil, a door or a milk carton looks the same in
// length, liquids, units, solids and every story after them. Flat shapes, no gradients and no SVG ids, so any
// number of things can share one board. The sizes in README section 6 of the stories plan (a door about 2 m,
// a milk carton 1 l) are the story's to say; the picture only has to be recognisable at 64 and 110 px.
import type { ReactNode } from "react";
import type { Bi, Lang } from "./types.ts";

const INK = "#3b2f2f";

export type ThingId =
  // length
  | "pencil" | "crayon" | "eraser" | "book" | "clip" | "finger" | "hand" | "step" | "door" | "bed" | "ant"
  | "banana" | "way" | "beetle" | "rice" | "classroom" | "pool" | "train"
  // mass
  | "apple" | "chocolate" | "flour" | "watermelon" | "schoolbag" | "car" | "elephant" | "cat"
  // capacity
  | "milk" | "glass" | "teaGlass" | "bottle" | "jug" | "bucket" | "bathtub" | "spoon" | "bowl" | "cup" | "vase"
  // solids at home
  | "tin" | "ball" | "box" | "cornet" | "sugar" | "tent"
  // time
  | "toothbrush" | "film" | "moon" | "tissue";

/** The name of every thing, for a Piece, Spot or card label. A story may say a longer name of its own. */
export const THING_NAME: Readonly<Record<ThingId, Bi>> = {
  pencil: { de: "Bleistift", tr: "Kalem" }, // NEW
  crayon: { de: "Farbstift", tr: "Boya kalemi" }, // NEW
  eraser: { de: "Radiergummi", tr: "Silgi" }, // NEW
  book: { de: "Buch", tr: "Kitap" }, // NEW
  clip: { de: "Büroklammer", tr: "Ataş" }, // NEW
  finger: { de: "Kleiner Finger", tr: "Serçe parmak" }, // NEW
  hand: { de: "Papas Hand", tr: "Babanın eli" }, // NEW
  step: { de: "Papas grosser Schritt", tr: "Babanın büyük adımı" }, // NEW
  door: { de: "Tür", tr: "Kapı" }, // NEW
  bed: { de: "Bett", tr: "Yatak" }, // NEW
  ant: { de: "Ameise", tr: "Karınca" }, // NEW
  banana: { de: "Banane", tr: "Muz" }, // NEW
  way: { de: "Weg", tr: "Yol" }, // NEW
  beetle: { de: "Maikäfer", tr: "Mayıs böceği" }, // NEW
  rice: { de: "Reiskorn", tr: "Pirinç tanesi" }, // NEW
  classroom: { de: "Schulzimmer", tr: "Sınıf" }, // NEW
  pool: { de: "Schwimmbad", tr: "Yüzme havuzu" }, // NEW
  train: { de: "Zug", tr: "Tren" }, // NEW
  apple: { de: "Apfel", tr: "Elma" }, // NEW
  chocolate: { de: "Tafel Schokolade", tr: "Tablet çikolata" }, // NEW
  flour: { de: "Paket Mehl", tr: "Paket un" }, // NEW
  watermelon: { de: "Wassermelone", tr: "Karpuz" }, // NEW
  schoolbag: { de: "Schulthek", tr: "Okul çantası" }, // NEW
  car: { de: "Auto", tr: "Araba" }, // NEW
  elephant: { de: "Elefant", tr: "Fil" }, // NEW
  cat: { de: "Katze", tr: "Kedi" }, // NEW
  milk: { de: "Milchpackung", tr: "Süt kutusu" }, // NEW
  glass: { de: "Kleines Glas", tr: "Su bardağı" }, // NEW
  teaGlass: { de: "Teeglas", tr: "Çay bardağı" }, // NEW
  bottle: { de: "Flasche", tr: "Şişe" }, // NEW
  jug: { de: "Krug", tr: "Sürahi" }, // NEW
  bucket: { de: "Kessel", tr: "Kova" }, // NEW
  bathtub: { de: "Badewanne", tr: "Küvet" }, // NEW
  spoon: { de: "Löffel", tr: "Kaşık" }, // NEW
  bowl: { de: "Schüssel", tr: "Kâse" }, // NEW
  cup: { de: "Tasse", tr: "Fincan" }, // NEW
  vase: { de: "Vase", tr: "Vazo" }, // NEW
  tin: { de: "Dose", tr: "Konserve kutusu" }, // NEW
  ball: { de: "Ball", tr: "Top" }, // NEW
  box: { de: "Schuhschachtel", tr: "Ayakkabı kutusu" }, // NEW
  cornet: { de: "Glace-Cornet", tr: "Külah dondurma" }, // NEW
  sugar: { de: "Würfelzucker", tr: "Küp şeker" }, // NEW
  tent: { de: "Zelt", tr: "Çadır" }, // NEW
  toothbrush: { de: "Zahnbürste", tr: "Diş fırçası" }, // NEW
  film: { de: "Film", tr: "Film" }, // NEW
  moon: { de: "Mond", tr: "Ay" }, // NEW
  tissue: { de: "Taschentuch", tr: "Mendil" }, // NEW
};

/** The small glass of each language (local norms): a glass in German, a çay bardağı in Turkish. */
export function smallGlass(lang: Lang): ThingId {
  return lang === "tr" ? "teaGlass" : "glass";
}

/** Each thing's drawing box (viewBox width and height) and its shapes. */
const ART: Readonly<Record<ThingId, readonly [number, number, ReactNode]>> = {
  pencil: [120, 24, (
    <>
      <rect x="14" y="5" width="92" height="14" fill="#ffd23f" stroke={INK} strokeWidth="1.5" />
      <rect x="14" y="5" width="92" height="4" fill="#f2b632" />
      <rect x="4" y="5" width="12" height="14" rx="3" fill="#ff9e8c" stroke={INK} strokeWidth="1.5" />
      <rect x="14" y="5" width="6" height="14" fill="#c3c6cc" />
      <path d="M106 5 L118 12 L106 19 Z" fill="#f4d9b0" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M114 10 L118 12 L114 14 Z" fill={INK} />
    </>
  )],
  crayon: [100, 24, (
    <>
      <rect x="4" y="5" width="80" height="14" rx="3" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <rect x="20" y="5" width="48" height="14" fill="#fff" opacity="0.5" />
      <path d="M84 5 L97 12 L84 19 Z" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )],
  eraser: [60, 34, (
    <>
      <rect x="4" y="6" width="52" height="24" rx="5" fill="#ff9e8c" stroke={INK} strokeWidth="1.5" />
      <rect x="32" y="6" width="24" height="24" rx="5" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  book: [100, 76, (
    <>
      <rect x="6" y="4" width="88" height="68" rx="5" fill="#3d8fb5" stroke={INK} strokeWidth="1.5" />
      <rect x="6" y="4" width="10" height="68" fill="#2c6d8c" />
      <rect x="30" y="20" width="52" height="12" rx="3" fill="#fff" />
    </>
  )],
  clip: [40, 80, (
    <path d="M14 66 V16 Q14 6 22 6 Q30 6 30 16 V60 Q30 74 20 74 Q8 74 8 60 V22" fill="none" stroke="#80848c" strokeWidth="4" strokeLinecap="round" />
  )],
  finger: [36, 100, (
    <>
      <path d="M6 98 V22 Q6 4 18 4 Q30 4 30 22 V98 Z" fill="#f4c9a2" stroke={INK} strokeWidth="1.5" />
      <path d="M11 20 Q11 9 18 9 Q25 9 25 20 V28 H11 Z" fill="#fde8d6" stroke={INK} strokeWidth="1" />
      <path d="M10 52 H26 M10 76 H26" stroke="#c99a74" strokeWidth="1.5" />
    </>
  )],
  hand: [90, 100, (
    <>
      <path d="M20 98 V56 L8 40 Q4 32 12 30 L26 44 V14 Q26 6 32 6 Q38 6 38 14 V40 V8 Q38 2 45 2 Q52 2 52 8 V40 V12 Q52 6 58 6 Q64 6 64 12 V44 V22 Q64 16 70 16 Q76 16 76 22 V66 Q76 86 64 98 Z"
        fill="#f4c9a2" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )],
  step: [140, 70, (
    <>
      <path d="M8 60 Q10 46 24 46 H36 Q44 46 44 54 V60 Z" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <path d="M96 60 Q98 46 112 46 H124 Q132 46 132 54 V60 Z" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <path d="M26 30 H114" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />
      <path d="M26 22 V38 M114 22 V38" stroke={INK} strokeWidth="2" />
      <path d="M4 64 H136" stroke="#9ad66b" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  door: [60, 110, (
    <>
      <rect x="6" y="4" width="48" height="102" rx="3" fill="#b8763a" stroke={INK} strokeWidth="1.5" />
      <rect x="14" y="12" width="32" height="36" rx="2" fill="#d99a55" />
      <rect x="14" y="56" width="32" height="42" rx="2" fill="#d99a55" />
      <circle cx="46" cy="58" r="3.5" fill="#ffd23f" stroke={INK} strokeWidth="1" />
    </>
  )],
  bed: [120, 70, (
    <>
      <rect x="4" y="12" width="10" height="54" rx="3" fill="#b8763a" />
      <rect x="106" y="30" width="10" height="36" rx="3" fill="#b8763a" />
      <rect x="10" y="36" width="100" height="20" rx="4" fill="#8fb8ff" stroke={INK} strokeWidth="1.5" />
      <rect x="16" y="26" width="26" height="12" rx="6" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <rect x="40" y="32" width="70" height="8" rx="4" fill="#6c7bd9" />
    </>
  )],
  ant: [70, 40, (
    <>
      <path d="M22 26 L14 38 M34 26 L34 38 M46 26 L54 38 M60 14 L66 4" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="18" cy="22" rx="14" ry="10" fill={INK} />
      <ellipse cx="38" cy="22" rx="8" ry="7" fill={INK} />
      <circle cx="54" cy="18" r="8" fill={INK} />
    </>
  )],
  banana: [110, 60, (
    <>
      <path d="M8 18 Q52 60 102 14 Q100 30 80 42 Q44 60 10 28 Z" fill="#ffd23f" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M102 14 L106 8" stroke="#7a4a21" strokeWidth="4" strokeLinecap="round" />
    </>
  )],
  way: [140, 90, (
    <>
      <path d="M10 84 Q60 70 56 50 Q52 32 104 24 L118 24" fill="none" stroke="#d9c6a0" strokeWidth="16" strokeLinecap="round" />
      <path d="M10 84 Q60 70 56 50 Q52 32 104 24 L118 24" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="6 6" />
      <rect x="112" y="6" width="22" height="18" fill="#ff9e8c" stroke={INK} strokeWidth="1.5" />
      <path d="M108 8 L123 -2 L138 8 Z" fill="#b8763a" transform="translate(0 2)" />
      <circle cx="26" cy="52" r="10" fill="#9ad66b" />
      <rect x="24" y="60" width="4" height="10" fill="#7a4a21" />
    </>
  )],
  beetle: [80, 56, (
    <>
      <path d="M22 44 L12 52 M40 46 L40 54 M58 44 L68 52 M20 30 L8 26 M60 30 L72 26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="40" cy="32" rx="22" ry="18" fill="#a0522d" stroke={INK} strokeWidth="1.5" />
      <path d="M40 14 V50" stroke={INK} strokeWidth="1.5" />
      <path d="M26 30 L30 34 M24 38 L28 42 M54 30 L50 34 M56 38 L52 42" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="40" cy="12" rx="10" ry="7" fill={INK} />
      <path d="M34 7 Q28 0 22 4 M46 7 Q52 0 58 4" fill="none" stroke={INK} strokeWidth="2" />
    </>
  )],
  rice: [60, 30, (
    <ellipse cx="30" cy="15" rx="26" ry="11" fill="#fffdf2" stroke={INK} strokeWidth="1.5" />
  )],
  classroom: [130, 90, (
    <>
      <rect x="4" y="4" width="122" height="82" rx="4" fill="#fff8e1" stroke={INK} strokeWidth="1.5" />
      <rect x="30" y="10" width="70" height="30" rx="2" fill="#2f5d50" stroke={INK} strokeWidth="1.5" />
      <path d="M40 24 H60 M40 30 H80" stroke="#fff" strokeWidth="2" />
      <rect x="14" y="52" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
      <rect x="52" y="52" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
      <rect x="90" y="52" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
      <rect x="14" y="70" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
      <rect x="52" y="70" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
      <rect x="90" y="70" width="26" height="12" rx="2" fill="#d99a55" stroke={INK} strokeWidth="1" />
    </>
  )],
  pool: [140, 70, (
    <>
      <rect x="4" y="8" width="132" height="56" rx="6" fill="#8fd3ff" stroke={INK} strokeWidth="1.5" />
      <path d="M8 22 H132 M8 36 H132 M8 50 H132" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M120 4 V20 M128 4 V20 M120 10 H128 M120 16 H128" stroke="#80848c" strokeWidth="2" />
    </>
  )],
  train: [140, 60, (
    <>
      <rect x="4" y="12" width="60" height="34" rx="6" fill="#e0473c" stroke={INK} strokeWidth="1.5" />
      <rect x="70" y="12" width="66" height="34" rx="6" fill="#e0473c" stroke={INK} strokeWidth="1.5" />
      <rect x="12" y="18" width="16" height="12" rx="2" fill="#d6f3ff" />
      <rect x="36" y="18" width="16" height="12" rx="2" fill="#d6f3ff" />
      <rect x="80" y="18" width="16" height="12" rx="2" fill="#d6f3ff" />
      <rect x="108" y="18" width="16" height="12" rx="2" fill="#d6f3ff" />
      <circle cx="20" cy="50" r="6" fill={INK} />
      <circle cx="48" cy="50" r="6" fill={INK} />
      <circle cx="88" cy="50" r="6" fill={INK} />
      <circle cx="120" cy="50" r="6" fill={INK} />
    </>
  )],
  apple: [56, 60, (
    <>
      <path d="M28 18 C16 8 2 16 4 32 C6 48 16 58 28 55 C40 58 50 48 52 32 C54 16 40 8 28 18 Z" fill="#e0473c" stroke={INK} strokeWidth="1.5" />
      <path d="M28 18 Q28 8 33 3" stroke="#7a4a21" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="38" cy="9" rx="7" ry="3.5" fill="#5dbb46" transform="rotate(-25 38 9)" />
    </>
  )],
  chocolate: [100, 56, (
    <>
      <rect x="4" y="6" width="92" height="44" rx="4" fill="#7a4a21" stroke={INK} strokeWidth="1.5" />
      <path d="M27 6 V50 M50 6 V50 M73 6 V50 M4 28 H96" stroke="#5a3418" strokeWidth="2" />
      <path d="M50 6 H96 V50 H62 Z" fill="#ff7a6b" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  flour: [70, 100, (
    <>
      <path d="M10 18 L16 6 H54 L60 18 V94 H10 Z" fill="#fff8e1" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 18 H60" stroke={INK} strokeWidth="1.5" />
      <rect x="18" y="40" width="34" height="30" rx="4" fill="#ffd23f" />
      <path d="M26 64 Q35 46 44 64 M35 46 V66" stroke="#b5651d" strokeWidth="2" fill="none" />
    </>
  )],
  watermelon: [110, 76, (
    <>
      <ellipse cx="55" cy="38" rx="50" ry="34" fill="#5aa64b" stroke={INK} strokeWidth="1.5" />
      <path d="M22 14 Q34 38 22 64 M44 6 Q54 38 44 70 M66 6 Q56 38 66 70 M88 14 Q76 38 88 64" stroke="#2f7a2a" strokeWidth="4" fill="none" />
    </>
  )],
  schoolbag: [80, 96, (
    <>
      <path d="M26 14 Q26 4 40 4 Q54 4 54 14" fill="none" stroke={INK} strokeWidth="4" />
      <rect x="6" y="12" width="68" height="80" rx="12" fill="#ff7a6b" stroke={INK} strokeWidth="1.5" />
      <rect x="6" y="12" width="68" height="30" rx="12" fill="#e85d50" stroke={INK} strokeWidth="1.5" />
      <rect x="32" y="38" width="16" height="8" rx="2" fill="#ffd23f" stroke={INK} strokeWidth="1" />
      <rect x="18" y="58" width="44" height="24" rx="6" fill="#fff" opacity="0.5" />
    </>
  )],
  car: [130, 70, (
    <>
      <path d="M8 50 V36 Q8 30 16 28 L34 26 L46 10 H88 L104 26 L118 30 Q124 32 124 40 V50 Z" fill="#2ec4b6" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M50 14 H66 V26 H40 Z M70 14 H86 L98 26 H70 Z" fill="#d6f3ff" stroke={INK} strokeWidth="1" />
      <circle cx="34" cy="52" r="12" fill={INK} />
      <circle cx="34" cy="52" r="5" fill="#c3c6cc" />
      <circle cx="98" cy="52" r="12" fill={INK} />
      <circle cx="98" cy="52" r="5" fill="#c3c6cc" />
    </>
  )],
  elephant: [130, 100, (
    <>
      <rect x="28" y="62" width="16" height="32" rx="4" fill="#9aa3b5" stroke={INK} strokeWidth="1.5" />
      <rect x="74" y="62" width="16" height="32" rx="4" fill="#9aa3b5" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="60" cy="52" rx="48" ry="30" fill="#aab3c5" stroke={INK} strokeWidth="1.5" />
      <path d="M100 40 Q124 40 122 66 Q122 84 112 90" fill="none" stroke="#aab3c5" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="38" r="20" fill="#aab3c5" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="88" cy="38" rx="12" ry="16" fill="#9aa3b5" stroke={INK} strokeWidth="1.5" />
      <circle cx="108" cy="32" r="3" fill={INK} />
    </>
  )],
  cat: [90, 80, (
    <>
      <path d="M60 60 Q86 60 84 30" fill="none" stroke="#f2a65a" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="44" cy="58" rx="30" ry="18" fill="#f2a65a" stroke={INK} strokeWidth="1.5" />
      <circle cx="28" cy="32" r="18" fill="#f2a65a" stroke={INK} strokeWidth="1.5" />
      <path d="M14 22 L12 4 L26 16 Z M42 22 L44 4 L30 16 Z" fill="#f2a65a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="22" cy="30" r="2.5" fill={INK} />
      <circle cx="34" cy="30" r="2.5" fill={INK} />
      <path d="M26 38 Q28 40 30 38" stroke={INK} strokeWidth="1.5" fill="none" />
    </>
  )],
  milk: [60, 100, (
    <>
      <path d="M8 30 L18 10 H42 L52 30 V96 H8 Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 10 V4 H42 V10" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M8 30 H52" stroke={INK} strokeWidth="1.5" />
      <rect x="8" y="48" width="44" height="30" fill="#8fb8ff" />
      <path d="M14 64 Q22 54 30 64 T46 64" stroke="#fff" strokeWidth="3" fill="none" />
    </>
  )],
  glass: [44, 60, (
    <>
      <path d="M6 6 H38 L34 56 H10 Z" fill="#e6f4ff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 22 H35 L34 56 H10 Z" fill="#ff9e8c" opacity="0.75" />
    </>
  )],
  teaGlass: [44, 66, (
    <>
      <path d="M8 6 H36 Q30 20 30 32 Q38 44 34 58 H10 Q6 44 14 32 Q14 20 8 6 Z" fill="#e6f4ff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 16 H32 Q28 24 29 32 Q36 44 33 56 H11 Q8 44 15 32 Q16 24 12 16 Z" fill="#c0392b" opacity="0.75" />
      <ellipse cx="22" cy="62" rx="20" ry="4" fill="#d9a400" stroke={INK} strokeWidth="1" />
    </>
  )],
  bottle: [40, 100, (
    <>
      <rect x="14" y="2" width="12" height="10" rx="2" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <path d="M15 12 H25 V26 Q36 32 36 44 V92 Q36 96 32 96 H8 Q4 96 4 92 V44 Q4 32 15 26 Z" fill="#d6f3ff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 56 H36 V92 Q36 96 32 96 H8 Q4 96 4 92 Z" fill="#ff9e8c" opacity="0.75" />
    </>
  )],
  jug: [80, 96, (
    <>
      <path d="M58 30 Q76 30 76 50 Q76 70 56 72" fill="none" stroke={INK} strokeWidth="5" />
      <path d="M8 10 L18 6 H58 V88 Q58 92 54 92 H16 Q12 92 12 88 V24 Z" fill="#e6f4ff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 40 H58 V88 Q58 92 54 92 H16 Q12 92 12 88 Z" fill="#ff9e8c" opacity="0.75" />
    </>
  )],
  bucket: [90, 90, (
    <>
      <path d="M12 30 Q45 -8 78 30" fill="none" stroke="#80848c" strokeWidth="3" />
      <path d="M8 28 H82 L72 86 H18 Z" fill="#2ec4b6" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="6" y="24" width="78" height="8" rx="4" fill="#249d92" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  bathtub: [140, 80, (
    <>
      <path d="M112 30 V10 Q112 4 118 4 H126" fill="none" stroke="#80848c" strokeWidth="4" />
      <path d="M4 30 H136 Q136 66 104 68 H36 Q4 66 4 30 Z" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M8 38 H132" stroke="#8fb8ff" strokeWidth="6" />
      <rect x="28" y="66" width="8" height="12" rx="2" fill="#80848c" />
      <rect x="104" y="66" width="8" height="12" rx="2" fill="#80848c" />
    </>
  )],
  spoon: [100, 30, (
    <>
      <ellipse cx="80" cy="15" rx="16" ry="11" fill="#c3c6cc" stroke={INK} strokeWidth="1.5" />
      <rect x="4" y="11" width="62" height="8" rx="4" fill="#c3c6cc" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  bowl: [100, 56, (
    <>
      <path d="M4 12 H96 Q94 50 58 52 H42 Q6 50 4 12 Z" fill="#ffd23f" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="50" cy="12" rx="46" ry="7" fill="#fff8e1" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  cup: [70, 56, (
    <>
      <path d="M50 16 Q66 16 66 28 Q66 40 48 40" fill="none" stroke={INK} strokeWidth="4" />
      <path d="M4 8 H54 V34 Q54 50 38 50 H20 Q4 50 4 34 Z" fill="#9bdeac" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="29" cy="8" rx="25" ry="4" fill="#fff" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  vase: [50, 100, (
    <>
      <path d="M14 4 H36 V16 Q48 36 44 70 Q42 96 25 96 Q8 96 6 70 Q2 36 14 16 Z" fill="#c9b6f0" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 56 Q25 64 40 56" stroke="#fff" strokeWidth="3" fill="none" />
    </>
  )],
  tin: [60, 76, (
    <>
      <path d="M6 12 V64 A24 8 0 0 0 54 64 V12" fill="#c3c6cc" stroke={INK} strokeWidth="1.5" />
      <path d="M6 24 V52 A24 8 0 0 0 54 52 V24 A24 8 0 0 1 6 24 Z" fill="#e0473c" />
      <ellipse cx="30" cy="12" rx="24" ry="8" fill="#dfe1e5" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  ball: [80, 80, (
    <>
      <circle cx="40" cy="40" r="36" fill="#ff7a6b" stroke={INK} strokeWidth="1.5" />
      <path d="M4 40 Q40 56 76 40" stroke="#fff" strokeWidth="6" fill="none" />
      <path d="M40 4 Q24 40 40 76" stroke="#ffd23f" strokeWidth="6" fill="none" />
    </>
  )],
  box: [110, 70, (
    <>
      <path d="M4 26 L24 12 H106 V52 L86 66 H4 Z" fill="#d99a55" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 26 H86 V66 M86 26 L106 12" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M4 26 L24 12 H106 L86 26 Z" fill="#e8b57a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )],
  cornet: [60, 100, (
    <>
      <path d="M8 36 L30 98 L52 36 Z" fill="#e8b57a" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 46 L40 70 M22 40 L46 56 M38 40 L18 60 M48 46 L26 78" stroke="#b8763a" strokeWidth="1.5" />
      <circle cx="30" cy="24" r="20" fill="#ff9e8c" stroke={INK} strokeWidth="1.5" />
    </>
  )],
  sugar: [50, 50, (
    <>
      <path d="M4 16 L16 6 H46 V34 L34 46 H4 Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 16 H34 V46 M34 16 L46 6" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M4 16 L16 6 H46 L34 16 Z" fill="#f1f8ff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )],
  tent: [110, 80, (
    <>
      <path d="M4 76 L40 8 L106 24 L96 76 Z" fill="#9ad66b" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 76 L40 8 L62 76 Z" fill="#5dbb46" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M28 76 L40 40 L46 76 Z" fill={INK} opacity="0.7" />
    </>
  )],
  toothbrush: [120, 30, (
    <>
      <rect x="4" y="12" width="76" height="8" rx="4" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" />
      <rect x="80" y="12" width="30" height="8" rx="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
      <path d="M84 12 V4 M90 12 V4 M96 12 V4 M102 12 V4 M108 12 V4" stroke="#8fd3ff" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  film: [90, 80, (
    <>
      <rect x="6" y="30" width="78" height="46" rx="4" fill={INK} />
      <path d="M6 30 L80 8 L84 22 L10 44 Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M22 26 L30 38 M42 20 L50 32 M62 14 L70 26" stroke={INK} strokeWidth="4" />
      <path d="M18 48 H72 M18 60 H56" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  )],
  moon: [80, 80, (
    <>
      <path d="M50 6 A36 36 0 1 0 74 58 A28 28 0 1 1 50 6 Z" fill="#ffd23f" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="66" cy="18" r="3" fill="#ffd23f" />
    </>
  )],
  tissue: [90, 70, (
    <>
      <rect x="6" y="28" width="78" height="38" rx="4" fill="#8fd3ff" stroke={INK} strokeWidth="1.5" />
      <path d="M30 30 Q34 4 46 10 Q58 4 60 30 Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )],
};

/** Every thing, in the order of `ThingId`. */
export const THING_IDS = Object.keys(ART) as readonly ThingId[];

/**
 * One everyday thing. `size` is its longer side in px (default 110; 64 for a small card). Hidden from screen
 * readers like all kit art, because the Piece, Spot or button around it carries the name; give `lang` when the
 * picture stands alone, and it names itself with `THING_NAME`.
 */
export function ThingPic({ thing, size = 110, lang }: { thing: ThingId; size?: number; lang?: Lang }) {
  const [w, h, art] = ART[thing];
  const k = size / Math.max(w, h);
  const a11y = lang ? { role: "img", "aria-label": THING_NAME[thing][lang] } : { "aria-hidden": true };
  return (
    <svg className="pl-thing" width={Math.round(w * k)} height={Math.round(h * k)} viewBox={`0 0 ${w} ${h}`} {...a11y}>
      {art}
    </svg>
  );
}
