// Named checks of the story times-ten (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as TT } from "../../../src/play/stories/times-ten/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import { undersized } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { helpRings, only, ringAgainst, row, toPractice } from "./helpers.ts";

const ttPieces = (page: Page) => page.locator(".pl-story .tt-shift > .tt-srow:first-child .pl-piece");
const ttAfter = (page: Page) => page.locator(".pl-story .tt-srow[data-decision]");

/** The «Nachher» spots run left to right over houses 3 to 0. `right` is the index of the house the leftmost digit
 * goes to; `wrong` one that no digit of this round goes to (house 0 when the digits move left, house 3 for : 10). */
async function ttTargets(page: Page): Promise<{ right: number; wrong: number }> {
  const card = (await page.locator(".pl-story .tt-head .pl-math").first().textContent()) ?? "";
  const m = /(\d+)\s*([×:])\s*(\d+)/.exec(card);
  if (!m) throw new Error(`walk: no times-ten card in "${card}"`);
  const shift = m[2] === ":" ? -1 : m[3] === "100" ? 2 : 1;
  const target = String(m[1]).length - 1 + shift;
  return { right: 3 - target, wrong: shift > 0 ? 3 : 0 };
}

test("walk:times-ten-free-houses: in practice every empty Nachher house is open and no hand rings a house; a wrong house leaves the digit up and says notThere", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("times-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const after = ttAfter(page);
  await expect(after, "the Nachher row is a decision").toHaveCount(1, { timeout: 15_000 });
  const spots = after.locator(".tt-tspot");
  await expect(spots).toHaveCount(4);
  expect(await after.locator(".pl-spot[data-open='true']").count(), "every empty house is open").toBe(4);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand on a house").toBe(0);
  for (const r of await helpRings(page, walk))
    expect((await ringAgainst(page, r, ".pl-story .tt-tspot")).is, `a ring on one house ${JSON.stringify(r)}`).toBe(false);
  await page.waitForTimeout(1500);
  const { wrong } = await ttTargets(page);
  const up = await ttPieces(page).count();
  // The next digit wiggles for ever, so Playwright's stability wait would never end.
  await ttPieces(page).first().click({ force: true });
  await page.waitForTimeout(300);
  await walk.press(spots.nth(wrong));
  await page.waitForTimeout(1500);
  expect(await ttPieces(page).count(), "the digit stays up").toBe(up);
  const notThere = Object.values(TT.notThere).map((l) => l.de);
  const heard = (await walk.heard()).map(lineOf);
  expect(heard.some((h) => notThere.includes(h)), `a notThere line in ${JSON.stringify(heard.slice(-4))}`).toBe(true);
});

test("walk:times-ten-plates-48: every live piece on the street is at least 48 px", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("times-ten");
  // Steps 1 and 2 are the street and the again street (Story.tsx STEPS).
  for (const step of [1, 2]) {
    await walk.goStep(step);
    await expect(page.locator(".pl-story .tt-street .pl-piece").first()).toBeVisible({ timeout: 15_000 });
    const live = await walk.boxes(".pl-story .tt-street .pl-piece");
    expect(live.length, `step ${step}: live pieces`).toBeGreaterThan(0);
    expect(undersized(live), `step ${step}: pieces under 48 px`).toEqual([]);
  }
});

test("walk:times-ten-keys: one practice move by keyboard only: Enter on the digit, Tab to its house, Enter", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("times-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  await expect(ttAfter(page)).toHaveCount(1, { timeout: 15_000 });
  const { right } = await ttTargets(page);
  const up = await ttPieces(page).count();
  await ttPieces(page).first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const spot = ttAfter(page).locator(".tt-tspot").nth(right);
  let on = false;
  for (let t = 0; t < 40 && !on; t++) {
    await page.keyboard.press("Tab");
    on = await spot.evaluate((e) => document.activeElement === e);
  }
  expect(on, "Tab reaches the house").toBe(true);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  expect(await ttPieces(page).count(), "the digit moved").toBe(up - 1);
  await expect(spot.locator(".tt-digit"), "the digit stands in its new house").toHaveCount(1);
});
