// U02: a quiet paw on the story tiles she has opened. Nothing to count, no colour for done; the tile keeps its box.
import type { Page, TestInfo } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as BALANCE } from "../../src/play/stories/balance/text.ts";
import { T as CLOCK } from "../../src/play/stories/clock-hands/text.ts";
import { T as COINS } from "../../src/play/stories/coins/text.ts";
import { fits, only, shot } from "./checks/helpers.ts";
import { expect, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { overflows } from "./measure.ts";
import { KIT_TAGS } from "./stories.ts";

const PAW = ".pl-tile-paw";
// No "3 von 10", "3/10" or "3 / 10" anywhere: a count in disguise.
const COUNT = /\d+\s*(von|\/)\s*\d+/;

/** Past the start gate of a page just loaded (as shell.spec does), then the tiles have finished their entrance. */
async function throughGate(page: Page, info: TestInfo): Promise<void> {
  await expect(page.locator(".pl-story .pl-tile").first()).toBeAttached({ timeout: 30_000 });
  const gate = page.locator(".pl-start button");
  const mobile = !!info.project.use.isMobile;
  if (await gate.isVisible()) await (mobile ? gate.tap({ timeout: 3000 }) : gate.click({ timeout: 3000 })).catch(() => {});
  await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 3000 });
  await settle(page, info);
}

/** Tiles spring in with a stagger; the mouse leaves the tiles so no hover lifts or lightens one. */
async function settle(page: Page, info: TestInfo): Promise<void> {
  if (!info.project.use.isMobile) await page.mouse.move(2, 2);
  await page.waitForTimeout(1200);
}

async function door(page: Page, info: TestInfo, id: string): Promise<void> {
  await page.goto(`/#door:${id}`);
  await throughGate(page, info);
  await expect(page.locator(".pl-door-head")).toBeVisible();
}

const tileOf = (page: Page, title: string) => page.locator(".pl-story .pl-tile").filter({ hasText: title });

/** From a door: opens the story on `title`, then Home leads back to its door. */
async function openAndBack(page: Page, walk: Walk, info: TestInfo, title: string): Promise<void> {
  await walk.press(tileOf(page, title));
  await expect(page.locator(".pl-step-dot").first()).toBeVisible();
  await walk.press(page.getByRole("button", { name: KIT.home.de }));
  await expect(page.locator(".pl-door-head")).toBeVisible();
  await settle(page, info);
}

/** What the paw must leave alone: the tile's look and its layout box (offset sizes ignore the entrance transform). */
function look(page: Page, title: string) {
  return tileOf(page, title).evaluate((e) => {
    const s = getComputedStyle(e);
    const h = e as HTMLElement;
    return { bg: s.backgroundColor, border: s.border, shadow: s.boxShadow, w: h.offsetWidth, h: h.offsetHeight };
  });
}

/** The paw against its tile and the tile's icon drawing, in px. */
function pawPlace(page: Page, title: string) {
  return tileOf(page, title).evaluate((tile) => {
    const paw = tile.querySelector(".pl-tile-paw");
    if (!paw) return null;
    const t = tile.getBoundingClientRect();
    const p = paw.getBoundingClientRect();
    const art = tile.querySelector(".pl-tile-icon > *")?.getBoundingClientRect();
    const over = (a: DOMRect, b: DOMRect) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return {
      inside: p.left >= t.left - 0.5 && p.top >= t.top - 0.5 && p.right <= t.right + 0.5 && p.bottom <= t.bottom + 0.5,
      w: Math.round(p.width),
      fromTop: Math.round(p.top - t.top),
      fromRight: Math.round(t.right - p.right),
      iconOverlapPx2: art ? Math.round(over(p, art)) : 0,
      hidden: paw.getAttribute("aria-hidden"),
      events: getComputedStyle(paw).pointerEvents,
      opacity: getComputedStyle(paw).opacity,
    };
  });
}

async function noCount(page: Page, where: string): Promise<void> {
  const text = await page.locator("body").innerText();
  expect(COUNT.test(text), `${where}: a count is shown: ${text.match(COUNT)?.[0]}`).toBe(false);
}

