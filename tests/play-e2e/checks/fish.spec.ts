// Named checks of the story fish (R-S6), each with the story's tags so a story or package walk runs it.
import type { Locator, Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T as FISH } from "../../../src/play/stories/fish/text.ts";
import { expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { actionRow, fits, only, pressOpen, row, toPractice } from "./helpers.ts";

const FISH_PIECE = ".fi-big-plate .pl-to-kitty";
const fishNext = (page: Page) => page.locator(".pl-story .pl-actions").getByRole("button", { name: KIT.next.de });

/** Presses a control that moves for ever by design (an endless wiggle): Playwright's stability wait would never end. */
async function pressMoving(target: Locator, mobile: boolean): Promise<void> {
  if (mobile) await target.tap({ force: true });
  else await target.click({ force: true });
}

/** Steep part a: opens what part a asks to open, takes «Zeig es mir», else feeds the first edible piece, until `stop()`. */
async function fishPartA(page: Page, walk: Walk, mobile: boolean, stop: () => Promise<boolean>): Promise<boolean> {
  for (let m = 0; m < 120; m++) {
    if (await stop()) return true;
    const opener = page.locator(".fi-open:not(:disabled)");
    const show = page.locator(".pl-story .pl-actions").getByRole("button", { name: FISH.showMe.de });
    const piece = page.locator(`${FISH_PIECE}:not([aria-disabled='true'])`);
    // The opener wiggles without end (BigRound.tsx `fi-open-wiggle ... infinite`, off in calm mode).
    if ((await opener.count()) > 0) await pressMoving(opener.first(), mobile);
    else if ((await show.count()) > 0) await walk.press(show.first());
    else if ((await piece.count()) > 0) await walk.press(piece.first());
    await page.waitForTimeout(800);
  }
  return stop();
}

test("walk:fish-steep-b-empties: part b eats every piece and the need panel reads have minus want", { tag: storyTags(row("fish")) }, async ({ page, walk, isMobile }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("fish");
  await toPractice(walk);
  await walk.seekRound({ steep: true, until: async () => (await page.locator(".fi-big").count()) > 0, rounds: 2 });
  await expect(page.locator(".fi-big")).toBeVisible();
  expect(await fishPartA(page, walk, isMobile, async () => (await fishNext(page).count()) > 0), "part a done").toBe(true);
  // Review S5 second look: after the last opening of part a the board still fits. Read at rest: «Weiter» enters with
  // the kit's pop (scale about 1.05 for a moment), which overhangs the story by 2 px while it plays.
  await page.waitForTimeout(1000);
  await fits(walk, "steep part a done");
  const [have = 0, want = 0] = ((await page.locator(".fi-eq").first().textContent()) ?? "").match(/\d+/g)?.map(Number) ?? [];
  expect(have, "the part a MathCard").toBeGreaterThan(want);
  await walk.press(fishNext(page).first());
  const card = page.locator(".pl-why-card").first();
  await expect(card).toBeVisible({ timeout: 10_000 });
  expect(await pressOpen(walk, card), "a guess card opens").toBe(true);
  // The kit WhyChooser drops a tap within WHY_SETTLE_MS (400 ms) of showing, without aria-disabled: a press
  // that fast is lost and part b stays in its guess phase. Any guess moves on, so press once more if needed.
  await page.waitForTimeout(800);
  if ((await page.locator(".pl-why").count()) > 0) await walk.press(card);
  await expect(page.locator(".pl-why"), "the guess is taken").toHaveCount(0, { timeout: 5000 });
  await page.waitForTimeout(800);
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(800);
  for (let m = 0; m < 80 && (await page.locator(FISH_PIECE).count()) > 0; m++) {
    const piece = page.locator(`${FISH_PIECE}:not([aria-disabled='true'])`);
    if ((await piece.count()) > 0) await walk.press(piece.first());
    await page.waitForTimeout(800);
  }
  await expect(page.locator(FISH_PIECE), "no piece left on the plate").toHaveCount(0);
  // The crate and bundle icons carry their own "100" and "10" labels, so the count is the last number in a row.
  const need = (await page.locator(".fi-need-row").allTextContents()).map((t) => Number(t.match(/\d+/g)?.pop()));
  expect(need, "three need rows").toHaveLength(3);
  const [nh = 0, nt = 0, no = 0] = need;
  expect(100 * nh + 10 * nt + no, `need ${need.join(", ")} against ${have} - ${want}`).toBe(have - want);
});

test("walk:fish-practice-one-row: the practice row is one row, normal and steep part a with «Zeig es mir», DE and TR", { tag: storyTags(row("fish")) }, async ({ page, walk, isMobile }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(240_000);
  await walk.open("fish");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const widths: string[] = [];
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    const r = await actionRow(page);
    expect(r.one, `normal round, ${lang}: one row of ${r.n} buttons`).toBe(true);
    widths.push(`normal ${lang} ${r.width} px`);
  }
  await walk.setLang("de");
  await walk.seekRound({ steep: true, until: async () => (await page.locator(".fi-big").count()) > 0, rounds: 2 });
  const show = () => page.locator(".pl-story .pl-actions").getByRole("button", { name: FISH.showMe.de });
  expect(await fishPartA(page, walk, isMobile, async () => (await show().count()) > 0), "«Zeig es mir» shows").toBe(true);
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    const r = await actionRow(page);
    expect(r.one, `steep part a with «Zeig es mir», ${lang}: one row of ${r.n} buttons`).toBe(true);
    widths.push(`steep ${lang} ${r.width} px`);
  }
  info.annotations.push({ type: "row width", description: `fish ${info.project.name}: ${widths.join("; ")}` });
});
