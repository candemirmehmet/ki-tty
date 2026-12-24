// Pictures of "change": Opa's kiosk (TR büfe), the things bought (a present in German, a magazine in Turkish, the
// comic, a shopping bag) with their price tags, KI-tty's slip and the seller's name tag. All aria-hidden: the target
// or mark around a picture carries its name.
import type { ReactNode } from "react";
import { MoneyPic, PawSvg, Person, pieceFromKey, useKitty } from "../../kit/index.ts";
import type { Lang, MoneyPiece } from "../../kit/index.ts";
import { T } from "./text.ts";

const INK = "#2B1D12";

export const LOOK = `
.ch-col { display: flex; flex-direction: column; align-items: stretch; gap: 10px; min-height: 0; }
.ch-row { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; min-height: 0; }
.ch-row[data-nowrap] { flex-wrap: nowrap; }
.ch-tray.pl-money { min-height: 64px; min-width: 150px; padding: 6px 10px; background: #fff7e6; border: 3px dashed #d9b98a; }
.ch-kasse.pl-money { min-height: 64px; padding: 6px 10px; background: #eef6ff; border: 3px solid #b9d3ee; }
.ch-tag { display: inline-block; padding: 1px 5px; border-radius: 6px; background: #fff; border: 2px solid ${INK}; font-size: 13px;
  font-weight: 700; line-height: 1.2; color: ${INK}; white-space: nowrap; }
.ch-item { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; }
.ch-card { font-size: 26px; font-weight: 700; padding: 6px 16px; border-radius: 14px; background: #fff; border: 3px solid #e6d6bd; color: ${INK}; }
.ch-slip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 6px; background: #fffbe0;
  border: 2px solid #d8c77a; box-shadow: 2px 3px 0 #0001; transform: rotate(-3deg); font-size: 24px; font-weight: 700; color: ${INK}; }
.ch-seller { display: inline-flex; flex-direction: column; align-items: center; gap: 2px; font-size: 15px; font-weight: 700; color: ${INK}; }
.ch-seller span { padding: 2px 8px; border-radius: 10px; background: #ffe1ec; border: 2px solid #e79ab6; }
.ch-counter { display: inline-flex; align-items: center; gap: 4px; }
.ch-chip { display: inline-block; padding: 2px 8px; border-radius: 10px; background: #fff; border: 3px solid var(--violet); font-weight: 700;
  font-size: 18px; color: ${INK}; }
.ch-mini { display: flex; gap: 12px; justify-content: center; align-items: flex-end; flex-wrap: wrap; }
.ch-mini > div { display: flex; flex-direction: column; align-items: center; gap: 6px; }
`;

