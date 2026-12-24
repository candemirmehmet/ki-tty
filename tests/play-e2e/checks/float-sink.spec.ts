// Named checks of the story float-sink (R-S6), each with the story's tags so a story or package walk runs it.
import { T as FLOAT } from "../../../src/play/stories/float-sink/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import { DEEP, runsOn, storyTags } from "../stories.ts";
import { row } from "./helpers.ts";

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
