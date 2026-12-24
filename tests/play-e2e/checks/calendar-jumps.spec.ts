// Named checks of the story calendar-jumps (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T as CJ } from "../../../src/play/stories/calendar-jumps/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { helpRing, only, pressOpen, ringAgainst, row, toPractice } from "./helpers.ts";

const cjSplit = (page: Page) => page.locator(".pl-story .cj-buttons[data-decision]");
const cjLeft = async (page: Page): Promise<number> => {
  const [filled = 0, total = 0] = ((await page.locator(".pl-story .cj-beads").first().getAttribute("aria-label")) ?? "").split("/").map((x) => Number(x.trim()));
  return total - filled;
};

test("walk:calendar-jumps-split-no-hand: no hand inside the split buttons; after noWeek one help rings the whole decision", { tag: storyTags(row("calendar-jumps")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("calendar-jumps");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const split = cjSplit(page);
  let refused = false;
  for (let r = 0; r < 8 && !refused; r++) {
    await expect(split, "the split buttons").toBeVisible({ timeout: 20_000 });
    expect(await split.locator("[data-guide]").count(), "no hand inside the decision").toBe(0);
    expect(await split.getAttribute("data-guide"), "no hand on the decision").toBeNull();
    for (let m = 0; m < 8 && (await split.count()) > 0 && (await cjLeft(page)) >= 7; m++) {
      await walk.press(split.getByRole("button", { name: CJ.btnWeek.de }));
      await page.waitForTimeout(900);
    }
    if ((await split.count()) > 0 && (await cjLeft(page)) > 0) {
      const from = (await walk.heard()).length;
      await walk.press(split.getByRole("button", { name: CJ.btnWeek.de }));
      await expect.poll(async () => (await walk.heard()).slice(from).map(lineOf).includes(CJ.noWeek.de), { timeout: 10_000 }).toBe(true);
      refused = true;
    } else {
      // A multiple of 7: no beads left over, so a fresh round.
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
  }
  expect(refused, "a «Woche» with fewer than 7 beads left").toBe(true);
  await page.waitForTimeout(1500);
  expect(await split.locator("[data-guide]").count(), "still no hand inside").toBe(0);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .cj-buttons[data-decision]")).is, `ring ${JSON.stringify(ring)} round the whole decision`).toBe(true);
});

/** A steep round played to its date question: fill the beads, tap the weekdays in turn; the place of the right date, or -1. */
async function cjRoundDatePlace(page: Page, walk: Walk): Promise<number> {
  const split = cjSplit(page);
  await expect(split).toBeVisible({ timeout: 20_000 });
  for (let m = 0; m < 16 && (await split.count()) > 0; m++) {
    const left = await cjLeft(page);
    await walk.press(split.getByRole("button", { name: left >= 7 ? CJ.btnWeek.de : CJ.btnDay.de }));
    await page.waitForTimeout(900);
  }
  const choices = page.locator(".pl-story .pl-choices");
  const taps = page.locator(".pl-story .pl-dial-tap");
  await expect.poll(() => taps.count(), { timeout: 20_000 }).toBeGreaterThanOrEqual(7);
  for (let i = 0; i < 7; i++) {
    if ((await choices.count()) > 0) break;
    if (!(await pressOpen(walk, taps.nth(i), 15_000))) break;
    await page.waitForTimeout(1500);
  }
  if (!(await choices.first().waitFor({ timeout: 40_000 }).then(() => true, () => false))) return -1;
  const opts = page.locator(".pl-story .pl-choices .pl-choice");
  const n = await opts.count();
  for (let i = 0; i < n; i++) {
    if (!(await pressOpen(walk, opts.nth(i), 15_000))) return -1;
    await page.waitForTimeout(1500);
    if ((await choices.count()) === 0) return i;
  }
  return -1;
}

test("walk:calendar-jumps-date-place: in steep rounds the right date sits in more than one place", { tag: storyTags(row("calendar-jumps")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(600_000);
  await walk.open("calendar-jumps");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  await walk.seekRound({ steep: true, until: async () => true, rounds: 0 });
  const places: number[] = [];
  for (let r = 0; r < 8 && new Set(places).size < 2; r++) {
    if (r > 0) {
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
    const at = await cjRoundDatePlace(page, walk);
    expect(at, `round ${r + 1}: a date question answered`).toBeGreaterThanOrEqual(0);
    places.push(at);
  }
  expect(new Set(places).size, `places ${JSON.stringify(places)}`).toBeGreaterThanOrEqual(2);
});
