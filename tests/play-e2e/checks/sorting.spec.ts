// Named checks of the story sorting (R-S6), each with the story's tags so a story or package walk runs it.
import type { Page } from "@playwright/test";
import { expect, lineOf, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { ringMarksOneOption } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { actionRow, boxesOf, fits, helpRing, only, pressOpen, ringAgainst, row, toPractice } from "./helpers.ts";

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
