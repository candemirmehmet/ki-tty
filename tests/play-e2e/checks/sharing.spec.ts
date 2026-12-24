// Named checks of the story sharing (R-S6), each with the story's tags so a story or package walk runs it.
import { KIT } from "../../../src/play/kit/text.ts";
import { expect, test } from "../fixtures.ts";
import { overflows } from "../measure.ts";
import { storyTags } from "../stories.ts";
import { only, row } from "./helpers.ts";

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
