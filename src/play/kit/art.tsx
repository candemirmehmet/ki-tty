// Shared pictures, drawn as SVG. A story brings its own the same way: any ReactNode works wherever the
// kit takes a picture (Piece, Spot, Pile, ToKitty, tiles).
import type { CSSProperties } from "react";
import { pieceCaption } from "./money-math.ts";
import type { MoneyPiece } from "./money-math.ts";
import type { Bi, Lang } from "./types.ts";
import { KIT } from "./text.ts";

export function AppleSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <defs>
        <radialGradient id="pl-apple" cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FF7B6B" />
          <stop offset="1" stopColor="#D92F2F" />
        </radialGradient>
      </defs>
      <path d="M20 13 C10 5 0 13 2 25 C4 37 12 43 20 41 C28 43 36 37 38 25 C40 13 30 5 20 13 Z" fill="url(#pl-apple)" />
      <rect x="18.5" y="4" width="3" height="10" rx="1.5" fill="#7A4A21" />
      <ellipse cx="27" cy="8" rx="7" ry="3.5" fill="#5DBB46" transform="rotate(-25 27 8)" />
      <ellipse cx="12" cy="20" rx="4" ry="6" fill="#fff" opacity="0.45" transform="rotate(20 12 20)" />
    </svg>
  );
}

export function PearSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 40 48" aria-hidden="true">
      <path d="M20 8 C13 8 13 18 11 23 C6 29 4 35 8 41 C12 47 28 47 32 41 C36 35 34 29 29 23 C27 18 27 8 20 8 Z" fill="#B9D94A" />
      <path d="M20 8 C13 8 13 18 11 23 C6 29 4 35 8 41 C10 44 14 45.5 18 46 C10 40 12 30 16 22 C18 17 18 12 20 8 Z" fill="#9CC23A" />
      <rect x="19" y="1" width="2.6" height="9" rx="1.3" fill="#7A4A21" />
      <ellipse cx="26" cy="5" rx="6" ry="3" fill="#5DBB46" transform="rotate(-25 26 5)" />
      <ellipse cx="14" cy="32" rx="3" ry="5" fill="#fff" opacity="0.4" transform="rotate(15 14 32)" />
    </svg>
  );
}

export function BasketSvg() {
  return (
    <svg viewBox="0 0 200 80" width="100%" aria-hidden="true">
      <path d="M8 14 L192 14 L172 76 L28 76 Z" fill="#D99A55" />
      {[40, 70, 100, 130, 160].map((x) => (
        <line key={x} x1={x} y1="16" x2={x - (x - 100) * 0.12} y2="74" stroke="#B8763A" strokeWidth="4" />
      ))}
      <line x1="16" y1="38" x2="184" y2="38" stroke="#B8763A" strokeWidth="4" />
      <line x1="22" y1="58" x2="178" y2="58" stroke="#B8763A" strokeWidth="4" />
      <rect x="2" y="6" width="196" height="14" rx="7" fill="#A8692E" />
    </svg>
  );
}

/** `ghost`: a dashed outline, for a fish that is wanted but not there. */
export function FishSvg({ size = 64, ghost = false }: { size?: number; ghost?: boolean }) {
  if (ghost) {
    return (
      <svg width={size} height={size * 0.56} viewBox="0 0 60 34" aria-hidden="true">
        <g fill="none" stroke="#6C7BD9" strokeWidth="2.2" strokeDasharray="4 3">
          <polygon points="42,17 58,4 58,30" />
          <ellipse cx="25" cy="17" rx="21" ry="12.5" />
        </g>
      </svg>
    );
  }
  return (
    <svg width={size} height={size * 0.56} viewBox="0 0 60 34" aria-hidden="true">
      <polygon points="42,17 58,4 58,30" fill="#3A9AD9" />
      <ellipse cx="25" cy="17" rx="21" ry="12.5" fill="#5BB8F0" />
      <path d="M22 6 Q28 0 33 6" fill="#3A9AD9" />
      <circle cx="14" cy="14" r="3.4" fill="#fff" />
      <circle cx="13.4" cy="14" r="1.8" fill="#1d2b3a" />
      <path d="M8 20 Q11 23 14 20" stroke="#1d2b3a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M28 10 Q32 17 28 24" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.6" />
    </svg>
  );
}

