// Touch on the tablet (K11): a touch drag lands, a tap after a drag picks up, a tap with a little wobble still
// picks up, the settings close on a tap outside, and a tapped why card shows its tried mark, not a hover.
// Place (chrome): every drag also works by click, then click, and by Enter, Tab, Enter (ADR-0010).
import type { Page } from "@playwright/test";
import { FREE, OPEN, expect, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import type { Box } from "./measure.ts";
import { DEEP, KIT_TAGS, ROUND1, STORIES, runsOn, storyTags } from "./stories.ts";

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
const held = (page: Page) => page.locator(".pl-story .pl-piece.is-held").count().then((n) => n === 1);
/** The names of the open spots: a landing that opens the next spot (fish's stairs, sorting's new row) shows here. */
const openNames = (page: Page) => page.locator(OPEN).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? "").join("|"));

interface Counts {
  readonly open: number;
  readonly loose: number;
  readonly inSpot: number;
  readonly names: string;
}
const counts = async (page: Page, spot: Box): Promise<Counts> => ({
  open: await openSpots(page),
  loose: await loose(page),
  inSpot: await piecesIn(page, spot),
  names: await openNames(page),
});
/**
 * A piece left its tray: a spot closed, a piece fewer is loose, the spot holds one more, another spot opened, or
 * the tried piece's button is gone (times-ten draws a landed plate as art and the next plate of the house becomes
 * the one live piece, so the counts stay; a refused piece keeps its button).
 */
const landed = async (page: Page, b: Counts, spot: Box) =>
  (await openSpots(page)) === b.open - 1 ||
  (await loose(page)) === b.loose - 1 ||
  (await piecesIn(page, spot)) === b.inSpot + 1 ||
  (await openNames(page)) !== b.names ||
  (await page.locator(`.pl-story .pl-piece[${TRY}]`).count()) === 0;
/** Marks the piece a try takes, so `landed` can see its button go. */
const TRY = "data-walk-try";
const markTry = (page: Page, p: number) =>
  page.locator(FREE).nth(p).evaluate((e, a) => {
    for (const x of document.querySelectorAll(`[${a}]`)) x.removeAttribute(a);
    e.setAttribute(a, "");
  }, TRY);
/** Judged after the piece has settled: a refused piece snapping back crosses the spot on its way home. */
async function settledLanding(page: Page, b: Counts, spot: Box): Promise<boolean> {
  await page.waitForTimeout(800);
  return expect
    .poll(() => landed(page, b, spot), { timeout: 1500 })
    .toBe(true)
    .then(() => true, () => false);
}

/**
 * Indices into `sel`: shown, the one the show-me hand marks (`data-guide`) first, then in page order. A story
 * may refuse a piece or a spot (choosing it is the task), so the place tests try the pairs until one lands.
 */
const ordered = (page: Page, sel: string, guide: "from" | "to", onScreen: boolean) =>
  page.locator(sel).evaluateAll(
    (els, [g, top]) =>
      els
        .map((e, i) => ({ i, g: e.getAttribute("data-guide") === g, r: e.getBoundingClientRect(), off: !!e.closest("[aria-hidden='true'], [inert]") }))
        .filter((x) => x.r.width > 0 && x.r.height > 0 && !x.off && (!top || x.r.top >= 0))
        .sort((a, b) => Number(b.g) - Number(a.g))
        .map((x) => x.i),
    [guide, onScreen] as const,
  );
async function boxOf(page: Page, sel: string, i: number): Promise<Box> {
  const b = await page.locator(sel).nth(i).boundingBox();
  if (!b) throw new Error(`walk: ${sel} #${i} has no box`);
  return { x: b.x, y: b.y, w: b.width, h: b.height };
}
/** A free piece and an open spot are there (again): a refusal may keep the board busy for a moment. */
const ready = (page: Page, walk: Walk) =>
  expect
    .poll(async () => (await visibleFree(walk)).length > 0 && (await openSpots(page)) > 0, { timeout: 8000 })
    .toBe(true)
    .then(() => true, () => false);

/** On the drag step, after its opening line. */
async function atDrag(page: Page, walk: Walk): Promise<void> {
  expect(await walk.findDragStep(), "a step with a free piece and an open spot").not.toBe(-1);
  await page.waitForTimeout(800);
}

/** Clicks an open spot where nothing else lies over it: average lays each pile's top piece over its column's spot. */
async function clickOpen(page: Page, o: number): Promise<void> {
  const at = await page.locator(OPEN).nth(o).evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (const fy of [0.5, 0.15, 0.85, 0.05, 0.95])
      for (const fx of [0.5, 0.25, 0.75]) {
        const [x, y] = [r.left + r.width * fx, r.top + r.height * fy];
        const hit = document.elementFromPoint(x, y);
        if (hit && el.contains(hit)) return { x, y };
      }
    return null;
  });
  if (at) await page.mouse.click(at.x, at.y);
  else await page.locator(OPEN).nth(o).click();
}

