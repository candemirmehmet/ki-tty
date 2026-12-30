// One show for the kit pictures (number line draw and zoom, hundred board paint, hop and ring): timed steps under
// KI-tty's watch, then onDone once.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWatch } from "./turn.tsx";

/**
 * A show of `steps` parts of `perMs` each, started by each new key: the watch while it runs, then onDone once.
 * Quick (calm, or nothing to show): no watch, onDone next frame. A new key fires the old onDone first; a key that goes
 * to null (the story left the round or the step) ends a running show at once without its onDone; unmount drops it.
 */
export function useShow(key: number | null, steps: number, perMs: number, quick: boolean, onDone: (() => void) | undefined): { running: number | null; at: number } {
  const [running, setRunning] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const seen = useRef<number | null>(null);
  const pending = useRef<{ ids: number[]; frame: boolean; done?: () => void } | null>(null);
  const cancel = (p: { ids: number[]; frame: boolean }) => {
    for (const id of p.ids) {
      if (p.frame) cancelAnimationFrame(id);
      else window.clearTimeout(id);
    }
  };
  useLayoutEffect(() => {
    if (key === null) {
      // Cleared in onEnter or for a new round: the old show stops here, and no line of it comes after the new one.
      // Forgetting the key lets the same key after null start the show again.
      seen.current = null;
      const p = pending.current;
      if (p) {
        cancel(p);
        pending.current = null;
        setRunning(null);
      }
      return;
    }
    if (key === seen.current) return;
    seen.current = key;
    const prev = pending.current;
    if (prev) {
      cancel(prev);
      pending.current = null;
      prev.done?.();
    }
    const entry: { ids: number[]; frame: boolean; done?: () => void } = { ids: [], frame: quick, done: onDone };
    const finish = () => {
      if (pending.current === entry) pending.current = null;
      setRunning((r) => (r === key ? null : r));
      entry.done?.();
    };
    if (quick) entry.ids.push(requestAnimationFrame(finish));
    else {
      for (let i = 1; i < steps; i++) entry.ids.push(window.setTimeout(() => setAt(i), i * perMs));
      entry.ids.push(window.setTimeout(finish, steps * perMs));
    }
    pending.current = entry;
    setAt(0);
    setRunning(quick ? null : key);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- a show starts only on a new key
  useEffect(
    () => () => {
      const p = pending.current;
      if (p) cancel(p);
      pending.current = null;
      // StrictMode mounts twice: the second mount starts the show again instead of waiting for a cancelled one.
      seen.current = null;
    },
    [],
  );
  useWatch(running !== null);
  return { running, at };
}
