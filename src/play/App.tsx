import { useEffect, useState } from "react";
import { Home } from "./Home.tsx";
import { useKittyControl } from "./kit/kitty.tsx";
import { sfx } from "./kit/sound.ts";
import { PlayProviders, Stage } from "./kit/Stage.tsx";
import { handleStepBack } from "./kit/steps.tsx";
import { STORIES } from "./registry.ts";

/** The open story lives in the address (#apples), so the browser's back button goes home. */
function storyFromHash(): string | null {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return STORIES.some((s) => s.id === id) ? id : null;
}

function Screens() {
  const kitty = useKittyControl();
  const [open, setOpen] = useState<string | null>(storyFromHash);

  useEffect(() => {
    const onPop = () => {
      // Inside a story the browser's back button goes one step back first.
      if (handleStepBack()) return;
      kitty.reset();
      setOpen(storyFromHash());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [kitty]);

  // Reset before the next screen mounts, so its first line is not cleared.
  const go = (id: string | null) => {
    sfx.page();
    kitty.reset();
    const url = id ? `#${encodeURIComponent(id)}` : window.location.pathname + window.location.search;
    window.history.pushState(null, "", url);
    setOpen(id);
  };

  const story = STORIES.find((s) => s.id === open);
  return (
    <Stage onHome={story ? () => go(null) : undefined}>
      {story ? <story.Component key={story.id} goHome={() => go(null)} /> : <Home stories={STORIES} onOpen={go} />}
    </Stage>
  );
}

export function PlayApp() {
  return (
    <PlayProviders>
      <Screens />
    </PlayProviders>
  );
}
