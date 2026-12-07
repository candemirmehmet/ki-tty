// Task 0015: the language toggle sits in the frame, is a 48 px target reachable with Tab, switches
// every shell text without a request, and the choice is kept in localStorage (plan 0001 section 3.7).
// Task 0025, D1 pick A: a DE|TR pill, one button per language, whose highlight slides to the chosen
// language, and fades in calm mode.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { languageHighlight } from "../../src/ui/LanguageToggle.tsx";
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

const german = () => screen.getByRole("button", { name: "Deutsch" });
const turkish = () => screen.getByRole("button", { name: "Türkçe" });
const highlightOf = (button: HTMLElement) => button.querySelector<HTMLElement>("[data-highlight]");

describe("LanguageToggle", () => {
  it("starts in German: two buttons, each naming its language in that language, German pressed", () => {
    render(<Shell data={data} />);
    expect(german()).toHaveAttribute("aria-pressed", "true");
    expect(turkish()).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Türkçe")).toHaveAttribute("lang", "tr");
    expect(screen.getByText("Deutsch")).toHaveAttribute("lang", "de-CH");
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "de-CH");
    expect(screen.getByRole("banner").parentElement).toHaveAttribute("lang", "de-CH");
  });

  it("shows the pill as DE|TR, the codes hidden from screen readers, which read the names", () => {
    render(<Shell data={data} />);
    for (const [button, code] of [[german(), "DE"], [turkish(), "TR"]] as const) {
      const shown = [...button.querySelectorAll<HTMLElement>("[aria-hidden=true]")].map((e) => e.textContent).join("");
      expect(shown).toBe(code);
    }
    expect(german().parentElement).toBe(turkish().parentElement);
  });

  it("are native buttons in the tab order, at least 48 by 48 px", () => {
    render(<Shell data={data} />);
    for (const button of [german(), turkish()]) {
      expect(button.tagName).toBe("BUTTON");
      expect(button).not.toBeDisabled();
      expect(button.tabIndex).toBe(0);
      button.focus();
      expect(button).toHaveFocus();
      const style = getComputedStyle(button);
      expect(style.display).not.toBe("inline");
      expect(parseFloat(style.minWidth)).toBeGreaterThanOrEqual(48);
      expect(parseFloat(style.minHeight)).toBeGreaterThanOrEqual(48);
    }
  });

  it("switches every shell text to Turkish and back, with no request", () => {
    const before = fake.requests.length;
    render(<Shell data={data} />);
    fireEvent.click(turkish());
    expect(turkish()).toHaveAttribute("aria-pressed", "true");
    expect(german()).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
    // Each line carries its own lang, so a screen reader reads it with the right voice (ADR-0009).
    expect(screen.getByText("Ayarlar")).toHaveAttribute("lang", "tr");
    fireEvent.click(screen.getByRole("button", { name: "Ayarlar" }));
    expect(screen.getByText("Sakin mod")).toHaveAttribute("lang", "tr");
    // On the frame itself: closest("[lang]") would also find the html element.
    expect(screen.getByRole("banner").parentElement).toHaveAttribute("lang", "tr");
    expect(document.documentElement).toHaveAttribute("lang", "tr");
    fireEvent.click(german());
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
    expect(screen.getByText("Einstellungen")).toHaveAttribute("lang", "de-CH");
    expect(screen.getByText("Ruhiger Modus")).toHaveAttribute("lang", "de-CH");
    expect(fake.requests.length).toBe(before);
  });

  it("a press on the language already chosen changes nothing", () => {
    render(<Shell data={data} />);
    fireEvent.click(german());
    expect(german()).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("ki-tty.lang")).not.toBe("tr");
  });

  it("keeps the choice in localStorage and restores it", () => {
    const first = render(<Shell data={data} />);
    fireEvent.click(turkish());
    expect(localStorage.getItem("ki-tty.lang")).toBe("tr");
    first.unmount();
    render(<Shell data={data} />);
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
    expect(turkish()).toHaveAttribute("aria-pressed", "true");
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
    act(() => fireEvent.click(turkish()));
    expect(screen.getByRole("button", { name: "Ayarlar" })).toBeInTheDocument();
  });
});

describe("the highlight of the DE|TR pill (D1 pick A)", () => {
  it("outside calm mode there is one highlight, in the chosen button, and it moves with the choice", () => {
    render(<Shell data={data} />);
    expect(highlightOf(german())).not.toBeNull();
    expect(highlightOf(turkish())).toBeNull();
    fireEvent.click(turkish());
    expect(highlightOf(german())).toBeNull();
    expect(highlightOf(turkish())).not.toBeNull();
    expect(document.querySelectorAll("[data-highlight]")).toHaveLength(1);
  });

  it("outside calm mode it slides: one shared layout id, a spring", () => {
    const slide = languageHighlight(false, true);
    expect(slide).toMatchObject({ layoutId: expect.any(String) });
    expect(JSON.stringify(slide)).toMatch(/spring/);
  });

  it("in calm mode it fades: no layout id, only opacity, and no spring", () => {
    for (const chosen of [true, false]) {
      const fade = languageHighlight(true, chosen);
      expect(fade).not.toHaveProperty("layoutId");
      expect(fade).not.toHaveProperty("layout");
      expect(Object.keys(fade.animate)).toEqual(["opacity"]);
      expect(JSON.stringify(fade)).not.toMatch(/spring|bounce|stiffness|damping/i);
    }
  });

  it("in calm mode both buttons hold a highlight; the chosen one is shown, the other fades out, nothing moves", async () => {
    stubReducedMotion(true);
    render(<Shell data={data} />);
    expect(highlightOf(german())?.style.opacity).toBe("1");
    expect(highlightOf(turkish())?.style.opacity).toBe("0");
    fireEvent.click(turkish());
    await waitFor(() => expect(highlightOf(turkish())?.style.opacity).toBe("1"));
    await waitFor(() => expect(highlightOf(german())?.style.opacity).toBe("0"));
    for (const button of [german(), turkish()]) expect(highlightOf(button)?.style.transform ?? "").toBe("");
  });
});

describe("the frame's controls", () => {
  // jsdom has no real Tab key: focus order is DOM order, so the order is asserted on the document.
  it("are the two language buttons, the settings button and the switch, in that order", () => {
    render(<Shell data={data} />);
    const settings = screen.getByRole("button", { name: "Einstellungen" });
    fireEvent.click(settings);
    const calm = screen.getByRole("switch", { name: "Ruhiger Modus" });
    const controls = [...document.querySelectorAll("button, input, select, textarea, a, [tabindex]")];
    expect(controls).toEqual([german(), turkish(), settings, calm]);
    for (const button of controls) expect(button).toHaveAttribute("type", "button");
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
      expect(german()).toHaveAttribute("aria-pressed", "true");
      act(() => fireEvent.click(turkish()));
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
