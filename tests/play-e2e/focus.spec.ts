// The keyboard ring (K9): on every step's first screen, Tab reaches each control of the story and each shows the
// kit's 4 px ring (`outline: 4px solid var(--violet)`, play.css); on the decision, Tab reaches every choice.
import { expect, test } from "./fixtures.ts";
import { DEEP, STORIES, runsOn, storyTags } from "./stories.ts";

/** The story's controls and the step bar's; the shell's own buttons (gear, languages, Home) keep frame.css's ring. */
const OURS = ".pl-story *, .pl-step-dot, .pl-step-arrow";
const CHOICES = ".pl-story [data-decision] :is(.pl-big, .pl-choice, .pl-why-card)";

for (const s of STORIES) {
  const id = s.id;
  test(`walk:K9-focus ${id}: every step's controls show a 4 px ring; Tab reaches every choice of the decision`, { tag: storyTags(s) }, async ({ page, walk }, info) => {
    test.skip(!runsOn("focus", info.project.name, s, DEEP), "matrix");
    test.setTimeout(240_000);
    await walk.open(id);
    const n = await walk.stepCount();
    const thin = new Set<string>();
    for (let i = 0; i < n; i++) {
      await walk.goStep(i);
      await page.waitForTimeout(700);
      await page.locator("body").focus();
      // The wrap is the first control met again, by element: pieces may share one label (apples: T.apple).
      await page.evaluate(() => {
        (window as unknown as { __ktFocusSeen?: WeakSet<Element> }).__ktFocusSeen = new WeakSet();
      });
      for (let t = 0; t < 60; t++) {
        await page.keyboard.press("Tab");
        const hit = await page.evaluate((ours) => {
          const e = document.activeElement;
          if (!e || e === document.body || !e.matches(ours)) return null;
          const seen = ((window as unknown as { __ktFocusSeen?: WeakSet<Element> }).__ktFocusSeen ??= new WeakSet());
          const again = seen.has(e);
          seen.add(e);
          // A control may draw its ring on an inner shape (the clock's turn disc); the ring is still the kit's.
          const at = [e, ...e.children].find((x) => {
            const c = getComputedStyle(x);
            return c.outlineStyle !== "none" && c.outlineWidth !== "0px";
          });
          // The ring as drawn: a story drawn under CSS zoom (neighbours at 0.76) scales its outline too.
          const ring = at ? getComputedStyle(at) : null;
          const zoom = (at as (Element & { currentCSSZoom?: number }) | undefined)?.currentCSSZoom ?? 1;
          const width = ring ? Math.round(parseFloat(ring.outlineWidth) * zoom * 100) / 100 : 0;
          const label = (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
          return { again, name: `${e.tagName.toLowerCase()}.${[...e.classList].join(".")} "${label}"`, ring: ring ? `${width}px ${ring.outlineStyle}` : "none" };
        }, OURS);
        if (!hit) continue;
        if (hit.again) break;
        if (hit.ring !== "4px solid") thin.add(`step ${i + 1}: ${hit.name} ${hit.ring}`);
      }
    }
    expect([...thin], "controls without the 4 px ring").toEqual([]);

    if (s.decision === "none") return;
    await walk.findDecisionStep();
    // A story's first decision may be its own buttons (float-sink's guess): the next decision with kit choices.
    for (let i = (await walk.currentStep()) + 1; i < n && !(await page.locator(CHOICES).nth(1).waitFor({ timeout: 4000 }).then(() => true, () => false)); i++)
      await walk.goStep(i);
    await expect(page.locator(CHOICES).first()).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
    const want = await page.locator(CHOICES).count();
    const reached = new Set<string>();
    await page.locator("body").focus();
    for (let t = 0; t < 80 && reached.size < want; t++) {
      await page.keyboard.press("Tab");
      const name = await page.evaluate((sel) => {
        const e = document.activeElement;
        return e && e.matches(sel) ? (e.textContent ?? "").trim() : null;
      }, CHOICES);
      if (name !== null) reached.add(name);
    }
    expect(reached.size, "choices reached by Tab").toBe(want);
  });
}
