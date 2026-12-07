// Task 0015: calm mode follows prefers-reduced-motion, has a manual switch behind the settings
// button that is kept in localStorage, reaches every component through one context, and gives the
// shell fades only (ADR-0018).
// Task 0025, D1 pick A: the settings button is a gear that opens a small popover holding the switch;
// Escape and a click outside close it and give focus back to the gear. Under the system setting the
// switch stays in the tab order, locked with aria-disabled, and a line from the ui module says why.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MotionConfigContext } from "motion/react";
import { useContext } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCalmMode, shellTransition } from "../../src/ui/calm.tsx";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

let data: ShellData;
beforeEach(async () => {
  localStorage.clear();
  data = await loadShellData({ fetch: fakeFetch(compiledUi()).fetch, origin: ORIGIN });
});
afterEach(() => vi.restoreAllMocks());

// Any component reads calm mode and the Motion settings through context.
function Probe() {
  const { calm } = useCalmMode();
  const motion = useContext(MotionConfigContext);
  return <output data-testid="probe" data-calm={String(calm)} data-motion={JSON.stringify(motion)} />;
}
const probe = () => screen.getByTestId("probe");
const openSettings = () => fireEvent.click(screen.getByRole("button", { name: "Einstellungen" }));
const calmSwitch = () => screen.getByRole("switch", { name: "Ruhiger Modus" });
const gear = () => screen.getByRole("button", { name: "Einstellungen" });
const LOCKED = "Das hat der Computer eingeschaltet.";

