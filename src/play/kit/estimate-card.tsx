// Her estimate beside the measured value, in the same calm look: a prediction is never judged, so the card has no
// colour for near or far, no mark and no button. The measured box waits with "?" until the story fills it.
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useKitty } from "./kitty.tsx";
import { POP } from "./tuning.ts";
import type { Bi } from "./types.ts";

export interface EstimateValue {
  /** Screen text: "8 dl", "8 çay bardağı". */
  readonly text: Bi;
  /** For screen readers, when the text holds a symbol: "8 Deziliter". */
  readonly name?: Bi;
  /** A small picture beside the number (a glass, a paw). */
  readonly pic?: ReactNode;
}

/** The two labels, never spoken. */
export const ESTIMATE_LABELS = {
  estimated: { de: "geschätzt", tr: "tahmin" }, // NEW
  measured: { de: "gemessen", tr: "ölçülen" }, // NEW
} as const satisfies Record<string, Bi>;

export interface EstimateCardProps {
  /** Her pick; null before she picked. */
  readonly estimate: EstimateValue | null;
  /** Null until measured. */
  readonly measured: EstimateValue | null;
  readonly className?: string;
}

const CSS = `
.pl-est { display: inline-flex; gap: 16px; align-items: stretch; }
.pl-est-box { min-width: 132px; min-height: 96px; padding: 10px 16px; border-radius: 16px; background: #fffaf0;
  border: 3px solid #d8c7a8; display: grid; grid-template-rows: auto 1fr; justify-items: center; align-items: center; gap: 4px; }
.pl-est-label { font-size: 18px; font-weight: 600; color: #6b5a48; }
.pl-est-value { display: flex; align-items: center; gap: 8px; font-size: 30px; font-weight: 800; color: #2B1D12; }
.pl-est-value[data-empty] { color: #b8a78f; }
`;

export function EstimateCard({ estimate, measured, className }: EstimateCardProps) {
  const { lang, calm } = useKitty();
  const spoken = (label: Bi, v: EstimateValue | null) => (v ? `${label[lang]} ${(v.name ?? v.text)[lang]}` : null);
  const name = [spoken(ESTIMATE_LABELS.estimated, estimate), spoken(ESTIMATE_LABELS.measured, measured)].filter(Boolean).join(", ");
  const box = (label: Bi, v: EstimateValue | null) => (
    <div className="pl-est-box" aria-hidden="true">
      <span className="pl-est-label">{label[lang]}</span>
      {v ? (
        <motion.span key={v.text[lang]} className="pl-est-value" initial={calm ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={POP}>
          {v.pic}
          {v.text[lang]}
        </motion.span>
      ) : (
        <span className="pl-est-value" data-empty="">
          ?
        </span>
      )}
    </div>
  );
  return (
    <div className={`pl-est${className ? ` ${className}` : ""}`} role="group" aria-label={name || ESTIMATE_LABELS.estimated[lang]}>
      <style href="pl-estimate-card" precedence="default">
        {CSS}
      </style>
      {box(ESTIMATE_LABELS.estimated, estimate)}
      {box(ESTIMATE_LABELS.measured, measured)}
    </div>
  );
}
