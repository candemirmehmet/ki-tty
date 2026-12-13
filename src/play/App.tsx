import { useEffect, useState } from "react";
import { CategoryScreen, Home } from "./Home.tsx";
import { CATEGORIES } from "./kit/index.ts";
import type { CategoryId } from "./kit/index.ts";
import { useKittyControl } from "./kit/kitty.tsx";
import { sfx } from "./kit/sound.ts";
import { PlayProviders, Stage } from "./kit/Stage.tsx";
import { handleStepBack } from "./kit/steps.tsx";
import { STORIES } from "./registry.ts";

/** What is open lives in the address (#apples for a story, #door:plus for a door), so the browser's back button goes one screen back. */
type Open = { story: string } | { door: CategoryId } | null;

const DOORS = CATEGORIES.filter((c) => STORIES.some((s) => s.category === c.id));

function openFromHash(): Open {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id.startsWith("door:")) {
    const door = DOORS.find((c) => c.id === id.slice(5));
    return door ? { door: door.id } : null;
  }
  return STORIES.some((s) => s.id === id) ? { story: id } : null;
}

function Screens() {
  const kitty = useKittyControl();
  const [open, setOpen] = useState<Open>(openFromHash);

  useEffect(() => {
    const onPop = () => {
      // Inside a story the browser's back button goes one step back first.
      if (handleStepBack()) return;
      kitty.reset();
      setOpen(openFromHash());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [kitty]);

  // Reset before the next screen mounts, so its first line is not cleared.
  const go = (next: Open) => {
    sfx.page();
    kitty.reset();
    const hash = next === null ? null : "story" in next ? next.story : `door:${next.door}`;
    const url = hash ? `#${encodeURIComponent(hash)}` : window.location.pathname + window.location.search;
    window.history.pushState(null, "", url);
    setOpen(next);
  };

  const story = open && "story" in open ? STORIES.find((s) => s.id === open.story) : undefined;
  const door = open && "door" in open ? DOORS.find((c) => c.id === open.door) : undefined;
  if (story) {
    // Home from a story leads back to its door, where its neighbours are.
    const back = () => go({ door: story.category });
    return (
      <Stage onHome={back}>
        <story.Component key={story.id} goHome={back} />
      </Stage>
    );
  }
  if (door) {
    return (
      <Stage onHome={() => go(null)}>
        <CategoryScreen key={door.id} category={door} stories={STORIES.filter((s) => s.category === door.id)} onOpen={(id) => go({ story: id })} />
      </Stage>
    );
  }
  return (
    <Stage>
      <Home categories={DOORS} onOpen={(id) => go({ door: id })} />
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
