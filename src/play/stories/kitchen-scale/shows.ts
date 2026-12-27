// Shows that run on their own timer: a step change or "Nochmal" unmounts the board and the timer with it, and a
// k.cut() never leaves a show half done (a k.later would be cancelled and keep the watch on for ever).
import { useEffect, useState } from "react";
import { useKitty, useWatch } from "../../kit/index.ts";

/** Oma pours flour into the left pan: "idle", "pouring" under the watch for `ms`, then "poured". Calm: at once. */
export function usePour(ms = 2600): { state: "idle" | "pouring" | "poured"; start(): void } {
  const k = useKitty();
  const [state, setState] = useState<"idle" | "pouring" | "poured">("idle");
  useWatch(state === "pouring");
  useEffect(() => {
    if (state !== "pouring") return;
    const t = window.setTimeout(() => setState("poured"), ms);
    return () => window.clearTimeout(t);
  }, [state, ms]);
  return { state, start: () => setState(k.calm ? "poured" : "pouring") };
}

/** A value shown for a moment under the watch, then null again (a wrong weight in the pan). Calm: never shown. */
export function useMoment<V>(ms = 1600): { value: V | null; show(v: V): void } {
  const k = useKitty();
  const [value, setValue] = useState<V | null>(null);
  useWatch(value !== null);
  useEffect(() => {
    if (value === null) return;
    const t = window.setTimeout(() => setValue(null), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return { value, show: (v) => setValue(k.calm ? null : v) };
}
