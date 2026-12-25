// Against the dev server (dev-warnings project): DEV warnings stay quiet on every step of every walked story
// (K5 structure checks included), and the DEV crash probe takes her Home (K10).
import { KIT } from "../../src/play/kit/text.ts";
import { ALLOW } from "../../scripts/text-allow.ts";
import { expect, test } from "./fixtures.ts";
import { DEEP, KIT_TAGS, STORIES, runsOn, storyTags } from "./stories.ts";

/** Noted, not failed: a missing recording (placeholder clips), and the two text:check findings its allowlist keeps
 * for this folder. The same finding for a folder not on the list fails, like every other warning. */
const NOTED: readonly (readonly [RegExp, keyof typeof ALLOW | null])[] = [
  [/^\[voice\] no recording/, null],
  [/^\[kit\] line over/, "long-line"],
  [/^\[kit\] WhyChooser: the right card stands out/, "why-card"],
  [/^\[kit\] \d+ steps, more than \d+/, "steps"],
];

for (const s of STORIES) {
  const id = s.id;
  test(`${id}: no DEV warning on any step or during 10 s of deciding (walk:K5-console)`, { tag: storyTags(s) }, async ({ page, walk }, info) => {
    test.skip(!runsOn("warnings", info.project.name, s, DEEP), "matrix");
    test.setTimeout(180_000);
    const warnings: string[] = [];
    page.on("console", (m) => {
      if (m.type() !== "warning" && m.type() !== "error") return;
      const text = m.text();
      const noted = NOTED.find(([re]) => re.test(text));
      const list = noted?.[1];
      // long-line entries are text paths (stories/<id>/text.ts|lang|...), the others story ids.
      const allowed = !list || (list === "long-line" ? ALLOW[list].some((e) => e.startsWith(`stories/${id}/`)) : ALLOW[list].includes(id));
      if (noted && allowed) {
        if (!test.info().annotations.some((a) => a.description === text)) test.info().annotations.push({ type: list ? "noted (allowlisted)" : "noted", description: text });
      } else if (m.type() === "warning" || noted) warnings.push(text);
    });
    await walk.open(id);
    const n = await walk.stepCount();
    for (let i = 0; i < n; i++) {
      await walk.goStep(i);
      await page.waitForTimeout(1500);
    }
    const step = await walk.findDecisionStep();
    if (s.decision !== "none") expect(step).not.toBe(-1);
    await page.waitForTimeout(10_000);
    expect(warnings).toEqual([]);
  });
}

for (const kind of ["render", "handler", "rejection"] as const) {
  test(`walk:K10-crash-${kind}: a story that fails takes her Home, where a door opens`, { tag: [...KIT_TAGS] }, async ({ page, walk }) => {
    walk.allowErrors(/dev crash|\[shell\] story crashed|The above error occurred/);
    await walk.open("apples");
    await walk.press(page.locator(".pl-step-arrow").last());
    await page.waitForTimeout(500);
    // App.tsx declares window.__kittyCrash; this project does not compile App.tsx.
    await page.evaluate((k) => (window as unknown as { __kittyCrash?: (kind: string) => void }).__kittyCrash?.(k), kind);
    await expect.poll(() => new URL(page.url()).hash, { timeout: 3000 }).toBe("");
    await expect(page.locator(".pl-doors")).toBeVisible();
    await expect(page.locator(".pl-bubble p")).toHaveText(KIT.homeAsk.de);
    await walk.press(page.locator(".pl-door").first());
    await expect(page.locator(".pl-door-head")).toBeVisible();
    await expect(page.locator(".pl-story .pl-tile").first()).toBeVisible();
  });
}
