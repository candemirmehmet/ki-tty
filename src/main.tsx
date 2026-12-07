import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PlayApp } from "./play/App.tsx";
import { App, outcomeOf } from "./ui/App.tsx";
import { loadShellData } from "./ui/data/load.ts";

const container = document.getElementById("root");
if (!container) throw new Error("index.html has no #root element");

// The play app opens by default; the old task-screen app stays reachable with ?old=1.
if (new URLSearchParams(window.location.search).get("old") === "1") {
  // Started once, here: StrictMode's second effect run must not fetch again (ADR-0003). Its outcome is
  // asked for at once, so a failed load is caught and logged once, never an unhandled rejection.
  const load = loadShellData();
  void outcomeOf(load);
  createRoot(container).render(
    <StrictMode>
      <App load={load} />
    </StrictMode>,
  );
} else {
  createRoot(container).render(
    <StrictMode>
      <PlayApp />
    </StrictMode>,
  );
}
