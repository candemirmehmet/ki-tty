// Task 0025, D1 pick A "Top bar": the logo, the draft badge as a pill and the controls sit in one bar
// at the top of the frame, and the screen's content sits in the main landmark below it. The look
// itself is CSS, checked in a browser (tests/e2e/targets.spec.ts) and with the owner at gate 3.
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

let data: ShellData;
beforeEach(async () => {
  localStorage.clear();
  stubReducedMotion(false);
  data = await loadShellData({ fetch: fakeFetch(compiledUi()).fetch, origin: ORIGIN });
});

const follows = (a: Element, b: Element) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

describe("the frame (D1 pick A, top bar)", () => {
  it("holds logo, draft badge and controls in one bar at the top, in that order", () => {
    render(<Shell data={data} />);
    const bar = screen.getByRole("banner");
    const logo = within(bar).getByRole("heading", { level: 1 });
    const badge = within(bar).getByText("Entwurf").parentElement as HTMLElement;
    const german = within(bar).getByRole("button", { name: "Deutsch" });
    const turkish = within(bar).getByRole("button", { name: "Türkçe" });
    const gear = within(bar).getByRole("button", { name: "Einstellungen" });
    expect(logo).toHaveTextContent(/^KI-tty$/);
    expect(follows(logo, badge)).toBe(true);
    expect(follows(badge, german)).toBe(true);
    expect(follows(german, turkish)).toBe(true);
    expect(follows(turkish, gear)).toBe(true);
    // The bar comes first in the frame, the main landmark after it.
    const frame = bar.parentElement as HTMLElement;
    expect(frame.firstElementChild).toBe(bar);
    expect(follows(bar, screen.getByRole("main"))).toBe(true);
  });

  it("the controls are grouped at the end of the bar: the DE|TR pill, then the gear", () => {
    render(<Shell data={data} />);
    const german = screen.getByRole("button", { name: "Deutsch" });
    const gear = screen.getByRole("button", { name: "Einstellungen" });
    const pill = german.parentElement as HTMLElement;
    const controls = pill.parentElement as HTMLElement;
    expect(controls).toContainElement(gear);
    expect(controls.parentElement).toBe(screen.getByRole("banner"));
    expect(screen.getByRole("banner").lastElementChild).toBe(controls);
  });

  it("the draft badge is a pill of its own in the bar, not inside the controls", () => {
    render(<Shell data={data} />);
    const badge = screen.getByText("Entwurf").parentElement as HTMLElement;
    expect(badge.parentElement).toBe(screen.getByRole("banner"));
    expect(badge).toHaveAttribute("data-look", "pill");
  });

  // Follow-up of task 0015: the screen she works on must be the page's main content.
  it("puts the screen's content in the main landmark", () => {
    render(
      <Shell data={data}>
        <p>Kind</p>
      </Shell>,
    );
    const main = screen.getByRole("main");
    expect(within(main).getByText("Kind")).toBeInTheDocument();
    expect(within(screen.getByRole("banner")).queryByText("Kind")).toBeNull();
  });
});