export function PlateSvg() {
  return (
    <svg viewBox="0 0 300 70" width="100%" aria-hidden="true">
      <ellipse cx="150" cy="40" rx="142" ry="27" fill="#fff" stroke="#9CC9E8" strokeWidth="6" />
      <ellipse cx="150" cy="40" rx="98" ry="16" fill="#F1F8FF" />
    </svg>
  );
}

/** A coin, with an optional number on it. */
export function CoinSvg({ size = 44, value }: { size?: number; value?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="21" r="17" fill="#D9A400" />
      <circle cx="20" cy="19" r="17" fill="#FFD23F" />
      <circle cx="20" cy="19" r="12.5" fill="none" stroke="#E0A800" strokeWidth="2" />
      {value !== undefined && (
        <text x="20" y="25" textAnchor="middle" fontSize={value >= 10 ? 14 : 17} fontWeight="bold" fill="#7A5600" fontFamily="inherit">
          {value}
        </text>
      )}
    </svg>
  );
}

const NOTE_COLORS: Record<number, string> = { 5: "#c9b6f0", 10: "#ffd866", 20: "#ff9e8c", 50: "#9bdeac", 100: "#8fb8ff", 200: "#d9a77a", 1000: "#d6a4f5" };

/** A banknote with its value, about 7 to 4. The colour follows the value and is the same in both languages. */
export function NoteSvg({ value, width = 84 }: { value: number; width?: number }) {
  const fill = NOTE_COLORS[value] ?? "#d9d9d9";
  return (
    <svg width={width} height={Math.round((width * 4) / 7)} viewBox="0 0 84 48" aria-hidden="true">
      <rect x="2" y="4" width="80" height="42" rx="6" fill="#0002" />
      <rect x="2" y="2" width="80" height="42" rx="6" fill={fill} stroke="#3b2f2f" strokeOpacity="0.35" strokeWidth="3" />
      <ellipse cx="17" cy="23" rx="8" ry="12" fill="#fff" opacity="0.45" />
      <text x="46" y="30" textAnchor="middle" fontSize={value >= 1000 ? 16 : 20} fontWeight="bold" fill="#3b2f2f" fontFamily="inherit">
        {value}
      </text>
    </svg>
  );
}

const INK_DARK = "#2B1D12";

// Coin diameters in mm, after the issuers' published sizes (the Turkish 5 TL coin about 27.5): only the ratio to the
// language's largest coin is used, and never below 0.7 of it, so a small coin stays a good target picture.
const COIN_MM: PerLangTable = {
  de: { 5: 17.15, 10: 19.15, 20: 21.05, 50: 18.2, 100: 23.2, 200: 27.4, 500: 31.45 },
  tr: { 5: 17.5, 10: 18.5, 25: 20.5, 50: 23.85, 100: 26.15, 500: 27.5 },
};
type PerLangTable = Readonly<Record<Lang, Readonly<Record<number, number>>>>;

type Metal = "silver" | "brass" | "bimetal";
// The real metal, the same in every step: a colour names a piece, never an answer.
const METAL: Readonly<Record<"silver" | "brass", { body: string; edge: string; ring: string; ink: string }>> = {
  silver: { body: "#D5DADF", edge: "#98A1A9", ring: "#B3BBC2", ink: "#363D44" },
  brass: { body: "#EBC55A", edge: "#B38A25", ring: "#CFA63E", ink: "#4F3B00" },
};

function metalOf(lang: Lang, p: MoneyPiece): Metal {
  if (lang === "de") return p.value === 5 ? "brass" : "silver";
  return p.value >= 100 ? "bimetal" : "brass";
}

/** What the real coin says: 5 to 20 Rappen the number only, 50 Rappen "½ Fr.", Franken "1 Fr."; Turkish number and unit. */
function coinWords(lang: Lang, value: number): readonly [string] | readonly [string, string] {
  if (lang === "de") {
    if (value < 50) return [String(value)];
    return value === 50 ? ["½", "Fr."] : [String(value / 100), "Fr."];
  }
  return value < 100 ? [String(value), "kuruş"] : [String(value / 100), "TL"];
}

