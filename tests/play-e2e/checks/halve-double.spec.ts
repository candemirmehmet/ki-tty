// Named checks of the story halve-double (R-S6), each with the story's tags so a story or package walk runs it.
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { helpRings, only, ringAgainst, row, toPractice } from "./helpers.ts";

test("walk:halve-double-no-handle-hand: in the first practice round no handle carries the hand before a try", { tag: storyTags(row("halve-double")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("halve-double");
  await toPractice(walk);
  await expect(page.locator(".pl-story .hd-handle").first()).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(2000);
  expect(await page.locator(".pl-story .hd-handle[data-guide]").count(), "no data-guide on a handle").toBe(0);
  for (const r of await helpRings(page, walk))
    expect((await ringAgainst(page, r, ".pl-story .hd-handle")).is, `a ring on one handle ${JSON.stringify(r)}`).toBe(false);
});
