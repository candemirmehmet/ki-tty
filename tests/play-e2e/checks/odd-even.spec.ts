// Named checks of the story odd-even (R-S6), each with the story's tags so a story or package walk runs it.
import { expect, test } from "../fixtures.ts";
import { undersized } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { fits, only, pressOpen, row, toPractice } from "./helpers.ts";

test("walk:odd-even-nine-bags: nine bags in steep practice fit with the row, every slot 48 px", { tag: storyTags(row("odd-even")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(720_000);
  await walk.open("odd-even");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const nine = async () => /×\s*9(\D|$)/.test((await page.locator(".oe-problem").first().textContent().catch(() => "")) ?? "");
  // A bags round is one kept draw in five (`where` drops bags rounds with an even sock count), 9 bags one in eight
  // of those: one round in 40 (measured 0.025). 300 rounds miss it about once in 2000 runs; 150 missed once in 45.
  expect(await walk.seekRound({ steep: true, until: nine, rounds: 300 }), "a nine-bag round").toBe(true);
  expect(await pressOpen(walk, page.locator(".oe-controls [data-decision] button").first()), "a prediction").toBe(true);
  await expect(page.locator(".oe-bag")).toHaveCount(9);
  await page.waitForTimeout(800);
  await fits(walk, "nine bags");
  expect(undersized(await walk.boxes(".oe-bag, .pl-story .pl-actions button, .oe-controls button")), "slots and controls under 48 px").toEqual([]);
});
