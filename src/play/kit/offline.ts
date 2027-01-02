// The service worker (public/sw.js, docs/tasks/0021-offline.md): production builds only, so `npm run dev`
// never meets a cached file. The walks block service workers in their browser (playwright.play.config.ts).
import { useEffect } from "react";
import { useKitty } from "./kitty.tsx";
import { storyClips } from "./speech.ts";

// `env` is absent when Node loads the kit (scripts/voice/extract-cues.ts).
const ON = import.meta.env?.PROD === true && typeof navigator !== "undefined" && "serviceWorker" in navigator;

/**
 * Registers the worker once the page has loaded. The entry chunk's hashed name is the build id: a new deploy
 * registers a new worker URL, which installs and drops the old build's shell cache.
 */
export function registerOffline(): void {
  if (!ON) return;
  const build = new URL(import.meta.url).pathname.split("/").pop()?.replace(/\.js$/, "") ?? "dev";
  const base = import.meta.env.BASE_URL;
  // On a first visit the worker takes control after the entry and the opened story's chunks loaded, so they never
  // passed through it: it is told to keep them, or that story would not open offline.
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const urls = performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .filter((u) => new URL(u).pathname.startsWith(`${base}assets/`));
    navigator.serviceWorker.controller?.postMessage({ type: "assets", urls });
  });
  const go = () => {
    navigator.serviceWorker.register(`${base}sw.js?build=${encodeURIComponent(build)}`, { scope: base }).catch((err: unknown) => {
      console.warn("[offline] service worker not registered:", err);
    });
  };
  // The Turkish letters sit in Nunito's second file (src/ui/frame.css), which a German-only first visit never
  // fetches; loading it now lets the worker keep it, so Turkish still reads in Nunito offline.
  void document.fonts?.load('800 16px "Nunito"', "\u015f\u011f\u0130");
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}

/** Asks the worker to keep the clips of the open story in its language, so they play without the network. */
export function StoryClips({ storyId }: { storyId: string }): null {
  const { lang } = useKitty();
  useEffect(() => {
    if (!ON) return;
    let gone = false;
    void storyClips(storyId, lang).then(async (urls) => {
      const reg = await navigator.serviceWorker.ready;
      if (!gone && urls.length > 0) reg.active?.postMessage({ type: "clips", urls });
    });
    return () => {
      gone = true;
    };
  }, [storyId, lang]);
  return null;
}
