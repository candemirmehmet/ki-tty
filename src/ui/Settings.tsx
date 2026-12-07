import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { shellTransition, useCalmMode } from "./calm.tsx";
import type { UiTexts } from "./data/load.ts";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET } from "./target.ts";

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";
const KNOB = { type: "spring", stiffness: 500, damping: 30 } as const;

/**
 * The gear with a small popover holding the calm mode switch (D1 pick A), until the parent corner
 * exists. Escape and a click outside close it and give focus back to the gear. Under the system
 * setting the switch stays in the tab order, locked with aria-disabled, and a ui line says why.
 */
export function Settings({ ui }: { ui: UiTexts }) {
  const { lang } = useLanguage();
  const { calm, system: locked, setCalm } = useCalmMode();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const why = useId();
  const box = useRef<HTMLDivElement>(null);
  const gear = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      gear.current?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target !== null && box.current?.contains(target)) return;
      close();
      // A press on another control focuses that control, as usual; anywhere else the focus stays on
      // the gear instead of falling back to the page.
      if (target?.closest(FOCUSABLE) == null) event.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  return (
    <div ref={box} className="settings">
      <button
        ref={gear}
        type="button"
        className="gear"
        style={TARGET}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        onClick={() => setOpen(!open)}
      >
        {/* The gear turns a little as it opens; in calm mode it stays still. */}
        <motion.span className="gear-picture" initial={false} animate={{ rotate: open && !calm ? 60 : 0 }} transition={calm ? { duration: 0 } : KNOB}>
          <GearPicture />
        </motion.span>
        <span className="visually-hidden">
          <Line text={ui.text("settings", lang)} lang={lang} />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id={panel} className="settings-popover" {...shellTransition(calm)}>
            <button
              type="button"
              role="switch"
              className="calm-switch"
              style={TARGET}
              aria-checked={calm}
              aria-disabled={locked || undefined}
              aria-describedby={locked ? why : undefined}
              onClick={() => {
                if (!locked) setCalm(!calm);
              }}
            >
              <TurtlePicture />
              <span className="calm-switch-label">
                <Line text={ui.text("calmMode", lang)} lang={lang} />
              </span>
              <span className="calm-switch-track" aria-hidden="true">
                <motion.span className="calm-switch-knob" initial={false} animate={{ x: calm ? 30 : 0 }} transition={calm ? { duration: 0 } : KNOB} />
              </span>
            </button>
            {locked && (
              <p id={why} className="calm-locked">
                <Line text={ui.text("calmLocked", lang)} lang={lang} />
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function GearPicture() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm9 4.9v-3l-2.4-.5a7 7 0 0 0-.7-1.7l1.4-2-2.1-2.1-2 1.4a7 7 0 0 0-1.7-.7L13 2.5h-3l-.5 2.4a7 7 0 0 0-1.7.7l-2-1.4-2.1 2.1 1.4 2a7 7 0 0 0-.7 1.7L2 10.5v3l2.4.5c.2.6.4 1.2.7 1.7l-1.4 2 2.1 2.1 2-1.4c.5.3 1.1.5 1.7.7l.5 2.4h3l.5-2.4c.6-.2 1.2-.4 1.7-.7l2 1.4 2.1-2.1-1.4-2c.3-.5.5-1.1.7-1.7l2.4-.5Z"
      />
    </svg>
  );
}

function TurtlePicture() {
  return (
    <svg viewBox="0 0 40 28" width="40" height="28" aria-hidden="true" focusable="false">
      <ellipse cx="19" cy="17" rx="12" ry="8.5" fill="#5FB878" />
      <path d="M11 15 Q19 7 27 15" stroke="#3E8E57" strokeWidth="2" fill="none" />
      <path d="M15 21 L17 13 M23 21 L21 13" stroke="#3E8E57" strokeWidth="2" />
      <circle cx="34" cy="16" r="4.5" fill="#8FD19E" />
      <circle cx="35.5" cy="15" r="1" fill="#2B1D12" />
      <ellipse cx="11" cy="25" rx="3" ry="2" fill="#8FD19E" />
      <ellipse cx="27" cy="25" rx="3" ry="2" fill="#8FD19E" />
    </svg>
  );
}
