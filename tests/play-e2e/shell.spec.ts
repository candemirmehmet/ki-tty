// The shell around the stories: the start gate (K11), the way Home after a real error (K10, Review Focus 1) and
// the resume tile (U01).
import type { Page } from "@playwright/test";
import { RESUME_KEY } from "../../src/play/kit/resume.ts";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { overflows } from "./measure.ts";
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
    // Wait for the story's lazy chunk before the tap: Playwright's own page checks count as a user gesture in
    // Chromium, so a first line spoken after them wakes the page and the gate closes by itself, untapped.
    await page.goto("/#apples", { waitUntil: "networkidle" });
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
    // The driver's own hit-target check (Playwright's injected expectHitTarget) throws in WebKit when an event carries a
    // non-finite point; a throw inside a page listener reaches the window "error" listener. This stands in for it.
    [
      "the driver's hit-target check throwing",
      "(() => { function expectHitTarget() { return document.elementsFromPoint(NaN, NaN); } window.addEventListener('walk-hit', () => expectHitTarget(), { once: true }); window.dispatchEvent(new Event('walk-hit')); })()",
    ],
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

// U01: Home offers the story and step she left; only that one value is stored.
const onStep = (page: Page, i: number) => expect(page.locator(".pl-step-dot").nth(i)).toHaveAttribute("aria-current", "step");
const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), RESUME_KEY);
const storedKeys = (page: Page) => page.evaluate(() => Object.keys(localStorage).sort());
const setStored = (page: Page, v: string) => page.evaluate(([k, value]) => localStorage.setItem(k, value), [RESUME_KEY, v] as const);

/** Past the start gate of a page just loaded, as `walk.open` does. */
async function throughGate(page: Page): Promise<void> {
  await expect(page.locator(".pl-story, .pl-doors").first()).toBeAttached({ timeout: 30_000 });
  const gate = page.locator(".pl-start button");
  // WebKit may close the gate by itself while the press waits (fixtures.ts open); without a short timeout that press
  // would wait for the gone button until the test's own timeout.
  const mobile = !!test.info().project.use.isMobile;
  if (await gate.isVisible()) await (mobile ? gate.tap({ timeout: 3000 }) : gate.click({ timeout: 3000 })).catch(() => {});
  await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 3000 });
}

/** From a story: Home leads to its door, Home again to the doors. */
async function homeTwice(page: Page, walk: Walk): Promise<void> {
  await walk.press(page.getByRole("button", { name: KIT.home.de }));
  await expect(page.locator(".pl-door-head")).toBeVisible();
  await walk.press(page.getByRole("button", { name: KIT.home.de }));
  await expect(page.locator(".pl-doors")).toBeVisible();
}

test.describe("shell", { tag: [...KIT_TAGS] }, () => {
  test("walk:U01-resume: Home offers apples on step 3, its tap opens step 3, one key stored", async ({ page, walk }) => {
    await walk.open("apples");
    const before = (await storedKeys(page)).filter((k) => k !== RESUME_KEY);
    await walk.goStep(2);
    await homeTwice(page, walk);

    const tile = page.locator(".pl-resume");
    await expect(tile).toHaveCount(1);
    await expect(tile).toHaveAccessibleName(`${KIT.next.de}: ${APPLES.title.de}`);
    expect((await tile.boundingBox())?.height ?? 0, "the tile is at least 72 px high").toBeGreaterThanOrEqual(72);
    await expect.poll(async () => (await walk.heard()).map(lineOf), { timeout: 10_000 }).toContain(KIT.resumeAsk.de);
    expect((await walk.heard()).map(lineOf)).not.toContain(KIT.doorsAsk.de);
    expect(overflows(await walk.scrollView("document")), "Home with the tile scrolls").toBe(false);

    await walk.press(tile);
    await onStep(page, 2);
    expect(new URL(page.url()).hash).toBe("#apples");
    expect(await stored(page)).toBe("apples:2");
    expect((await storedKeys(page)).filter((k) => !before.includes(k)), "new keys").toEqual([RESUME_KEY]);

    // O-A2: a reload on the stored story's address comes back to its stored step.
    await walk.goStep(3);
    expect(await stored(page)).toBe("apples:3");
    await page.reload();
    await throughGate(page);
    await onStep(page, 3);

    // Its door opens step 1, and that is then what is stored.
    await walk.press(page.getByRole("button", { name: KIT.home.de }));
    await walk.press(page.locator(".pl-story .pl-tile").filter({ hasText: APPLES.title.de }));
    await onStep(page, 0);
    expect(await stored(page)).toBe("apples:0");
  });

  test("walk:U01-resume: a stored apples:99 opens step 1 and Home shows no tile", async ({ page, walk }) => {
    await walk.open("apples");
    await setStored(page, "apples:99");
    await page.reload();
    await throughGate(page);
    await onStep(page, 0);
    await setStored(page, "apples:99");
    await page.goto("about:blank");
    await page.goto("/");
    await throughGate(page);
    await expect(page.locator(".pl-doors")).toBeVisible();
    await expect(page.locator(".pl-resume")).toHaveCount(0);
  });

  // The crash probe exists only on the dev server (playwright.play.config.ts DEV port); its storage is its own origin's.
  // The dev server listens on WALK_PORT + 1, so walks in other worktrees never answer here.
  const DEV_URL = `http://localhost:${Number(process.env.WALK_PORT ?? 4320) + 1}`;
  test("walk:U01-resume: after __kittyCrash(\"render\") Home shows no tile, now or later", async ({ page, walk }) => {
    walk.allowErrors(/dev crash|\[shell\] story crashed|The above error occurred/);
    await page.goto(`${DEV_URL}/#apples`);
    await throughGate(page);
    await walk.goStep(2);
    expect(await stored(page)).toBe("apples:2");
    await page.evaluate(() => (window as unknown as { __kittyCrash?: (kind: string) => void }).__kittyCrash?.("render"));
    await expect.poll(() => new URL(page.url()).hash, { timeout: 3000 }).toBe("");
    await expect(page.locator(".pl-doors")).toBeVisible();
    await expect(page.locator(".pl-bubble p")).toHaveText(KIT.homeAsk.de);
    await expect(page.locator(".pl-resume")).toHaveCount(0);
    expect(await stored(page)).toBe("");
    await walk.press(page.locator(".pl-door").first());
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await walk.press(page.getByRole("button", { name: KIT.home.de }));
    await expect(page.locator(".pl-doors")).toBeVisible();
    await expect(page.locator(".pl-resume")).toHaveCount(0);
  });
});
