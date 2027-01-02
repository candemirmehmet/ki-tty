// The units story's pictures: the door icon, a thing of the pool (kit thing or money piece), a thing on a scale and
// the museum label with its number and its unit (or the blank where the unit is missing).
import type { ReactNode } from "react";
import { MoneyPic, ThingPic, pieceFromKey, unitSymbol } from "../../kit/index.ts";
import type { Lang, ThingId } from "../../kit/index.ts";
import { moneyKey, thingPic } from "./draws.ts";
import type { ItemId } from "./draws.ts";

const INK = "#3b2f2f";

/** A pool thing: its kit picture, or its coin or note in `lang`. */
export function ItemPic({ id, lang, size = 96 }: { id: ItemId; lang: Lang; size?: number }) {
  const key = moneyKey(lang, id);
  const piece = key ? pieceFromKey(key) : null;
  // The coin shows its number only: the unit is what she is asked for ("50 kuruş" on it would give it away).
  if (piece) return <MoneyPic lang={lang} piece={piece} size={piece.kind === "coin" ? size * 0.7 : size} numberOnly />;
  const thing: ThingId | null = thingPic(lang, id);
  return thing ? <ThingPic thing={thing} size={size} /> : null;
}

/** A thing standing on a kitchen scale: the picture says "this is weighed". */
export function OnScale({ children }: { children: ReactNode }) {
  return (
    <span className="un-onscale">
      {children}
      <svg width="76" height="24" viewBox="0 0 76 24" aria-hidden="true">
        <rect x="2" y="2" width="72" height="6" rx="3" fill="#c3c6cc" stroke={INK} strokeWidth="1.5" />
        <path d="M12 8 H64 L58 22 H18 Z" fill="#6c7bd9" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="38" cy="15" r="4" fill="#fff" stroke={INK} strokeWidth="1" />
      </svg>
    </span>
  );
}

/** The unit's symbol, the German litre in the serif l so "1 l" never reads as 11 (plan gap 4). */
export function UnitMark({ lang, rank }: { lang: Lang; rank: number }) {
  const s = unitSymbol(lang, rank);
  return s === "l" ? <span className="pl-unit">l</span> : <>{s}</>;
}

/** The museum label: the number and the unit, a blank for a missing unit (`rank` null) or "?" for a missing number. */
export function Sign({ lang, n, rank, fresh = false }: { lang: Lang; n: number | null; rank: number | null; fresh?: boolean }) {
  return (
    <span className="un-sign" aria-hidden="true">
      <span>{n ?? "?"}</span>{" "}
      {rank === null ? <span className="un-blank" /> : <span className="un-unit" data-fresh={fresh || undefined}><UnitMark lang={lang} rank={rank} /></span>}
    </span>
  );
}

/** The door tile: a pencil, an apple and a milk carton under one label. */
export function UnitsIcon({ size = 110 }: { size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "flex-end", gap: size * 0.04 }} aria-hidden="true">
      <ThingPic thing="milk" size={size * 0.55} />
      <ThingPic thing="apple" size={size * 0.4} />
      <ThingPic thing="pencil" size={size * 0.5} />
    </span>
  );
}