/** The drawn size of one coin or note: coins by their real diameter (at least 0.7 of `size`), a note as high as `size`. */
function moneyBox(lang: Lang, p: MoneyPiece, size: number): { readonly w: number; readonly h: number } {
  if (p.kind === "note") {
    const w = Math.round(size * 1.75);
    return { w, h: Math.round((w * 4) / 7) };
  }
  const mm = COIN_MM[lang];
  const big = Math.max(...Object.values(mm));
  const d = Math.round(size * Math.max(0.7, (mm[p.value] ?? big) / big));
  return { w: d, h: d };
}

function CoinFace({ lang, piece, d, numberOnly = false }: { lang: Lang; piece: MoneyPiece; d: number; numberOnly?: boolean }) {
  const metal = metalOf(lang, piece);
  const outer = METAL[metal === "silver" ? "silver" : "brass"];
  const ink = metal === "brass" ? METAL.brass.ink : METAL.silver.ink;
  const all = coinWords(lang, piece.value);
  const words: readonly [string] | readonly [string, string] = numberOnly ? [all[0]] : all;
  return (
    <svg width={d} height={d} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="21" r="18" fill={outer.edge} />
      <circle cx="20" cy="19" r="18" fill={outer.body} />
      {metal === "bimetal" ? (
        <circle cx="20" cy="19" r="12" fill={METAL.silver.body} stroke={METAL.silver.ring} strokeWidth="1.5" />
      ) : (
        <circle cx="20" cy="19" r="14.5" fill="none" stroke={outer.ring} strokeWidth="1.5" />
      )}
      {words.length === 1 ? (
        <text x="20" y="25" textAnchor="middle" fontSize={words[0].length > 1 ? 15 : 17} fontWeight="bold" fill={ink} fontFamily="inherit">
          {words[0]}
        </text>
      ) : (
        <>
          <text x="20" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill={ink} fontFamily="inherit">
            {words[0]}
          </text>
          <text x="20" y="29.5" textAnchor="middle" fontSize={words[1].length > 3 ? 7 : 8.5} fontWeight="bold" fill={ink} fontFamily="inherit">
            {words[1]}
          </text>
        </>
      )}
    </svg>
  );
}

const MONEY_CAPTION: CSSProperties = { fontSize: 16, lineHeight: 1.15, fontWeight: 600, color: INK_DARK, whiteSpace: "nowrap" };

function MoneyFace({ lang, piece, size, numberOnly = false }: { lang: Lang; piece: MoneyPiece; size: number; numberOnly?: boolean }) {
  const { w } = moneyBox(lang, piece, size);
  return piece.kind === "note" ? <NoteSvg value={piece.value / 100} width={w} /> : <CoinFace lang={lang} piece={piece} d={w} numberOnly={numberOnly} />;
}

/** A coin or note of the language's money, drawn after the real piece. `size` is the diameter of the language's largest
 *  coin (default 44); a note is as high as that. `caption` adds pieceCaption under it, only from size 36. aria-hidden:
 *  the target around it carries the name. `numberOnly` leaves the unit word off a coin ("50", not "50 kuruş"), for a
 *  question whose answer is the unit. */
export function MoneyPic({ lang, piece, size = 44, caption = false, numberOnly = false }: { lang: Lang; piece: MoneyPiece; size?: number; caption?: boolean; numberOnly?: boolean }) {
  const { w, h } = moneyBox(lang, piece, size);
  return (
    <span className="pl-money-pic" aria-hidden="true" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ display: "block", width: w, height: h, lineHeight: 0 }}>
        <MoneyFace lang={lang} piece={piece} size={size} numberOnly={numberOnly} />
      </span>
      {caption && size >= 36 && <span style={MONEY_CAPTION}>{pieceCaption(lang, piece)}</span>}
    </span>
  );
}

/** How far each piece of a stack lies from the one under it (right and up). */
const STACK_STEP = 6;
const STACK_MAX = 5;

/** Pieces of one kind as one fanned stack, at most 5 drawn (the label carries the count); nothing for n 0.
 *  `part` is for the kit's own stacks: "rest" leaves the top place empty, "top" draws only the top piece, both in the
 *  box of the whole stack, so a taken top piece lies exactly over the rest. */
