// Calm mode (ADR-0018): on whenever the system asks for reduced motion, otherwise as switched by hand
// (kept in localStorage). One context gives it to every component, and the Motion settings follow it:
// in calm mode Motion reduces motion always and transitions are fades.
import { MotionConfig } from "motion/react";
import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { readStored, writeStored } from "./storage.ts";

const KEY = "ki-tty.calm";
const QUERY = "(prefers-reduced-motion: reduce)";
/** The one transition calm mode allows: a short fade. */
export const FADE = { type: "tween", ease: "easeOut", duration: 0.2 } as const;

const media = (): MediaQueryList | undefined => (typeof window.matchMedia === "function" ? window.matchMedia(QUERY) : undefined);

function subscribe(onChange: () => void): () => void {
  const list = media();
  list?.addEventListener("change", onChange);
  return () => list?.removeEventListener("change", onChange);
}

interface CalmMode {
  readonly calm: boolean;
  /** The system asks for reduced motion, so calm mode cannot be switched off. */
  readonly system: boolean;
  setCalm(on: boolean): void;
}

const CalmContext = createContext<CalmMode | undefined>(undefined);

export function CalmModeProvider({ children }: { children: ReactNode }) {
  const system = useSyncExternalStore(subscribe, () => media()?.matches ?? false, () => false);
  const [manual, setManual] = useState(() => readStored(KEY, ["on", "off"] as const));
  const calm = system || manual === "on";
  const value = useMemo<CalmMode>(
    () => ({
      calm,
      system,
      setCalm(on) {
        // Locked by the system setting: nothing to switch, and nothing is written.
        if (system) return;
        const next = on ? "on" : "off";
        writeStored(KEY, next);
        setManual(next);
      },
    }),
    [calm, system],
  );
  return (
    <CalmContext value={value}>
      <MotionConfig reducedMotion={calm ? "always" : "user"} {...(calm ? { transition: FADE } : {})}>
        {children}
      </MotionConfig>
    </CalmContext>
  );
}

export function useCalmMode(): CalmMode {
  const state = useContext(CalmContext);
  if (state === undefined) throw new Error("useCalmMode needs a CalmModeProvider");
  return state;
}

/**
 * Motion props for something the shell shows or hides, such as the settings popover: a fade in calm
 * mode, otherwise it grows a little out of the gear with a small spring (D1 pick A).
 */
export function shellTransition(calm: boolean) {
  return calm
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: FADE }
    : {
        initial: { opacity: 0, scale: 0.85, y: -8 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.9, y: -6 },
        transition: { type: "spring", stiffness: 380, damping: 30 } as const,
      };
}
