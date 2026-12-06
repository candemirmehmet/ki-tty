import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadShellData } from "../../src/ui/data/load.ts";
import { App } from "../../src/ui/App.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

const load = () => loadShellData({ fetch: fakeFetch(compiledUi()).fetch, origin: ORIGIN });

beforeEach(() => {
  localStorage.clear();
  stubReducedMotion(false);
});
afterEach(() => vi.restoreAllMocks());

describe("App", () => {
  it("renders the app name as the main heading while loading and once loaded", async () => {
    render(<App load={load()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("KI-tty");
    expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByRole("button", { name: "Türkçe" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("KI-tty");
  });

  it("keeps the heading and shows no shell text when the data cannot be loaded", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failure = new Error("offline");
    render(<App load={Promise.reject(failure)} />);
    await waitFor(() => expect(screen.getByRole("main")).toHaveAttribute("data-state", "error"));
    // Log choice 6: the reason goes to the console, since the page has no text to show it in.
    expect(logged).toHaveBeenCalledWith("KI-tty could not load its data", failure);
    expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "false");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("KI-tty");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

// ADR-0007, SPEC 16: nothing she can see counts, times or rates her.
describe("the shell shows no timer, score, point, star, streak or count", () => {
  it("in either language, with the settings open", async () => {
    render(<App load={load()} />);
    for (const name of ["Einstellungen", "Türkçe"]) (await screen.findByRole("button", { name })).click();
    await screen.findByRole("button", { name: "Ayarlar" });
    (await screen.findByRole("button", { name: "Ayarlar" })).click();
    await screen.findByRole("switch");
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/\p{Nd}/u);
    expect(text).not.toMatch(/[★☆⭐✩✪✫✬✭✮✯🌟🔥🏆⏱⏲⌛⏳]/u);
    expect(text).not.toMatch(/punkt|stern|serie|zeit|sekunde|minute|puan|yıldız|seri|süre|saniye|dakika|score|streak/i);
    expect(document.querySelector("progress, meter, time, [role=timer], [role=progressbar], [role=meter]")).toBeNull();
  });
});
