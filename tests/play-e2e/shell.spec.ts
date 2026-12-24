// The shell around the stories: the start gate (K11) and the way Home after a real error (K10, Review Focus 1).
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { expect, lineOf, test } from "./fixtures.ts";
import { KIT_TAGS } from "./stories.ts";

const START = `${KIT.start.de} ▶`;

test.describe("shell", { tag: [...KIT_TAGS] }, () => {
  test("walk:K11-gate-fresh: a fresh page shows the gate with one button, gone after the tap", async ({ page, walk }) => {
    await page.goto("/");
    const gate = page.locator(".pl-start");
    await expect(gate).toBeVisible();
    await expect(gate.getByRole("button")).toHaveCount(1);
    await expect(gate.getByRole("button")).toHaveText(START);
    await walk.press(gate.getByRole("button"));
    await expect(gate).toHaveCount(0, { timeout: 2000 });
  });

  test("walk:K11-gate-once: Home, a door, a story: the gate comes only once", async ({ page, walk }) => {
    await page.goto("/");
    await walk.press(page.locator(".pl-start button"));
    await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 2000 });
    await walk.press(page.locator(".pl-door").first());
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await walk.press(page.locator(".pl-story .pl-tile").first());
    await expect(page.locator(".pl-step-dot").first()).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator(".pl-start")).toHaveCount(0);
  });

  test("walk:K11-first-line-deeplink: after the gate the story's first line is the first one heard", async ({ walk }) => {
    await walk.open("apples");
    await expect.poll(async () => (await walk.heard()).length, { timeout: 5000 }).toBeGreaterThan(0);
    expect(lineOf((await walk.heard())[0] as string)).toBe(APPLES.intro.de);
  });

  // The walk fixture brings the quiet browser and the error guard; the gate is tapped here, not through `walk.open`.
  test("walk:K11-first-line-deeplink by touch: the tap on the gate presses nothing under it", async ({ page, walk, hasTouch }, info) => {
    test.skip(info.project.name !== "tablet-upright" || !hasTouch, "touch, upright tablet");
    await page.goto("/#apples");
    await walk.press(page.locator(".pl-start button"));
    await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 2000 });
    await page.waitForTimeout(500);
    await expect(page.locator(".pl-story [data-tried], .pl-story [aria-pressed='true']")).toHaveCount(0);
    await expect(page.locator(".pl-step-dot").first()).toHaveAttribute("aria-current", "step");
    expect(new URL(page.url()).hash).toBe("#apples");

    await page.goto("about:blank");
    await page.goto("/");
    await walk.press(page.locator(".pl-start button"));
    await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 2000 });
    await page.waitForTimeout(500);
    await expect(page.locator(".pl-doors")).toBeVisible();
    await expect(page.locator(".pl-door-head")).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe("");
  });

  for (const [name, crash] of [
    ["walk:K10 a timer crash", "setTimeout(() => { throw new Error('walk: timer crash') }, 0)"],
    ["walk:K10 a rejected promise", "void Promise.reject(new Error('walk: rejected'))"],
  ] as const) {
    test(`${name} takes her Home; a door opens; walk:K10-reload-home`, async ({ page, walk }) => {
      // The shell logs the cause before it takes her Home; that line is the point here, not a fault.
      walk.allowErrors(/^\[kit\] (error|rejection), back Home:/);
      await walk.open("apples");
      await page.evaluate(crash);
      await expect.poll(() => new URL(page.url()).hash, { timeout: 3000 }).toBe("");
      await expect(page.locator(".pl-door").first()).toBeVisible({ timeout: 3000 });
      await expect(page.locator(".pl-bubble p")).toHaveText(KIT.homeAsk.de);
      await walk.press(page.locator(".pl-door").first());
      await expect(page.locator(".pl-door-head")).toBeVisible();
      await page.goBack();
      await expect(page.locator(".pl-doors")).toBeVisible();
      await page.reload();
      await expect(page.locator(".pl-doors")).toBeVisible();
      await expect(page.locator(".pl-step-dot")).toHaveCount(0);
    });
  }

  for (const [name, benign] of [
    ["an interrupted sound (AbortError)", "void Promise.reject(new DOMException('walk: interrupted', 'AbortError'))"],
    ["Chrome's ResizeObserver note", "window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' }))"],
  ] as const) {
    test(`Review Focus 1: ${name} leaves her in the story`, async ({ page, walk }) => {
      await walk.open("apples");
      await page.evaluate(benign);
      await page.waitForTimeout(3000);
      expect(new URL(page.url()).hash).toBe("#apples");
      await expect(page.locator(".pl-story")).toBeVisible();
      await expect(page.locator(".pl-step-dot").first()).toBeVisible();
    });
  }
});
