// Named checks of the story clock-duration (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as DUR } from "../../../src/play/stories/clock-duration/text.ts";
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { keysTo, knobAt, knobOf, only, placeOf, pressOpen, row, toPractice } from "./helpers.ts";

/** One key on the knob once it is open, then a settle. */
async function knobKey(page: Page, key: string): Promise<void> {
  await expect(knobOf(page)).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await knobOf(page).focus();
  await page.keyboard.press(key);
  await page.waitForTimeout(800);
}

const DUR_SPLIT = 3;

test("walk:clock-duration-ask1-chip: steep ask 1: blank between landings, «zu weit» past the end, «fertig» back on it", { tag: storyTags(row("clock-duration")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-duration");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const left = page.locator(".pl-story .cd-chip-left");
  // An ask 1 round (the chip shows) whose rest piece is at least 10 minutes, so the hand can stop inside it.
  const endOf = async () => Number(await knobOf(page).getAttribute("aria-valuemax")) - 55;
  const ask1 = async () => (await left.count()) > 0 && (await knobOf(page).count()) > 0 && (await endOf()) % 60 >= 10;
  expect(await walk.seekRound({ steep: true, until: ask1, rounds: 60 }), "a steep ask 1 round").toBe(true);
  const e = await endOf();
  const last = e - (e % 60);
  expect(await keysTo(page, last, 80), "the hand on the last full hour").toBe(last);
  await expect(left, "on the landing: what is left").toHaveText(DUR.chipLeft(e - last).de, { timeout: 8000 });
  await knobKey(page, "ArrowRight");
  await expect(left, "partway into the rest piece: blank").toHaveAttribute("data-blank", "true");
  expect((await left.textContent()) ?? "", "no time while blank").not.toMatch(/\d/);
  // Past the end in one move: arrows up to 25 minutes short, then PageUp (25 minutes), never stopping on the end.
  for (let t = 0; t < 12 && (await knobAt(page)) + 25 <= e; t++) await knobKey(page, "ArrowRight");
  await knobKey(page, "PageUp");
  expect(await knobAt(page), "past the end").toBeGreaterThan(e);
  await expect(left, "past the end: zu weit").toHaveAttribute("data-over", "true");
  await expect(left).toHaveText(/zu weit/);
  expect(await keysTo(page, e), "back on the end").toBe(e);
  await expect(left, "on the end: fertig").toHaveAttribute("data-done", "true", { timeout: 8000 });
  await expect(left).toHaveText(DUR.chipDone.de);
  await expect.poll(() => page.locator(".pl-story .pl-choices .pl-choice").count(), { timeout: 15_000 }).toBe(3);
});

test("walk:clock-duration-sum-place: the split's sum has 2 options with 95, and 95's place moves over visits", { tag: storyTags(row("clock-duration")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(600_000);
  await walk.open("clock-duration");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(DUR_SPLIT - 1);
    await walk.goStep(DUR_SPLIT);
    // Find the full hour (the 12), then 14:40 to 15:00, one round to 16:00 and on to 16:15, all by keys.
    expect(await pressOpen(walk, page.locator(`.pl-story .pl-clock-num[aria-label="${DUR.ariaNumberAnswer(12).de}"]`)), "the 12").toBe(true);
    for (const to of [900, 960, 975]) {
      await expect.poll(() => knobOf(page).count(), { timeout: 15_000 }).toBeGreaterThan(0);
      expect(await keysTo(page, to, 30), `the hand to ${to}`).toBe(to);
      await page.waitForTimeout(1200);
    }
    // 95 minutes said as 1 hour and 35 minutes.
    const { at, names } = await placeOf(walk, /35/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 95 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "95 on both places").toEqual([0, 1]);
});
