import { Component, Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { CategoryScreen, Home } from "./Home.tsx";
import { CATEGORIES, StoryClips, forgetResume, readResume, setOpenStory } from "./kit/index.ts";
import type { CategoryId } from "./kit/index.ts";
import { useKittyControl } from "./kit/kitty.tsx";
import { sfx } from "./kit/sound.ts";
import { PlayProviders, Stage } from "./kit/Stage.tsx";
import { handleStepBack } from "./kit/steps.tsx";
import { STORIES } from "./registry.ts";
import { isBenignError } from "./shell-errors.ts";

declare global {
  interface Window {
    /** DEV only: makes the open story fail, to check that the shell takes her Home. */
    __kittyCrash?: (kind: "render" | "handler" | "rejection") => void;
  }
}

/** What is open lives in the address (#apples for a story, #door:plus for a door), so the browser's back button goes one screen back. */
type Open = { story: string } | { door: CategoryId } | null;

const DOORS = CATEGORIES.filter((c) => STORIES.some((s) => s.category === c.id));
const STORY_IDS = STORIES.map((s) => s.id);

const storyOf = (o: Open): string | null => (o && "story" in o ? o.story : null);

function openFromHash(): Open {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id.startsWith("door:")) {
    const door = DOORS.find((c) => c.id === id.slice(5));
    return door ? { door: door.id } : null;
  }
  return STORIES.some((s) => s.id === id) ? { story: id } : null;
}

// The DEV crash probe: "render" flips this flag and every CrashProbe throws on its next render.
let crashRender = false;
const crashListeners = new Set<() => void>();
const subscribeCrash = (fn: () => void) => {
  crashListeners.add(fn);
  return () => {
    crashListeners.delete(fn);
  };
};

if (import.meta.env.DEV && typeof window !== "undefined") {
  window.__kittyCrash = (kind) => {
    if (kind === "render") {
      crashRender = true;
      crashListeners.forEach((fn) => fn());
    } else if (kind === "handler") {
      window.setTimeout(() => {
        throw new Error("dev crash: handler");
      }, 0);
    } else {
      void Promise.reject(new Error("dev crash: rejection"));
    }
  };
}

function CrashProbe() {
  const crash = useSyncExternalStore(subscribeCrash, () => crashRender);
  if (crash) throw new Error("dev crash: render");
  return null;
}

/** A story or door that throws while rendering shows nothing and hands over to `onHome`. Home itself is never wrapped. */
class StoryBoundary extends Component<{ storyId: string; onHome: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: true } {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // The probe has done its job; the next story opens normally.
    if (import.meta.env.DEV) crashRender = false;
    console.error("[shell] story crashed:", this.props.storyId, error);
    this.props.onHome();
  }

  render() {
    if (this.state.failed) return null;
    return (
      <>
        {import.meta.env.DEV && <CrashProbe />}
        {this.props.children}
      </>
    );
  }
}

function Screens() {
  const kitty = useKittyControl();
  const [open, setOpen] = useState<Open>(() => {
    // U01, O-A2: a reload on the stored story's address comes back to its stored step; any other address starts at 1.
    const o = openFromHash();
    const at = readResume(STORY_IDS);
    const id = storyOf(o);
    setOpenStory(id, id !== null && at?.story === id ? at.step : 0);
    return o;
  });
  const [ask, setAsk] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const onPop = () => {
      // Inside a story the browser's back button goes one step back first.
      if (handleStepBack()) return;
      kitty.reset();
      setAsk(false);
      const o = openFromHash();
      setOpenStory(storyOf(o));
      setOpen(o);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [kitty]);

  // A real error in a story or door: Home, which asks its calm question instead of the greeting (`ask` holds until she leaves Home). On Home itself nothing happens, so no loop.
  const recover = () => {
    if (openRef.current === null) return;
    // A second report of the same crash before the next render finds Home already chosen.
    openRef.current = null;
    // Home never offers the story that just failed.
    setOpenStory(null);
    forgetResume();
    kitty.reset();
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setOpen(null);
    setAsk(true);
  };
  const recoverRef = useRef(recover);
  recoverRef.current = recover;

  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (isBenignError({ message: e.message, error: e.error })) return;
      // The only trace of why she went Home on a device.
      console.error("[kit] error, back Home:", e.error ?? e.message);
      recoverRef.current();
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      if (isBenignError({ reason: e.reason })) return;
      console.error("[kit] rejection, back Home:", e.reason);
      recoverRef.current();
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  // Reset before the next screen mounts, so its first line is not cleared.
  const go = (next: Open, start = 0) => {
    sfx.page();
    kitty.reset();
    setOpenStory(storyOf(next), start);
    const hash = next === null ? null : "story" in next ? next.story : `door:${next.door}`;
    const url = hash ? `#${encodeURIComponent(hash)}` : window.location.pathname + window.location.search;
    window.history.pushState(null, "", url);
    setAsk(false);
    setOpen(next);
  };

  const story = open && "story" in open ? STORIES.find((s) => s.id === open.story) : undefined;
  const door = open && "door" in open ? DOORS.find((c) => c.id === open.door) : undefined;
  if (story) {
    // Home from a story leads back to its door, where its neighbours are.
    const back = () => go({ door: story.category });
    return (
      <Stage onHome={back}>
        <StoryBoundary key={story.id} storyId={story.id} onHome={recover}>
          {/* The story's code loads on first open (lazyStory); the stage shows nothing else meanwhile. */}
          <Suspense fallback={null}>
            <story.Component key={story.id} goHome={back} />
          </Suspense>
        </StoryBoundary>
        <StoryClips storyId={story.id} />
      </Stage>
    );
  }
  if (door) {
    return (
      <Stage onHome={() => go(null)}>
        <StoryBoundary key={door.id} storyId={door.id} onHome={recover}>
          <CategoryScreen key={door.id} category={door} stories={STORIES.filter((s) => s.category === door.id)} onOpen={(id) => go({ story: id })} />
        </StoryBoundary>
      </Stage>
    );
  }
  const at = ask ? null : readResume(STORY_IDS);
  const last = at ? STORIES.find((s) => s.id === at.story) : undefined;
  const resume = at && last ? { story: last, onResume: () => go({ story: at.story }, at.step) } : undefined;
  return (
    <Stage>
      <Home categories={DOORS} ask={ask} resume={resume} onOpen={(id) => go({ door: id })} />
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
