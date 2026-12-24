// Named checks of one story (R-S6), each with its story's tags so a story or package walk runs it.
import type { Locator, Page, TestInfo } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { T as FISH } from "../../src/play/stories/fish/text.ts";
import { T as FLOAT } from "../../src/play/stories/float-sink/text.ts";
import { T as NB } from "../../src/play/stories/neighbours/text.ts";
import { FREE, OPEN, expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { overflows, ringMarksOneOption, undersized } from "./measure.ts";
import type { Box } from "./measure.ts";
import { DEEP, STORIES, runsOn, storyTags } from "./stories.ts";
import type { StoryWalk } from "./stories.ts";

function row(id: string): StoryWalk {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`walk: no row for ${id}`);
  return s;
}

test("walk:apples-nochmal-mid-fill: Nochmal while the sacks fly leaves one round", { tag: storyTags(row("apples")) }, async ({ page, walk }, info) => {
  test.skip(!runsOn("flow", info.project.name, row("apples"), DEEP), "matrix");
  test.setTimeout(90_000);
  await walk.open("apples");
  await walk.goStep((await walk.stepCount()) - 1);
  await page.waitForTimeout(1200);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
  await page.waitForTimeout(3000);
  expect(await page.locator(".pl-story [data-decision]").count()).toBeLessThanOrEqual(1);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1, { timeout: 20_000 });
  await page.waitForTimeout(2000);
  await expect(page.locator(".pl-story [data-decision]")).toHaveCount(1);
  const after = (await walk.heard()).slice(from).map(lineOf);
  const first = after.indexOf(APPLES.pScene.de);
  expect(first, `the new round's first line in ${JSON.stringify(after)}`).toBeGreaterThanOrEqual(0);
  const later = after.slice(first + 1);
  expect(later.filter((l) => l === APPLES.pScene.de), "no old scene line again").toHaveLength(0);
  expect(later.filter((l) => l === APPLES.pQuestion.de), "one question").toHaveLength(1);
});

test("walk:float-sink-flood-leave: the next step right after why card c hears no flood line", { tag: storyTags(row("float-sink")) }, async ({ page, walk }, info) => {
  test.skip(!runsOn("flow", info.project.name, row("float-sink"), DEEP), "matrix");
  test.setTimeout(90_000);
  await walk.open("float-sink");
  const n = await walk.stepCount();
  let why = -1;
  for (let i = 0; i < n && why < 0; i++) {
    await walk.goStep(i);
    if (await page.locator(".pl-why-card", { hasText: FLOAT.whyC.de }).waitFor({ timeout: 4000 }).then(() => true, () => false)) why = i;
  }
  expect(why, "the why step").toBeGreaterThanOrEqual(0);
  const card = page.locator(".pl-why-card", { hasText: FLOAT.whyC.de });
  await expect(card).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
  await walk.press(card);
  await page.waitForTimeout(400);
  const from = (await walk.heard()).length;
  await walk.press(page.locator(".pl-step-dot").nth(why + 1));
  await page.waitForTimeout(1000);
  await expect(page.locator(".pl-why-card")).toHaveCount(0);
  await page.waitForTimeout(9000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after, "no flood line on the new step").not.toContain(FLOAT.floodSinks.de);
});

// Helpers for the 1b named checks.

/** Runs on the named projects only. */
function only(info: TestInfo, ...projects: string[]): void {
  test.skip(!projects.includes(info.project.name), "matrix");
}

/** Presses `target` once it is open (not aria-disabled); false when it stays locked for `ms`. */
async function pressOpen(walk: Walk, target: Locator, ms = 20_000): Promise<boolean> {
  const ok = await expect(target).not.toHaveAttribute("aria-disabled", "true", { timeout: ms }).then(() => true, () => false);
  if (ok) await walk.press(target);
  return ok;
}

/** Presses help and returns the box of the hand's first ring, its 8 px pad taken off; null when no ring comes. */
async function helpRing(page: Page, walk: Walk): Promise<Box | null> {
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(400);
  const ring = page.locator(".pl-guide .pl-guide-ring").first();
  if (!(await ring.waitFor({ timeout: 4000 }).then(() => true, () => false))) return null;
  return ring.evaluate((e) => {
    const st = (e as HTMLElement).style;
    return { x: parseFloat(st.left) + 8, y: parseFloat(st.top) + 8, w: parseFloat(st.width) - 16, h: parseFloat(st.height) - 16 };
  });
}

/** How a ring sits against the elements of `sel`: `is` when it is round one of them, `in` when inside one. */
async function ringAgainst(page: Page, ring: Box, sel: string): Promise<{ is: boolean; in: boolean }> {
  return page.locator(sel).evaluateAll((els, b) => {
    const t = 3;
    let is = false;
    let inn = false;
    for (const e of els) {
      const r = e.getBoundingClientRect();
      const inside = b.x >= r.left - t && b.y >= r.top - t && b.x + b.w <= r.right + t && b.y + b.h <= r.bottom + t;
      inn ||= inside;
      is ||= inside && Math.abs(b.w - r.width) <= 2 * t && Math.abs(b.h - r.height) <= 2 * t;
    }
    return { is, in: inn };
  }, ring);
}

