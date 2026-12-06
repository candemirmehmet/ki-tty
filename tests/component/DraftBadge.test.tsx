// Task 0015: unapproved text shows the "Entwurf / Taslak" badge (plan 0001 decision D7, ADR-0015);
// an approved module shows none.
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { loadShellData } from "../../src/ui/data/load.ts";
import { Shell } from "../../src/ui/Shell.tsx";
import { compiledUi, fakeFetch, ORIGIN, stubReducedMotion } from "./shell-fixture.ts";

const draftUi = () => loadShellData({ fetch: fakeFetch(compiledUi()).fetch, origin: ORIGIN });
const approvedUi = () =>
  loadShellData({ fetch: fakeFetch(compiledUi([["review: draft", "review: approved"]])).fetch, origin: ORIGIN });

beforeEach(() => {
  localStorage.clear();
  stubReducedMotion(false);
});

function expectBadge(): void {
  const de = screen.getByText("Entwurf");
  const tr = screen.getByText("Taslak");
  expect(de).toHaveAttribute("lang", "de-CH");
  expect(tr).toHaveAttribute("lang", "tr");
  expect(de.parentElement).toBe(tr.parentElement);
  expect(de.parentElement).toHaveTextContent("Entwurf / Taslak");
}

describe("DraftBadge", () => {
  it("shows Entwurf / Taslak in both languages while the ui module is a draft", async () => {
    render(<Shell data={await draftUi()} />);
    expectBadge();
    fireEvent.click(screen.getByRole("button", { name: "Türkçe" }));
    expectBadge();
  });

  it("shows on the screen of a draft module, even with approved interface lines", async () => {
    render(<Shell data={await approvedUi()} moduleReview="draft" />);
    expectBadge();
  });

  it("shows nothing for an approved ui module and an approved module", async () => {
    render(<Shell data={await approvedUi()} moduleReview="approved" />);
    expect(screen.queryByText("Entwurf")).toBeNull();
    expect(screen.queryByText("Taslak")).toBeNull();
  });
});
