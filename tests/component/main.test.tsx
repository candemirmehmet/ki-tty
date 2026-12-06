// @vitest-environment-options {"url": "http://ki-tty.test:8080/start/"}
// Task 0015: the entry point. `src/main.tsx` starts the one load at start (ADR-0003) on the page's
// own origin, and the shell it renders comes from that load. The page sits on another origin than
// the other component tests and below the root, so a fixed origin in main.tsx cannot pass here.
import { screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

const PAGE_ORIGIN = "http://ki-tty.test:8080";
const fake = fakeFetch(compiledUi(), {}, PAGE_ORIGIN);
const logged = vi.spyOn(console, "error");

beforeAll(async () => {
  localStorage.clear();
  stubReducedMotion(false);
  vi.stubGlobal("fetch", fake.fetch);
  document.body.innerHTML = '<div id="root"></div>';
  await import("../../src/main.tsx");
});

describe("main.tsx", () => {
  it("loads the data once, from /data/ on the page's own origin, and renders the shell from it", async () => {
    expect(window.location.origin).toBe(PAGE_ORIGIN);
    expect(PAGE_ORIGIN).not.toBe(ORIGIN);
    expect(window.location.pathname).toBe("/start/");
    expect(await screen.findByRole("button", { name: "Türkçe" })).toBeInTheDocument();
    expect(logged).not.toHaveBeenCalled();
    // Once each, although StrictMode runs the effects twice.
    expect(fake.requests.map((r) => r.url).sort()).toEqual(
      ["modules.json", "ui.de.json", "ui.structure.json", "ui.tr.json"].map((f) => `${PAGE_ORIGIN}/data/${f}`),
    );
    for (const { init } of fake.requests) expect(init).toMatchObject({ redirect: "error", credentials: "same-origin" });
  });
});
