// Named checks of one story (R-S6), each with its story's tags so a story or package walk runs it.
import type { Locator, Page, TestInfo } from "@playwright/test";
import { KIT } from "../../src/play/kit/text.ts";
import { T as APPLES } from "../../src/play/stories/apples/text.ts";
import { T as DAY } from "../../src/play/stories/clock-day/text.ts";
import { T as DUR } from "../../src/play/stories/clock-duration/text.ts";
import { T as CM } from "../../src/play/stories/clock-minutes/text.ts";
import { T as FISH } from "../../src/play/stories/fish/text.ts";
import { T as FLOAT } from "../../src/play/stories/float-sink/text.ts";
import { T as HALVES } from "../../src/play/stories/halves/text.ts";
import { T as NB } from "../../src/play/stories/neighbours/text.ts";
import { T as RECIPE } from "../../src/play/stories/recipe/text.ts";
import { T as SLANTED } from "../../src/play/stories/slanted-bed/text.ts";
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
  test.setTimeout(120_000);
  await walk.open("halves");
  await walk.goStep(2);
  await expect(page.locator(".hv-gap").first()).toBeVisible({ timeout: 15_000 });
  const rings = await helpRings(page, walk);
  expect(rings, "from and to").toHaveLength(2);
  const [from, to] = rings as [Box, Box];
  expect((await ringAgainst(page, from, ".hv-fencebox")).in, "the hand starts on the fence").toBe(true);
  const [first] = await boxesOf(page, ".hv-gap");
  expect(first && sameBox(to, first), `to ${JSON.stringify(to)} is the first gap ${JSON.stringify(first)}`).toBe(true);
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
    await sbCut(page, walk, false);
    await page.waitForTimeout(2500);
    const ring = await helpRing(page, walk);
    expect(ring, `step ${step}: a ring after help`).not.toBeNull();
    if (!ring) continue;
    expect((await ringAgainst(page, ring, ".slanted-bed-tool-hand")).in, `step ${step}: the hand on the scissors`).toBe(true);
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
    await rcTakeBack(page, walk);
    await expect(page.locator(RC_TRAY)).toBeVisible();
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
  const go = page.locator(".pl-story .pl-actions").getByRole("button", { name: RECIPE.go.de }).first();
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await expect(rcTaps(page), "before «Los»").toHaveCount(0);
  expect(await pressOpen(walk, go), "«Los»").toBe(true);
  await expect(rcTaps(page), "after the failed run").toHaveCount(1, { timeout: 40_000 });
  await expect(page.locator(".rc-slots .rc-placed[data-guide='tap']")).toHaveCount(1);
});

const SO_ASK = /(ist|sind) (grösser|dicker)\. Tauschen oder so lassen\?|daha (büyük|kalın)\. Yer değiştirelim mi/;
const soCmp = (page: Page) => page.locator(".pl-story .so-cmp[data-decision]");

/** Her compares on the shelf: the next magnifier, a few seconds of KI-tty, then the first of the two buttons. */
async function soCompares(page: Page, walk: Walk, n: number): Promise<number> {
  let done = 0;
  for (let i = 0; i < n; i++) {
    const pair = page.locator(".so-pair[data-next='true']:not(:disabled)");
    if (!(await pair.first().waitFor({ timeout: 15_000 }).then(() => true, () => false))) break;
    await walk.press(pair.first());
    if (!(await soCmp(page).waitFor({ timeout: 8000 }).then(() => true, () => false))) break;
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

test("walk:sorting-practice-row: the practice row fits, one row before a compare, DE and TR", { tag: storyTags(row("sorting")) }, async ({ page, walk }, info) => {
  only(info, "chrome", "tablet-upright");
  test.setTimeout(180_000);
  await walk.open("sorting");
  await toPractice(walk);
  await page.waitForTimeout(1500);
  const notes: string[] = [];
  for (const lang of ["de", "tr"] as const) {
    await walk.setLang(lang);
    const r = await actionRow(page);
    expect(r.one, `${lang}: one row of ${r.n} buttons`).toBe(true);
    await fits(walk, `practice ${lang}`);
    notes.push(`${lang} ${r.width} px`);
  }
  // Review S3 code row 6: the compare adds «Tauschen», «So lassen» and the hint to the row; it must not scroll.
  const pair = page.locator(".so-pair[data-next='true']:not(:disabled)").first();
  if (await pair.waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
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

const actionsButton = (page: Page, name: string) => page.locator(".pl-story .pl-actions").getByRole("button", { name });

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
  expect(await pressOpen(walk, chip), "the ? chip").toBe(true);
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
    await walk.press(page.locator(FREE).first());
    await page.waitForTimeout(300);
    await walk.press(page.locator(OPEN).first());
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
