// K11: browsers keep a page silent until her first tap, so a story opened straight from a link would show
// its first line unheard. The start screen asks for that tap; speech.ts keeps every line until then.
import { useEffect, useState } from "react";
import type { JSX } from "react";
import { KiTty } from "../../ui/KiTty.tsx";
import { useKittyCat } from "./kitty.tsx";
import { isActivated, onActivationSettled } from "./speech.ts";
import { StartButton } from "./ui.tsx";

/**
 * Covers the stage until her first tap is over; the tap itself is the point, so the button does nothing more.
 * It goes on the click after the waking touchend, not on the touchend: gone earlier, that click would press the story below.
 */
export function StartGate(): JSX.Element | null {
  const cat = useKittyCat();
  const [shown, setShown] = useState(() => !isActivated());
  useEffect(() => (shown ? onActivationSettled(() => setShown(false)) : undefined), [shown]);
  if (!shown) return null;
  return (
    <div className="pl-start">
      <div aria-hidden="true">
        <KiTty cat={cat} mood="happy" />
      </div>
      <StartButton onClick={() => {}} />
    </div>
  );
}
