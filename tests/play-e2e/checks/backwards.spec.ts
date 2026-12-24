// Named checks of the story backwards (R-S6), each with the story's tags so a story or package walk runs it.
import { SETS, T as BW } from "../../../src/play/stories/backwards/text.ts";
import { expect, test } from "../fixtures.ts";
import { hasOrderVariation } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, only, pressOpen, row } from "./helpers.ts";

// Story.tsx STEPS: intro, guess, walk, claim, why, walk2, idea, examples, practice.
const CLAIM = 3;
const WHY = 4;
const EXAMPLES = 7;

test("walk:backwards-morning-first: dot 8 opens on the school morning; «Noch ein Beispiel ▶» opens Mama's purse in the same dot", { tag: storyTags(row("backwards")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("backwards");
  await walk.goStep(EXAMPLES);
  await expect(page.locator(".pl-story .bw-time"), "the school morning").toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".pl-story .bw-set"), "no chain yet").toHaveCount(0);
  // The morning: a get-up time, the clock card back over the four tiles, then «Vorwärts prüfen».
  await walk.press(page.locator(".pl-story .pl-choices button").first());
  await page.waitForTimeout(800);
  const clock = page.locator(".pl-story .bw-clock");
  for (let t = 0; t < 4; t++) {
    expect(await pressOpen(walk, clock), `the clock card, tile ${4 - t}`).toBe(true);
    await page.waitForTimeout(900);
  }
  expect(await pressOpen(walk, actionsButton(page, BW.checkBtn.de)), "«Vorwärts prüfen»").toBe(true);
  const more = page.locator(".pl-story .pl-actions").getByRole("button", { name: BW.exMore.de });
  await expect(more).toBeVisible({ timeout: 20_000 });
  expect(await pressOpen(walk, more), "«Noch ein Beispiel ▶»").toBe(true);
  await page.waitForTimeout(1200);
  expect(await walk.currentStep(), "the same dot").toBe(EXAMPLES);
  await expect(page.locator(".pl-story .bw-set"), "the purse").toHaveText(SETS[1].name.de, { timeout: 10_000 });
  await expect(page.locator(".pl-story .bw-time"), "the morning gone").toHaveCount(0);
});

test("walk:backwards-claim-order: dot 4 shows both orders of the claim verdict over visits, in one fill", { tag: storyTags(row("backwards")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("backwards");
  const orders: string[][] = [];
  for (let v = 0; v < 20 && !hasOrderVariation(orders); v++) {
    if (v > 0) await walk.goStep(WHY);
    await walk.goStep(CLAIM);
    const names = await walk.decisionNames();
    expect([...names].sort(), `visit ${v + 1}`).toEqual([BW.claimNo.de, BW.claimYes.de].sort());
    const fills = new Set((await walk.decisionFills()).values());
    expect(fills.size, `one fill ${JSON.stringify([...fills])}`).toBe(1);
    orders.push(names);
  }
  expect(hasOrderVariation(orders), `orders seen: ${orders.map((o) => o.join(" | ")).join(" ; ")}`).toBe(true);
  expect(page.url()).toContain("backwards");
});
