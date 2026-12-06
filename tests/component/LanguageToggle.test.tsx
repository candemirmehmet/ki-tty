// Task 0015: the language toggle sits in the frame, is a 48 px target reachable with Tab, switches
// every shell text without a request, and the choice is kept in localStorage (plan 0001 section 3.7).
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

const fake = fakeFetch(compiledUi());
let data: ShellData;

beforeEach(async () => {
  localStorage.clear();
  stubReducedMotion(false);
  data = await loadShellData({ fetch: fake.fetch, origin: ORIGIN });
});
afterEach(() => vi.restoreAllMocks());

const toggle = () => screen.getByRole("button", { name: /^(Türkçe|Deutsch)$/ });

describe("LanguageToggle", () => {
  it("starts in German and names Turkish in Turkish", () => {
    render(<Shell data={data} />);
    expect(toggle()).toHaveAccessibleName("Türkçe");
    expect(screen.getByText("Türkçe")).toHaveAttribute("lang", "tr");
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "de-CH");
    expect(screen.getByRole("banner").parentElement).toHaveAttribute("lang", "de-CH");
  });

  it("is a native button in the tab order, at least 48 by 48 px", () => {
    render(<Shell data={data} />);
    const button = toggle();
    expect(button.tagName).toBe("BUTTON");
    expect(button).not.toBeDisabled();
    expect(button.tabIndex).toBe(0);
    button.focus();
    expect(button).toHaveFocus();
    const style = getComputedStyle(button);
    expect(style.display).not.toBe("inline");
    expect(parseFloat(style.minWidth)).toBeGreaterThanOrEqual(48);
    expect(parseFloat(style.minHeight)).toBeGreaterThanOrEqual(48);
  });

  it("switches every shell text to Turkish and back, with no request", () => {
    const before = fake.requests.length;
    render(<Shell data={data} />);
    fireEvent.click(toggle());
    expect(toggle()).toHaveAccessibleName("Deutsch");
    expect(screen.getByText("Deutsch")).toHaveAttribute("lang", "de-CH");
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
    // Each line carries its own lang, so a screen reader reads it with the right voice (ADR-0009).
    expect(screen.getByText("Ayarlar")).toHaveAttribute("lang", "tr");
    fireEvent.click(screen.getByRole("button", { name: "Ayarlar" }));
    expect(screen.getByText("Sakin mod")).toHaveAttribute("lang", "tr");
    // On the frame itself: closest("[lang]") would also find the html element.
    expect(screen.getByRole("banner").parentElement).toHaveAttribute("lang", "tr");
    expect(document.documentElement).toHaveAttribute("lang", "tr");
    fireEvent.click(toggle());
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
    expect(screen.getByText("Einstellungen")).toHaveAttribute("lang", "de-CH");
    expect(screen.getByText("Ruhiger Modus")).toHaveAttribute("lang", "de-CH");
    expect(fake.requests.length).toBe(before);
  });

  it("keeps the choice in localStorage and restores it", () => {
    const first = render(<Shell data={data} />);
    fireEvent.click(toggle());
    expect(localStorage.getItem("ki-tty.lang")).toBe("tr");
    first.unmount();
    render(<Shell data={data} />);
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
  });

  it.each(["xx", "TR", "__proto__", " tr", "{}", "tr".repeat(1000)])("ignores the stored value %j and starts in German", (stored) => {
    localStorage.setItem("ki-tty.lang", stored);
    render(<Shell data={data} />);
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
  });

  it("still works when localStorage refuses to read or write", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    render(<Shell data={data} />);
    act(() => fireEvent.click(toggle()));
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
  });
});

describe("the frame's controls", () => {
  // jsdom has no real Tab key: focus order is DOM order, so the order is asserted on the document.
  it("are two native buttons and one switch, in the order toggle, settings button, switch", () => {
    render(<Shell data={data} />);
    const settings = screen.getByRole("button", { name: "Einstellungen" });
    fireEvent.click(settings);
    const calm = screen.getByRole("switch", { name: "Ruhiger Modus" });
    const controls = [...document.querySelectorAll("button, input, select, textarea, a, [tabindex], [role]")];
    expect(controls).toEqual([toggle(), settings, calm]);
    for (const button of [toggle(), settings]) expect(button).toHaveAttribute("type", "button");
    expect(calm).toHaveAttribute("type", "checkbox");
    const panel = document.getElementById(settings.getAttribute("aria-controls") ?? "");
    expect(panel).not.toBeNull();
    expect(settings.compareDocumentPosition(panel as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

// Safari with storage blocked, some private modes: reading window.localStorage itself throws.
describe("with window.localStorage blocked from the first import", () => {
  it("the shell loads in German, and the toggle and the calm switch work for the visit", async () => {
    const own = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
    try {
      vi.resetModules();
      const fresh = await import("../../src/ui/Shell.tsx");
      render(<fresh.Shell data={data} />);
      expect(toggle()).toHaveAccessibleName("Türkçe");
      act(() => fireEvent.click(toggle()));
      const settings = screen.getByRole("button", { name: "Ayarlar" });
      fireEvent.click(settings);
      act(() => fireEvent.click(screen.getByRole("switch", { name: "Sakin mod" })));
      expect(screen.getByRole("switch", { name: "Sakin mod" })).toBeChecked();
    } finally {
      if (own) Object.defineProperty(window, "localStorage", own);
      else delete (window as { localStorage?: Storage }).localStorage;
    }
    expect(() => window.localStorage).not.toThrow();
  });
});
