// Against the dev server (dev-warnings project): DEV warnings stay quiet on every step of the playtest stories
// (K5 structure checks included), and the DEV crash probe takes her Home (K10).
import { KIT } from "../../src/play/kit/text.ts";
import { ALLOW } from "../../scripts/text-allow.ts";
import { expect, test } from "./fixtures.ts";
import { PLAYTEST } from "./stories.ts";

/** Enforced by `npm run text:check` with its allowlist, so here only noted. */
const NOTED = [/^\[voice\] no recording/, /^\[kit\] line over/, /^\[kit\] WhyChooser: the right card stands out/];

for (const id of PLAYTEST) {
  test(`${id}: no DEV warning on any step or during 10 s of deciding (walk:K5-console)`, async ({ page, walk }) => {
    test.setTimeout(180_000);
    const warnings: string[] = [];
    page.on("console", (m) => {
      if (m.type() !== "warning" && m.type() !== "error") return;
      const text = m.text();
      if (NOTED.some((re) => re.test(text))) {
        const allowed = ALLOW["why-card"].includes(id) ? " (allowlisted)" : "";
        if (!test.info().annotations.some((a) => a.description === text)) test.info().annotations.push({ type: `noted${allowed}`, description: text });
      } else if (m.type() === "warning") warnings.push(text);
    });
    await walk.open(id);
    const n = await walk.stepCount();
    for (let i = 0; i < n; i++) {
      await walk.goStep(i);
      await page.waitForTimeout(1500);
    }
    const step = await walk.findDecisionStep();
    expect(step).not.toBe(-1);
    await page.waitForTimeout(10_000);
    expect(warnings).toEqual([]);
  });
}

for (const kind of ["render", "handler", "rejection"] as const) {
  test(`walk:K10-crash-${kind}: a story that fails takes her Home, where a door opens`, async ({ page, walk }) => {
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
