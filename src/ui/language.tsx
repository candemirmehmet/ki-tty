import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { Lang } from "../schemas/story.ts";
import { HTML_LANG } from "./lang.ts";
import { readStored, writeStored } from "./storage.ts";

const KEY = "ki-tty.lang";
const LANGS: readonly Lang[] = ["de", "tr"];

interface LanguageState {
  readonly lang: Lang;
  setLang(lang: Lang): void;
}

const LanguageContext = createContext<LanguageState | undefined>(undefined);

/** The chosen language, kept in localStorage; German until she chooses. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setChosen] = useState<Lang>(() => readStored(KEY, LANGS) ?? "de");
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);
  const value = useMemo<LanguageState>(
    () => ({
      lang,
      setLang(next) {
        writeStored(KEY, next);
        setChosen(next);
      },
    }),
    [lang],
  );
  return <LanguageContext value={value}>{children}</LanguageContext>;
}

export function useLanguage(): LanguageState {
  const state = useContext(LanguageContext);
  if (state === undefined) throw new Error("useLanguage needs a LanguageProvider");
  return state;
}
