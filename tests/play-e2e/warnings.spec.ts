// Against the dev server (dev-warnings project): DEV warnings stay quiet on every step of the walked stories
// (K5 structure checks included), and the DEV crash probe takes her Home (K10).
import { KIT } from "../../src/play/kit/text.ts";
import { ALLOW } from "../../scripts/text-allow.ts";
import { expect, test } from "./fixtures.ts";
import { WALKED } from "./stories.ts";

/** Enforced by `npm run text:check` with its allowlist, so here only noted, each with the allowlist it belongs to. */
const NOTED: readonly (readonly [RegExp, keyof typeof ALLOW | null])[] = [
  [/^\[voice\] no recording/, null],
  [/^\[kit\] line over/, "long-line"],
  [/^\[kit\] WhyChooser: the right card stands out/, "why-card"],
  [/^\[kit\] \d+ steps, more than \d+/, "steps"],
];

for (const id of WALKED) {
  test(`${id}: no DEV warning on any step or during 10 s of deciding (walk:K5-console)`, async ({ page, walk }) => {
    test.setTimeout(180_000);
    const warnings: string[] = [];
    page.on("console", (m) => {
      if (m.type() !== "warning" && m.type() !== "error") return;
      const text = m.text();
      const noted = NOTED.find(([re]) => re.test(text));
      if (noted) {
        const list = noted[1];
        // long-line entries are text paths (stories/<id>/text.ts|lang|...), the others story ids.
        const hit = list === "long-line" ? ALLOW[list].some((e) => e.startsWith(`stories/${id}/`)) : list && ALLOW[list].includes(id);
        const allowed = hit ? " (allowlisted)" : "";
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
