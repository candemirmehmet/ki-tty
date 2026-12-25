// Named checks of the story word-patterns (R-S6), each with the story's tags so a story or package walk runs it.
import { T as WP } from "../../../src/play/stories/word-patterns/text.ts";
import { FREE, expect, test } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRings, only, ringAgainst, row, toPractice } from "./helpers.ts";

const WP_SORT = 1;

test("walk:word-patterns-piles-group: on the sort step help rings the piles whole, never one pile", { tag: storyTags(row("word-patterns")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("word-patterns");
  await walk.goStep(WP_SORT);
  await expect(page.locator(FREE).first(), "a card to sort").toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".pl-story .wp-piles[data-decision]"), "the piles are one decision").toHaveCount(1);
  await page.waitForTimeout(1500);
  const rings = await helpRings(page, walk);
  expect(rings.length, "a ring after help").toBeGreaterThan(0);
  const [piles] = await boxesOf(page, ".pl-story .wp-piles");
  expect(piles, "the piles").toBeTruthy();
  if (!piles) return;
  const t = 3;
  const holds = rings.some((r) => r.x <= piles.x + t && r.y <= piles.y + t && r.x + r.w >= piles.x + piles.w - t && r.y + r.h >= piles.y + piles.h - t);
  expect(holds, `a ring holds the piles ${JSON.stringify({ rings, piles })}`).toBe(true);
  for (const r of rings) expect((await ringAgainst(page, r, ".pl-story .wp-pile")).is, `ring ${JSON.stringify(r)} round one pile`).toBe(false);
});

test("walk:word-patterns-tr-vowel-no-hand: in a Turkish practice round «Letzten Selbstlaut zeigen» carries no hand before a try", { tag: storyTags(row("word-patterns")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("word-patterns");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const vowel = page.locator(".pl-story .wp-controls").getByRole("button", { name: WP.showVowel.de });
  expect(await walk.seekRound({ steep: false, until: async () => (await vowel.count()) === 1, rounds: 16 }), "a Turkish round").toBe(true);
  await expect(vowel).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  for (let i = 0; i < 2; i++) {
    expect(await vowel.getAttribute("data-guide"), `look ${i + 1}: no hand on the button`).toBeNull();
    expect(await page.locator(".pl-story .wp-controls [data-guide]").count(), `look ${i + 1}: no hand in the controls`).toBe(0);
    await page.waitForTimeout(2000);
  }
});

test("walk:word-patterns-de-tray-still: in a German two-part round no tray piece moves before her first drop", { tag: storyTags(row("word-patterns")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("word-patterns");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const pieces = page.locator(".pl-story .wp-tray[data-decision] .pl-piece");
  expect(await walk.seekRound({ steep: false, until: async () => (await pieces.count()) === 2, rounds: 16 }), "a German two-part round").toBe(true);
  // A wiggle is a rotation; the layout animations only move and scale.
  const turned: string[] = [];
  for (let i = 0; i < 30; i++) {
    const rs = await pieces.evaluateAll((els) =>
      els.map((e) => {
        const m = getComputedStyle(e).transform;
        return m === "none" ? 0 : Math.abs(new DOMMatrix(m).b);
      }),
    );
    rs.forEach((b, j) => {
      if (b > 0.01) turned.push(`piece ${j} at ${i * 100} ms`);
    });
    await page.waitForTimeout(100);
  }
  expect(turned, "no tray piece turns").toEqual([]);
  await expect(page.locator(".pl-story .wp-tray[data-decision] [data-guide]"), "no hand in the tray").toHaveCount(0);
});
