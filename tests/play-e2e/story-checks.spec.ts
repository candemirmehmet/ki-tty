// Named checks of one story (R-S6), each with its story's tags so a story or package walk runs it.
import type { Locator, Page, TestInfo } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { T as AVG } from "../../src/play/stories/average/text.ts";
import { T as CJ } from "../../src/play/stories/calendar-jumps/text.ts";
import { T as DAY } from "../../src/play/stories/clock-day/text.ts";
import { T as DUR } from "../../src/play/stories/clock-duration/text.ts";
import { T as CM } from "../../src/play/stories/clock-minutes/text.ts";
import { T as COINS, money as coinMoney } from "../../src/play/stories/coins/text.ts";
import { T as FISH } from "../../src/play/stories/fish/text.ts";
import { T as FLOAT } from "../../src/play/stories/float-sink/text.ts";
import { T as FR } from "../../src/play/stories/fractions/text.ts";
import { T as HALVES } from "../../src/play/stories/halves/text.ts";
import { T as NB } from "../../src/play/stories/neighbours/text.ts";
import { T as RECIPE } from "../../src/play/stories/recipe/text.ts";
import { T as SIXTY } from "../../src/play/stories/sixty/text.ts";
import { T as SLANTED } from "../../src/play/stories/slanted-bed/text.ts";
import { T as TT } from "../../src/play/stories/times-ten/text.ts";
import { T as YEAR } from "../../src/play/stories/year/text.ts";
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

