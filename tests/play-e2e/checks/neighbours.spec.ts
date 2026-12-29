// Named checks of the story neighbours (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T as NB } from "../../../src/play/stories/neighbours/text.ts";
import { FREE, OPEN, expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { ringMarksOneOption } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRing, only, ringAgainst, row } from "./helpers.ts";

const NB_WORKED = 2;
const nbSum = (page: Page) => page.locator(".nb-written").first().getAttribute("aria-label");

/** Plays the written sum on screen move by move (bring, bundle, carry, borrow, open, pay, the digit) until `stop()`. */
async function nbSolve(page: Page, walk: Walk, stop: () => Promise<boolean>, moves = 80): Promise<boolean> {
  for (let m = 0; m < moves; m++) {
    if (await stop()) return true;
    const pad = page.locator(".nb-pad button");
    const act = page.locator(".nb-act:not([aria-disabled='true'])");
    if ((await pad.count()) > 0) {
      if ((await pad.first().getAttribute("aria-disabled")) !== "true") {
        const d = Number(((await page.locator(".nb-house[data-cur='true'] .nb-digit").first().textContent()) ?? "").trim());
        await walk.press(pad.nth(d));
      }
    } else if ((await act.count()) > 0) await walk.press(act.first());
    else if ((await page.locator(FREE).count()) > 0 && (await page.locator(OPEN).count()) > 0) {
      await walk.press(page.locator(FREE).first());
      await page.waitForTimeout(300);
      // With exactly one open spot the press on the piece places it at once (drag.tsx `activate`).
      if ((await page.locator(OPEN).count()) > 0) await walk.press(page.locator(OPEN).first());
    }
    await page.waitForTimeout(900);
  }
  return stop();
}

test("walk:neighbours-nine-dots: 9 dots with kinds; «Weiter» after 123 + 89 shows 1234 - 534 on the same dot", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("neighbours");
  expect(await walk.stepCount()).toBe(9);
  const kinds = await page.locator(".pl-step-dot").evaluateAll((els) => els.map((e) => e.getAttribute("data-kind")));
  expect(kinds.filter((k) => !k), `kinds ${JSON.stringify(kinds)}`).toEqual([]);
  await walk.goStep(1);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(123, 89, "+").de);
  const next = page.locator(".nb-row").getByRole("button", { name: KIT.next.de });
  expect(await nbSolve(page, walk, async () => (await next.count()) > 0), "123 + 89 done").toBe(true);
  await walk.press(next.first());
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(1234, 534, "−").de);
  expect(await walk.currentStep(), "the dot stays").toBe(NB_WORKED);
});

test("walk:neighbours-worked-fresh: back and next during KI-tty's borrow show opens 123 + 89 from its start", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("neighbours");
  // Back from the claim, dot 3 opens 1234 - 534 (worked.ts workedEntry).
  await walk.goStep(3);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(1234, 534, "−").de);
  const showing = async () => (await walk.heard()).map(lineOf).some((l) => l.includes(NB.watch.de));
  expect(await nbSolve(page, walk, showing), "KI-tty starts her borrow show").toBe(true);
  const from = (await walk.heard()).length;
  await walk.goStep(NB_WORKED - 1);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(123, 89, "+").de);
  await page.waitForTimeout(8000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after.filter((l) => l.includes(NB.demoBorrow.de)), `lines after the jump ${JSON.stringify(after)}`).toEqual([]);
});

test("walk:neighbours-digit-hand: in a digit phase the hand rings a house or the whole pad, never one digit", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("neighbours");
  await walk.goStep(1);
  await walk.goStep(NB_WORKED);
  const pad = page.locator(".nb-pad button");
  const padOpen = async () => (await pad.count()) > 0 && (await pad.first().getAttribute("aria-disabled")) !== "true";
  expect(await nbSolve(page, walk, padOpen), "a digit phase").toBe(true);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  const house = await ringAgainst(page, ring, ".nb-house");
  const whole = await ringAgainst(page, ring, ".nb-pad-wrap");
  expect(house.in || whole.is, `ring ${JSON.stringify(ring)} on a house or the pad`).toBe(true);
  expect(ringMarksOneOption(ring, await boxesOf(page, ".nb-pad button")), "never one digit").toBe(false);
});