describe("calm mode", () => {
  it("is on when prefers-reduced-motion: reduce matches, and the switch shows it", () => {
    stubReducedMotion(true);
    render(<Shell data={data}><Probe /></Shell>);
    expect(probe()).toHaveAttribute("data-calm", "true");
    openSettings();
    expect(calmSwitch()).toBeChecked();
  });

  it("follows a change of the system setting while the app is open", () => {
    const media = stubReducedMotion(false);
    render(<Shell data={data}><Probe /></Shell>);
    expect(probe()).toHaveAttribute("data-calm", "false");
    act(() => media.set(true));
    expect(probe()).toHaveAttribute("data-calm", "true");
  });

  it("the settings button opens and closes the panel with the switch", async () => {
    stubReducedMotion(false);
    render(<Shell data={data} />);
    const settings = screen.getByRole("button", { name: "Einstellungen" });
    expect(settings).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("switch")).toBeNull();
    fireEvent.click(settings);
    expect(settings).toHaveAttribute("aria-expanded", "true");
    expect(calmSwitch()).not.toBeChecked();
    fireEvent.click(settings);
    expect(settings).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByRole("switch")).toBeNull());
  });

  it("the manual switch turns it on and off and keeps the choice in localStorage", () => {
    stubReducedMotion(false);
    const first = render(<Shell data={data}><Probe /></Shell>);
    openSettings();
    fireEvent.click(calmSwitch());
    expect(probe()).toHaveAttribute("data-calm", "true");
    expect(localStorage.getItem("ki-tty.calm")).toBe("on");
    first.unmount();
    render(<Shell data={data}><Probe /></Shell>);
    expect(probe()).toHaveAttribute("data-calm", "true");
    openSettings();
    fireEvent.click(calmSwitch());
    expect(probe()).toHaveAttribute("data-calm", "false");
    expect(localStorage.getItem("ki-tty.calm")).toBe("off");
  });

  // Near misses of "on": each turns calm mode on if the read trims, ignores case or takes any value as on.
  it.each(["ON", "On", " on", "on ", '"on"', "on\n", "1", "true"])("ignores the stored value %j and follows the system", (stored) => {
    stubReducedMotion(false);
    localStorage.setItem("ki-tty.calm", stored);
    render(<Shell data={data}><Probe /></Shell>);
    expect(probe()).toHaveAttribute("data-calm", "false");
  });

  it("under the system setting the switch is on and locked, a click changes nothing, and a stored off survives", () => {
    const media = stubReducedMotion(true);
    localStorage.setItem("ki-tty.calm", "off");
    render(<Shell data={data}><Probe /></Shell>);
    openSettings();
    expect(calmSwitch()).toBeChecked();
    expect(calmSwitch()).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(calmSwitch());
    expect(calmSwitch()).toBeChecked();
    expect(probe()).toHaveAttribute("data-calm", "true");
    expect(localStorage.getItem("ki-tty.calm")).toBe("off");
    act(() => media.set(false));
    expect(probe()).toHaveAttribute("data-calm", "false");
    expect(calmSwitch()).not.toBeChecked();
    expect(calmSwitch()).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByText(LOCKED)).toBeNull();
  });

  // Follow-up of task 0015: a disabled control drops out of the tab order, so she could not find out why.
  it("under the system setting the locked switch stays in the tab order and says why, from the ui module", () => {
    stubReducedMotion(true);
    render(<Shell data={data} />);
    openSettings();
    expect(calmSwitch()).not.toBeDisabled();
    expect(calmSwitch()).not.toHaveAttribute("disabled");
    expect(calmSwitch().tabIndex).toBe(0);
    expect(calmSwitch()).toHaveAccessibleDescription(LOCKED);
    expect(screen.getByText(LOCKED)).toHaveAttribute("lang", "de-CH");
    // A click (no mouse press) on the pill keeps the popover open, now in Turkish.
    fireEvent.click(screen.getByRole("button", { name: "Türkçe" }));
    expect(screen.getByRole("switch", { name: "Sakin mod" })).toHaveAccessibleDescription("Bunu bilgisayar açtı.");
  });

  it("a click or a key press on the locked switch never writes ki-tty.calm", () => {
    stubReducedMotion(true);
    const writes = vi.spyOn(Storage.prototype, "setItem");
    render(<Shell data={data} />);
    openSettings();
    fireEvent.click(calmSwitch());
    fireEvent.keyDown(calmSwitch(), { key: " " });
    fireEvent.keyDown(calmSwitch(), { key: "Enter" });
    expect(writes.mock.calls.filter(([key]) => key === "ki-tty.calm")).toEqual([]);
    expect(localStorage.getItem("ki-tty.calm")).toBeNull();
  });

  // The context guards itself, not only the switch: a later caller (the parent corner) gets no way
  // around the lock. A stored choice survives, and is what counts once the system setting goes.
  it("under the system setting setCalm from any component changes nothing and writes nothing", () => {
    localStorage.setItem("ki-tty.calm", "on");
    const media = stubReducedMotion(true);
    const writes = vi.spyOn(Storage.prototype, "setItem");
    function Caller() {
      const { setCalm } = useCalmMode();
      return (
        <>
          <button type="button" onClick={() => setCalm(false)}>off</button>
          <button type="button" onClick={() => setCalm(true)}>on</button>
        </>
      );
    }
    render(<Shell data={data}><Probe /><Caller /></Shell>);
    fireEvent.click(screen.getByRole("button", { name: "off" }));
    expect(probe()).toHaveAttribute("data-calm", "true");
    fireEvent.click(screen.getByRole("button", { name: "on" }));
    fireEvent.click(screen.getByRole("button", { name: "off" }));
    expect(writes.mock.calls.filter(([key]) => key === "ki-tty.calm")).toEqual([]);
    expect(localStorage.getItem("ki-tty.calm")).toBe("on");
    act(() => media.set(false));
    expect(probe()).toHaveAttribute("data-calm", "true");
  });

  it("outside the system setting the switch shows no locked line", () => {
    stubReducedMotion(false);
    render(<Shell data={data} />);
    openSettings();
    expect(calmSwitch()).not.toHaveAttribute("aria-disabled");
    expect(calmSwitch()).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByText(LOCKED)).toBeNull();
  });

  // jsdom, and some older or embedded browsers, have no matchMedia at all.
  it("works without window.matchMedia: off at start, the switch enabled and working", () => {
    const before = window.matchMedia;
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    try {
      render(<Shell data={data}><Probe /></Shell>);
      expect(probe()).toHaveAttribute("data-calm", "false");
      openSettings();
      expect(calmSwitch()).toBeEnabled();
      fireEvent.click(calmSwitch());
      expect(probe()).toHaveAttribute("data-calm", "true");
      expect(localStorage.getItem("ki-tty.calm")).toBe("on");
    } finally {
      window.matchMedia = before;
    }
  });

  it("settings button and switch are at least 48 by 48 px and reachable with Tab", () => {
    stubReducedMotion(false);
    render(<Shell data={data} />);
    openSettings();
    const settings = gear();
    for (const element of [settings, calmSwitch()]) {
      const style = getComputedStyle(element);
      // Min sizes do nothing on an inline box (ADR-0010), so the size above would hold only on paper.
      expect(style.display).not.toBe("inline");
      expect(parseFloat(style.minWidth)).toBeGreaterThanOrEqual(48);
      expect(parseFloat(style.minHeight)).toBeGreaterThanOrEqual(48);
    }
    expect(settings.tabIndex).toBe(0);
    expect(calmSwitch().tabIndex).toBe(0);
  });
});

