// Named checks of the story rows (R-S6), each with the story's tags so a story or package walk runs it.
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { only, row, toPractice } from "./helpers.ts";

test("walk:rows-known-card: a practice round shows the known card and the asked one with ? before she decides", { tag: storyTags(row("rows")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("rows");
  await toPractice(walk);
  const cards = page.locator(".pl-story .rw-cards .pl-math");
  await expect(cards).toHaveCount(2, { timeout: 15_000 });
  await expect(page.locator(".pl-story [data-decision]").first(), "the prediction waits beside the cards").toBeVisible();
  const [known = "", asked = ""] = (await cards.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
  const k = /^(\d+) × (\d+) = (\d+)$/.exec(known);
  const a = /^(\d+) × (\d+) = \?$/.exec(asked);
  expect(k, `known card "${known}"`).not.toBeNull();
  expect(a, `asked card "${asked}"`).not.toBeNull();
  if (!k || !a) return;
  expect([a[1], a[2]], "the asked card turns the known one").toEqual([k[2], k[1]]);
  expect(Number(k[3])).toBe(Number(k[1]) * Number(k[2]));
});