export function MoneyStack({
  lang,
  piece,
  n,
  size = 44,
  caption = false,
  part = "all",
}: {
  lang: Lang;
  piece: MoneyPiece;
  n: number;
  size?: number;
  caption?: boolean;
  part?: "all" | "rest" | "top";
}) {
  const k = Math.min(Math.max(Math.floor(n), 0), STACK_MAX);
  if (k === 0) return null;
  const { w, h } = moneyBox(lang, piece, size);
  const drawn = Array.from({ length: k }, (_, i) => i).filter((i) => (part === "all" ? true : part === "top" ? i === k - 1 : i < k - 1));
  return (
    <span className="pl-money-stack" aria-hidden="true" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ position: "relative", display: "block", width: w + (k - 1) * STACK_STEP, height: h + (k - 1) * STACK_STEP }}>
        {drawn.map((i) => (
          <span key={i} style={{ position: "absolute", left: i * STACK_STEP, top: (k - 1 - i) * STACK_STEP, lineHeight: 0 }}>
            <MoneyFace lang={lang} piece={piece} size={size} />
          </span>
        ))}
      </span>
      {caption && size >= 36 && <span style={MONEY_CAPTION}>{pieceCaption(lang, piece)}</span>}
    </span>
  );
}

/** Several pieces drawn as one picture (B02's "27" bundle: note, 5, 2), at least 52 px high. */
export function MoneyBundle({ lang, pieces, height = 56 }: { lang: Lang; pieces: readonly MoneyPiece[]; height?: number }) {
  const h = Math.max(52, height);
  return (
    <span className="pl-money-bundle" aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", minHeight: h }}>
      {pieces.map((p, i) => (
        <span key={i} style={{ marginLeft: i === 0 ? 0 : -Math.round(h * 0.15), lineHeight: 0 }}>
          <MoneyFace lang={lang} piece={p} size={h} />
        </span>
      ))}
    </span>
  );
}

/** KI-tty's paw, for her purse, her stand and the HundredBoard hop. */
export function PawSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true">
      <PawGlyph r={10} />
    </svg>
  );
}

/** KI-tty's paw as SVG content centred on (0, 0), `r` its half width: for a paw inside a story's own drawing (D7). */
export function PawGlyph({ r = 10 }: { r?: number }) {
  return (
    <g>
      <ellipse cx={0} cy={r * 0.3} rx={r * 0.62} ry={r * 0.52} fill="#fff" stroke={INK_DARK} strokeWidth={Math.max(1.5, r * 0.16)} />
      {[-0.62, -0.21, 0.21, 0.62].map((x, i) => (
        <circle key={i} cx={x * r} cy={(i === 0 || i === 3 ? -0.18 : -0.48) * r} r={r * 0.36} fill="#fff" stroke={INK_DARK} strokeWidth={Math.max(1.2, r * 0.13)} />
      ))}
      <ellipse cx={0} cy={r * 0.34} rx={r * 0.3} ry={r * 0.22} fill="#F7A8C4" />
    </g>
  );
}

/** The one Guetzli (cookie) as SVG content in a 40 x 40 box, for a story's own drawing or a cut in halves (D7). */
export function GuetzliGlyph() {
  return (
    <g>
      <circle cx="20" cy="20" r="17" fill="#e9b765" stroke="#b9823a" strokeWidth="2.5" />
      <circle cx="20" cy="20" r="12" fill="#f3cd85" />
      <circle cx="14" cy="15" r="2.4" fill="#6b3f1f" />
      <circle cx="25" cy="13" r="2" fill="#6b3f1f" />
      <circle cx="23" cy="24" r="2.6" fill="#6b3f1f" />
      <circle cx="13" cy="25" r="1.8" fill="#6b3f1f" />
    </g>
  );
}

/** The one Guetzli picture (D7): every story that shows a Guetzli uses it, at its own `size`. */
export function GuetzliSvg({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <GuetzliGlyph />
    </svg>
  );
}

export const BLOCK_COLORS = ["#FF7A6B", "#2EC4B6", "#FFD23F", "#6C7BD9", "#9AD66B"] as const;

