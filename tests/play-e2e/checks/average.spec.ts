// Named checks of the story average (R-S6), each with the story's tags so a story or package walk runs it.
import { T as AVG } from "../../../src/play/stories/average/text.ts";
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { only, row } from "./helpers.ts";

test("walk:average-demo-ends: after two wrong rungs, «Zeig es mir» and help twice, set 2 is back and the ribbon free within 35 s", { tag: storyTags(row("average")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("average");
  // Step 4 is the ribbon step (Story.tsx STEPS).
  await walk.goStep(4);
  const ribbon = page.locator(".pl-story .average-ribbon.pl-piece");
  const rung = (r: number) => page.locator(".pl-story .average-rung").nth(r - 1);
  await expect(ribbon).toBeVisible({ timeout: 15_000 });
  for (const r of [3, 8]) {
    await expect(ribbon).not.toHaveAttribute("aria-disabled", "true", { timeout: 40_000 });
    // The ribbon wiggles while it waits.
    await ribbon.click({ force: true });
    await page.waitForTimeout(300);
    await walk.press(rung(r));
    await page.waitForTimeout(1000);
  }
  const show = page.locator(".pl-story .pl-actions").getByRole("button", { name: AVG.showBtn.de, exact: true }).filter({ visible: true }).first();
  await expect(show).toBeVisible({ timeout: 60_000 });
  await show.click({ force: true });
  const shown = Date.now();
  await page.waitForTimeout(1000);
  const piles = () =>
    page.locator(".pl-story .average-colspot").evaluateAll((els) => els.map((e) => Number(/\d+/.exec(e.getAttribute("aria-label") ?? "")?.[0] ?? -1)));
  expect(await piles(), "the show lays the ribbon on set 1").not.toEqual([8, 3, 6, 7]);
  for (let i = 0; i < 2; i++) {
    await walk.press(page.locator(".pl-help"));
    await page.waitForTimeout(800);
  }
  await expect
    .poll(async () => ({ piles: await piles(), locked: (await ribbon.getAttribute("aria-disabled")) === "true" }), { timeout: Math.max(1000, 35_000 - (Date.now() - shown)) })
    .toEqual({ piles: [8, 3, 6, 7], locked: false });
});
