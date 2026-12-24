// Named checks of the story make-ten (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { FREE, OPEN, expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, fits, helpRings, only, ringAgainst, row, toPractice } from "./helpers.ts";

const MT_OWN = 2;
const MT_EASIER = 3;
const MT_CLAIM = 4;

/** True when none of `sel` moves over 1.2 s (no wiggle). */
async function still(page: Page, sel: string): Promise<boolean> {
  const look = () => page.locator(sel).evaluateAll((els) => els.map((e) => getComputedStyle(e).transform).join("|"));
  const first = await look();
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(200);
    if ((await look()) !== first) return false;
  }
  return true;
}

test("walk:make-ten-no-pair-hand: no hand inside her heap decision, no lone wiggle on her side; in practice the hand rings the heap row", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("make-ten");
  await walk.goStep(MT_OWN);
  const own = page.locator(".pl-story .mt-panels [data-decision]");
  await expect(own, "her own heap row is a decision").toHaveCount(1, { timeout: 15_000 });
  await page.waitForTimeout(2000);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand in or on a decision").toBe(0);
  expect(await still(page, ".pl-story .mt-panels [data-decision] .mt-heap"), "no heap on her side wiggles").toBe(true);
  // Practice (review S4 code row 0): the heap row is a decision for the whole round; after one heap the hand rings the row.
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const prow = page.locator(".pl-story .mt-prow[data-decision]");
  await expect(prow, "the practice heap row is a decision").toHaveCount(1, { timeout: 15_000 });
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand in or on the row").toBe(0);
  await walk.press(page.locator(FREE).first());
  await page.waitForTimeout(300);
  await walk.press(page.locator(OPEN).first());
  await page.waitForTimeout(1500);
  const rings = await helpRings(page, walk);
  expect(rings.length, "a ring after help").toBeGreaterThan(0);
  const [first] = rings;
  if (!first) return;
  expect((await ringAgainst(page, first, ".pl-story .mt-prow")).is, `the hand rings the whole row ${JSON.stringify(rings)}`).toBe(true);
  expect(rings.length, "a ring, not a move from a heap").toBe(1);
});

test("walk:make-ten-judge-centred: the verdict row sits centred under the two bowls, easier and claim", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("make-ten");
  for (const step of [MT_EASIER, MT_CLAIM]) {
    await walk.goStep(step);
    const verdicts = page.locator(".pl-story .mt-judge [data-decision]");
    await expect(verdicts).toBeVisible({ timeout: 15_000 });
    const [v] = await boxesOf(page, ".pl-story .mt-judge [data-decision]");
    const bowls = await boxesOf(page, ".pl-story .mt-panels .mt-bowl");
    expect(bowls, `step ${step}: two bowls`).toHaveLength(2);
    if (!v || bowls.length !== 2) continue;
    const mid = bowls.reduce((a, b) => a + b.x + b.w / 2, 0) / 2;
    const centre = v.x + v.w / 2;
    expect(Math.abs(centre - mid), `step ${step}: verdict centre ${centre} against the bowls' midpoint ${mid}`).toBeLessThanOrEqual(24);
  }
});

test("walk:make-ten-steep-fit: a steep round of four heaps with a ten stick fits with no scroll", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("make-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const four = async () => (await page.locator(".pl-story .mt-prow .mt-heap").count()) === 4 && (await page.locator(".pl-story .mt-prow .mt-heap-col > svg").count()) > 0;
  expect(await walk.seekRound({ steep: true, until: four, rounds: 40 }), "four heaps with a ten stick").toBe(true);
  await page.waitForTimeout(1000);
  await fits(walk, "steep four heaps");
});
