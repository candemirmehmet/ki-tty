// Layout on every screen of the walked stories: nothing scrolls, targets are 48 px on the tablet, the step
// bar fits (K9), the kit's colours and focus ring (K9), and the tablet both ways round (K11, Review Focus 5).
import { readdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { RESUME_KEY } from "../../src/play/kit/resume.ts";
import { COLOR } from "../../src/play/stories/times-board/art.tsx";
import { expect, lineOf, test } from "./fixtures.ts";
import { STORY_MIN, overflows, undersized } from "./measure.ts";
import { TABLETS, TARGETS, checkScreen } from "./mid/types.ts";
import { WALKED } from "./stories.ts";
import type { PlaytestId } from "./stories.ts";

const UPRIGHT_AREA: readonly PlaytestId[] = ["apples", "float-sink", "garden"];

const box = async (page: Page, sel: string) => {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error(`walk: no box for ${sel}`);
  return b;
};

for (const id of WALKED) {
  test(`${id}: every step and practice fit, targets 48 px on the tablet`, async ({ page, walk }, info) => {
    test.setTimeout(180_000);
    const tablet = TABLETS.includes(info.project.name);
    await walk.open(id);
    if (info.project.name === "tablet-upright") {
      const s = await box(page, ".pl-story");
      expect(s.width, "story width").toBeGreaterThanOrEqual(STORY_MIN.width);
      expect(s.height, "story height").toBeGreaterThanOrEqual(STORY_MIN.height);
    }
    const n = await walk.stepCount();
    for (let i = 0; i < n; i++) {
      await walk.goStep(i);
      await page.waitForTimeout(700);
      await checkScreen(walk, `step ${i + 1}`, tablet);
    }
    const steep = page.locator(".pl-steep");
    if (await steep.isVisible()) {
      await walk.press(steep);
      await page.waitForTimeout(1500);
      await checkScreen(walk, "steep practice", tablet);
    }
  });
}

test("walk:K9-bar-1024: the step bar fits at 1024 x 768", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "chrome", "chrome at 1024 x 768");
  await walk.open("garden"); // 9 steps
  expect(await walk.stepCount()).toBe(9);
  const bar = await page.locator(".frame-bar").evaluate((e) => ({ s: e.scrollWidth, c: e.clientWidth }));
  expect(bar.s).toBeLessThanOrEqual(bar.c);
  expect(undersized(await walk.boxes(".pl-step-dot"))).toEqual([]);
  await expect(page.getByRole("button", { name: "Nach Hause" })).toBeVisible();
});

test("walk:K9-bar-800: at 800 x 1280 the dots get their own row", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "tablet-upright", "800 x 1280");
  await walk.open("garden");
  const steps = await box(page, ".pl-steps");
  const controls = await box(page, ".frame-controls");
  expect(steps.y, "below the controls").toBeGreaterThanOrEqual(controls.y + controls.height - 1);
  const bar = await page.locator(".frame-bar").evaluate((e) => ({ s: e.scrollWidth, c: e.clientWidth }));
  expect(bar.s).toBeLessThanOrEqual(bar.c);
  expect(overflows(await walk.scrollView("document"))).toBe(false);
});

test("walk:K9-contrast: go, same and diff buttons read at 4.5 to 1", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "chrome", "chrome");
  await walk.open("apples");
  const ratios = await page.evaluate(() => {
    const lum = (c: string) => {
      const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
        const s = Number(v) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
    };
    const host = document.querySelector(".pl-story");
    if (!host) throw new Error("walk: no story");
    return ["go", "same", "diff"].map((tone) => {
      const b = document.createElement("button");
      b.className = "pl-big";
      b.dataset.tone = tone;
      host.append(b);
      const s = getComputedStyle(b);
      const [l1, l2] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x);
      b.remove();
      return { tone, ratio: ((l1 ?? 0) + 0.05) / ((l2 ?? 0) + 0.05) };
    });
  });
  for (const r of ratios) expect(r.ratio, r.tone).toBeGreaterThanOrEqual(4.5);
});

test("walk:K9-contrast times-board: the board's digits read at 4.5 to 1 on every board colour", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "chrome", "chrome");
  await walk.open("times-board");
  // Fills and dots sit under the digits; the rim colours sit beside them.
  const fills = [COLOR.row, COLOR.dots, COLOR.second, COLOR.dotsRim];
  const ratios = await page.evaluate((list) => {
    const lum = (c: string) => {
      const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
        const s = Number(v) / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
    };
    const host = document.querySelector(".pl-story");
    if (!host) throw new Error("walk: no story");
    const num = document.createElement("span");
    num.className = "pl-hb-num";
    host.append(num);
    const ink = lum(getComputedStyle(num).color);
    num.remove();
    return list.map((fill) => {
      const probe = document.createElement("span");
      probe.style.color = fill;
      host.append(probe);
      const l = lum(getComputedStyle(probe).color);
      probe.remove();
      const [l1, l2] = [ink, l].sort((x, y) => y - x);
      return { fill, ratio: ((l1 ?? 0) + 0.05) / ((l2 ?? 0) + 0.05) };
    });
  }, fills);
  for (const r of ratios) expect(r.ratio, r.fill).toBeGreaterThanOrEqual(4.5);
});

