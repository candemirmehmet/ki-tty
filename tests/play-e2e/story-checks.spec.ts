// Named checks of one story (R-S6), each with its story's tags so a story or package walk runs it.
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { T as FLOAT } from "../../src/play/stories/float-sink/text.ts";
import { expect, lineOf, test } from "./fixtures.ts";
import { DEEP, STORIES, runsOn, storyTags } from "./stories.ts";
import type { StoryWalk } from "./stories.ts";

function row(id: string): StoryWalk {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`walk: no row for ${id}`);
  return s;
}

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

test("walk:float-sink-flood-leave: the next step right after why card c hears no flood line", { tag: storyTags(row("float-sink")) }, async ({ page, walk }, info) => {
  test.skip(!runsOn("flow", info.project.name, row("float-sink"), DEEP), "matrix");
  test.setTimeout(90_000);
  await walk.open("float-sink");
  const n = await walk.stepCount();
  let why = -1;
  for (let i = 0; i < n && why < 0; i++) {
    await walk.goStep(i);
    if (await page.locator(".pl-why-card", { hasText: FLOAT.whyC.de }).waitFor({ timeout: 4000 }).then(() => true, () => false)) why = i;
  }
  expect(why, "the why step").toBeGreaterThanOrEqual(0);
  const card = page.locator(".pl-why-card", { hasText: FLOAT.whyC.de });
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
  await walk.press(card);
  await page.waitForTimeout(400);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-step-dot").nth(why + 1));
  await page.waitForTimeout(1000);
  await expect(page.locator(".pl-why-card")).toHaveCount(0);
  await page.waitForTimeout(9000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after, "no flood line on the new step").not.toContain(FLOAT.floodSinks.de);
});