test.describe("explored map", { tag: [...KIT_TAGS] }, () => {
  test("walk:U02-paw-after-open: only the opened story's tile holds a paw, also after a reload", async ({ page, walk }, info) => {
    only(info, "chrome", "tablet-landscape");
    await door(page, info, "geheimzahlen");
    await expect(page.locator(".pl-story .pl-tile").nth(1)).toBeVisible();
    await expect(page.locator(PAW)).toHaveCount(0);
    await shot(page, info, "U02", "door-without-paw");

    await openAndBack(page, walk, info, BALANCE.title.de);
    await expect(tileOf(page, BALANCE.title.de).locator(PAW)).toHaveCount(1);
    await expect(page.locator(PAW)).toHaveCount(1);
    await fits(walk, "door screen with paws");
    await shot(page, info, "U02", "door-with-paw");

    await page.reload();
    await throughGate(page, info);
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await expect(tileOf(page, BALANCE.title.de).locator(PAW)).toHaveCount(1);
    await expect(page.locator(PAW)).toHaveCount(1);
  });

  test("walk:U02-deep-link: a story opened by its address gets its paw", async ({ page, walk }, info) => {
    only(info, "chrome", "tablet-landscape");
    await walk.open("balance");
    await walk.press(page.getByRole("button", { name: KIT.home.de }));
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await settle(page, info);
    await expect(tileOf(page, BALANCE.title.de).locator(PAW)).toHaveCount(1);
    await expect(page.locator(PAW)).toHaveCount(1);
  });

  test("walk:U02-quiet: the paw changes nothing on the tile, takes no tap and shows no count", async ({ page, walk }, info) => {
    only(info, "chrome", "tablet-landscape");
    await door(page, info, "geheimzahlen");
    const before = await look(page, BALANCE.title.de);
    await noCount(page, "door screen");
    await openAndBack(page, walk, info, BALANCE.title.de);
    expect(await look(page, BALANCE.title.de), "the tile with its paw").toEqual(before);
    const paw = await pawPlace(page, BALANCE.title.de);
    info.annotations.push({ type: "paw geheimzahlen", description: JSON.stringify(paw) });
    expect(paw?.inside, "the paw lies inside its tile").toBe(true);
    expect(paw?.w).toBe(28);
    expect(paw?.hidden).toBe("true");
    expect(paw?.events).toBe("none");
    expect(paw?.iconOverlapPx2, "the paw stays clear of the icon").toBe(0);
    await noCount(page, "door screen with a paw");
    await walk.setLang("tr");
    await noCount(page, "door screen with a paw, Turkish");
    await walk.setLang("de");

    // A full door (more than six stories): the narrow tiles, the paw nearer the corner.
    await door(page, info, "zeit-geld");
    await expect(page.locator(".pl-tiles[data-many]")).toHaveCount(1);
    const manyBefore = await look(page, COINS.title.de);
    await openAndBack(page, walk, info, COINS.title.de);
    expect(await look(page, COINS.title.de), "the narrow tile with its paw").toEqual(manyBefore);
    const many = await pawPlace(page, COINS.title.de);
    info.annotations.push({ type: "paw zeit-geld", description: JSON.stringify(many) });
    expect(many?.inside, "the paw lies inside its narrow tile").toBe(true);
    expect(many?.fromTop).toBe(8);
    expect(many?.fromRight).toBe(8);
    expect(many?.iconOverlapPx2, "the paw stays clear of the narrow icon").toBe(0);
    await expect(page.locator(PAW)).toHaveCount(1);
    // The cuckoo clock is the tallest door icon (126 px, play.css): its paw on a narrow tile is the tightest case.
    await openAndBack(page, walk, info, CLOCK.title.de);
    const clock = await pawPlace(page, CLOCK.title.de);
    info.annotations.push({ type: "paw cuckoo clock", description: JSON.stringify(clock) });
    expect(clock?.inside, "the paw lies inside the cuckoo clock tile").toBe(true);
    expect(clock?.iconOverlapPx2, "the paw stays clear of the cuckoo clock").toBe(0);
    await expect(page.locator(PAW), "a paw on coins and on the cuckoo clock, both opened").toHaveCount(2);
    await fits(walk, "full door with a paw");
    await noCount(page, "full door with a paw");
    await shot(page, info, "U02", "full-door-with-paw");
  });

  test("walk:U02-no-door-paw: no paw on the doors or on the resume tile", async ({ page, walk }, info) => {
    only(info, "chrome", "tablet-landscape");
    await walk.open("balance");
    await walk.press(page.getByRole("button", { name: KIT.home.de }));
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await walk.press(page.getByRole("button", { name: KIT.home.de }));
    await expect(page.locator(".pl-doors")).toBeVisible();
    await settle(page, info);
    await expect(page.locator(".pl-resume")).toHaveCount(1);
    await expect(page.locator(PAW)).toHaveCount(0);
    await noCount(page, "home");
    expect(overflows(await walk.scrollView("document")), "home after one story: the page scrolls").toBe(false);
    // The door icons of the outer columns once spilled 9 px sideways inside the story box at 1024 x 768.
    expect(overflows(await walk.scrollView(".pl-story")), "home after one story: the story box scrolls").toBe(false);
    await shot(page, info, "U02", "home-no-paw");
  });
});