const boxesOf = (page: Page, sel: string): Promise<Box[]> =>
  page.locator(sel).evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }),
  );

/** The visible buttons of the story's action row: on one row when some height crosses all of them; the row's width. */
async function actionRow(page: Page): Promise<{ one: boolean; width: number; n: number }> {
  return page.locator(".pl-story .pl-actions").first().evaluate((row) => {
    const bs = [...row.querySelectorAll("button")].map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
    const top = Math.max(...bs.map((r) => r.top));
    const bottom = Math.min(...bs.map((r) => r.bottom));
    const left = Math.min(...bs.map((r) => r.left));
    const right = Math.max(...bs.map((r) => r.right));
    return { one: bs.length > 0 && top < bottom, width: Math.round(right - left), n: bs.length };
  });
}

/** No page scroll and no story scroll. */
async function fits(walk: Walk, where: string): Promise<void> {
  const doc = await walk.scrollView("document");
  const story = await walk.scrollView(".pl-story");
  expect(overflows(doc), `${where}: the page scrolls ${JSON.stringify(doc)}`).toBe(false);
  expect(overflows(story), `${where}: the story scrolls ${JSON.stringify(story)}`).toBe(false);
}

async function toPractice(walk: Walk): Promise<void> {
  await walk.goStep((await walk.stepsOfKind("practice"))[0] ?? (await walk.stepCount()) - 1);
}

// S5: fish, neighbours, odd-even.

const FISH_PIECE = ".fi-big-plate .pl-to-kitty";
const fishNext = (page: Page) => page.locator(".pl-story .pl-actions").getByRole("button", { name: KIT.next.de });

/** Steep part a: opens what part a asks to open, takes «Zeig es mir», else feeds the first edible piece, until `stop()`. */
async function fishPartA(page: Page, walk: Walk, stop: () => Promise<boolean>): Promise<boolean> {
  for (let m = 0; m < 120; m++) {
    if (await stop()) return true;
    const opener = page.locator(".fi-open:not(:disabled)");
    const show = page.locator(".pl-story .pl-actions").getByRole("button", { name: FISH.showMe.de });
    const piece = page.locator(`${FISH_PIECE}:not([aria-disabled='true'])`);
    if ((await opener.count()) > 0) await walk.press(opener.first());
    else if ((await show.count()) > 0) await walk.press(show.first());
    else if ((await piece.count()) > 0) await walk.press(piece.first());
    await page.waitForTimeout(800);
  }
  return stop();
}

test("walk:fish-steep-b-empties: part b eats every piece and the need panel reads have minus want", { tag: storyTags(row("fish")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("fish");
  await toPractice(walk);
  await walk.seekRound({ steep: true, until: async () => (await page.locator(".fi-big").count()) > 0, rounds: 2 });
  await expect(page.locator(".fi-big")).toBeVisible();
  expect(await fishPartA(page, walk, async () => (await fishNext(page).count()) > 0), "part a done").toBe(true);
  // Review S5 second look: after the last opening of part a the board still fits.
  await fits(walk, "steep part a done");
  const [have = 0, want = 0] = ((await page.locator(".fi-eq").first().textContent()) ?? "").match(/\d+/g)?.map(Number) ?? [];
  expect(have, "the part a MathCard").toBeGreaterThan(want);
  await walk.press(fishNext(page).first());
  const card = page.locator(".pl-why-card").first();
  await expect(card).toBeVisible({ timeout: 10_000 });
  expect(await pressOpen(walk, card), "a guess card opens").toBe(true);
  await page.waitForTimeout(800);
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(800);
  for (let m = 0; m < 80 && (await page.locator(FISH_PIECE).count()) > 0; m++) {
    const piece = page.locator(`${FISH_PIECE}:not([aria-disabled='true'])`);
    if ((await piece.count()) > 0) await walk.press(piece.first());
    await page.waitForTimeout(800);
  }
  await expect(page.locator(FISH_PIECE), "no piece left on the plate").toHaveCount(0);
  const need = (await page.locator(".fi-need-row").allTextContents()).map((t) => Number(t.trim()));
  expect(need, "three need rows").toHaveLength(3);
  const [nh = 0, nt = 0, no = 0] = need;
  expect(100 * nh + 10 * nt + no, `need ${need.join(", ")} against ${have} - ${want}`).toBe(have - want);
});

test("walk:fish-practice-one-row: the practice row is one row, normal and steep part a with «Zeig es mir», DE and TR", { tag: storyTags(row("fish")) }, async ({ page, walk }, info) => {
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
  expect(await fishPartA(page, walk, async () => (await show().count()) > 0), "«Zeig es mir» shows").toBe(true);
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    const r = await actionRow(page);
    expect(r.one, `steep part a with «Zeig es mir», ${lang}: one row of ${r.n} buttons`).toBe(true);
    widths.push(`steep ${lang} ${r.width} px`);
  }
  info.annotations.push({ type: "row width", description: `fish ${info.project.name}: ${widths.join("; ")}` });
});

