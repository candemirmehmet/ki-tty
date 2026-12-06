import type { UiTexts } from "./data/load.ts";
import { useLanguage } from "./language.tsx";
import { Line } from "./Line.tsx";
import { TARGET } from "./target.ts";

/** Switches between German and Turkish; it names the other language, in that language. */
export function LanguageToggle({ ui }: { ui: UiTexts }) {
  const { lang, setLang } = useLanguage();
  return (
    <button type="button" style={TARGET} onClick={() => setLang(lang === "de" ? "tr" : "de")}>
      <Line text={ui.text("languageToggle", lang)} lang={lang} />
    </button>
  );
}