describe("the shell's Motion settings", () => {
  const SPRINGY = /spring|bounce|stiffness|damping|mass|inertia/i;

  it("in calm mode: reduced motion always, and a tween transition with no spring or bounce", () => {
    stubReducedMotion(true);
    render(<Shell data={data}><Probe /></Shell>);
    const motion = JSON.parse(probe().getAttribute("data-motion") ?? "{}");
    expect(motion.reducedMotion).toBe("always");
    expect(motion.transition).toEqual({ type: "tween", ease: "easeOut", duration: 0.2 });
    expect(JSON.stringify(motion)).not.toMatch(SPRINGY);
  });

  // The panel's first style is its `initial`: only opacity in calm mode, a slide otherwise.
  it.each([
    [true, "opacity: 0;"],
    [false, "opacity: 0; transform: translateY(-8px) scale(0.85);"],
  ])("with calm mode %s the settings panel starts from %j, and the button controls it", (calm, style) => {
    stubReducedMotion(calm);
    render(<Shell data={data} />);
    openSettings();
    const settings = screen.getByRole("button", { name: "Einstellungen" });
    const panel = document.getElementById(settings.getAttribute("aria-controls") ?? "");
    expect(panel).not.toBeNull();
    expect(panel).toContainElement(calmSwitch());
    expect(panel?.getAttribute("style")).toBe(style);
  });

  it("in calm mode the shell's transitions are fades: only opacity changes", () => {
    const calm = shellTransition(true);
    for (const state of [calm.initial, calm.animate, calm.exit]) expect(Object.keys(state)).toEqual(["opacity"]);
    expect(JSON.stringify(calm)).not.toMatch(SPRINGY);
  });

  it("outside calm mode the shell may spring (so the calm test above can fail)", () => {
    expect(JSON.stringify(shellTransition(false))).toMatch(/spring/);
  });

  it("outside calm mode the popover grows a little from the gear (D1 pick A)", () => {
    expect(shellTransition(false).initial).toEqual({ opacity: 0, scale: 0.85, y: -8 });
  });
});

describe("the gear and its popover (D1 pick A)", () => {
  beforeEach(() => stubReducedMotion(false));

  it("the gear shows a picture and is named by the ui module, in hidden text that carries its lang", () => {
    render(<Shell data={data} />);
    expect(gear().querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Einstellungen")).toHaveAttribute("lang", "de-CH");
    expect(gear()).toHaveAttribute("type", "button");
  });

  it("Escape closes it and puts focus back on the gear", async () => {
    render(<Shell data={data} />);
    openSettings();
    calmSwitch().focus();
    fireEvent.keyDown(calmSwitch(), { key: "Escape" });
    expect(gear()).toHaveAttribute("aria-expanded", "false");
    expect(gear()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("switch")).toBeNull());
  });

  it("a click outside closes it and puts focus back on the gear", async () => {
    render(<Shell data={data}><p>Kind</p></Shell>);
    openSettings();
    fireEvent.mouseDown(screen.getByText("Kind"));
    expect(gear()).toHaveAttribute("aria-expanded", "false");
    expect(gear()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole("switch")).toBeNull());
  });

  it("a click inside it, or on the switch, keeps it open", () => {
    render(<Shell data={data} />);
    openSettings();
    const panel = document.getElementById(gear().getAttribute("aria-controls") ?? "") as HTMLElement;
    fireEvent.mouseDown(panel);
    fireEvent.mouseDown(calmSwitch());
    fireEvent.click(calmSwitch());
    expect(gear()).toHaveAttribute("aria-expanded", "true");
    expect(calmSwitch()).toBeChecked();
  });

  it("a press on the gear itself toggles it, and does not count as a click outside", async () => {
    render(<Shell data={data} />);
    openSettings();
    fireEvent.mouseDown(gear());
    fireEvent.click(gear());
    expect(gear()).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(screen.queryByRole("switch")).toBeNull());
  });

  it("while it is closed, Escape and clicks leave the focus where it is", () => {
    render(<Shell data={data}><p>Kind</p></Shell>);
    const turkish = screen.getByRole("button", { name: "Türkçe" });
    turkish.focus();
    fireEvent.keyDown(turkish, { key: "Escape" });
    fireEvent.mouseDown(screen.getByText("Kind"));
    expect(turkish).toHaveFocus();
  });

  it("the switch is a native button with role switch, 48 px, in the tab order after the gear", () => {
    render(<Shell data={data} />);
    openSettings();
    expect(calmSwitch().tagName).toBe("BUTTON");
    expect(calmSwitch()).toHaveAttribute("type", "button");
    expect(gear().compareDocumentPosition(calmSwitch()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