for (const id of WALKED) {
  test(`walk:K9-focus ${id}: Tab reaches every choice of the decision with a 4 px ring`, async ({ page, walk }, info) => {
    test.skip(info.project.name !== "chrome", "keyboard: chrome");
    test.setTimeout(90_000);
    await walk.open(id);
    const first = await walk.findDecisionStep();
    expect(first).not.toBe(-1);
    const choices = page.locator(".pl-story [data-decision] :is(.pl-big, .pl-choice, .pl-why-card)");
    // float-sink's first decision is its own guess buttons, not kit buttons: the next decision with kit choices.
    const n = await walk.stepCount();
    for (let i = first + 1; i < n && !(await choices.nth(1).waitFor({ timeout: 4000 }).then(() => true, () => false)); i++) await walk.goStep(i);
    await expect(choices.first()).not.toHaveAttribute("aria-disabled", "true", { timeout: 15_000 });
    const want = await choices.count();
    const reached = new Map<string, string>();
    await page.locator("body").focus();
    for (let t = 0; t < 80 && reached.size < want; t++) {
      await page.keyboard.press("Tab");
      const hit = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || !e.matches(".pl-story [data-decision] :is(.pl-big, .pl-choice, .pl-why-card)")) return null;
        return { name: (e.textContent ?? "").trim(), width: getComputedStyle(e).outlineWidth };
      });
      if (hit) reached.set(hit.name, hit.width);
    }
    expect(reached.size, "choices reached by Tab").toBe(want);
    for (const [name, width] of reached) expect(width, name).toBe("4px");
  });
}

for (const id of UPRIGHT_AREA) {
  test(`walk:K11-upright-area ${id}: KI-tty above, the story at least 660 x 640`, async ({ page, walk }, info) => {
    test.skip(info.project.name !== "tablet-upright", "800 x 1280");
    await walk.open(id);
    const story = await box(page, ".pl-story");
    const kitty = await box(page, ".pl-kitty-col");
    expect(story.width).toBeGreaterThanOrEqual(STORY_MIN.width);
    expect(story.height).toBeGreaterThanOrEqual(STORY_MIN.height);
    expect(kitty.y + kitty.height).toBeLessThanOrEqual(story.y + 0.5);
    const w = await page.evaluate(() => ({ s: document.scrollingElement?.scrollWidth ?? 0, i: window.innerWidth }));
    expect(w.s).toBeLessThanOrEqual(w.i);
    info.annotations.push({ type: "story area", description: `${id}: ${Math.round(story.width)} x ${Math.round(story.height)} at 800 x 1280` });
  });
}

test("walk:K11-landscape: KI-tty beside the story at 1280 x 800", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "tablet-landscape", "1280 x 800");
  await walk.open("apples");
  const story = await box(page, ".pl-story");
  const kitty = await box(page, ".pl-kitty-col");
  expect(kitty.x + kitty.width).toBeLessThanOrEqual(story.x + 0.5);
});

test("walk:K11-rotate-mid-step: turning the tablet keeps the step and its pieces", async ({ page, walk }, info) => {
  test.skip(info.project.name !== "tablet-upright", "starts upright");
  await walk.open("apples");
  await walk.goStep(2);
  await page.waitForTimeout(1500);
  const state = async () => ({
    step: await page.locator(".pl-step-dot").evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-current") === "step")),
    pieces: (await walk.boxes(".pl-story .pl-piece")).length,
  });
  const before = await state();
  for (const size of [{ width: 1280, height: 800 }, { width: 800, height: 1280 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(1000);
    expect(await state(), `${size.width} x ${size.height}`).toEqual(before);
    expect(overflows(await walk.scrollView("document"))).toBe(false);
    expect(overflows(await walk.scrollView(".pl-story"))).toBe(false);
  }
});

test("the other stories' first screens (a 1b baseline, annotations only)", async ({ page, walk }, info) => {
  test.setTimeout(300_000);
  const tablet = TABLETS.includes(info.project.name);
  const others = readdirSync(new URL("../../src/play/stories/", import.meta.url)).filter((d) => !(WALKED as readonly string[]).includes(d)).sort();
  for (const id of others) {
    await page.goto("about:blank");
    await walk.open(id);
    await page.waitForTimeout(800);
    const notes = [
      overflows(await walk.scrollView("document")) ? "page scrolls" : "",
      overflows(await walk.scrollView(".pl-story")) ? "story scrolls" : "",
      tablet ? undersized(await walk.boxes(TARGETS)).map((n) => `small: ${n}`).join("; ") : "",
    ].filter(Boolean);
    if (notes.length > 0) info.annotations.push({ type: "baseline", description: `${id}: ${notes.join("; ")}` });
  }
});

// U01, Review Focus 3: every step entered fresh from a stored resume builds its own screen and says its line once.
for (const id of WALKED) {
  test(`walk:U01-every-step ${id}: a stored step opens there, its line heard once, no error`, async ({ page, walk }) => {
    test.setTimeout(240_000);
    await walk.open(id);
    const n = await walk.stepCount();
    for (let i = 0; i < n; i++) {
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [RESUME_KEY, `${id}:${i}`] as const);
      await page.goto("about:blank");
      await walk.open(id);
      await expect(page.locator(".pl-step-dot").nth(i), `step ${i + 1}`).toHaveAttribute("aria-current", "step");
      await expect.poll(async () => (await walk.heard()).length, { timeout: 5000, message: `step ${i + 1}: a line` }).toBeGreaterThan(0);
      await page.waitForTimeout(1500);
      const heard = (await walk.heard()).map(lineOf);
      expect(heard.filter((l, j) => heard.indexOf(l) !== j), `step ${i + 1}: a line heard twice in ${JSON.stringify(heard)}`).toEqual([]);
    }
  });
}
