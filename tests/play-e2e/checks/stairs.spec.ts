// Named checks of the story stairs (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as ST } from "../../../src/play/stories/stairs/text.ts";
import { expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { only, pressOpen, row } from "./helpers.ts";

const ST_SMALL = 1;
const ST_CLAIM = 2;

const builder = (page: Page) => page.locator(".pl-story .stairs-builder");
const guides = (page: Page) => builder(page).locator("[data-guide]").count();

/** Builds one route on the builder: 1 a hop, 2 a jump. */
async function build(page: Page, walk: Walk, route: readonly (1 | 2)[]): Promise<void> {
  for (const c of route) {
    const btn = builder(page).locator(`.pl-big[data-tone='${c === 1 ? "go" : "sun"}']`);
    expect(await pressOpen(walk, btn), `card ${c}`).toBe(true);
    await page.waitForTimeout(600);
  }
  await page.waitForTimeout(1500);
}

test("walk:stairs-merged-build: 9 dots; from the claim back to dot 2 shows 1 stair and an empty wall", { tag: storyTags(row("stairs")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("stairs");
  expect(await walk.stepCount(), "dots").toBe(9);
  await walk.goStep(ST_CLAIM);
  await walk.goStep(ST_SMALL);
  await expect(page.locator(".pl-story .stairs-treppe [role='img']")).toHaveAttribute("aria-label", ST.stairAria(1, 0).de);
  await expect(page.locator(".pl-story .stairs-walls .stairs-wall"), "one wall").toHaveCount(1);
  await expect(page.locator(".pl-story .stairs-walls .stairs-wall-list > *"), "no route on it").toHaveCount(0);
});

test("walk:stairs-claim-judge: two neutral verdicts after four routes; no card marked before her second duplicate", { tag: storyTags(row("stairs")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("stairs");
  await walk.goStep(ST_CLAIM);
  await expect(builder(page).locator(".pl-big").first()).toBeVisible({ timeout: 20_000 });
  expect(await guides(page), "no card marked at the start").toBe(0);
  const four: (1 | 2)[][] = [[1, 1, 1, 1], [1, 1, 2], [1, 2, 1], [2, 1, 1]];
  for (const r of four) {
    await build(page, walk, r);
    expect(await guides(page), `no card marked after ${r.join("")}`).toBe(0);
  }
  const verdicts = page.locator(".pl-story .stairs-judge [data-decision] button");
  await expect(verdicts, "two verdicts").toHaveCount(2, { timeout: 15_000 });
  expect([...(await walk.decisionNames())].sort(), "the verdicts").toEqual([ST.btnAgree.de, ST.btnSearch.de].sort());
  expect(new Set((await walk.decisionFills()).values()).size, "one tone").toBe(1);
  await build(page, walk, [1, 1, 1, 1]);
  expect(await guides(page), "no card marked after the first duplicate").toBe(0);
  await build(page, walk, [1, 1, 1, 1]);
  await expect.poll(() => guides(page), { timeout: 20_000, message: "a card marked after the second duplicate" }).toBeGreaterThan(0);
});
