// @vitest-environment-options {"url": "http://ki-tty.test:8080/"}
// Task 0025, follow-up of task 0015: the load main.tsx starts gets its catch at once, so a failed load
// is logged once (StrictMode runs the effects twice) and is never also an unhandled rejection.
import { screen, waitFor } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { stubReducedMotion } from "./shell-fixture.ts";

const unhandled: unknown[] = [];
const onUnhandled = (reason: unknown) => unhandled.push(reason);
// Kept in an array of its own: the spy's call list may be cleared between the hook and the test.
const logged: unknown[][] = [];
vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => void logged.push(args));

beforeAll(async () => {
  localStorage.clear();
  stubReducedMotion(false);
  process.on("unhandledRejection", onUnhandled);
  // Every file is missing: the load fails at its first request.
  vi.stubGlobal("fetch", async () => new Response("not found", { status: 404 }));
  document.body.innerHTML = '<div id="root"></div>';
  await import("../../src/main.tsx");
});
afterAll(() => {
  process.off("unhandledRejection", onUnhandled);
});

describe("main.tsx with a failed load", () => {
  it("shows the failed picture, logs the failure once and leaves no unhandled rejection", async () => {
    await waitFor(() => expect(screen.getByRole("main")).toHaveAttribute("data-state", "error"));
    // Give a late unhandled-rejection report the time to arrive.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(unhandled).toEqual([]);
    expect(logged).toEqual([["KI-tty could not load its data", expect.any(Error)]]);
    expect(screen.getByRole("main").querySelector("[data-picture=failed]")).not.toBeNull();
  });
});
