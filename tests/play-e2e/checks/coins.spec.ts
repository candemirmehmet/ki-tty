// Named checks of the story coins (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as COINS, money as coinMoney } from "../../../src/play/stories/coins/text.ts";
import { OPEN, expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { actionsButton, only, pressOpen, row } from "./helpers.ts";

const COINS_PAY = 1;
const COINS_KATZEN = 3;
const COINS_DECIDE = 5;
const coinsTray = (page: Page) => page.locator(".pl-story .coins-box[data-variant='tray']");
const oneCoin = (page: Page, lang: "de" | "tr") => page.locator(`.pl-story .pl-piece[aria-label="${COINS.piece(1, "home", "fr")[lang]}"]:not([aria-disabled='true'])`);

/** Pay: one-coins from the dish into the purse, one at a time, until `stop()` or `moves` are used. */
async function coinsPay(page: Page, walk: Walk, stop: () => Promise<boolean>, moves = 12): Promise<boolean> {
  for (let m = 0; m < moves; m++) {
    if (await stop()) return true;
    await expect(oneCoin(page, "de").first(), "a one-coin in the dish").toBeVisible({ timeout: 20_000 });
    await walk.press(oneCoin(page, "de").first());
    await page.waitForTimeout(300);
    await walk.press(page.locator(OPEN).first());
    await page.waitForTimeout(900);
  }
  return stop();
}

test("walk:coins-merged-phases: 9 dots; pay goes on to the swap on the same dot; back on the dot it starts at pay", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("coins");
  expect(await walk.stepCount(), "9 dots").toBe(9);
  await walk.goStep(COINS_PAY);
  expect(await coinsPay(page, walk, async () => (await coinsTray(page).count()) > 0), "8 Franken paid: the swap phase").toBe(true);
  expect(await walk.currentStep(), "the swap keeps the dot").toBe(COINS_PAY);
  await walk.goStep(COINS_PAY + 1);
  await walk.goStep(COINS_PAY);
  await expect(coinsTray(page), "back on the dot: the pay phase, no tray").toHaveCount(0, { timeout: 8000 });
  await expect(oneCoin(page, "de").first(), "the dish again").toBeVisible({ timeout: 10_000 });
});

test("walk:coins-lang-mid-pay: DE to TR mid-pay shows Turkish money, the same price and her coins; the katzen verdict keeps its order", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("coins");
  await walk.goStep(COINS_PAY);
  let moves = 0;
  expect(await coinsPay(page, walk, async () => moves++ >= 2), "two coins paid").toBe(true);
  const tag = page.locator(".pl-story .coins-tag").first();
  await expect(tag).toHaveText(COINS.tag(coinMoney(8)).de);
  const inPurse = page.locator(".pl-story .coins-box[data-variant='purse'] .coins-still");
  await expect(inPurse, "two coins in her purse").toHaveCount(2);
  await walk.setLang("tr");
  await expect(tag, "the same price in lira").toHaveText(COINS.tag(coinMoney(8)).tr);
  await expect(inPurse, "the switch keeps her two coins (B2)").toHaveCount(2);
  await expect(oneCoin(page, "tr").first(), "Turkish coins in the dish").toBeVisible({ timeout: 10_000 });
  await walk.setLang("de");
  await walk.goStep(COINS_KATZEN);
  expect(await pressOpen(walk, actionsButton(page, COINS.payBtn.de)), "«Bezahl, KI-tty!»").toBe(true);
  await expect(page.locator(".pl-story [data-decision]").first()).toBeVisible({ timeout: 30_000 });
  const idOf = (n: string) => (n.includes(COINS.yesLightest.de) || n.includes(COINS.yesLightest.tr) ? "yes" : n.includes(COINS.noLighter.de) || n.includes(COINS.noLighter.tr) ? "no" : n);
  const de = (await walk.decisionNames()).map(idOf);
  await walk.setLang("tr");
  const tr = (await walk.decisionNames()).map(idOf);
  expect(tr, `the order after the switch (DE ${JSON.stringify(de)})`).toEqual(de);
});

test("walk:coins-merged-double-tap: a double tap on «Nein, nur manchmal» opens the WHY once, no line twice, the same dot", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("coins");
  await walk.goStep(COINS_DECIDE);
  const sometimes = page.locator(".pl-story [data-decision]").getByRole("button", { name: COINS.onlySometimes.de });
  await expect(sometimes).toBeVisible({ timeout: 15_000 });
  await expect(sometimes).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
  const from = (await walk.heard()).length;
  // While KI-tty still says the question (the step's line).
  await sometimes.dblclick();
  await page.waitForTimeout(8000);
  expect(await walk.currentStep(), "the same dot").toBe(COINS_DECIDE);
  await expect(page.locator(".pl-story .pl-why[data-decision]"), "one WHY").toHaveCount(1);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after.filter((l, i) => after.indexOf(l) !== i), `lines said twice in ${JSON.stringify(after)}`).toEqual([]);
});
