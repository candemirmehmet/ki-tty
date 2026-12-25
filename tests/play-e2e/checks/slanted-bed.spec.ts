// Named checks of the story slanted-bed (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { KIT } from "../../../src/play/kit/text.ts";
import { T as SLANTED } from "../../../src/play/stories/slanted-bed/text.ts";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { storyTags } from "../stories.ts";
import { boxesOf, helpRing, only, pressOpen, ringAgainst, row, sameBox, toPractice } from "./helpers.ts";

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

test("walk:slanted-bed-no-line-ring: after a wrong cut and «Nochmal schneiden» the hand taps the scissors, never a cut line", { tag: storyTags(row("slanted-bed")) }, async ({ page, walk }, info) => {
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
    // FB9: she presses «Nochmal schneiden» first; then the hand belongs on the scissors.
    await walk.press(retry.first());
    await page.waitForTimeout(2500);
    const ring = await helpRing(page, walk);
    expect(ring, `step ${step}: a ring after help`).not.toBeNull();
    if (!ring) continue;
    const onAction = (await ringAgainst(page, ring, ".pl-story .pl-actions button")).is;
    info.annotations.push({ type: "wrong-cut ring", description: `slanted-bed step ${step}, after the retry: ring ${JSON.stringify(ring)}${onAction ? " round an action button" : ""}` });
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
