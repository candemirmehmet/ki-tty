// Touch on the tablet (K11): a touch drag lands, a tap after a drag picks up, a tap with a little wobble still
// picks up, the settings close on a tap outside, and a tapped why card shows its tried mark, not a hover.
// Place (chrome): every drag also works by click, then click, and by Enter, Tab, Enter (ADR-0010).
import type { Page } from "@playwright/test";
import { FREE, OPEN, expect, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import type { Box } from "./measure.ts";
import { DEEP, KIT_TAGS, STORIES, runsOn, storyTags } from "./stories.ts";

const TRIED = "rgb(243, 238, 220)";
const HOVER = "rgb(255, 241, 184)";

const visibleFree = (walk: Walk) => walk.boxes(FREE).then((b) => b.filter((x) => x.box.y >= 0));
const openSpots = (page: Page) => page.locator(OPEN).count();
/** Pieces not yet in a spot. A basket that takes five apples stays open, so a landing shows here too. */
const loose = (page: Page) =>
  page.locator(".pl-story .pl-piece:not(.pl-to-kitty)").evaluateAll((els) => els.filter((e) => !e.closest(".pl-spot")).length);
/** Pieces whose centre lies inside `b`: a spot that keeps taking pieces (magic-square's beds) shows a landing here. */
const piecesIn = (page: Page, b: Box) =>
  page.locator(".pl-story .pl-piece").evaluateAll(
    (els, r) =>
      els.filter((e) => {
        const q = e.getBoundingClientRect();
        const x = q.left + q.width / 2;
        const y = q.top + q.height / 2;
        return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      }).length,
    b,
  );
/** Held, or placed: with exactly one open spot a tap places the piece at once (drag.tsx `activate`). */
const heldOrPlaced = async (page: Page, looseBefore: number) =>
  (await page.locator(".pl-story .pl-piece.is-held").count()) === 1 || (await loose(page)) === looseBefore - 1;

interface Counts {
  readonly open: number;
  readonly loose: number;
  readonly inSpot: number;
}
/** A piece left its tray: a spot closed, a piece fewer is loose, or the spot holds one more. */
const landed = async (page: Page, b: Counts, spot: Box) =>
  (await openSpots(page)) === b.open - 1 || (await loose(page)) === b.loose - 1 || (await piecesIn(page, spot)) === b.inSpot + 1;

/** On the drag step: its first open spot, and the counts a landing changes. */
async function atDrag(page: Page, walk: Walk): Promise<{ spot: Box; before: Counts }> {
  expect(await walk.findDragStep(), "a step with a free piece and an open spot").not.toBe(-1);
  await page.waitForTimeout(800);
  const spot = ((await walk.boxes(OPEN))[0] as { box: Box }).box;
  return { spot, before: { open: await openSpots(page), loose: await loose(page), inSpot: await piecesIn(page, spot) } };
}

for (const s of STORIES) {
  const id = s.id;
  test.describe(id, { tag: storyTags(s) }, () => {
    test(`${id}: a touch drag fills one open spot; a wobbly tap holds one piece`, async ({ page, walk }, info) => {
      test.skip(!runsOn("touch", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(150_000);
      await walk.open(id);
      const { spot, before } = await atDrag(page, walk);
      const piece = (await visibleFree(walk))[0] as { box: Box };
      await walk.touchDrag(piece.box, spot);
      await expect.poll(() => landed(page, before, spot), { timeout: 2000, message: "walk:K11-drop-lands" }).toBe(true);

      await page.waitForTimeout(800);
      const next = (await visibleFree(walk))[0];
      if (!next) return;
      const looseNow = await loose(page);
      await walk.touchTap(next.box, 3);
      await expect.poll(() => heldOrPlaced(page, looseNow), { timeout: 2000, message: "a wobbly tap holds one piece" }).toBe(true);
    });

    test(`walk:K11-place-by-click ${id}: click a piece, click the open spot: placed`, async ({ page, walk }, info) => {
      test.skip(!runsOn("place", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      const { spot, before } = await atDrag(page, walk);
      await page.locator(FREE).filter({ visible: true }).first().click();
      await page.waitForTimeout(300);
      // With exactly one open spot the click on the piece places it at once (drag.tsx `activate`).
      if (!(await landed(page, before, spot))) await page.locator(OPEN).first().click();
      await expect.poll(() => landed(page, before, spot), { timeout: 3000, message: "walk:K11-place-by-click" }).toBe(true);
    });

    test(`walk:K11-place-by-keys ${id}: Enter on a piece, Tab to the open spot, Enter: placed`, async ({ page, walk }, info) => {
      test.skip(!runsOn("place", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      const { spot, before } = await atDrag(page, walk);
      await page.locator(FREE).filter({ visible: true }).first().focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(300);
      if (!(await landed(page, before, spot))) {
        let onSpot = false;
        for (let t = 0; t < 80 && !onSpot; t++) {
          await page.keyboard.press("Tab");
          onSpot = await page.evaluate((sel) => document.activeElement?.matches(sel) ?? false, OPEN);
        }
        expect(onSpot, "Tab reaches an open spot").toBe(true);
        await page.keyboard.press("Enter");
      }
      await expect.poll(() => landed(page, before, spot), { timeout: 3000, message: "walk:K11-place-by-keys" }).toBe(true);
    });
  });
}

test.describe("kit", { tag: [...KIT_TAGS] }, () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "tablet projects");
  });

  test("walk:K11-tap-after-drag: a piece dragged off any spot is held by one tap", async ({ page, walk }) => {
    test.setTimeout(90_000);
    await walk.open("apples");
    expect(await walk.findDragStep()).not.toBe(-1);
    const piece = (await visibleFree(walk))[0] as { name: string; box: Box };
    const story = (await walk.boxes(".pl-story"))[0] as { box: Box };
    // Off every spot: the story's top left corner.
    const corner: Box = { x: story.box.x + 4, y: story.box.y + 4, w: 8, h: 8 };
    const count = await page.locator(FREE).count();
    await walk.touchDrag(piece.box, corner);
    await page.waitForTimeout(800);
    expect(await page.locator(FREE).count()).toBe(count);
    const again = (await visibleFree(walk))[0] as { box: Box };
    const looseNow = await loose(page);
    await walk.touchTap(again.box);
    await expect.poll(() => heldOrPlaced(page, looseNow), { timeout: 2000 }).toBe(true);
  });

  test("walk:K11-popover-touch: a tap outside closes the settings", async ({ page, walk }) => {
    await walk.open("apples");
    await page.locator(".gear").tap();
    await expect(page.locator(".settings-popover")).toBeVisible();
    const story = (await walk.boxes(".pl-story"))[0] as { box: Box };
    await page.touchscreen.tap(story.box.x + 10, story.box.y + story.box.h - 10);
    await expect(page.locator(".settings-popover")).toHaveCount(0, { timeout: 2000 });
  });

  test("walk:K11-no-lit-card: a tapped why card shows the tried mark, not the hover", async ({ page, walk }) => {
    test.setTimeout(240_000);
    await walk.open("apples");
    const n = await walk.stepCount();
    let step = -1;
    for (let i = 0; i < n && step < 0; i++) {
      await walk.goStep(i);
      if (await page.locator(".pl-why-card").nth(1).waitFor({ timeout: 4000 }).then(() => true, () => false)) step = i;
    }
    expect(step, "the why step").toBeGreaterThanOrEqual(0);
    const count = await page.locator(".pl-why-card").count();
    // The right card moves the story on; then a fresh page (a new order, R-36) tries the next card, as judge K6 does.
    let measured = false;
    for (let c = 0; c < count && !measured; c++) {
      const card = page.locator(".pl-why-card").nth(c);
      await expect(card).toBeVisible();
      await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
      await card.tap();
      await page.waitForTimeout(600);
      if ((await page.locator(".pl-why-card").count()) !== count) {
        await page.goto("about:blank");
        await walk.open("apples");
        await walk.goStep(step);
        continue;
      }
      const marked = page.locator(".pl-why-item[data-tried] .pl-why-card");
      if ((await marked.count()) === 0) continue;
      const bg = await marked.first().evaluate((e) => getComputedStyle(e).backgroundColor);
      expect(bg).toBe(TRIED);
      expect(bg).not.toBe(HOVER);
      measured = true;
    }
    expect(measured, "a tapped wrong card was measured").toBe(true);
  });
});
