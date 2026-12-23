// K11: browsers keep a page silent until her first tap, so a story opened straight from a link would show
// its first line unheard. The start screen asks for that tap; speech.ts keeps every line until then.
import { useSyncExternalStore } from "react";
import type { JSX } from "react";
import { KiTty } from "../../ui/KiTty.tsx";
import { useKittyCat } from "./kitty.tsx";
import { isActivated, onActivation } from "./speech.ts";
import { StartButton } from "./ui.tsx";

/** Covers the stage until the page has user activation; the tap itself is the point, so the button does nothing more. */
export function StartGate(): JSX.Element | null {
  const cat = useKittyCat();
  const active = useSyncExternalStore(onActivation, isActivated);
  if (active) return null;
  return (
    <div className="pl-start">
      <div aria-hidden="true">
        <KiTty cat={cat} mood="happy" />
      </div>
      <StartButton onClick={() => {}} />
    </div>
  );
}
