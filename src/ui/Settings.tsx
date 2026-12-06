import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { shellTransition, useCalmMode } from "./calm.tsx";
import type { UiTexts } from "./data/load.ts";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET, TARGET_LABEL } from "./target.ts";

/** A small settings button with the calm mode switch behind it, until the parent corner exists. */
export function Settings({ ui }: { ui: UiTexts }) {
  const { lang } = useLanguage();
  const { calm, system: systemReduced, setCalm } = useCalmMode();
  const [open, setOpen] = useState(false);
  const panel = useId();
  return (
    <div>
      <button type="button" style={TARGET} aria-expanded={open} aria-controls={open ? panel : undefined} onClick={() => setOpen(!open)}>
        <Line text={ui.text("settings", lang)} lang={lang} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id={panel} {...shellTransition(calm)}>
            <label style={TARGET_LABEL}>
              <input type="checkbox" role="switch" checked={calm} disabled={systemReduced} onChange={(e) => setCalm(e.target.checked)} />
              <Line text={ui.text("calmMode", lang)} lang={lang} />
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
