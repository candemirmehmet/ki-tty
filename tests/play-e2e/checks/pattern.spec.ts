// Named checks of the story pattern (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, fits, only, placeOf, placeFirst, row, toPractice } from "./helpers.ts";

const PA_PREDICT = 3;

test("walk:pattern-guess-place: the guess has 2 options with 16 from 14 and 18, and 16's place moves over mounts", { tag: storyTags(row("pattern")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  const places = new Set<number>();
  // The options are drawn once per mount of the story, so each visit opens the story afresh.
  for (let v = 0; v < 14 && places.size < 2; v++) {
    // A hash change alone keeps the mounted story: a blank page first makes the next open a fresh load.
    await page.goto("about:blank");
    await walk.open("pattern");
    await walk.goStep(PA_PREDICT);
    const { at, names } = await placeOf(walk, /^16$/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 16 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    for (const n of names) expect(["14", "16", "18"], `visit ${v + 1}: ${n} is 16 or a named slip`).toContain(n);
    places.add(at);
  }
  expect([...places].sort(), "16 on both places").toEqual([0, 1]);
});

/** Builds figure 3 of a practice round, block by block, until the option row shows; false when it never comes. */
async function paToOptions(page: Page, walk: Walk): Promise<boolean> {
  const options = page.locator(".pl-story .pa-options .pl-choice");
  for (let i = 0; i < 16 && (await options.count()) === 0; i++) {
    await placeFirst(page, walk);
    await page.waitForTimeout(500);
  }
  return options
    .first()
    .waitFor({ timeout: 8000 })
    .then(() => true, () => false);
}

test("walk:pattern-practice-row: the options sit in the scene under the figures, none in the action row, and fit, normal and steep, DE and TR", { tag: storyTags(row("pattern")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("pattern");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  for (const band of ["normal", "steep"] as const) {
    if (band === "steep") {
      await walk.press(page.locator(".pl-practice .pl-steep"));
      await page.waitForTimeout(1500);
    }
    expect(await paToOptions(page, walk), `${band}: the option row`).toBe(true);
    for (const lang of ["de", "tr"] as const) {
      await walk.setLang(lang);
      await page.waitForTimeout(500);
      const where = `${band} ${lang}`;
      expect(await page.locator(".pl-story .pl-actions .pl-choice").count(), `${where}: no option in the action row`).toBe(0);
      expect(await page.locator(".pl-story .pl-scene .pa-options .pl-choice").count(), `${where}: three options in the scene`).toBe(3);
      const [figs] = await boxesOf(page, ".pl-story .pa-row-bottom");
      const [opts] = await boxesOf(page, ".pl-story .pa-options");
      if (figs && opts) expect(opts.y >= figs.y + figs.h - 1, `${where}: the options under the figures ${JSON.stringify({ figs, opts })}`).toBe(true);
      const [story] = await boxesOf(page, ".pl-story");
      const parts = await boxesOf(page, ".pl-story .pa-fig, .pl-story .pa-options .pl-choice");
      if (story)
        for (const p of parts)
          expect(p.x >= story.x - 1 && p.y >= story.y - 1 && p.x + p.w <= story.x + story.w + 1 && p.y + p.h <= story.y + story.h + 1, `${where}: ${JSON.stringify(p)} inside the story ${JSON.stringify(story)}`).toBe(true);
      await fits(walk, where);
    }
    await walk.setLang("de");
    await page.waitForTimeout(500);
  }
});

test("walk:pattern-growing-round: normal practice shows a stairs or pond round within 12 rounds", { tag: storyTags(row("pattern")) }, async ({}, info) => {
  only(info, "chrome");
  // Verdict B of the script (scripts/pattern.md): practice keeps constant towers; growing rounds wait for X07.
  test.skip(true, "verdict B: no growing practice rounds are built (X07)");
});