const NB_WORKED = 2;
const nbSum = (page: Page) => page.locator(".nb-written").first().getAttribute("aria-label");

/** Plays the written sum on screen move by move (bring, bundle, carry, borrow, open, pay, the digit) until `stop()`. */
async function nbSolve(page: Page, walk: Walk, stop: () => Promise<boolean>, moves = 80): Promise<boolean> {
  for (let m = 0; m < moves; m++) {
    if (await stop()) return true;
    const pad = page.locator(".nb-pad button");
    const act = page.locator(".nb-act:not([aria-disabled='true'])");
    if ((await pad.count()) > 0) {
      if ((await pad.first().getAttribute("aria-disabled")) !== "true") {
        const d = Number(((await page.locator(".nb-house[data-cur='true'] .nb-digit").first().textContent()) ?? "").trim());
        await walk.press(pad.nth(d));
      }
    } else if ((await act.count()) > 0) await walk.press(act.first());
    else if ((await page.locator(FREE).count()) > 0 && (await page.locator(OPEN).count()) > 0) {
      await walk.press(page.locator(FREE).first());
      await page.waitForTimeout(300);
      await walk.press(page.locator(OPEN).first());
    }
    await page.waitForTimeout(900);
  }
  return stop();
}

test("walk:neighbours-nine-dots: 9 dots with kinds; «Weiter» after 123 + 89 shows 1234 - 534 on the same dot", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("neighbours");
  expect(await walk.stepCount()).toBe(9);
  const kinds = await page.locator(".pl-step-dot").evaluateAll((els) => els.map((e) => e.getAttribute("data-kind")));
  expect(kinds.filter((k) => !k), `kinds ${JSON.stringify(kinds)}`).toEqual([]);
  await walk.goStep(1);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(123, 89, "+").de);
  const next = page.locator(".nb-row").getByRole("button", { name: NB.next.de });
  expect(await nbSolve(page, walk, async () => (await next.count()) > 0), "123 + 89 done").toBe(true);
  await walk.press(next.first());
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(1234, 534, "−").de);
  expect(await walk.currentStep(), "the dot stays").toBe(NB_WORKED);
});

test("walk:neighbours-worked-fresh: back and next during KI-tty's borrow show opens 123 + 89 from its start", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("neighbours");
  // Back from the claim, dot 3 opens 1234 - 534 (worked.ts workedEntry).
  await walk.goStep(3);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(1234, 534, "−").de);
  const showing = async () => (await walk.heard()).map(lineOf).some((l) => l.includes(NB.watch.de));
  expect(await nbSolve(page, walk, showing), "KI-tty starts her borrow show").toBe(true);
  const from = (await walk.heard()).length;
  await walk.goStep(NB_WORKED - 1);
  await walk.goStep(NB_WORKED);
  await expect.poll(() => nbSum(page)).toBe(NB.sumLabel(123, 89, "+").de);
  await page.waitForTimeout(8000);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after.filter((l) => l.includes(NB.demoBorrow.de)), `lines after the jump ${JSON.stringify(after)}`).toEqual([]);
});

test("walk:neighbours-digit-hand: in a digit phase the hand rings a house or the whole pad, never one digit", { tag: storyTags(row("neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("neighbours");
  await walk.goStep(1);
  await walk.goStep(NB_WORKED);
  const pad = page.locator(".nb-pad button");
  const padOpen = async () => (await pad.count()) > 0 && (await pad.first().getAttribute("aria-disabled")) !== "true";
  expect(await nbSolve(page, walk, padOpen), "a digit phase").toBe(true);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  const house = await ringAgainst(page, ring, ".nb-house");
  const whole = await ringAgainst(page, ring, ".nb-pad-wrap");
  expect(house.in || whole.is, `ring ${JSON.stringify(ring)} on a house or the pad`).toBe(true);
  expect(ringMarksOneOption(ring, await boxesOf(page, ".nb-pad button")), "never one digit").toBe(false);
});

test("walk:odd-even-nine-bags: nine bags in steep practice fit with the row, every slot 48 px", { tag: storyTags(row("odd-even")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(420_000);
  await walk.open("odd-even");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const nine = async () => /×\s*9(\D|$)/.test((await page.locator(".oe-problem").first().textContent().catch(() => "")) ?? "");
  // A bags round is one draw in three, 9 bags one in eight of those: 150 rounds miss it about once in 600 runs.
  expect(await walk.seekRound({ steep: true, until: nine, rounds: 150 }), "a nine-bag round").toBe(true);
  expect(await pressOpen(walk, page.locator(".oe-controls [data-decision] button").first()), "a prediction").toBe(true);
  await expect(page.locator(".oe-bag")).toHaveCount(9);
  await page.waitForTimeout(800);
  await fits(walk, "nine bags");
  expect(undersized(await walk.boxes(".oe-bag, .pl-story .pl-actions button, .oe-controls button")), "slots and controls under 48 px").toEqual([]);
});