/** The booth with its sign: KIOSK in German, BÜFE in Turkish. */
export function KioskSvg({ size = 160 }: { size?: number }) {
  const { lang } = useKitty();
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 160 128" aria-hidden="true">
      <rect x="10" y="34" width="140" height="90" rx="6" fill="#ffd9a0" stroke={INK} strokeWidth="3" />
      <path d="M4 34 L156 34 L146 14 L14 14 Z" fill="#ff7a6b" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${14 + i * 22} 34 q11 12 22 0`} fill={i % 2 ? "#fff" : "#ff7a6b"} stroke={INK} strokeWidth="2" />
      ))}
      <rect x="40" y="2" width="80" height="16" rx="4" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <text x="80" y="15" textAnchor="middle" fontSize="13" fontWeight="bold" fill={INK}>
        {T.label.kiosk()[lang]}
      </text>
      <rect x="22" y="52" width="116" height="40" rx="4" fill="#fffbe9" stroke={INK} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={28 + i * 28} y="58" width="20" height="28" rx="2" fill={["#8fb8ff", "#9bdeac", "#ffd866", "#c9b6f0"][i]} stroke={INK} strokeWidth="1.5" />
      ))}
      <rect x="10" y="96" width="140" height="8" fill="#c98b4a" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Opa behind his counter, for the title card. */
export function OpaAtKiosk() {
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: 6 }}>
      <KioskSvg size={170} />
      <Person who="dede" size={70} />
    </span>
  );
}

export function PresentSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="5" y="15" width="30" height="22" rx="3" fill="#8fb8ff" stroke={INK} strokeWidth="2" />
      <rect x="3" y="10" width="34" height="8" rx="2" fill="#6c9be0" stroke={INK} strokeWidth="2" />
      <rect x="17" y="10" width="6" height="27" fill="#ff7a6b" />
      <path d="M20 10 C12 2 8 8 14 10 M20 10 C28 2 32 8 26 10" fill="none" stroke="#ff7a6b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function MagazineSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="7" y="3" width="26" height="34" rx="2" fill="#9bdeac" stroke={INK} strokeWidth="2" />
      <rect x="11" y="7" width="18" height="5" fill="#fff" />
      <circle cx="20" cy="23" r="7" fill="#ffd866" stroke={INK} strokeWidth="1.5" />
      <path d="M13 33 h14" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

export function ComicSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="6" y="3" width="28" height="34" rx="2" fill="#ffd866" stroke={INK} strokeWidth="2" />
      <rect x="9" y="7" width="10" height="11" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <rect x="21" y="7" width="10" height="11" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <rect x="9" y="20" width="22" height="13" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <ellipse cx="25" cy="25" rx="5" ry="3" fill="#fff" stroke={INK} strokeWidth="1" />
    </svg>
  );
}

export function BagSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M14 12 C14 4 26 4 26 12" fill="none" stroke={INK} strokeWidth="2.5" />
      <path d="M6 12 H34 L31 37 H9 Z" fill="#c9a27a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="12" y="6" width="6" height="10" fill="#9bdeac" stroke={INK} strokeWidth="1.2" />
      <circle cx="26" cy="10" r="4" fill="#ff9e8c" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

/** A thing with its price tag under it: a pin on the number line (max 60 px). */
export function Tagged({ pic, tag }: { pic: ReactNode; tag: string }) {
  return (
    <span className="ch-item" aria-hidden="true">
      {pic}
      <span className="ch-tag">{tag}</span>
    </span>
  );
}

/** Papa's present (German) or the magazine (Turkish), so picture and word match. */
export function GiftFor({ lang, size = 34 }: { lang: Lang; size?: number }) {
  return lang === "de" ? <PresentSvg size={size} /> : <MagazineSvg size={size} />;
}

/** A note as a picture, for the flag on the line: a note is 1.75 times as wide as `size`, so 34 fits the 60 px mark. */
export function NotePic({ lang, value, size = 30 }: { lang: Lang; value: number; size?: number }) {
  const piece = pieceFromKey(`n${value}`) as MoneyPiece;
  return <MoneyPic lang={lang} piece={piece} size={size} />;
}

/** KI-tty's slip of paper with her quick answer, in KI-tty's hand. */
export function Slip({ text }: { text: string }) {
  return (
    <span className="ch-slip" aria-hidden="true">
      <PawSvg size={26} />
      {text}
    </span>
  );
}

/** The name tag on the seller's side in step 7: the child sells this time. */
export function SellerTag() {
  const { lang } = useKitty();
  return (
    <span className="ch-seller" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 34 34">
        <path d="M9 4 h16 l3 26 h-22 Z" fill="#ffb3c9" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 4 C5 10 5 14 9 16 M25 4 C29 10 29 14 25 16" fill="none" stroke={INK} strokeWidth="2" />
        <rect x="12" y="16" width="10" height="7" rx="1" fill="#fff" stroke={INK} strokeWidth="1.2" />
      </svg>
      <span>{T.label.seller()[lang]}</span>
    </span>
  );
}

/** KI-tty's paw with her note on the counter: she is the customer in step 7. */
export function KittyPays({ lang, value }: { lang: Lang; value: number }) {
  return (
    <span className="ch-counter" aria-hidden="true">
      <PawSvg size={34} />
      <NotePic lang={lang} value={value} size={34} />
    </span>
  );
}
