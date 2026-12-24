// Named checks of the story fractions (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T as FR } from "../../../src/play/stories/fractions/text.ts";
import { expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRing, helpRings, only, ringAgainst, row, toPractice } from "./helpers.ts";

const frEqual = (page: Page) => page.locator(".pl-story .fr-bardec[data-decision]");

test("walk:fractions-equal-no-hand: in a steep equal round help puts no hand inside a decision and the ring holds the bottom strip", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("fractions");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  expect(await walk.seekRound({ steep: true, until: async () => (await frEqual(page).count()) === 1, rounds: 20 }), "a steep equal round").toBe(true);
  await page.waitForTimeout(1500);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand inside a decision").toBe(0);
  const ring = await helpRing(page, walk);
  const [strip] = await boxesOf(page, ".pl-story .fr-bardec[data-decision]");
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring || !strip) return;
  const t = 3;
  const holds = ring.x <= strip.x + t && ring.y <= strip.y + t && ring.x + ring.w >= strip.x + strip.w - t && ring.y + ring.h >= strip.y + strip.h - t;
  expect(holds, `ring ${JSON.stringify(ring)} holds the strip ${JSON.stringify(strip)}`).toBe(true);
});

test("walk:fractions-verdict-holds: after a wrong verdict the three buttons keep their order and one fill", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("fractions");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const verdicts = page.locator(".pl-story .fr-controls [data-decision] button");
  let checked = false;
  for (let round = 0; round < 8 && !checked; round++) {
    // Normal rounds compare: she fills both strips by the tapped segment, then the verdict comes.
    for (let i = 0; i < 24 && (await verdicts.count()) < 3; i++) {
      const tap = page.locator(".pl-story .fr-bar [data-guide='tap']").first();
      if (await tap.count()) await walk.press(tap);
      await page.waitForTimeout(700);
    }
    expect(await verdicts.count(), `round ${round}: three verdicts`).toBe(3);
    const names = await walk.decisionNames();
    await walk.press(verdicts.nth(round % 3));
    await page.waitForTimeout(2000);
    if ((await verdicts.count()) === 3) {
      expect(await walk.decisionNames(), "the order holds after a wrong verdict").toEqual(names);
      const fills = new Set((await walk.decisionFills()).values());
      expect(fills.size, `one fill ${JSON.stringify([...fills])}`).toBe(1);
      checked = true;
    } else {
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
  }
  expect(checked, "a wrong verdict in 8 rounds").toBe(true);
});

test("walk:fractions-juice-help-rings: at three quarters help rings «Genug» whole and shows no fourth pour", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("fractions");
  // Step 7 is the examples step (Story.tsx STEPS); the first example is the chocolate bar.
  await walk.goStep(7);
  const third = page.locator(".pl-story").getByRole("button", { name: FR.ex.choco.pickThird.de, exact: true }).filter({ visible: true }).first();
  for (let i = 0; i < 20 && !(await third.isVisible()); i++) {
    const bar = page.locator(".pl-story .fr-tap:not(:disabled)").first();
    if (await bar.count()) await walk.press(bar);
    await page.waitForTimeout(1500);
  }
  await walk.press(third);
  const more = page.locator(".pl-story").getByRole("button", { name: FR.moreBtn.de });
  await expect(more).toBeVisible({ timeout: 20_000 });
  await walk.press(more);
  const glasses = page.locator(".pl-story .fr-glasses .pl-piece");
  await expect(glasses).toHaveCount(4, { timeout: 15_000 });
  for (let i = 0; i < 10 && (await glasses.count()) > 1; i++) {
    // With the jug the one open spot, a click on a glass pours it; the first glass wiggles for ever.
    await glasses.first().click({ force: true });
    await page.waitForTimeout(1500);
  }
  expect(await glasses.count(), "three glasses poured").toBe(1);
  await page.waitForTimeout(1500);
  const rings = await helpRings(page, walk);
  expect(rings.length, `one ring ${JSON.stringify(rings)}`).toBe(1);
  const [ring] = rings;
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .fr-enough")).is, `the ring is round «Genug» ${JSON.stringify(ring)}`).toBe(true);
});
