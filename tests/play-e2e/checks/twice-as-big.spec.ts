// Named checks of the story twice-as-big (R-S6), each with the story's tags so a story or package walk runs it.
import { expect, test } from "../fixtures.ts";
import { ringMarksOneOption } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRing, only, ringAgainst, row } from "./helpers.ts";

test("walk:twice-pizza-ring: on the pizza step the hand rings the decision with both deal buttons, never one", { tag: storyTags(row("twice-as-big")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("twice-as-big");
  await walk.goStep(6);
  const decision = page.locator(".pl-story .pl-actions [data-decision]");
  await expect(decision.locator("button")).toHaveCount(2, { timeout: 15_000 });
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .pl-actions [data-decision]")).is, `ring ${JSON.stringify(ring)} round the decision`).toBe(true);
  expect(ringMarksOneOption(ring, await boxesOf(page, ".pl-story .pl-actions [data-decision] button")), "never one button").toBe(false);
});
