// Landscape-first checks of the kit: the story area each Round 2 story gets, and the lifted scale's box.
import { expect, test } from "./fixtures.ts";
import { STORY_MIN, overflows } from "./measure.ts";
import { KIT_TAGS, STORIES, storyTags } from "./stories.ts";
import { only, row, storyArea } from "./checks/helpers.ts";

/** balance plus every row of the Round 2 package: each story's own walk runs its test once its row is there. */
const LANDSCAPE = [row("balance"), ...STORIES.filter((s) => s.pkg === "R2")];

for (const s of LANDSCAPE) {
  test(`walk:L-A-landscape-area ${s.id}: KI-tty left of the story, story at least 660 x 640, no sideways scroll`, { tag: [...new Set([...KIT_TAGS, ...storyTags(s)])] }, async ({ page, walk }, info) => {
    only(info, "tablet-landscape");
    await walk.open(s.id);
    await expect(page.locator(".pl-story")).toBeVisible();
    await page.waitForTimeout(800);
    const cat = await page.locator(".pl-kitty-col").evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const story = await page.locator(".pl-story").evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const area = await storyArea(page);
    info.annotations.push({ type: "story area", description: `${area.w} x ${area.h}` });
    expect(cat.right, "KI-tty's column ends left of the story").toBeLessThanOrEqual(story.left + 1);
    expect(area.w, "story width").toBeGreaterThanOrEqual(STORY_MIN.width);
    expect(area.h, "story height").toBeGreaterThanOrEqual(STORY_MIN.height);
    const doc = await walk.scrollView("document");
    expect(doc.scrollW, `no sideways scroll ${JSON.stringify(doc)}`).toBeLessThanOrEqual(doc.clientW + 1);
    expect(overflows(await walk.scrollView(".pl-story")), "the story scrolls").toBe(false);
  });
}

test("walk:balance-scale-same-box: on the take step the lifted scale keeps its 540 px box and 256 px pans", { tag: [...new Set([...KIT_TAGS, ...storyTags(row("balance"))])] }, async ({ page, walk }, info) => {
  only(info, "chrome");
  await walk.open("balance");
  // Story.tsx STEPS: intro, take, ...
  await walk.goStep(1);
  const scale = page.locator(".pl-story .bl-scale");
  await expect(scale).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(800);
  expect(Math.abs(((await scale.boundingBox())?.width ?? 0) - 540), "scale width 540").toBeLessThanOrEqual(1);
  const pans = await page.locator(".pl-story .bl-scale .pl-scale-pan").evaluateAll((es) => es.map((e) => e.getBoundingClientRect().width));
  expect(pans).toHaveLength(2);
  for (const w of pans) expect(Math.abs(w - 256), `pan width ${w}`).toBeLessThanOrEqual(1);
});

// No story passes `under` yet, so this builds the scale's own markup at 452 px beside the live one (the kit's
// style is on the page) with a chip under the right pan only, and measures it. Keep it in step with BalanceScale.
test("walk:balance-scale-under: at 452 px with a chip under one pan the level scale stays level and the stems reach the beam", { tag: [...new Set([...KIT_TAGS, ...storyTags(row("balance"))])] }, async ({ page, walk }, info) => {
  only(info, "chrome");
  await walk.open("balance");
  await walk.goStep(1);
  await expect(page.locator(".pl-story .bl-scale")).toBeVisible({ timeout: 15_000 });
  const m = await page.evaluate(() => {
    const host = document.createElement("div");
    host.style.cssText = "position: fixed; left: 0; top: 0; z-index: 9999; background: #fff";
    host.innerHTML = `<div class="pl-scale" style="--pl-scale-w: 452px; --pl-scale-pan: 212px">
      <div class="pl-scale-pans">
        <div class="pl-scale-pan"><div class="pl-scale-load"><span style="width:104px;height:104px"></span></div><div class="pl-scale-dish"></div></div>
        <div class="pl-scale-pan"><div class="pl-scale-load"></div><div class="pl-scale-dish"></div></div>
      </div>
      <div class="pl-scale-stand"><div class="pl-scale-beam"></div><div class="pl-scale-post"></div><div class="pl-scale-foot"></div></div>
      <div class="pl-scale-unders"><div class="pl-scale-under"></div><div class="pl-scale-under"><span style="display:block;width:120px;height:36px"></span></div></div>
    </div>`;
    document.body.append(host);
    const r = (sel: string) => [...host.querySelectorAll(sel)].map((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const out = { root: r(".pl-scale")[0]!, dishes: r(".pl-scale-dish"), beam: r(".pl-scale-beam")[0]!, foot: r(".pl-scale-foot")[0]!, chip: r(".pl-scale-under span")[0]! };
    host.remove();
    return out;
  });
  expect(m.root.width, "scale width").toBeCloseTo(452, 0);
  expect(m.dishes).toHaveLength(2);
  expect(Math.abs(m.dishes[0]!.top - m.dishes[1]!.top), "both dishes at one height while level").toBeLessThanOrEqual(1);
  // The stem hangs 14 px under the dish (dish ::after).
  for (const d of m.dishes) expect(d.bottom + 14, "the stem reaches the beam").toBeGreaterThanOrEqual(m.beam.top);
  expect(m.chip.top - 18, "the chip clears the foot at full swing").toBeGreaterThanOrEqual(m.foot.bottom);
  expect(m.chip.bottom + 18, "the chip stays inside the scale at full swing").toBeLessThanOrEqual(m.root.bottom + 1);
  expect(Math.abs((m.chip.left + m.chip.right) / 2 - (m.dishes[1]!.left + m.dishes[1]!.right) / 2), "the chip sits under its pan").toBeLessThanOrEqual(1);
});
