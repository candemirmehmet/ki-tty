import type { ReactNode } from "react";
import { APP_NAME } from "../app-info.ts";
import type { Review } from "../schemas/story.ts";
import { CalmModeProvider, useCalmMode } from "./calm.tsx";
import type { ShellData } from "./data/load.ts";
import { DraftBadge } from "./DraftBadge.tsx";
import { HTML_LANG } from "./lang.ts";
import { LanguageProvider, useLanguage } from "./language.tsx";
import { LanguageToggle } from "./LanguageToggle.tsx";
import { Settings } from "./Settings.tsx";
import "./frame.css";

interface ShellProps {
  readonly data: ShellData;
  /** Review state of the module whose screen is shown, if any. */
  readonly moduleReview?: Review;
  readonly children?: ReactNode;
}

/** The frame around every screen: language, calm mode and the draft badge, in the D1 look (pick A, top bar). */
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
  const { calm } = useCalmMode();
  return (
    <div lang={HTML_LANG[lang]} className="frame" data-calm={calm}>
      <header className="frame-bar">
        <Logo />
        {draft && <DraftBadge ui={data.ui} />}
        <div className="frame-controls">
          <LanguageToggle ui={data.ui} />
          <Settings ui={data.ui} />
        </div>
      </header>
      <main className="frame-main">{children}</main>
    </div>
  );
}

/** The app's name with a blinking cursor (D1); the cursor is drawn by CSS, hidden from screen readers, still in calm mode. */
export function Logo() {
  return (
    <h1 className="frame-logo">
      {APP_NAME}
      <span className="frame-logo-cursor" aria-hidden="true" />
    </h1>
  );
}
