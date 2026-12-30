import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PlayApp } from "./play/App.tsx";
import { registerOffline } from "./play/kit/index.ts";

const container = document.getElementById("root");
if (!container) throw new Error("index.html has no #root element");
const root = container;

registerOffline();

// The play app opens by default; the old task-screen app stays reachable with ?old=1, in its own chunk.
if (new URLSearchParams(window.location.search).get("old") === "1") {
  void Promise.all([import("./ui/App.tsx"), import("./ui/data/load.ts")]).then(([{ App, outcomeOf }, { loadShellData }]) => {
    // Started once, here: StrictMode's second effect run must not fetch again (ADR-0003). Its outcome is
    // asked for at once, so a failed load is caught and logged once, never an unhandled rejection.
    const load = loadShellData();
    void outcomeOf(load);
    createRoot(root).render(
      <StrictMode>
        <App load={load} />
      </StrictMode>,
    );
  });
} else {
  createRoot(root).render(
    <StrictMode>
      <PlayApp />
    </StrictMode>,
  );
}
