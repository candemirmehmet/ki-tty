import type { ReactNode } from "react";
import { KittyProvider } from "../../src/play/kit/kitty.tsx";
import { CalmModeProvider } from "../../src/ui/calm.tsx";
import { LanguageProvider } from "../../src/ui/language.tsx";

/** The providers the play stage gives every kit part (German, calm off in jsdom). */
export function Stage({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <CalmModeProvider>
        <KittyProvider>{children}</KittyProvider>
      </CalmModeProvider>
    </LanguageProvider>
  );
}
