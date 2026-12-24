// Named checks of the story square-neighbours (R-S6), each with the story's tags so a story or package walk runs it.
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { fits, only, row, toPractice } from "./helpers.ts";

test("walk:square-neighbours-wide-centre: normal practice reaches an 11 x 13 or 14 x 16 board within 12 rounds and it fits", { tag: storyTags(row("square-neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("square-neighbours");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const wide = async () =>
    (await page.locator(".pl-story .pl-math").allTextContents()).some((t) => /^(11 × 13|13 × 11|14 × 16|16 × 14)$/.test(t.replace(/\s+/g, " ").trim()));
  expect(await walk.seekRound({ steep: false, until: wide, rounds: 12 }), "a 12 or 15 centre").toBe(true);
  // The pointer leaves «Nochmal»: its hover scale (72 to 80 px) would overflow the action row by 4 px.
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1000);
  await fits(walk, "wide centre");
});
