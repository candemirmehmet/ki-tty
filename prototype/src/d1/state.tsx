import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "../text";
import { LINES } from "./content";

// One state for the whole D1 page: language, calm mode, the variant picked per part
// (used by the "one picture" view) and which KI-tty line is showing.
export type Part = "frame" | "kitty" | "bubble" | "cards" | "replay";
export type V = "A" | "B" | "C";
export type CardSize = 56 | 72 | 96;
export type Picks = Record<Part, V> & { size: CardSize };

const DEFAULT_PICKS: Picks = { frame: "A", kitty: "A", bubble: "A", cards: "A", replay: "A", size: 72 };

function stored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // private window: keep it in memory only
  }
}

const reduceQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");

interface D1 {
  lang: Lang;
  setLang: (l: Lang) => void;
  calm: boolean;
  systemReduced: boolean;
  setCalm: (on: boolean) => void;
  picks: Picks;
  pick: (part: Part, v: V) => void;
  setSize: (s: CardSize) => void;
  lineIdx: number;
  setLineIdx: (i: number) => void;
  nextLine: () => void;
}

const Ctx = createContext<D1 | null>(null);

export function D1Provider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => stored<Lang>("d1-lang", "de"));
  const [calmChoice, setCalmChoice] = useState<boolean | null>(() => stored<boolean | null>("d1-calm", null));
  const [systemReduced, setSystemReduced] = useState(() => reduceQuery().matches);
  const [picks, setPicks] = useState<Picks>(() => ({ ...DEFAULT_PICKS, ...stored<Partial<Picks>>("d1-picks", {}) }));
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    const q = reduceQuery();
    const on = () => setSystemReduced(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "de" ? "de-CH" : "tr";
  }, [lang]);

  // Calm mode is on when the system asks for reduced motion, unless she switched it herself.
  const calm = calmChoice ?? systemReduced;

  const value: D1 = {
    lang,
    setLang: (l) => {
      setLangState(l);
      store("d1-lang", l);
    },
    calm,
    systemReduced,
    setCalm: (on) => {
      setCalmChoice(on);
      store("d1-calm", on);
    },
    picks,
    pick: (part, v) =>
      setPicks((p) => {
        const next = { ...p, [part]: v };
        store("d1-picks", next);
        return next;
      }),
    setSize: (size) =>
      setPicks((p) => {
        const next = { ...p, size };
        store("d1-picks", next);
        return next;
      }),
    lineIdx,
    setLineIdx,
    nextLine: () => setLineIdx((i) => (i + 1) % LINES.length),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useD1(): D1 {
  const c = useContext(Ctx);
  if (!c) throw new Error("useD1 outside D1Provider");
  return c;
}

export const langAttr = (l: Lang) => (l === "de" ? "de-CH" : "tr");
