// Pictures of money-point: the shop counter, goods, plates of money as scenery, the bowl, the Kässeli, KI-tty's stand
// and sign, and the tile icon. KI-tty appears in a scene only as her paw or her stand (UX suggestion: one cat, in her column).
import type { ReactNode } from "react";
import { MoneyPic, PawSvg } from "../../kit/index.ts";
import type { Lang, MoneyPiece } from "../../kit/index.ts";

const INK = "#2B1D12";

/** A shop window (bakery in German, büfe in Turkish): a striped awning over a counter. */
export function ShopSvg({ lang, width = 240 }: { lang: Lang; width?: number }) {
  const stripes = lang === "de" ? ["#F6C177", "#FFF4E0"] : ["#E85D5D", "#FFF4E0"];
  return (
    <svg width={width} height={width * 0.42} viewBox="0 0 240 100" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${i * 30} 0 h30 v22 a15 10 0 0 1 -30 0 z`} fill={stripes[i % 2]} stroke={INK} strokeWidth={1.2} />
      ))}
      <rect x={6} y={62} width={228} height={34} rx={6} fill="#C98B5A" stroke={INK} strokeWidth={1.5} />
      <rect x={6} y={58} width={228} height={8} rx={3} fill="#E3A977" stroke={INK} strokeWidth={1.2} />
    </svg>
  );
}

export type Good = "gipfeli" | "water" | "weggli" | "pogaca" | "ayran";

/** One thing to buy, about `size` px wide. */
export function GoodSvg({ good, size = 70 }: { good: Good; size?: number }) {
  switch (good) {
    case "gipfeli":
      return (
        <svg width={size} height={size * 0.6} viewBox="0 0 100 60" aria-hidden="true">
          <path d="M8 44 C20 6 80 6 92 44 C80 34 70 52 50 50 C30 52 20 34 8 44 Z" fill="#E7A44B" stroke={INK} strokeWidth={2} />
          <path d="M34 20 L40 48 M50 16 L50 50 M66 20 L60 48" stroke="#B8742A" strokeWidth={2} fill="none" />
        </svg>
      );
    case "water":
      return (
        <svg width={size * 0.5} height={size} viewBox="0 0 40 80" aria-hidden="true">
          <rect x={14} y={2} width={12} height={10} rx={2} fill="#4A90D9" stroke={INK} strokeWidth={1.5} />
          <path d="M12 12 h16 l6 12 v50 a4 4 0 0 1 -4 4 h-22 a4 4 0 0 1 -4 -4 v-50 z" fill="#CFE9FB" stroke={INK} strokeWidth={1.8} />
          <rect x={7} y={38} width={26} height={16} fill="#4A90D9" />
        </svg>
      );
    case "weggli":
    case "pogaca":
      return (
        <svg width={size} height={size * 0.6} viewBox="0 0 100 60" aria-hidden="true">
          <ellipse cx={50} cy={36} rx={42} ry={22} fill={good === "weggli" ? "#F2C27B" : "#E9B35F"} stroke={INK} strokeWidth={2} />
          {good === "weggli" ? <path d="M50 16 V56" stroke="#B8742A" strokeWidth={2} /> : <circle cx={50} cy={30} r={3} fill="#5B3A1E" />}
        </svg>
      );
    case "ayran":
      return (
        <svg width={size * 0.6} height={size} viewBox="0 0 48 80" aria-hidden="true">
          <path d="M6 10 h36 l-4 66 h-28 z" fill="#FFFFFF" stroke={INK} strokeWidth={2} />
          <rect x={4} y={4} width={40} height={8} rx={2} fill="#4A90D9" stroke={INK} strokeWidth={1.5} />
        </svg>
      );
  }
}

/** Money lying on a plate: scenery, never tappable (UX B01-5). Coins about 36 px, notes 64 px wide, at most two rows. */
export function PlateMoney({ lang, pieces, size = 36 }: { lang: Lang; pieces: readonly MoneyPiece[]; size?: number }) {
  return (
    <span className="mp-plate" aria-hidden="true">
      <span className="mp-plate-money">
        {pieces.map((p, i) => (
          <MoneyPic key={i} lang={lang} piece={p} size={p.kind === "note" ? 30 : size} />
        ))}
      </span>
    </span>
  );
}

/** The bowl drawn behind the stacks of a MoneyTray. */
export function BowlSvg({ tone }: { tone: "franken" | "rappen" }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M4 18 H196 C192 70 160 96 100 96 C40 96 8 70 4 18 Z" fill={tone === "franken" ? "#FCE9C8" : "#E4F1FB"} stroke={INK} strokeWidth={2} />
    </svg>
  );
}

/** KI-tty's Kässeli (Turkish: kumbara). With `show`, its display hangs under it in page text at tag size (about
 *  22 px), never SVG text scaled down with the picture: the number is the question of example 2 and the piggy rounds. */
export function PiggySvg({ size = 90, show }: { size?: number; show?: string }) {
  const pig = (
    <svg width={size} height={size * 0.75} viewBox="0 0 120 90" aria-hidden="true">
      <ellipse cx={60} cy={50} rx={46} ry={32} fill="#F7A8C4" stroke={INK} strokeWidth={2} />
      <circle cx={102} cy={48} r={10} fill="#F48FB1" stroke={INK} strokeWidth={2} />
      <circle cx={84} cy={36} r={3} fill={INK} />
      <path d="M40 22 L48 8 L56 20" fill="#F48FB1" stroke={INK} strokeWidth={2} />
      <rect x={48} y={18} width={22} height={4} rx={2} fill={INK} />
      {[30, 50, 72, 90].map((x) => (
        <rect key={x} x={x - 5} y={74} width={10} height={14} rx={3} fill="#F48FB1" stroke={INK} strokeWidth={1.5} />
      ))}
    </svg>
  );
  if (show === undefined) return pig;
  return (
    <span className="mp-piggy" aria-hidden="true">
      {pig}
      <span className="mp-piggy-show">{show}</span>
    </span>
  );
}

/** KI-tty's stand (Sirup, limonata): an awning, her sign and card, the counter board with her paw on it. Only the
 *  drawing is hidden from screen readers; the sign and the card keep their labels (the claim she judges). */
export function StandSvg({ children }: { children?: ReactNode }) {
  return (
    <span className="mp-stand">
      <span className="mp-stand-awning" aria-hidden="true" />
      <span className="mp-stand-sign">{children}</span>
      <span className="mp-stand-board" aria-hidden="true">
        <span className="mp-stand-paw">
          <PawSvg size={40} />
        </span>
      </span>
    </span>
  );
}

/** The tile icon: a coin and a price tag. */
export function MoneyPointIcon({ lang = "de" }: { lang?: Lang }) {
  return (
    <svg width={120} height={90} viewBox="0 0 120 90" aria-hidden="true">
      <path d="M40 14 h64 a6 6 0 0 1 6 6 v34 a6 6 0 0 1 -6 6 h-64 l-16 -23 z" fill="#FFF4C2" stroke={INK} strokeWidth={2.5} />
      <circle cx={36} cy={37} r={4} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <text x={74} y={46} textAnchor="middle" fontSize={22} fontWeight={800} fill={INK}>
        {lang === "de" ? "1.50" : "17,50"}
      </text>
      <circle cx={30} cy={68} r={18} fill="#D9DEE3" stroke={INK} strokeWidth={2.5} />
      <text x={30} y={75} textAnchor="middle" fontSize={18} fontWeight={800} fill={INK}>
        1
      </text>
    </svg>
  );
}
