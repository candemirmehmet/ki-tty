// Named checks of the story recipe (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as RECIPE } from "../../../src/play/stories/recipe/text.ts";
import { expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { ringMarksOneOption } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRing, only, pressOpen, ringAgainst, row } from "./helpers.ts";

const RC_MORE = 6;
const RC_TRAY = ".rc-top [data-decision]";
const rcTaps = (page: Page) => page.locator(".rc-slots [data-guide='tap']");

/** Takes the first card in the row back to the tray, once the row is open. */
async function rcTakeBack(page: Page, walk: Walk): Promise<void> {
  const filled = page.locator(".rc-slot.is-filled").first();
  await expect(filled).toBeVisible({ timeout: 15_000 });
  expect(await pressOpen(walk, filled), "a card comes back").toBe(true);
  await page.waitForTimeout(1200);
}

test("walk:recipe-tray-ring: on a part row the hand rings the tray, in tea and in snow", { tag: storyTags(row("recipe")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("recipe");
  await walk.goStep(RC_MORE);
  for (const example of ["tea", "snow"]) {
    if (example === "snow") {
      await walk.press(page.locator(".pl-story .pl-actions").getByRole("button", { name: RECIPE.more.de }).first());
      await page.waitForTimeout(2000);
    }
    // Two cards back: with one the tray holds one card and a ring round the tray is a ring round that card.
    await rcTakeBack(page, walk);
    await rcTakeBack(page, walk);
    await expect(page.locator(RC_TRAY)).toBeVisible();
    expect(await page.locator(`${RC_TRAY} .pl-piece`).count(), `${example}: cards in the tray`).toBeGreaterThanOrEqual(2);
    const ring = await helpRing(page, walk);
    expect(ring, `${example}: a ring after help`).not.toBeNull();
    if (!ring) continue;
    expect((await ringAgainst(page, ring, RC_TRAY)).is, `${example}: ring ${JSON.stringify(ring)} round the tray`).toBe(true);
    expect(ringMarksOneOption(ring, await boxesOf(page, `${RC_TRAY} .pl-piece`)), `${example}: never one card`).toBe(false);
  }
});

test("walk:recipe-takeback-after-run: no hand on a placed card before «Los»; after the failed run one card", { tag: storyTags(row("recipe")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("recipe");
  await walk.goStep(RC_MORE);
  // Anchored: the hint T.full ("Alle Plätze sind voll. Drück «Los»!") is a button too and comes first.
  const go = page.locator(".pl-story .rc-row").getByRole("button", { name: new RegExp(`^${RECIPE.go.de}\\b`) }).first();
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await expect(rcTaps(page), "before «Los»").toHaveCount(0);
  expect(await pressOpen(walk, go), "«Los»").toBe(true);
  await expect(rcTaps(page), "after the failed run").toHaveCount(1, { timeout: 40_000 });
  await expect(page.locator(".rc-slots .rc-placed[data-guide='tap']")).toHaveCount(1);
});
