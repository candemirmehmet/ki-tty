// Named checks of the story year (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { T as YEAR } from "../../../src/play/stories/year/text.ts";
import { FREE, OPEN, expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { undersized } from "../measure.ts";
import type { Box } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, fits, only, overlapPx, placeFirst, pressOpen, row, toPractice } from "./helpers.ts";

const YEAR_SHEETS = 3;
const yearStoneYears = (page: Page) => page.locator(".pl-story .year-stone-year").allTextContents();
const yearHop = (page: Page) => page.locator(".pl-story").getByRole("button", { name: YEAR.btnHop.de });

test("walk:year-leap-labels: steep leap round: after three hops only 2024 and the flag carry a year; after a miss the passed years return", { tag: storyTags(row("year")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("year");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const flagYear = async () => Number(((await page.locator(".pl-story .year-flag").first().textContent({ timeout: 500 }).catch(() => "")) ?? "").trim() || 0);
  // Three hops reach 2036, which must stay before the flag.
  expect(await walk.seekRound({ steep: true, until: async () => (await flagYear()) >= 2037, rounds: 80 }), "a leap round with the flag after 2036").toBe(true);
  const y = await flagYear();
  for (let h = 1; h <= 3; h++) {
    expect(await pressOpen(walk, yearHop(page)), `hop ${h}`).toBe(true);
    await page.waitForTimeout(1500);
  }
  expect(await yearStoneYears(page), "only 2024 on the stones").toEqual(["2024"]);
  await expect(page.locator(".pl-story .year-flag").first(), "the flag keeps its year").toHaveText(String(y));
  for (let h = 0; h < 12 && (await page.locator(".pl-story .pl-choices").count()) === 0; h++) {
    await pressOpen(walk, yearHop(page), 10_000);
    await page.waitForTimeout(1500);
  }
  const leap = y + (4 - (y % 4));
  const names = await walk.decisionNames();
  const wrong = names.findIndex((n) => n.trim() !== String(leap));
  expect(wrong, `a wrong year among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
  expect(await pressOpen(walk, page.locator(".pl-story .pl-choices .pl-choice").nth(wrong)), "a miss").toBe(true);
  await expect.poll(() => yearStoneYears(page), { timeout: 8000 }).toContain("2028");
  expect((await yearStoneYears(page)).length, "the passed years are back").toBeGreaterThan(3);
});

/** The sheets step up to its judge phase: open the glowing month, lay its last day on the ring, three times. */
async function yearSheets(page: Page, walk: Walk): Promise<boolean> {
  const judge = page.locator(".pl-story .year-judge [data-decision]");
  for (let m = 0; m < 40; m++) {
    if ((await judge.count()) > 0) return true;
    const free = page.locator(FREE);
    const live = page.locator(".pl-story .year-board button[data-guide]:not([aria-disabled='true'])");
    if ((await free.count()) > 0 && (await page.locator(OPEN).count()) > 0) await placeFirst(page, walk);
    else if ((await live.count()) > 0) await walk.press(live.first());
    await page.waitForTimeout(1200);
  }
  return (await judge.count()) > 0;
}

test("walk:year-sheets-judge: two neutral verdicts in one column beside the ring, no overlap, DE and TR", { tag: storyTags(row("year")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(240_000);
  await walk.open("year");
  await walk.goStep(YEAR_SHEETS);
  expect(await yearSheets(page, walk), "the judge phase").toBe(true);
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    await page.waitForTimeout(500);
    const bs = await boxesOf(page, ".pl-story .year-judge [data-decision] button");
    expect(bs, `${lang}: two verdicts`).toHaveLength(2);
    const [a, b] = bs as [Box, Box];
    expect(Math.abs(a.x - b.x) <= 2 && Math.abs(a.y - b.y) > 2, `${lang}: one column ${JSON.stringify(bs)}`).toBe(true);
    expect(overlapPx(a, b), `${lang}: the verdicts overlap`).toBe(false);
    const [ring] = await boxesOf(page, ".pl-story .year-board > .year-abs");
    if (ring) for (const x of bs) expect(overlapPx(x, ring), `${lang}: a verdict over the ring ${JSON.stringify({ x, ring })}`).toBe(false);
    const [board] = await boxesOf(page, ".pl-story .year-board");
    if (board) for (const x of bs) expect(x.x + x.w <= board.x + board.w + 1 && x.y + x.h <= board.y + board.h + 1, `${lang}: inside the board`).toBe(true);
    expect(undersized(await walk.boxes(".pl-story .year-judge button")), `${lang}: under 48 px`).toEqual([]);
    await fits(walk, `sheets judge ${lang}`);
    const fills = new Set((await walk.decisionFills()).values());
    expect(fills.size, `${lang}: one tone`).toBe(1);
  }
});
