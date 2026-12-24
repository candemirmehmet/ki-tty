// Named checks of the story halves (R-S6), each with the story's tags so a story or package walk runs it.
import { T as HALVES } from "../../../src/play/stories/halves/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Box } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, fits, helpRings, only, overlapPx, ringAgainst, row, sameBox, toPractice } from "./helpers.ts";

test("walk:halves-no-middle-ring: in the game the hand goes from the fence to the first gap, never to the middle one", { tag: storyTags(row("halves")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("halves");
  await walk.goStep(2);
  // The game opens with «Zeig es mir» (T.fenceIntro), so the hand rightly taps it first. Her turn starts once
  // KI-tty's first cut is done: T.nowYou, the fence back in its box, the gaps of the kept half on the row.
  const from0 = (await walk.heard()).length;
  const showBtn = page.locator(".pl-story .pl-actions").getByRole("button", { name: new RegExp(`^${HALVES.showBtn.de}`) });
  await expect(showBtn.first()).toBeVisible({ timeout: 15_000 });
  await walk.press(showBtn.first());
  await expect
    .poll(async () => (await walk.heard()).slice(from0).map(lineOf).includes(HALVES.nowYou.de), { timeout: 90_000, message: "KI-tty's demo ends with T.nowYou" })
    .toBe(true);
  await expect(page.locator(".hv-fencebox .pl-piece")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".hv-gap").first()).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1000);
  const rings = await helpRings(page, walk);
  expect(rings, "from and to").toHaveLength(2);
  const [from, to] = rings as [Box, Box];
  expect((await ringAgainst(page, from, ".hv-fencebox")).in, "the hand starts on the fence").toBe(true);
  const gaps = await boxesOf(page, ".hv-gap");
  const [first] = gaps;
  expect(first && sameBox(to, first), `to ${JSON.stringify(to)} is the first gap ${JSON.stringify(first)}`).toBe(true);
  // After the demo the gap between 8 and 9 is gone; the middle of the kept half is the gap to keep clear.
  const mid = gaps[Math.floor(gaps.length / 2)];
  if (mid && mid !== first) expect(sameBox(to, mid), `never the middle gap ${JSON.stringify(mid)}`).toBe(false);
  const middle = await boxesOf(page, `.hv-gap[aria-label="${HALVES.gap(8, 9).de}"]`);
  for (const m of middle) expect(sameBox(to, m), "never the gap between 8 and 9").toBe(false);
});

test("walk:halves-32-fits: 32 sheds fit 640 px with no page scroll; every gap 48 x 48, none overlapping", { tag: storyTags(row("halves")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(240_000);
  await walk.open("halves");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const sheds32 = async () => (await page.locator(".hv-row .hv-shed").count()) === 32 && (await page.locator(".hv-gap").count()) > 0;
  expect(await walk.seekRound({ steep: false, until: sheds32, rounds: 30 }), "a 32-shed round").toBe(true);
  const [rowBox] = await boxesOf(page, ".hv-row");
  expect(rowBox?.w ?? 0, "the shed row").toBeLessThanOrEqual(640.5);
  await fits(walk, "32 sheds");
  const gaps = await boxesOf(page, ".hv-gap");
  for (const g of gaps) expect(Math.min(g.w, g.h), `gap ${JSON.stringify(g)}`).toBeGreaterThanOrEqual(47.5);
  const clash = gaps.flatMap((a, i) => gaps.slice(i + 1).filter((b) => overlapPx(a, b)).map((b) => [a, b]));
  expect(clash, "overlapping gaps").toEqual([]);
});
