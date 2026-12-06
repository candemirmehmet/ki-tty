import type { ReactNode } from "react";
import { APP_NAME } from "../app-info.ts";
import type { Review } from "../schemas/story.ts";
import { CalmModeProvider } from "./calm.tsx";
import type { ShellData } from "./data/load.ts";
import { DraftBadge } from "./DraftBadge.tsx";
import { HTML_LANG } from "./lang.ts";
import { LanguageProvider, useLanguage } from "./language.tsx";
import { LanguageToggle } from "./LanguageToggle.tsx";
import { Settings } from "./Settings.tsx";

interface ShellProps {
  readonly data: ShellData;
  /** Review state of the module whose screen is shown, if any. */
  readonly moduleReview?: Review;
  readonly children?: ReactNode;
}

/** The frame around every screen: language, calm mode and the draft badge. Neutral look (task 0025 styles it). */
export function Shell({ data, moduleReview, children }: ShellProps) {
  return (
    <LanguageProvider>
      <CalmModeProvider>
        <Frame data={data} draft={data.ui.review === "draft" || moduleReview === "draft"}>
          {children}
        </Frame>
      </CalmModeProvider>
    </LanguageProvider>
  );
}

function Frame({ data, draft, children }: { data: ShellData; draft: boolean; children?: ReactNode }) {
  const { lang } = useLanguage();
  return (
    <div lang={HTML_LANG[lang]}>
      <header>
        <h1>{APP_NAME}</h1>
        <LanguageToggle ui={data.ui} />
        <Settings ui={data.ui} />
        {draft && <DraftBadge ui={data.ui} />}
      </header>
      <main>{children}</main>
    </div>
  );
}
