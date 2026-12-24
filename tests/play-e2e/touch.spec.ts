// Touch on the tablet (K11): a touch drag lands, a tap after a drag picks up, a tap with a little wobble still
// picks up, the settings close on a tap outside, and a tapped why card shows its tried mark, not a hover.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import type { Box } from "./measure.ts";
import { PLAYTEST, ROUND1 } from "./stories.ts";

const FREE = ".pl-story .pl-piece:not(.pl-to-kitty):not([aria-disabled='true'])";
const OPEN = ".pl-story .pl-spot[data-open='true']";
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

/** The first step with a free piece and an open spot, or -1. */
async function findDragStep(page: Page, walk: Walk): Promise<number> {
  const n = await walk.stepCount();
  for (let i = 0; i < n; i++) {
    await walk.goStep(i);
    const ok = await expect
      .poll(async () => (await visibleFree(walk)).length > 0 && (await openSpots(page)) > 0, { timeout: 8000 })
      .toBe(true)
      .then(() => true, () => false);
    if (ok) return i;
  }
  return -1;
}

test.beforeEach(({ isMobile }) => {
  test.skip(!isMobile, "tablet projects");
});

for (const id of PLAYTEST) {
  test(`${id}: a touch drag fills one open spot; a wobbly tap holds one piece`, async ({ page, walk }) => {
    test.setTimeout(150_000);
    await walk.open(id);
    const step = await findDragStep(page, walk);
    if (step < 0) {
      test.info().annotations.push({ type: "no drag", description: `${id}: no step with a free piece and an open spot` });
      return;
    }
    const before = await openSpots(page);
    const looseBefore = await loose(page);
    const piece = (await visibleFree(walk))[0] as { box: Box };
    const spot = (await walk.boxes(OPEN))[0] as { box: Box };
    const inBefore = await piecesIn(page, spot.box);
    await walk.touchDrag(piece.box, spot.box);
    await expect
      .poll(
        async () => (await openSpots(page)) === before - 1 || (await loose(page)) === looseBefore - 1 || (await piecesIn(page, spot.box)) === inBefore + 1,
        { timeout: 2000, message: "walk:K11-drop-lands" },
      )
      .toBe(true);

    await page.waitForTimeout(800);
    const next = (await visibleFree(walk))[0];
    if (!next) return;
    const looseNow = await loose(page);
    await walk.touchTap(next.box, 3);
    await expect.poll(() => heldOrPlaced(page, looseNow), { timeout: 2000, message: "a wobbly tap holds one piece" }).toBe(true);
  });
}

test("walk:K11-tap-after-drag: a piece dragged off any spot is held by one tap", async ({ page, walk }) => {
  test.setTimeout(90_000);
  await walk.open("apples");
  expect(await findDragStep(page, walk)).not.toBe(-1);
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

// Round 1 (architect 9): a finger drag of a coin lands in the bowl it is lifted over, and a finger tap on a staggered
// tick hits that tick, not its neighbour on the other row.
const TRAY = ".pl-story .pl-money-tray";
const trayNames = (page: Page) => page.locator(`${TRAY} [data-stack] [aria-label]`).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")).join(" | "));

test("walk:R1-touch-coin: a finger drag of a coin lands in the bowl", async ({ page, walk }) => {
  test.skip(!ROUND1.includes("money-point"), "active once money-point is built");
  test.setTimeout(150_000);
  await walk.open("money-point");
  const coin = ".pl-story .pl-money-source .pl-piece:not([aria-disabled='true'])";
  const n = await walk.stepCount();
  let found = false;
  for (let i = 0; i < n && !found; i++) {
    await walk.goStep(i);
    found = await expect
      .poll(async () => (await walk.boxes(coin)).length > 0 && (await walk.boxes(`${TRAY} > .pl-spot`)).length > 0, { timeout: 8000 })
      .toBe(true)
      .then(() => true, () => false);
  }
  expect(found, "a step with a purse coin and a bowl").toBe(true);
  const before = await trayNames(page);
  // The purse is shuffled: drag the first coin into the bowl it belongs in (Franken bowl first, then Rappen). A coin
  // lifted over the other bowl is refused by design (b01.2.toRappen), which is not what this check is about.
  const from = await page
    .locator(coin)
    .first()
    .evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { key: e.closest("[data-stack]")?.getAttribute("data-stack") ?? "", box: { x: r.left, y: r.top, w: r.width, h: r.height } };
    });
  const rappen = Number(from.key.slice(1)) < 100;
  const to = (await walk.boxes(`${TRAY} > .pl-spot`))[rappen ? 1 : 0] as { box: Box };
  await walk.touchDrag(from.box, to.box);
  await expect.poll(() => trayNames(page), { timeout: 2000, message: "the bowl's stacks changed" }).not.toBe(before);
});

test("walk:R1-touch-tick: a finger tap on a staggered tick hits that tick", async ({ page, walk }) => {
  test.skip(!ROUND1.includes("change"), "active once change is built");
  test.setTimeout(150_000);
  await walk.open("change");
  const tick = ".pl-story .pl-nl-tick";
  const n = await walk.stepCount();
  let found = false;
  for (let i = 0; i < n && !found; i++) {
    await walk.goStep(i);
    found = await expect
      .poll(() => page.locator(tick).count(), { timeout: 8000 })
      .toBeGreaterThan(20)
      .then(() => true, () => false);
  }
  expect(found, "a step with a staggered line").toBe(true);
  await page.evaluate(() => {
    const w = window as unknown as { __walkTapped: string | null };
    w.__walkTapped = null;
    window.addEventListener("click", (e) => (w.__walkTapped = (e.target as Element).closest(".pl-nl-tick")?.getAttribute("aria-label") ?? null), true);
  });
  // Ticks 1 and 2 sit on different rows and overlap in x: the tap at each one's centre must reach that one.
  for (const k of [1, 2]) {
    const el = page.locator(tick).nth(k);
    const b = await el.boundingBox();
    expect(b, `tick ${k}`).not.toBeNull();
    if (!b) continue;
    // Read before the tap: a landing changes the name.
    const want = await el.getAttribute("aria-label");
    await walk.touchTap({ x: b.x, y: b.y, w: b.width, h: b.height });
    await expect.poll(() => page.evaluate(() => (window as unknown as { __walkTapped: string | null }).__walkTapped), { timeout: 2000 }).toBe(want);
  }
});