/** A toy block seen a little from above. */
export function BlockSvg({ size = 44, color = BLOCK_COLORS[0] }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="3" y="9" width="32" height="28" rx="4" fill={color} />
      <rect x="3" y="9" width="32" height="28" rx="4" fill="#000" opacity="0.12" />
      <rect x="3" y="5" width="32" height="28" rx="4" fill={color} />
      <rect x="8" y="10" width="22" height="18" rx="3" fill="#fff" opacity="0.25" />
    </svg>
  );
}

export type Who = "papa" | "mama" | "dede" | "babaanne";

export const WHO_NAME: Readonly<Record<Who, Bi>> = { papa: KIT.papa, mama: KIT.mama, dede: KIT.dede, babaanne: KIT.babaanne };

const SKIN = "#F2C9A0";
const INK = "#2B1D12";

/** Papa, Mama, Dede or Babaanne as a small round portrait. */
export function Person({ who, size = 64 }: { who: Who; size?: number }) {
  const grey = who === "dede" || who === "babaanne";
  const hair = grey ? "#C9C4BC" : "#4A2E1C";
  const shirt = { papa: "#2EC4B6", mama: "#FF7A6B", dede: "#6C7BD9", babaanne: "#C77DDB" }[who];
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 64 72" aria-hidden="true">
      {who === "mama" && <path d="M12 34 C10 14 22 8 32 8 C42 8 54 14 52 34 L54 52 L10 52 Z" fill={hair} />}
      <ellipse cx="32" cy="70" rx="25" ry="17" fill={shirt} />
      <rect x="27" y="44" width="10" height="9" fill={SKIN} />
      <circle cx="32" cy="31" r="17" fill={SKIN} />
      {who === "papa" && <path d="M15 28 C15 14 24 11 32 11 C41 11 49 15 49 28 C45 20 38 18 32 18 C26 18 19 20 15 28 Z" fill={hair} />}
      {who === "mama" && <path d="M15 30 C16 16 26 13 34 14 C42 15 48 20 49 30 C42 22 30 20 15 30 Z" fill={hair} />}
      {who === "dede" && (
        <>
          <path d="M15 32 C14 24 16 20 19 18 L20 30 Z M49 32 C50 24 48 20 45 18 L44 30 Z" fill={hair} />
          <path d="M25 39 Q32 35 39 39 Q32 42 25 39 Z" fill={hair} />
        </>
      )}
      {who === "babaanne" && (
        <>
          <circle cx="32" cy="10" r="7" fill={hair} />
          <path d="M15 30 C15 16 24 13 32 13 C40 13 49 16 49 30 C44 21 38 19 32 19 C26 19 20 21 15 30 Z" fill={hair} />
        </>
      )}
      {grey && (
        <g fill="none" stroke={INK} strokeWidth="1.6">
          <circle cx="25.5" cy="30" r="5" />
          <circle cx="38.5" cy="30" r="5" />
          <line x1="30.5" y1="30" x2="33.5" y2="30" />
        </g>
      )}
      <circle cx="25.5" cy="30" r="1.9" fill={INK} />
      <circle cx="38.5" cy="30" r="1.9" fill={INK} />
      <circle cx="21" cy="37" r="2.8" fill="#FF9EB0" opacity="0.6" />
      <circle cx="43" cy="37" r="2.8" fill="#FF9EB0" opacity="0.6" />
      <path d="M27 41 Q32 45 37 41" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {who === "mama" && (
        <>
          <circle cx="15" cy="36" r="1.8" fill="#FFD23F" />
          <circle cx="49" cy="36" r="1.8" fill="#FFD23F" />
        </>
      )}
    </svg>
  );
}

export function HouseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 11.5 L12 4 L21 11.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10.5 V20 H10 V15 H14 V20 H18 V10.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

export function SpeakerIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
      <path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MountainIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 20 L9 7 L13 13 L16 9 L22 20 Z" fill="currentColor" />
      <path d="M9 7 L11 10.5 L9.6 10 L8.2 11 L7.6 9.8 Z" fill="#fff" opacity="0.8" />
    </svg>
  );
}

export function HeartSvg({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 13" aria-hidden="true">
      <path d="M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 13 C6 10 0 7 0 3 Z" fill="#FF7A9A" />
    </svg>
  );
}
