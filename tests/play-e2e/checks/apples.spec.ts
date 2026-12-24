// Named checks of the story apples (R-S6), each with the story's tags so a story or package walk runs it.
import { KIT } from "../../../src/play/kit/text.ts";
import { T as APPLES } from "../../../src/play/stories/apples/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import { DEEP, runsOn, storyTags } from "../stories.ts";
import { row } from "./helpers.ts";

test("walk:apples-nochmal-mid-fill: Nochmal while the sacks fly leaves one round", { tag: storyTags(row("apples")) }, async ({ page, walk }, info) => {
  test.skip(!runsOn("flow", info.project.name, row("apples"), DEEP), "matrix");
  test.setTimeout(90_000);
  await walk.open("apples");
  await walk.goStep((await walk.stepCount()) - 1);
  await page.waitForTimeout(1200);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
  await page.waitForTimeout(3000);
  expect(await page.locator(".pl-story [data-decision]").count()).toBeLessThanOrEqual(1);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1, { timeout: 20_000 });
  await page.waitForTimeout(2000);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1);
  const after = (await walk.heard()).slice(from).map(lineOf);
  const first = after.indexOf(APPLES.pScene.de);
  expect(first, `the new round's first line in ${JSON.stringify(after)}`).toBeGreaterThanOrEqual(0);
  const later = after.slice(first + 1);
  expect(later.filter((l) => l === APPLES.pScene.de), "no old scene line again").toHaveLength(0);
  expect(later.filter((l) => l === APPLES.pQuestion.de), "one question").toHaveLength(1);
});