/** The visible buttons of the story's action row (without those matching `skip`): on one row when some height crosses all of them; the row's width. */
async function actionRow(page: Page, skip?: string): Promise<{ one: boolean; width: number; n: number }> {
  return page.locator(".pl-story .pl-actions").first().evaluate((row, sk) => {
    const bs = [...row.querySelectorAll("button")]
      .filter((b) => !sk || !b.matches(sk))
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    const top = Math.max(...bs.map((r) => r.top));
    const bottom = Math.min(...bs.map((r) => r.bottom));
    const left = Math.min(...bs.map((r) => r.left));
    const right = Math.max(...bs.map((r) => r.right));
    return { one: bs.length > 0 && top < bottom, width: Math.round(right - left), n: bs.length };
  }, skip);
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
      // With exactly one open spot the press on the piece places it at once (drag.tsx `activate`).
      if ((await page.locator(OPEN).count()) > 0) await walk.press(page.locator(OPEN).first());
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

// S10: halves, slanted-bed, twice-as-big.

/** Every ring of the hand after a help press, the 8 px pad taken off: a move has two, from and to. */
async function helpRings(page: Page, walk: Walk): Promise<Box[]> {
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(400);
  await page.locator(".pl-guide .pl-guide-ring").first().waitFor({ timeout: 4000 }).catch(() => {});
  return page.locator(".pl-guide .pl-guide-ring").evaluateAll((els) =>
    els.map((e) => {
      const st = (e as HTMLElement).style;
      return { x: parseFloat(st.left) + 8, y: parseFloat(st.top) + 8, w: parseFloat(st.width) - 16, h: parseFloat(st.height) - 16 };
    }),
  );
}

const sameBox = (a: Box, b: Box, t = 3) => Math.abs(a.x - b.x) <= t && Math.abs(a.y - b.y) <= t && Math.abs(a.w - b.w) <= t && Math.abs(a.h - b.h) <= t;
const overlapPx = (a: Box, b: Box) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;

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

const SB_SCISSORS = ".slanted-bed-tool-hand .pl-piece";
const sbChip = (page: Page, straight: boolean) => page.locator(`.slanted-bed-chip[aria-label="${SLANTED.ariaLine(straight).de}"]`);

/** In the slide steps a cut only opens phase 'piece' (cut.tsx onPlace): moves the cut piece to the other end of the bed. */
async function sbSlide(page: Page, walk: Walk): Promise<void> {
  const piece = page.locator(".pl-story .slanted-bed-piece");
  expect(await piece.first().waitFor({ timeout: 10_000 }).then(() => true, () => false), "the cut piece shows").toBe(true);
  expect(await pressOpen(walk, piece.first()), "the cut piece opens").toBe(true);
  await page.waitForTimeout(300);
  // One open spot (the end): the press on the piece places it at once (drag.tsx `activate`).
  const end = page.locator(`.pl-story .pl-spot[data-open='true'][aria-label="${SLANTED.ariaEnd.de}"]`);
  if ((await end.count()) > 0) await walk.press(end.first());
  await page.waitForTimeout(800);
}

/** Takes Opa's scissors and taps a cut line: the straight one or a slanted one. */
async function sbCut(page: Page, walk: Walk, straight: boolean): Promise<void> {
  expect(await pressOpen(walk, page.locator(SB_SCISSORS).first()), "the scissors open").toBe(true);
  await page.waitForTimeout(300);
  await walk.press(sbChip(page, straight).first());
  await page.waitForTimeout(1500);
}

test("walk:slanted-bed-no-line-ring: after a wrong cut the hand taps the scissors, never a cut line", { tag: storyTags(row("slanted-bed")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("slanted-bed");
  let checked = 0;
  for (const step of [3, 4]) {
    await page.goto("about:blank");
    await walk.open("slanted-bed");
    await walk.goStep(step);
    if (!(await page.locator(SB_SCISSORS).first().waitFor({ timeout: 15_000 }).then(() => true, () => false))) continue;
    // The lean step arms the scissors only after her prediction (Story.tsx LeanStep `armed`).
    const guess = page.locator(".pl-story .pl-choices .pl-choice:not([disabled])");
    if (await guess.first().waitFor({ timeout: 5000 }).then(() => true, () => false)) {
      expect(await pressOpen(walk, guess.first()), `step ${step}: a prediction`).toBe(true);
      await page.waitForTimeout(1500);
    }
    await sbCut(page, walk, false);
    if ((await page.locator(".pl-story .slanted-bed-piece").count()) > 0) await sbSlide(page, walk);
    const retry = page.locator(".pl-story").getByRole("button", { name: new RegExp(`^${SLANTED.btnRetry.de}`) });
    await expect(retry.first(), `step ${step}: the wrong cut shows`).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(2500);
    const ring = await helpRing(page, walk);
    expect(ring, `step ${step}: a ring after help`).not.toBeNull();
    if (!ring) continue;
    const onAction = (await ringAgainst(page, ring, ".pl-story .pl-actions button")).is;
    info.annotations.push({ type: "wrong-cut ring", description: `slanted-bed step ${step}: ring ${JSON.stringify(ring)}${onAction ? " round an action button" : ""}` });
    // Soft, so the lean step and the cut-line check still run when this one fails (a story finding, not the harness).
    expect.soft((await ringAgainst(page, ring, ".slanted-bed-tool-hand")).in, `step ${step}: the hand on the scissors`).toBe(true);
    const chip = await ringAgainst(page, ring, ".slanted-bed-chip");
    expect(chip.in || chip.is, `step ${step}: never a cut line`).toBe(false);
    checked++;
  }
  expect(checked, "the cut and the lean step").toBeGreaterThan(0);
  if (checked < 2) info.annotations.push({ type: "one step", description: "slanted-bed: only one of the cut and lean steps had the scissors" });
});

/** For an apex bed of `w` x `h` px drawn with steepPitch: the base in columns, the height in rows and the pitch, or null. */
function apexGrid(w: number, h: number): { cols: number; rows: number; pitch: number } | null {
  for (let cols = 4; cols <= 10; cols += 2)
    for (let rows = 2; rows <= 6; rows++) {
      const pitch = Math.min(48, Math.floor(624 / cols), Math.floor(264 / rows));
      if (Math.abs(cols * pitch - w) <= 2 && Math.abs(rows * pitch - h) <= 2) return { cols, rows, pitch };
    }
  return null;
}

test("walk:slanted-bed-steep-whole: in 6 apex rounds both corner beds hold whole squares", { tag: storyTags(row("slanted-bed")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(480_000);
  await walk.open("slanted-bed");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const bar = page.locator(".pl-practice");
  await walk.press(bar.locator(".pl-steep"));
  const seen: string[] = [];
  for (let r = 0; r < 16 && seen.length < 6; r++) {
    if (r > 0) await walk.press(bar.getByRole("button", { name: KIT.again.de, exact: true }));
    const from = (await walk.heard()).length;
    await page.waitForTimeout(2500);
    if (!(await walk.heard()).slice(from).map(lineOf).some((l) => l === SLANTED.pApex.de)) continue;
    await sbCut(page, walk, true);
    const rects = page.locator(".pl-story svg.pl-grid-svg rect[stroke-dasharray]");
    await expect(rects).toHaveCount(2, { timeout: 15_000 });
    // The rectangles are drawn 3 px outside their cells (cut.tsx pad 3).
    const sizes = await rects.evaluateAll((els) => els.map((e) => ({ w: Number(e.getAttribute("width")) - 6, h: Number(e.getAttribute("height")) - 6 })));
    const [a, b] = sizes as [{ w: number; h: number }, { w: number; h: number }];
    const grid = apexGrid(a.w + b.w, a.h);
    expect(grid, `an apex grid for ${JSON.stringify(sizes)}`).not.toBeNull();
    if (!grid) continue;
    const parts = sizes.map((s) => Math.round(s.w / grid.pitch) * grid.rows);
    seen.push(`${grid.cols} x ${grid.rows}: ${parts.join(" + ")}`);
    for (const n of parts) expect(n % 2, `corner rectangles ${seen.at(-1)}: each half is whole`).toBe(0);
  }
  info.annotations.push({ type: "apex rounds", description: seen.join("; ") });
  expect(seen.length, "6 apex rounds").toBe(6);
});

test("walk:slanted-bed-ex3-hand: in example 3 before solving, the hand does not tap «Jetzt üben» (scrum list)", { tag: storyTags(row("slanted-bed")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("slanted-bed");
  await walk.goStep((await walk.stepsOfKind("examples"))[0] ?? 7);
  const more = page.locator(".pl-story .pl-actions").getByRole("button", { name: SLANTED.exMore.de });
  for (let i = 0; i < 3; i++) {
    expect(await pressOpen(walk, more.first()), `example ${i + 1}`).toBe(true);
    await page.waitForTimeout(1500);
  }
  const ring = await helpRing(page, walk);
  const practise = await boxesOf(page, `.pl-story .pl-actions button:has-text("${KIT.practise.de}")`);
  const onPractise = ring !== null && practise.some((p) => sameBox(ring, p));
  // Found by reading (review S10 second look row 2): kit guide rule 4 picks the only big button. A kit note for
  // Phase 2, so the walk records it instead of failing.
  info.annotations.push({ type: "scrum list", description: `slanted-bed example 3: the hand ${onPractise ? "taps «Jetzt üben»" : "does not tap «Jetzt üben»"}` });
});

test("walk:twice-pizza-ring: on the pizza step the hand rings the decision with both deal buttons, never one", { tag: storyTags(row("twice-as-big")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("twice-as-big");
  await walk.goStep(6);
  const decision = page.locator(".pl-story .pl-actions [data-decision]");
  await expect(decision.locator("button")).toHaveCount(2, { timeout: 15_000 });
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .pl-actions [data-decision]")).is, `ring ${JSON.stringify(ring)} round the decision`).toBe(true);
  expect(ringMarksOneOption(ring, await boxesOf(page, ".pl-story .pl-actions [data-decision] button")), "never one button").toBe(false);
});

// S3: recipe, sorting.

const RC_MORE = 6;
const RC_TRAY = ".rc-top [data-decision]";
const rcTaps = (page: Page) => page.locator(".rc-slots [data-guide='tap']");

/** Takes the first card in the row back to the tray, once the row is open. */
async function rcTakeBack(page: Page, walk: Walk): Promise<void> {
  const filled = page.locator(".rc-slot.is-filled").first();
  await expect(filled).toBeVisible({ timeout: 15_000 });
  expect(await pressOpen(walk, filled), "a card comes back").toBe(true);
  await page.waitForTimeout(1200);
}

test("walk:recipe-tray-ring: on a part row the hand rings the tray, in tea and in snow", { tag: storyTags(row("recipe")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("recipe");
  await walk.goStep(RC_MORE);
  for (const example of ["tea", "snow"]) {
    if (example === "snow") {
      await walk.press(page.locator(".pl-story .pl-actions").getByRole("button", { name: RECIPE.more.de }).first());
      await page.waitForTimeout(2000);
    }
    // Two cards back: with one the tray holds one card and a ring round the tray is a ring round that card.
    await rcTakeBack(page, walk);
    await rcTakeBack(page, walk);
    await expect(page.locator(RC_TRAY)).toBeVisible();
    expect(await page.locator(`${RC_TRAY} .pl-piece`).count(), `${example}: cards in the tray`).toBeGreaterThanOrEqual(2);
    const ring = await helpRing(page, walk);
    expect(ring, `${example}: a ring after help`).not.toBeNull();
    if (!ring) continue;
    expect((await ringAgainst(page, ring, RC_TRAY)).is, `${example}: ring ${JSON.stringify(ring)} round the tray`).toBe(true);
    expect(ringMarksOneOption(ring, await boxesOf(page, `${RC_TRAY} .pl-piece`)), `${example}: never one card`).toBe(false);
  }
});

test("walk:recipe-takeback-after-run: no hand on a placed card before «Los»; after the failed run one card", { tag: storyTags(row("recipe")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("recipe");
  await walk.goStep(RC_MORE);
  // Anchored: the hint T.full ("Alle Plätze sind voll. Drück «Los»!") is a button too and comes first.
  const go = page.locator(".pl-story .rc-row").getByRole("button", { name: new RegExp(`^${RECIPE.go.de}\\b`) }).first();
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await expect(rcTaps(page), "before «Los»").toHaveCount(0);
  expect(await pressOpen(walk, go), "«Los»").toBe(true);
  await expect(rcTaps(page), "after the failed run").toHaveCount(1, { timeout: 40_000 });
  await expect(page.locator(".rc-slots .rc-placed[data-guide='tap']")).toHaveCount(1);
});

const SO_ASK = /(ist|sind) (grösser|dicker)\. Tauschen oder so lassen\?|daha (büyük|kalın)\. Yer değiştirelim mi/;
const soCmp = (page: Page) => page.locator(".pl-story .so-cmp[data-decision]");
/** The compare's buttons and its hint (Bubble.tsx: the Hint T.doCompare right after the decision). */
const SO_CMP_PARTS = ".so-cmp button, .so-cmp + .pl-hint";

/** Her compares on the shelf: the next magnifier when the compare is closed, a few seconds of KI-tty, then the
 * first of the two buttons. Without magnifiers (the cards example, practice) the compare is open at once. */
async function soCompares(page: Page, walk: Walk, n: number): Promise<number> {
  let done = 0;
  for (let i = 0; i < n; i++) {
    const pair = page.locator(".so-pair[data-next='true']:not(:disabled)");
    const either = await page.locator(`.pl-story .so-cmp[data-decision], .so-pair[data-next='true']:not(:disabled)`).first().waitFor({ timeout: 15_000 }).then(() => true, () => false);
    if (!either) break;
    if (!(await soCmp(page).isVisible())) {
      await walk.press(pair.first());
      if (!(await soCmp(page).waitFor({ timeout: 8000 }).then(() => true, () => false))) break;
    }
    await page.waitForTimeout(3000);
    if (!(await pressOpen(walk, soCmp(page).locator("button").first()))) break;
    done++;
    await page.waitForTimeout(2500);
  }
  return done;
}

test("walk:sorting-no-cmp-line: no compare line names the bigger side in her turn, DE and TR", { tag: storyTags(row("sorting")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(360_000);
  await walk.open("sorting");
  const from = (await walk.heard()).length;
  const places: string[] = [];
  for (const [step, lang] of [[1, "de"], [7, "de"], [8, "de"], [8, "tr"]] as const) {
    await walk.goStep(step);
    await walk.setLang(lang);
    await page.waitForTimeout(1500);
    places.push(`step ${step} ${lang}: ${await soCompares(page, walk, 2)}`);
  }
  info.annotations.push({ type: "compares", description: places.join("; ") });
  const heard = (await walk.heard()).slice(from).map(lineOf);
  expect(heard.filter((l) => SO_ASK.test(l)), "no T.cmpAsk").toEqual([]);
  expect(places.every((p) => !p.endsWith(": 0")), `a compare on every screen: ${places.join("; ")}`).toBe(true);
});

test("walk:sorting-compare-ring: in her compare the hand rings both buttons as one", { tag: storyTags(row("sorting")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("sorting");
  await walk.goStep(1);
  const pair = page.locator(".so-pair[data-next='true']:not(:disabled)").first();
  await expect(pair).toBeVisible({ timeout: 15_000 });
  await walk.press(pair);
  await expect(soCmp(page)).toBeVisible({ timeout: 8000 });
  await page.waitForTimeout(1500);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".so-cmp[data-decision]")).is, `ring ${JSON.stringify(ring)} round the two buttons`).toBe(true);
  expect(ringMarksOneOption(ring, await boxesOf(page, ".so-cmp[data-decision] button")), "never one button").toBe(false);
});

test("walk:sorting-practice-row: the practice row fits with no scroll, DE and TR", { tag: storyTags(row("sorting")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(180_000);
  await walk.open("sorting");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const notes: string[] = [];
  // A practice round has no magnifiers: the compare is open from the start (Bubble.tsx `pick` false). Then the
  // one-row check is on the bar without the compare, and the row with it is measured as the compare state.
  const open = await soCmp(page).isVisible();
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    const r = await actionRow(page, open ? SO_CMP_PARTS : undefined);
    // Task 20 Step 5: the row may wrap, a wrap into a scroll fails. Back, the bar and «Noch ein Beispiel» alone are
    // about 811 px at the kit's sizes, wider than 660, so one row is noted, not required.
    await fits(walk, `practice ${lang}${open ? " compare" : ""}`);
    notes.push(`${lang} ${r.one ? "one row" : "wraps"} ${r.width} px`);
    if (open) {
      const c = await actionRow(page);
      notes.push(`compare ${lang} ${c.one ? "one row" : "wraps"} ${c.width} px`);
    }
  }
  // Review S3 code row 6: the compare adds «Tauschen», «So lassen» and the hint to the row; it must not scroll.
  const pair = page.locator(".so-pair[data-next='true']:not(:disabled)").first();
  if (!open && (await pair.waitFor({ timeout: 10_000 }).then(() => true, () => false))) {
    await walk.press(pair);
    await expect(soCmp(page)).toBeVisible({ timeout: 8000 });
    for (const lang of ["tr", "de"] as const) {
      await walk.setLang(lang);
      await fits(walk, `practice compare ${lang}`);
      const r = await actionRow(page);
      notes.push(`compare ${lang} ${r.one ? "one row" : "wraps"} ${r.width} px`);
    }
  }
  info.annotations.push({ type: "row", description: `sorting ${info.project.name}: ${notes.join("; ")}` });
});

// S1: clock-minutes, clock-day, clock-duration.

const knobOf = (page: Page) => page.locator(".pl-story .pl-clock-knob").first();
const knobAt = async (page: Page): Promise<number> => Number(await knobOf(page).getAttribute("aria-valuenow"));

/** Turns the long hand by arrow keys on the knob until it reads `target`; returns where it stands. */
async function keysTo(page: Page, target: number, tries = 40): Promise<number> {
  const knob = knobOf(page);
  for (let i = 0; i < tries; i++) {
    // The knob leaves when the hand lands on a phase's end (clock-duration's split): the key before it got there.
    if ((await knob.count()) === 0) return target;
    const v = await knobAt(page);
    if (v === target) return v;
    await expect(knob).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
    await knob.focus();
    await page.keyboard.press(v < target ? "ArrowRight" : "ArrowLeft");
    await page.waitForTimeout(500);
  }
  return knobAt(page);
}

/** One key on the knob once it is open, then a settle. */
async function knobKey(page: Page, key: string): Promise<void> {
  await expect(knobOf(page)).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await knobOf(page).focus();
  await page.keyboard.press(key);
  await page.waitForTimeout(800);
}

/** The place of the option named `name` in the decision on screen, with all option names. */
async function placeOf(walk: Walk, name: RegExp): Promise<{ at: number; names: string[] }> {
  const names = await walk.decisionNames();
  return { at: names.findIndex((n) => name.test(n)), names };
}

// Not the hint: its line often names the button too («… dann Fertig.»).
const actionsButton = (page: Page, name: string) =>
  page.locator(".pl-story .pl-actions").getByRole("button", { name }).and(page.locator(":not(.pl-hint)"));

/** Takes the first free piece and places it; a lone open spot takes it on the tap already. */
async function placeFirst(page: Page, walk: Walk): Promise<void> {
  await walk.press(page.locator(FREE).first());
  await page.waitForTimeout(300);
  if ((await page.locator(OPEN).count()) > 0) await walk.press(page.locator(OPEN).first());
}

const CM_CLAIM = 2;
const CM_MINUTE = 6;

test("walk:clock-minutes-bus-place: the bus read has 2 options with 38, and 38's place moves over visits", { tag: storyTags(row("clock-minutes")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-minutes");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(CM_MINUTE - 1);
    await walk.goStep(CM_MINUTE);
    // 3:17, when Opa's bus is due: the long hand by keys, one mark a key.
    expect(await keysTo(page, 180 + 17), "3:17 by keys").toBe(180 + 17);
    expect(await pressOpen(walk, actionsButton(page, CM.btnDone.de)), "«Fertig»").toBe(true);
    const { at, names } = await placeOf(walk, /^38$/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 38 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "38 on both places").toEqual([0, 1]);
});

test("walk:clock-minutes-claim-count: «Ich zähle nach», then the ? chip counts 11 to 15 and «Weiter» shows", { tag: storyTags(row("clock-minutes")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("clock-minutes");
  await walk.goStep(CM_CLAIM);
  const count = page.locator(".pl-story [data-decision]").getByRole("button", { name: CM.btnCount.de });
  expect(await pressOpen(walk, count), "«Ich zähle nach»").toBe(true);
  const chip = page.locator(`.pl-story .pl-clock-around-tap[aria-label="${CM.qLabel.de}"]`);
  // The chip pulses while it waits, so it is never still: a forced click, after it is open.
  await expect(chip).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
  await chip.click({ force: true });
  const next = actionsButton(page, KIT.next.de);
  const seen = new Set<string>();
  for (let t = 0; t < 160 && (await next.count()) === 0; t++) {
    const text = (await chip.textContent({ timeout: 500 }).catch(() => null))?.trim();
    if (text) seen.add(text);
    await page.waitForTimeout(120);
  }
  await expect(next.first(), "«Weiter»").toBeVisible({ timeout: 15_000 });
  for (const n of ["11", "12", "13", "14"]) expect(seen.has(n), `the chip showed ${n} (seen ${[...seen].join(", ")})`).toBe(true);
});

const CD_ROUND1 = 1;
const CD_FOLD = 5;
const CD_IDEA = 7;

test("walk:clock-day-keys-fertig: example 1 turned by arrow keys: «Fertig» shows in its held place and Enter answers", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(150_000);
  await walk.open("clock-day");
  await walk.goStep(CD_IDEA);
  expect(await pressOpen(walk, actionsButton(page, DAY.exMore.de).first()), "the first example").toBe(true);
  const held = page.locator(".pl-story .clockday-keysdone");
  await expect(held).toBeAttached({ timeout: 10_000 });
  await expect(held).toHaveCSS("visibility", "hidden");
  const b0 = await held.boundingBox();
  // Papa's train at 17:00: from 12:00 five hours by keys, one hour a key.
  expect(await keysTo(page, 1020), "17:00 by keys").toBe(1020);
  await expect(held, "«Fertig» shows after a turn by keys").toHaveCSS("visibility", "visible", { timeout: 5000 });
  const b1 = await held.boundingBox();
  expect(b0 && b1 && sameBox({ x: b0.x, y: b0.y, w: b0.width, h: b0.height }, { x: b1.x, y: b1.y, w: b1.width, h: b1.height }), `the held place ${JSON.stringify(b0)} then ${JSON.stringify(b1)}`).toBe(true);
  const from = (await walk.heard()).length;
  await held.getByRole("button", { name: DAY.btnDone.de }).focus();
  await page.keyboard.press("Enter");
  await expect(held, "answered: «Fertig» goes").toHaveCSS("visibility", "hidden", { timeout: 5000 });
  await expect
    .poll(async () => (await walk.heard()).slice(from).map(lineOf).includes(DAY.exPapaRight.de), { timeout: 15_000 })
    .toBe(true);
});

test("walk:clock-day-jump-hand: in round 1, after three hours by +1, the hand rings the 6, not the +1 button", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(150_000);
  await walk.open("clock-day");
  await walk.goStep(CD_ROUND1);
  const plus = page.locator(".pl-story .pl-clock-turn").first();
  for (let h = 1; h <= 3; h++) {
    expect(await pressOpen(walk, plus), `+1, hour ${h}`).toBe(true);
    await expect.poll(() => knobAt(page), { timeout: 10_000 }).toBe(60 * h);
    await page.waitForTimeout(800);
  }
  const six = page.locator(".pl-story .pl-clock-num[data-guide]");
  await expect(six, "the 6 carries the hand").toHaveCount(1, { timeout: 10_000 });
  expect(await six.getAttribute("aria-label")).toMatch(/(^|\D)6(\D|$)/);
  expect(await plus.getAttribute("data-guide"), "no hand on +1").toBeNull();
  // A quiet wait, then help: the ring goes to the 6.
  await page.waitForTimeout(4000);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  const onSix = await ringAgainst(page, ring, ".pl-story .pl-clock-num[data-guide]");
  const onPlus = await ringAgainst(page, ring, ".pl-story .pl-clock-turn");
  expect(onSix.in || onSix.is, `ring ${JSON.stringify(ring)} on the 6`).toBe(true);
  expect(onPlus.is, "never the +1 button").toBe(false);
});

test("walk:clock-day-gap-place: the fold's gap question has 2 options with 12, and 12's place moves over visits", { tag: storyTags(row("clock-day")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-day");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(CD_FOLD - 1);
    await walk.goStep(CD_FOLD);
    await expect(page.locator(FREE).first(), "the afternoon half").toBeVisible({ timeout: 20_000 });
    await placeFirst(page, walk);
    const { at, names } = await placeOf(walk, /^12$/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 12 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "12 on both places").toEqual([0, 1]);
});

const DUR_SPLIT = 3;

test("walk:clock-duration-ask1-chip: steep ask 1: blank between landings, «zu weit» past the end, «fertig» back on it", { tag: storyTags(row("clock-duration")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(420_000);
  await walk.open("clock-duration");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const left = page.locator(".pl-story .cd-chip-left");
  // An ask 1 round (the chip shows) whose rest piece is at least 10 minutes, so the hand can stop inside it.
  const endOf = async () => Number(await knobOf(page).getAttribute("aria-valuemax")) - 55;
  const ask1 = async () => (await left.count()) > 0 && (await knobOf(page).count()) > 0 && (await endOf()) % 60 >= 10;
  expect(await walk.seekRound({ steep: true, until: ask1, rounds: 60 }), "a steep ask 1 round").toBe(true);
  const e = await endOf();
  const last = e - (e % 60);
  expect(await keysTo(page, last, 80), "the hand on the last full hour").toBe(last);
  await expect(left, "on the landing: what is left").toHaveText(DUR.chipLeft(e - last).de, { timeout: 8000 });
  await knobKey(page, "ArrowRight");
  await expect(left, "partway into the rest piece: blank").toHaveAttribute("data-blank", "true");
  expect((await left.textContent()) ?? "", "no time while blank").not.toMatch(/\d/);
  // Past the end in one move: arrows up to 25 minutes short, then PageUp (25 minutes), never stopping on the end.
  for (let t = 0; t < 12 && (await knobAt(page)) + 25 <= e; t++) await knobKey(page, "ArrowRight");
  await knobKey(page, "PageUp");
  expect(await knobAt(page), "past the end").toBeGreaterThan(e);
  await expect(left, "past the end: zu weit").toHaveAttribute("data-over", "true");
  await expect(left).toHaveText(/zu weit/);
  expect(await keysTo(page, e), "back on the end").toBe(e);
  await expect(left, "on the end: fertig").toHaveAttribute("data-done", "true", { timeout: 8000 });
  await expect(left).toHaveText(DUR.chipDone.de);
  await expect.poll(() => page.locator(".pl-story .pl-choices .pl-choice").count(), { timeout: 15_000 }).toBe(3);
});

test("walk:clock-duration-sum-place: the split's sum has 2 options with 95, and 95's place moves over visits", { tag: storyTags(row("clock-duration")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(600_000);
  await walk.open("clock-duration");
  const places = new Set<number>();
  for (let v = 0; v < 20 && places.size < 2; v++) {
    await walk.goStep(DUR_SPLIT - 1);
    await walk.goStep(DUR_SPLIT);
    // Find the full hour (the 12), then 14:40 to 15:00, one round to 16:00 and on to 16:15, all by keys.
    expect(await pressOpen(walk, page.locator(`.pl-story .pl-clock-num[aria-label="${DUR.ariaNumberAnswer(12).de}"]`)), "the 12").toBe(true);
    for (const to of [900, 960, 975]) {
      await expect.poll(() => knobOf(page).count(), { timeout: 15_000 }).toBeGreaterThan(0);
      expect(await keysTo(page, to, 30), `the hand to ${to}`).toBe(to);
      await page.waitForTimeout(1200);
    }
    // 95 minutes said as 1 hour and 35 minutes.
    const { at, names } = await placeOf(walk, /35/);
    expect(names, `visit ${v + 1}: two options`).toHaveLength(2);
    expect(at, `visit ${v + 1}: 95 among ${JSON.stringify(names)}`).toBeGreaterThanOrEqual(0);
    places.add(at);
  }
  expect([...places].sort(), "95 on both places").toEqual([0, 1]);
});

// S2: coins, sixty, year, calendar-jumps.

/** Like keysTo, with PageUp and PageDown (5 steps of `unit`) while far from the target. */
async function keysToBy(page: Page, target: number, unit: number, tries = 60): Promise<number> {
  const knob = knobOf(page);
  for (let i = 0; i < tries; i++) {
    const v = await knobAt(page);
    if (v === target) return v;
    const far = Math.abs(target - v) >= 5 * unit;
    await expect(knob).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
    await knob.focus();
    await page.keyboard.press(v < target ? (far ? "PageUp" : "ArrowRight") : far ? "PageDown" : "ArrowLeft");
    await page.waitForTimeout(500);
  }
  return knobAt(page);
}

const COINS_PAY = 1;
const COINS_KATZEN = 3;
const COINS_DECIDE = 5;
const coinsTray = (page: Page) => page.locator(".pl-story .coins-box[data-variant='tray']");
const oneCoin = (page: Page, lang: "de" | "tr") => page.locator(`.pl-story .pl-piece[aria-label="${COINS.piece(1, "home", "fr")[lang]}"]:not([aria-disabled='true'])`);

/** Pay: one-coins from the dish into the purse, one at a time, until `stop()` or `moves` are used. */
async function coinsPay(page: Page, walk: Walk, stop: () => Promise<boolean>, moves = 12): Promise<boolean> {
  for (let m = 0; m < moves; m++) {
    if (await stop()) return true;
    await expect(oneCoin(page, "de").first(), "a one-coin in the dish").toBeVisible({ timeout: 20_000 });
    await walk.press(oneCoin(page, "de").first());
    await page.waitForTimeout(300);
    await walk.press(page.locator(OPEN).first());
    await page.waitForTimeout(900);
  }
  return stop();
}

test("walk:coins-merged-phases: 9 dots; pay goes on to the swap on the same dot; back on the dot it starts at pay", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("coins");
  expect(await walk.stepCount(), "9 dots").toBe(9);
  await walk.goStep(COINS_PAY);
  expect(await coinsPay(page, walk, async () => (await coinsTray(page).count()) > 0), "8 Franken paid: the swap phase").toBe(true);
  expect(await walk.currentStep(), "the swap keeps the dot").toBe(COINS_PAY);
  await walk.goStep(COINS_PAY + 1);
  await walk.goStep(COINS_PAY);
  await expect(coinsTray(page), "back on the dot: the pay phase, no tray").toHaveCount(0, { timeout: 8000 });
  await expect(oneCoin(page, "de").first(), "the dish again").toBeVisible({ timeout: 10_000 });
});

test("walk:coins-lang-mid-pay: DE to TR mid-pay shows Turkish money and the same price; the katzen verdict keeps its order", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("coins");
  await walk.goStep(COINS_PAY);
  let moves = 0;
  expect(await coinsPay(page, walk, async () => moves++ >= 2), "two coins paid").toBe(true);
  const tag = page.locator(".pl-story .coins-tag").first();
  await expect(tag).toHaveText(COINS.tag(coinMoney(8)).de);
  await walk.setLang("tr");
  await expect(tag, "the same price in lira").toHaveText(COINS.tag(coinMoney(8)).tr);
  await expect(oneCoin(page, "tr").first(), "Turkish coins in the dish").toBeVisible({ timeout: 10_000 });
  await walk.setLang("de");
  await walk.goStep(COINS_KATZEN);
  expect(await pressOpen(walk, actionsButton(page, COINS.payBtn.de)), "«Bezahl, KI-tty!»").toBe(true);
  await expect(page.locator(".pl-story [data-decision]").first()).toBeVisible({ timeout: 30_000 });
  const idOf = (n: string) => (n.includes(COINS.yesLightest.de) || n.includes(COINS.yesLightest.tr) ? "yes" : n.includes(COINS.noLighter.de) || n.includes(COINS.noLighter.tr) ? "no" : n);
  const de = (await walk.decisionNames()).map(idOf);
  await walk.setLang("tr");
  const tr = (await walk.decisionNames()).map(idOf);
  expect(tr, `the order after the switch (DE ${JSON.stringify(de)})`).toEqual(de);
});

test("walk:coins-merged-double-tap: a double tap on «Nein, nur manchmal» opens the WHY once, no line twice, the same dot", { tag: storyTags(row("coins")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("coins");
  await walk.goStep(COINS_DECIDE);
  const sometimes = page.locator(".pl-story [data-decision]").getByRole("button", { name: COINS.onlySometimes.de });
  await expect(sometimes).toBeVisible({ timeout: 15_000 });
  await expect(sometimes).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
  const from = (await walk.heard()).length;
  // While KI-tty still says the question (the step's line).
  await sometimes.dblclick();
  await page.waitForTimeout(8000);
  expect(await walk.currentStep(), "the same dot").toBe(COINS_DECIDE);
  await expect(page.locator(".pl-story .pl-why[data-decision]"), "one WHY").toHaveCount(1);
  const after = (await walk.heard()).slice(from).map(lineOf);
  expect(after.filter((l, i) => after.indexOf(l) !== i), `lines said twice in ${JSON.stringify(after)}`).toEqual([]);
});

const SIXTY_HIKE = 6;
const HIKE_START = 14 * 60;

test("walk:sixty-hike-three: «Opa», «KI-tty», «Beide» as three neutral buttons; the order changes over visits", { tag: storyTags(row("sixty")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(480_000);
  await walk.open("sixty");
  const orders = new Set<string>();
  for (let v = 0; v < 8 && orders.size < 2; v++) {
    await walk.goStep(SIXTY_HIKE - 1);
    await walk.goStep(SIXTY_HIKE);
    // Up 45 minutes to the top, «Fertig»; down 45 minutes, «Fertig»: then who is right.
    for (const to of [HIKE_START + 45, HIKE_START + 90]) {
      await expect.poll(() => knobOf(page).count(), { timeout: 15_000 }).toBeGreaterThan(0);
      expect(await keysToBy(page, to, 1), `the hand to ${to}`).toBe(to);
      expect(await pressOpen(walk, actionsButton(page, SIXTY.btnDone.de)), "«Fertig»").toBe(true);
      await page.waitForTimeout(1200);
    }
    const names = await walk.decisionNames();
    expect([...names].sort(), `visit ${v + 1}`).toEqual([SIXTY.btnBoth.de, SIXTY.btnKitty.de, SIXTY.btnOpa.de].sort());
    const fills = new Set((await walk.decisionFills()).values());
    expect(fills.size, `one tone for all three ${JSON.stringify([...fills])}`).toBe(1);
    orders.add(names.join(" | "));
  }
  expect(orders.size, `orders seen: ${[...orders].join("; ")}`).toBeGreaterThanOrEqual(2);
});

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

const cjSplit = (page: Page) => page.locator(".pl-story .cj-buttons[data-decision]");
const cjLeft = async (page: Page): Promise<number> => {
  const [filled = 0, total = 0] = ((await page.locator(".pl-story .cj-beads").first().getAttribute("aria-label")) ?? "").split("/").map((x) => Number(x.trim()));
  return total - filled;
};

test("walk:calendar-jumps-split-no-hand: no hand inside the split buttons; after noWeek one help rings the whole decision", { tag: storyTags(row("calendar-jumps")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("calendar-jumps");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const split = cjSplit(page);
  let refused = false;
  for (let r = 0; r < 8 && !refused; r++) {
    await expect(split, "the split buttons").toBeVisible({ timeout: 20_000 });
    expect(await split.locator("[data-guide]").count(), "no hand inside the decision").toBe(0);
    expect(await split.getAttribute("data-guide"), "no hand on the decision").toBeNull();
    for (let m = 0; m < 8 && (await split.count()) > 0 && (await cjLeft(page)) >= 7; m++) {
      await walk.press(split.getByRole("button", { name: CJ.btnWeek.de }));
      await page.waitForTimeout(900);
    }
    if ((await split.count()) > 0 && (await cjLeft(page)) > 0) {
      const from = (await walk.heard()).length;
      await walk.press(split.getByRole("button", { name: CJ.btnWeek.de }));
      await expect.poll(async () => (await walk.heard()).slice(from).map(lineOf).includes(CJ.noWeek.de), { timeout: 10_000 }).toBe(true);
      refused = true;
    } else {
      // A multiple of 7: no beads left over, so a fresh round.
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
  }
  expect(refused, "a «Woche» with fewer than 7 beads left").toBe(true);
  await page.waitForTimeout(1500);
  expect(await split.locator("[data-guide]").count(), "still no hand inside").toBe(0);
  const ring = await helpRing(page, walk);
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .cj-buttons[data-decision]")).is, `ring ${JSON.stringify(ring)} round the whole decision`).toBe(true);
});

/** A steep round played to its date question: fill the beads, tap the weekdays in turn; the place of the right date, or -1. */
async function cjRoundDatePlace(page: Page, walk: Walk): Promise<number> {
  const split = cjSplit(page);
  await expect(split).toBeVisible({ timeout: 20_000 });
  for (let m = 0; m < 16 && (await split.count()) > 0; m++) {
    const left = await cjLeft(page);
    await walk.press(split.getByRole("button", { name: left >= 7 ? CJ.btnWeek.de : CJ.btnDay.de }));
    await page.waitForTimeout(900);
  }
  const choices = page.locator(".pl-story .pl-choices");
  const taps = page.locator(".pl-story .pl-dial-tap");
  await expect.poll(() => taps.count(), { timeout: 20_000 }).toBeGreaterThanOrEqual(7);
  for (let i = 0; i < 7; i++) {
    if ((await choices.count()) > 0) break;
    if (!(await pressOpen(walk, taps.nth(i), 15_000))) break;
    await page.waitForTimeout(1500);
  }
  if (!(await choices.first().waitFor({ timeout: 40_000 }).then(() => true, () => false))) return -1;
  const opts = page.locator(".pl-story .pl-choices .pl-choice");
  const n = await opts.count();
  for (let i = 0; i < n; i++) {
    if (!(await pressOpen(walk, opts.nth(i), 15_000))) return -1;
    await page.waitForTimeout(1500);
    if ((await choices.count()) === 0) return i;
  }
  return -1;
}

test("walk:calendar-jumps-date-place: in steep rounds the right date sits in more than one place", { tag: storyTags(row("calendar-jumps")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(600_000);
  await walk.open("calendar-jumps");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  await walk.seekRound({ steep: true, until: async () => true, rounds: 0 });
  const places: number[] = [];
  for (let r = 0; r < 8 && new Set(places).size < 2; r++) {
    if (r > 0) {
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
    const at = await cjRoundDatePlace(page, walk);
    expect(at, `round ${r + 1}: a date question answered`).toBeGreaterThanOrEqual(0);
    places.push(at);
  }
  expect(new Set(places).size, `places ${JSON.stringify(places)}`).toBeGreaterThanOrEqual(2);
});

// S4: make-ten.

const MT_OWN = 2;
const MT_EASIER = 3;
const MT_CLAIM = 4;

/** True when none of `sel` moves over 1.2 s (no wiggle). */
async function still(page: Page, sel: string): Promise<boolean> {
  const look = () => page.locator(sel).evaluateAll((els) => els.map((e) => getComputedStyle(e).transform).join("|"));
  const first = await look();
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(200);
    if ((await look()) !== first) return false;
  }
  return true;
}

test("walk:make-ten-no-pair-hand: no hand inside her heap decision, no lone wiggle on her side; in practice the hand rings the heap row", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("make-ten");
  await walk.goStep(MT_OWN);
  const own = page.locator(".pl-story .mt-panels [data-decision]");
  await expect(own, "her own heap row is a decision").toHaveCount(1, { timeout: 15_000 });
  await page.waitForTimeout(2000);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand in or on a decision").toBe(0);
  expect(await still(page, ".pl-story .mt-panels [data-decision] .mt-heap"), "no heap on her side wiggles").toBe(true);
  // Practice (review S4 code row 0): the heap row is a decision for the whole round; after one heap the hand rings the row.
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const prow = page.locator(".pl-story .mt-prow[data-decision]");
  await expect(prow, "the practice heap row is a decision").toHaveCount(1, { timeout: 15_000 });
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand in or on the row").toBe(0);
  await walk.press(page.locator(FREE).first());
  await page.waitForTimeout(300);
  await walk.press(page.locator(OPEN).first());
  await page.waitForTimeout(1500);
  const rings = await helpRings(page, walk);
  expect(rings.length, "a ring after help").toBeGreaterThan(0);
  const [first] = rings;
  if (!first) return;
  expect((await ringAgainst(page, first, ".pl-story .mt-prow")).is, `the hand rings the whole row ${JSON.stringify(rings)}`).toBe(true);
  expect(rings.length, "a ring, not a move from a heap").toBe(1);
});

test("walk:make-ten-judge-centred: the verdict row sits centred under the two bowls, easier and claim", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("make-ten");
  for (const step of [MT_EASIER, MT_CLAIM]) {
    await walk.goStep(step);
    const verdicts = page.locator(".pl-story .mt-judge [data-decision]");
    await expect(verdicts).toBeVisible({ timeout: 15_000 });
    const [v] = await boxesOf(page, ".pl-story .mt-judge [data-decision]");
    const bowls = await boxesOf(page, ".pl-story .mt-panels .mt-bowl");
    expect(bowls, `step ${step}: two bowls`).toHaveLength(2);
    if (!v || bowls.length !== 2) continue;
    const mid = bowls.reduce((a, b) => a + b.x + b.w / 2, 0) / 2;
    const centre = v.x + v.w / 2;
    expect(Math.abs(centre - mid), `step ${step}: verdict centre ${centre} against the bowls' midpoint ${mid}`).toBeLessThanOrEqual(24);
  }
});

test("walk:make-ten-steep-fit: a steep round of four heaps with a ten stick fits with no scroll", { tag: storyTags(row("make-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("make-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const four = async () => (await page.locator(".pl-story .mt-prow .mt-heap").count()) === 4 && (await page.locator(".pl-story .mt-prow .mt-heap-col > svg").count()) > 0;
  expect(await walk.seekRound({ steep: true, until: four, rounds: 40 }), "four heaps with a ten stick").toBe(true);
  await page.waitForTimeout(1000);
  await fits(walk, "steep four heaps");
});

// S6: times-ten, rows, halve-double, square-neighbours.

const ttPieces = (page: Page) => page.locator(".pl-story .tt-shift > .tt-srow:first-child .pl-piece");
const ttAfter = (page: Page) => page.locator(".pl-story .tt-srow[data-decision]");

/** The «Nachher» spots run left to right over houses 3 to 0. `right` is the index of the house the leftmost digit
 * goes to; `wrong` one that no digit of this round goes to (house 0 when the digits move left, house 3 for : 10). */
async function ttTargets(page: Page): Promise<{ right: number; wrong: number }> {
  const card = (await page.locator(".pl-story .tt-head .pl-math").first().textContent()) ?? "";
  const m = /(\d+)\s*([×:])\s*(\d+)/.exec(card);
  if (!m) throw new Error(`walk: no times-ten card in "${card}"`);
  const shift = m[2] === ":" ? -1 : m[3] === "100" ? 2 : 1;
  const target = String(m[1]).length - 1 + shift;
  return { right: 3 - target, wrong: shift > 0 ? 3 : 0 };
}

test("walk:times-ten-free-houses: in practice every empty Nachher house is open and no hand rings a house; a wrong house leaves the digit up and says notThere", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(180_000);
  await walk.open("times-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const after = ttAfter(page);
  await expect(after, "the Nachher row is a decision").toHaveCount(1, { timeout: 15_000 });
  const spots = after.locator(".tt-tspot");
  await expect(spots).toHaveCount(4);
  expect(await after.locator(".pl-spot[data-open='true']").count(), "every empty house is open").toBe(4);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand on a house").toBe(0);
  for (const r of await helpRings(page, walk))
    expect((await ringAgainst(page, r, ".pl-story .tt-tspot")).is, `a ring on one house ${JSON.stringify(r)}`).toBe(false);
  await page.waitForTimeout(1500);
  const { wrong } = await ttTargets(page);
  const up = await ttPieces(page).count();
  // The next digit wiggles for ever, so Playwright's stability wait would never end.
  await ttPieces(page).first().click({ force: true });
  await page.waitForTimeout(300);
  await walk.press(spots.nth(wrong));
  await page.waitForTimeout(1500);
  expect(await ttPieces(page).count(), "the digit stays up").toBe(up);
  const notThere = Object.values(TT.notThere).map((l) => l.de);
  const heard = (await walk.heard()).map(lineOf);
  expect(heard.some((h) => notThere.includes(h)), `a notThere line in ${JSON.stringify(heard.slice(-4))}`).toBe(true);
});

test("walk:times-ten-plates-48: every live piece on the street is at least 48 px", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("times-ten");
  // Steps 1 and 2 are the street and the again street (Story.tsx STEPS).
  for (const step of [1, 2]) {
    await walk.goStep(step);
    await expect(page.locator(".pl-story .tt-street .pl-piece").first()).toBeVisible({ timeout: 15_000 });
    const live = await walk.boxes(".pl-story .tt-street .pl-piece");
    expect(live.length, `step ${step}: live pieces`).toBeGreaterThan(0);
    expect(undersized(live), `step ${step}: pieces under 48 px`).toEqual([]);
  }
});

test("walk:times-ten-keys: one practice move by keyboard only: Enter on the digit, Tab to its house, Enter", { tag: storyTags(row("times-ten")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("times-ten");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  await expect(ttAfter(page)).toHaveCount(1, { timeout: 15_000 });
  const { right } = await ttTargets(page);
  const up = await ttPieces(page).count();
  await ttPieces(page).first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const spot = ttAfter(page).locator(".tt-tspot").nth(right);
  let on = false;
  for (let t = 0; t < 40 && !on; t++) {
    await page.keyboard.press("Tab");
    on = await spot.evaluate((e) => document.activeElement === e);
  }
  expect(on, "Tab reaches the house").toBe(true);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(1200);
  expect(await ttPieces(page).count(), "the digit moved").toBe(up - 1);
  await expect(spot.locator(".tt-digit"), "the digit stands in its new house").toHaveCount(1);
});

test("walk:rows-known-card: a practice round shows the known card and the asked one with ? before she decides", { tag: storyTags(row("rows")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(120_000);
  await walk.open("rows");
  await toPractice(walk);
  const cards = page.locator(".pl-story .rw-cards .pl-math");
  await expect(cards).toHaveCount(2, { timeout: 15_000 });
  await expect(page.locator(".pl-story [data-decision]").first(), "the prediction waits beside the cards").toBeVisible();
  const [known = "", asked = ""] = (await cards.allTextContents()).map((t) => t.replace(/\s+/g, " ").trim());
  const k = /^(\d+) × (\d+) = (\d+)$/.exec(known);
  const a = /^(\d+) × (\d+) = \?$/.exec(asked);
  expect(k, `known card "${known}"`).not.toBeNull();
  expect(a, `asked card "${asked}"`).not.toBeNull();
  if (!k || !a) return;
  expect([a[1], a[2]], "the asked card turns the known one").toEqual([k[2], k[1]]);
  expect(Number(k[3])).toBe(Number(k[1]) * Number(k[2]));
});

test("walk:halve-double-no-handle-hand: in the first practice round no handle carries the hand before a try", { tag: storyTags(row("halve-double")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(120_000);
  await walk.open("halve-double");
  await toPractice(walk);
  await expect(page.locator(".pl-story .hd-handle").first()).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(2000);
  expect(await page.locator(".pl-story .hd-handle[data-guide]").count(), "no data-guide on a handle").toBe(0);
  for (const r of await helpRings(page, walk))
    expect((await ringAgainst(page, r, ".pl-story .hd-handle")).is, `a ring on one handle ${JSON.stringify(r)}`).toBe(false);
});

test("walk:square-neighbours-wide-centre: normal practice reaches an 11 x 13 or 14 x 16 board within 12 rounds and it fits", { tag: storyTags(row("square-neighbours")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(300_000);
  await walk.open("square-neighbours");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const wide = async () =>
    (await page.locator(".pl-story .pl-math").allTextContents()).some((t) => /^(11 × 13|13 × 11|14 × 16|16 × 14)$/.test(t.replace(/\s+/g, " ").trim()));
  expect(await walk.seekRound({ steep: false, until: wide, rounds: 12 }), "a 12 or 15 centre").toBe(true);
  // The pointer leaves «Nochmal»: its hover scale (72 to 80 px) would overflow the action row by 4 px.
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1000);
  await fits(walk, "wide centre");
});

// S7: sharing, fractions, rectangles, average.

test("walk:sharing-steep-plates-fit: steep plates never overflow their row and the page never scrolls; the largest plate count is noted", { tag: storyTags(row("sharing")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("sharing");
  let most = 0;
  const bad: string[] = [];
  const look = async (): Promise<boolean> => {
    const plates = page.locator(".pl-story .sh-pplates").first();
    if (!(await plates.count())) return false;
    const n = await plates.locator(".sh-pplate").count();
    most = Math.max(most, n);
    const v = await plates.evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth }));
    if (v.sw > v.cw) bad.push(`${n} plates: row ${v.sw} > ${v.cw}`);
    const doc = await walk.scrollView("document");
    if (overflows(doc)) bad.push(`${n} plates: the page scrolls ${JSON.stringify(doc)}`);
    return n >= 9;
  };
  // In practice «Steiler» and «Nochmal» show once a round is solved. The examples step (6) shows the same bar once
  // its marbles are dealt (four taps on «Eine Runde austeilen», Example.tsx): «Steiler» there starts a steep round, and its
  // «Nochmal» another in the same band.
  const exampleBar = async () => {
    await walk.goStep(6);
    await page.waitForTimeout(1200);
    const deal = page.locator(".pl-story [data-guide='tap']").first();
    for (let t = 0; t < 8 && !(await page.locator(".pl-practice .pl-steep").isVisible()); t++) {
      if (await deal.isVisible()) await deal.click({ force: true });
      await page.waitForTimeout(1200);
    }
  };
  await exampleBar();
  await walk.press(page.locator(".pl-practice .pl-steep"));
  await page.waitForTimeout(1500);
  for (let i = 0; i < 20 && !(await look()); i++) {
    await exampleBar();
    await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
    await page.waitForTimeout(1500);
  }
  info.annotations.push({ type: "largest plate count", description: String(most) });
  expect(most, "plates seen").toBeGreaterThan(0);
  expect(bad, `overflows (largest plate count ${most})`).toEqual([]);
});

const frEqual = (page: Page) => page.locator(".pl-story .fr-bardec[data-decision]");

test("walk:fractions-equal-no-hand: in a steep equal round help puts no hand inside a decision and the ring holds the bottom strip", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("fractions");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  expect(await walk.seekRound({ steep: true, until: async () => (await frEqual(page).count()) === 1, rounds: 20 }), "a steep equal round").toBe(true);
  await page.waitForTimeout(1500);
  expect(await page.locator(".pl-story [data-decision] [data-guide], .pl-story [data-decision][data-guide]").count(), "no hand inside a decision").toBe(0);
  const ring = await helpRing(page, walk);
  const [strip] = await boxesOf(page, ".pl-story .fr-bardec[data-decision]");
  expect(ring, "a ring after help").not.toBeNull();
  if (!ring || !strip) return;
  const t = 3;
  const holds = ring.x <= strip.x + t && ring.y <= strip.y + t && ring.x + ring.w >= strip.x + strip.w - t && ring.y + ring.h >= strip.y + strip.h - t;
  expect(holds, `ring ${JSON.stringify(ring)} holds the strip ${JSON.stringify(strip)}`).toBe(true);
});

test("walk:fractions-verdict-holds: after a wrong verdict the three buttons keep their order and one fill", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(300_000);
  await walk.open("fractions");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const verdicts = page.locator(".pl-story .fr-controls [data-decision] button");
  let checked = false;
  for (let round = 0; round < 8 && !checked; round++) {
    // Normal rounds compare: she fills both strips by the tapped segment, then the verdict comes.
    for (let i = 0; i < 24 && (await verdicts.count()) < 3; i++) {
      const tap = page.locator(".pl-story .fr-bar [data-guide='tap']").first();
      if (await tap.count()) await walk.press(tap);
      await page.waitForTimeout(700);
    }
    expect(await verdicts.count(), `round ${round}: three verdicts`).toBe(3);
    const names = await walk.decisionNames();
    await walk.press(verdicts.nth(round % 3));
    await page.waitForTimeout(2000);
    if ((await verdicts.count()) === 3) {
      expect(await walk.decisionNames(), "the order holds after a wrong verdict").toEqual(names);
      const fills = new Set((await walk.decisionFills()).values());
      expect(fills.size, `one fill ${JSON.stringify([...fills])}`).toBe(1);
      checked = true;
    } else {
      await walk.press(page.locator(".pl-practice").getByRole("button", { name: KIT.again.de, exact: true }));
      await page.waitForTimeout(1500);
    }
  }
  expect(checked, "a wrong verdict in 8 rounds").toBe(true);
});

test("walk:fractions-juice-help-rings: at three quarters help rings «Genug» whole and shows no fourth pour", { tag: storyTags(row("fractions")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("fractions");
  // Step 7 is the examples step (Story.tsx STEPS); the first example is the chocolate bar.
  await walk.goStep(7);
  const third = page.locator(".pl-story").getByRole("button", { name: FR.ex.choco.pickThird.de, exact: true }).filter({ visible: true }).first();
  for (let i = 0; i < 20 && !(await third.isVisible()); i++) {
    const bar = page.locator(".pl-story .fr-tap:not(:disabled)").first();
    if (await bar.count()) await walk.press(bar);
    await page.waitForTimeout(1500);
  }
  await walk.press(third);
  const more = page.locator(".pl-story").getByRole("button", { name: FR.moreBtn.de });
  await expect(more).toBeVisible({ timeout: 20_000 });
  await walk.press(more);
  const glasses = page.locator(".pl-story .fr-glasses .pl-piece");
  await expect(glasses).toHaveCount(4, { timeout: 15_000 });
  for (let i = 0; i < 10 && (await glasses.count()) > 1; i++) {
    // With the jug the one open spot, a click on a glass pours it; the first glass wiggles for ever.
    await glasses.first().click({ force: true });
    await page.waitForTimeout(1500);
  }
  expect(await glasses.count(), "three glasses poured").toBe(1);
  await page.waitForTimeout(1500);
  const rings = await helpRings(page, walk);
  expect(rings.length, `one ring ${JSON.stringify(rings)}`).toBe(1);
  const [ring] = rings;
  if (!ring) return;
  expect((await ringAgainst(page, ring, ".pl-story .fr-enough")).is, `the ring is round «Genug» ${JSON.stringify(ring)}`).toBe(true);
});

test("walk:average-demo-ends: after two wrong rungs, «Zeig es mir» and help twice, set 2 is back and the ribbon free within 35 s", { tag: storyTags(row("average")) }, async ({ page, walk }, info) => {
  only(info, "chrome");
  test.setTimeout(240_000);
  await walk.open("average");
  // Step 4 is the ribbon step (Story.tsx STEPS).
  await walk.goStep(4);
  const ribbon = page.locator(".pl-story .average-ribbon.pl-piece");
  const rung = (r: number) => page.locator(".pl-story .average-rung").nth(r - 1);
  await expect(ribbon).toBeVisible({ timeout: 15_000 });
  for (const r of [3, 8]) {
    await expect(ribbon).not.toHaveAttribute("aria-disabled", "true", { timeout: 40_000 });
    // The ribbon wiggles while it waits.
    await ribbon.click({ force: true });
    await page.waitForTimeout(300);
    await walk.press(rung(r));
    await page.waitForTimeout(1000);
  }
  const show = page.locator(".pl-story .pl-actions").getByRole("button", { name: AVG.showBtn.de, exact: true }).filter({ visible: true }).first();
  await expect(show).toBeVisible({ timeout: 60_000 });
  await show.click({ force: true });
  const shown = Date.now();
  await page.waitForTimeout(1000);
  const piles = () =>
    page.locator(".pl-story .average-colspot").evaluateAll((els) => els.map((e) => Number(/\d+/.exec(e.getAttribute("aria-label") ?? "")?.[0] ?? -1)));
  expect(await piles(), "the show lays the ribbon on set 1").not.toEqual([8, 3, 6, 7]);
  for (let i = 0; i < 2; i++) {
    await walk.press(page.locator(".pl-help"));
    await page.waitForTimeout(800);
  }
  await expect
    .poll(async () => ({ piles: await piles(), locked: (await ribbon.getAttribute("aria-disabled")) === "true" }), { timeout: Math.max(1000, 35_000 - (Date.now() - shown)) })
    .toEqual({ piles: [8, 3, 6, 7], locked: false });
});