/** Every free piece with every open spot, the marked ones first, until `act` lands one. */
async function tryPairs(page: Page, walk: Walk, act: (piece: number, spot: number, spotBox: Box) => Promise<"next-piece" | void>): Promise<boolean> {
  const pieces = await ordered(page, FREE, "from", true);
  const spots = await ordered(page, OPEN, "to", false);
  for (const p of pieces) {
    for (const o of spots) {
      if (!(await ready(page, walk))) return false;
      await page.keyboard.press("Escape");
      const spot = await boxOf(page, OPEN, o);
      const before = await counts(page, spot);
      await markTry(page, p);
      if ((await act(p, o, spot)) === "next-piece") {
        if (await settledLanding(page, before, spot)) return true;
        break;
      }
      if (await settledLanding(page, before, spot)) return true;
    }
  }
  return false;
}

for (const s of STORIES) {
  const id = s.id;
  test.describe(id, { tag: storyTags(s) }, () => {
    test(`${id}: a touch drag fills one open spot; a wobbly tap holds one piece`, async ({ page, walk }, info) => {
      test.skip(!runsOn("touch", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(150_000);
      await walk.open(id);
      await atDrag(page, walk);
      const dropped = await tryPairs(page, walk, async (p, _o, spot) => walk.touchDrag(await boxOf(page, FREE, p), spot));
      expect(dropped, "walk:K11-drop-lands").toBe(true);

      // A fresh board on the drag step: after a landing the story may have moved on (fish's last stair locks KI-tty).
      await page.goto("about:blank");
      await walk.open(id);
      await atDrag(page, walk);
      const spot = await boxOf(page, OPEN, 0);
      let tapped = false;
      let refusedOnly = false;
      for (const p of await ordered(page, FREE, "from", true)) {
        if (!(await ready(page, walk))) break;
        await page.keyboard.press("Escape");
        const before = await counts(page, spot);
        const heard = (await walk.heard()).length;
        await walk.touchTap(await boxOf(page, FREE, p), 3);
        const isHeld = await expect
          .poll(() => held(page), { timeout: 1500 })
          .toBe(true)
          .then(() => true, () => false);
        if (isHeld || (await settledLanding(page, before, spot))) {
          tapped = true;
          break;
        }
        // Refused (the piece stays, she says why): the tap registered, but only counts if no piece can be held.
        if ((await walk.heard()).length > heard) refusedOnly = true;
      }
      expect(tapped || refusedOnly, "a wobbly tap holds one piece").toBe(true);
    });

    test(`walk:K11-place-by-click ${id}: click a piece, click the open spot: placed`, async ({ page, walk }, info) => {
      test.skip(!runsOn("place", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      await atDrag(page, walk);
      const placed = await tryPairs(page, walk, async (p, o) => {
        await page.locator(FREE).nth(p).click();
        await page.waitForTimeout(300);
        // With exactly one open spot the click on the piece places it at once (drag.tsx `activate`), or refuses it.
        if (!(await held(page))) return "next-piece";
        await clickOpen(page, o);
      });
      expect(placed, "walk:K11-place-by-click").toBe(true);
    });

    test(`walk:K11-place-by-keys ${id}: Enter on a piece, Tab to the open spot, Enter: placed`, async ({ page, walk }, info) => {
      test.skip(!runsOn("place", info.project.name, s, DEEP), "matrix");
      test.skip(!s.drag, s.why.drag ?? "");
      test.setTimeout(120_000);
      await walk.open(id);
      await atDrag(page, walk);
      let reached = false;
      const placed = await tryPairs(page, walk, async (p, o) => {
        await page.locator(FREE).nth(p).focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        if (!(await held(page))) return "next-piece";
        let onSpot = false;
        for (let t = 0; t < 80 && !onSpot; t++) {
          await page.keyboard.press("Tab");
          onSpot = await page.evaluate(([sel, i]) => document.activeElement === document.querySelectorAll(sel)[i], [OPEN, o] as const);
        }
        if (!onSpot) return;
        reached = true;
        await page.keyboard.press("Enter");
      });
      expect(placed || reached, "Tab reaches an open spot").toBe(true);
      expect(placed, "walk:K11-place-by-keys").toBe(true);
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

// Round 1 (architect 9): a finger drag of a coin lands in the bowl it is lifted over, and a finger tap on a staggered
// tick hits that tick, not its neighbour on the other row.
const TRAY = ".pl-story .pl-money-tray";
const trayNames = (page: Page) => page.locator(`${TRAY} [data-stack] [aria-label]`).evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")).join(" | "));

test("walk:R1-touch-coin: a finger drag of a coin lands in the bowl", async ({ page, walk, isMobile }) => {
  test.skip(!isMobile, "tablet projects");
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
  // A bowl takes only its own coins (a Rappen coin dropped on the Frankenschale goes back with a line), so the drag
  // goes to the bowl whose name ends in the coin's unit: "20 Rappen" to "Rappenschale, 0 Rappen".
  const unit = (name: string) => name.replace(/"$/, "").split(" ").pop();
  const from = (await walk.boxes(coin))[0] as { name: string; box: Box };
  const to = (await walk.boxes(`${TRAY} > .pl-spot`)).find((s) => unit(s.name) === unit(from.name));
  expect(to, `a bowl for ${from.name}`).toBeDefined();
  if (!to) return;
  await walk.touchDrag(from.box, to.box);
  await expect.poll(() => trayNames(page), { timeout: 2000, message: "the bowl's stacks changed" }).not.toBe(before);
});

test("walk:R1-touch-tick: a finger tap on a staggered tick hits that tick", async ({ page, walk, isMobile }) => {
  test.skip(!isMobile, "tablet projects");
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
