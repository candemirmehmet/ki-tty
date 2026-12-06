// Task 0015: calm mode follows prefers-reduced-motion, has a manual switch behind the settings
// button that is kept in localStorage, reaches every component through one context, and gives the
// shell fades only (ADR-0018).
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MotionConfigContext } from "motion/react";
import { useContext } from "react";
import { beforeEach, describe, expect, it } from "vitest";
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

// Any component reads calm mode and the Motion settings through context.
function Probe() {
  const { calm } = useCalmMode();
  const motion = useContext(MotionConfigContext);
  return <output data-testid="probe" data-calm={String(calm)} data-motion={JSON.stringify(motion)} />;
}
const probe = () => screen.getByTestId("probe");
const openSettings = () => fireEvent.click(screen.getByRole("button", { name: "Einstellungen" }));
const calmSwitch = () => screen.getByRole("switch", { name: "Ruhiger Modus" });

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

  it.each(["yes", "true", "1", "__proto__", "on ".repeat(500)])("ignores the stored value %j and follows the system", (stored) => {
    stubReducedMotion(false);
    localStorage.setItem("ki-tty.calm", stored);
    render(<Shell data={data}><Probe /></Shell>);
    expect(probe()).toHaveAttribute("data-calm", "false");
  });

  it("settings button and switch are at least 48 by 48 px and reachable with Tab", () => {
    stubReducedMotion(false);
    render(<Shell data={data} />);
    openSettings();
    const settings = screen.getByRole("button", { name: "Einstellungen" });
    const target = calmSwitch().closest("label") as HTMLElement;
    for (const element of [settings, target]) {
      const style = getComputedStyle(element);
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
    expect(motion.transition).toMatchObject({ type: "tween" });
    expect(JSON.stringify(motion)).not.toMatch(SPRINGY);
  });

  it("in calm mode the shell's transitions are fades: only opacity changes", () => {
    const calm = shellTransition(true);
    for (const state of [calm.initial, calm.animate, calm.exit]) expect(Object.keys(state)).toEqual(["opacity"]);
    expect(JSON.stringify(calm)).not.toMatch(SPRINGY);
  });

  it("outside calm mode the shell may spring (so the calm test above can fail)", () => {
    expect(JSON.stringify(shellTransition(false))).toMatch(/spring/);
  });
});
