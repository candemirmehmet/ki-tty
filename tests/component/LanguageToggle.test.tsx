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
    // On the frame itself: closest("[lang]") would also find the html element.
    expect(screen.getByRole("banner").parentElement).toHaveAttribute("lang", "tr");
    expect(document.documentElement).toHaveAttribute("lang", "tr");
    fireEvent.click(toggle());
    expect(screen.getByRole("button", { name: "Einstellungen" })).toBeInTheDocument();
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
