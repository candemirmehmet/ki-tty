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
