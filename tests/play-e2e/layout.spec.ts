// Layout on every screen of every walked story: nothing scrolls, targets are 48 px on the tablet, buttons read at
// 4.5 to 1 (soft), the upright tablet's story area, and a turn of the tablet mid-step or mid-drag (K11, Review
// Focus 3). Kit checks on one story: the step bar (K9), the kit tones' contrast and the landscape frame.
import type { Page } from "@playwright/test";
import { RESUME_KEY } from "../../src/play/kit/resume.ts";
import { COLOR } from "../../src/play/stories/times-board/art.tsx";
import { FREE, OPEN, expect, lineOf, test } from "./fixtures.ts";
import type { Walk } from "./fixtures.ts";
import { STORY_MIN, overflows, undersized } from "./measure.ts";
import type { Box } from "./measure.ts";
import { DEEP, KIT_TAGS, MATRIX, NOT_YET, STORIES, WALKED, runsOn, storyTags } from "./stories.ts";

const TARGETS = ".pl-story button, .pl-story [role=button], .pl-piece, .pl-spot, .frame-bar button";
const TABLETS = ["tablet-upright", "tablet-landscape"];

const box = async (page: Page, sel: string) => {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error(`walk: no box for ${sel}`);
  return b;
};

async function checkScreen(walk: Walk, where: string, tablet: boolean): Promise<void> {
  const doc = await walk.scrollView("document");
  const story = await walk.scrollView(".pl-story");
  // Soft: one screen that scrolls does not hide the screens after it.
  expect.soft(overflows(doc), `${where}: the page scrolls ${JSON.stringify(doc)}`).toBe(false);
  expect.soft(overflows(story), `${where}: the story scrolls ${JSON.stringify(story)}`).toBe(false);
  if (tablet) expect.soft(undersized(await walk.boxes(TARGETS)), `${where}: targets under 48 px`).toEqual([]);
}

/** Buttons with a solid fill and a label whose text reads under 4.5 to 1 (WCAG), by name. Disabled ones are exempt. */
const lowContrast = (page: Page): Promise<string[]> =>
  page.locator(".pl-story :is(button, [role=button])").evaluateAll((els) => {
    const rgba = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
    const lum = (c: string) => {
      const [r, g, b] = rgba(c).slice(0, 3).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
    };
    return els.flatMap((e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      const text = (e.textContent ?? "").replace(/\s+/g, " ").trim();
      if (r.width === 0 || r.height === 0 || s.visibility === "hidden" || text === "") return [];
      if (e.matches("[disabled], [aria-disabled='true']") || e.closest("[aria-hidden='true'], [inert]")) return [];
      const bg = rgba(s.backgroundColor);
      if (bg.length < 3 || (bg[3] !== undefined && bg[3] < 1)) return [];
      const [l1, l2] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x);
      const ratio = ((l1 ?? 0) + 0.05) / ((l2 ?? 0) + 0.05);
      return ratio < 4.5 ? [`"${text.slice(0, 30)}" ${ratio.toFixed(2)}`] : [];
    });
  });

for (const s of STORIES) {
  const id = s.id;
  test.describe(id, { tag: storyTags(s) }, () => {
    test(`${id}: every step and practice fit, targets 48 px on the tablet`, async ({ page, walk }, info) => {
      test.skip(!runsOn("layout", info.project.name, s, DEEP), "matrix");
      test.setTimeout(240_000);
      const tablet = TABLETS.includes(info.project.name);
      const chrome = info.project.name === "chrome";
      await walk.open(id);
      if (info.project.name === "tablet-upright") {
        const b = await box(page, ".pl-story");
        expect(b.width, "story width").toBeGreaterThanOrEqual(STORY_MIN.width);
        expect(b.height, "story height").toBeGreaterThanOrEqual(STORY_MIN.height);
      }
      const n = await walk.stepCount();
      for (let i = 0; i < n; i++) {
        await walk.goStep(i);
        await page.waitForTimeout(700);
        await checkScreen(walk, `step ${i + 1}`, tablet);
        if (chrome) expect.soft(await lowContrast(page), `step ${i + 1}: buttons under 4.5 to 1`).toEqual([]);
      }
      const steep = page.locator(".pl-practice .pl-steep");
      if (await steep.isVisible()) {
        await walk.press(steep);
        // The pointer leaves the bar: a big button that moved under it grows by its hover scale (1.06).
        await page.mouse.move(1, 1);
        await page.waitForTimeout(1500);
        await checkScreen(walk, "steep practice", tablet);
      }
      // A one-row practice budget: Turkish labels are longer, so every screen again in Turkish.
      if (s.tightRow && chrome) {
        await walk.setLang("tr");
        for (let i = 0; i < n; i++) {
          await walk.goStep(i);
          await page.waitForTimeout(700);
          await checkScreen(walk, `step ${i + 1} in Turkish`, tablet);
        }
      }
    });

    test(`walk:K11-upright-area ${id}: KI-tty above, the story at least 660 x 640`, async ({ page, walk }, info) => {
      test.skip(info.project.name !== "tablet-upright", "800 x 1280");
      test.skip(!s.uprightArea, s.why.uprightArea ?? "");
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

    test(`walk:K11-rotate-mid-step ${id}: turning the tablet keeps the step and its pieces`, async ({ page, walk }, info) => {
      test.skip(info.project.name !== "tablet-upright", "starts upright");
      test.setTimeout(150_000);
      await walk.open(id);
      const state = async () => ({
        step: await walk.currentStep(),
        pieces: await page.locator(".pl-story .pl-piece").count(),
        placed: await page.locator(".pl-story .pl-spot .pl-piece").count(),
      });
      const turn = async (where: string, before: Awaited<ReturnType<typeof state>>, during?: () => Promise<void>) => {
        // The state seen at each size goes into the next message: a piece lost on the turn shows at 1280 x 800,
        // a piece that landed on the release shows only at 800 x 1280.
        let seen = `before ${JSON.stringify(before)}`;
        for (const size of [{ width: 1280, height: 800 }, { width: 800, height: 1280 }]) {
          await page.setViewportSize(size);
          await page.waitForTimeout(1000);
          if (size.width === 800 && during) await during();
          const now = await state();
          expect(now, `${where}, ${size.width} x ${size.height} (${seen})`).toEqual(before);
          seen += `, at ${size.width} x ${size.height} ${JSON.stringify(now)}`;
          expect(overflows(await walk.scrollView("document")), `${where}: the page scrolls at ${size.width} x ${size.height}`).toBe(false);
          expect.soft(overflows(await walk.scrollView(".pl-story")), `${where}: the story scrolls at ${size.width} x ${size.height}`).toBe(false);
        }
      };
      await walk.goStep(Math.min(2, (await walk.stepCount()) - 1));
      await page.waitForTimeout(1500);
      await turn("mid-step", await state());

      if (!s.drag) return;
      expect(await walk.findDragStep(), "a drag step").not.toBe(-1);
      await page.waitForTimeout(800);
      const before = await state();
      const piece = (await walk.boxes(FREE)).find((b) => b.box.y >= 0) as { box: Box };
      const spot = (await walk.boxes(OPEN))[0] as { box: Box };
      const a = { x: piece.box.x + piece.box.w / 2, y: piece.box.y + piece.box.h / 2 };
      const b = { x: spot.box.x + spot.box.w / 2, y: spot.box.y + spot.box.h / 2 };
      await walk.touchAt("touchStart", a.x, a.y);
      for (let i = 1; i <= 6; i++) {
        await walk.touchAt("touchMove", a.x + ((b.x - a.x) * i) / 12, a.y + ((b.y - a.y) * i) / 12);
        await page.waitForTimeout(16);
      }
      // Turned while the piece is held halfway, then carried back and let go where it was picked up: nothing lands.
      // The finger goes back first: touchEnd carries no point (fixtures.ts), so Chrome lets go at the last touchMove.
      await turn("mid-drag", before, async () => {
        for (let i = 5; i >= 0; i--) {
          await walk.touchAt("touchMove", a.x + ((b.x - a.x) * i) / 12, a.y + ((b.y - a.y) * i) / 12);
          await page.waitForTimeout(16);
        }
        await walk.touchAt("touchEnd", a.x, a.y);
        await page.waitForTimeout(800);
      });
    });
  });
}

test.describe("kit", { tag: [...KIT_TAGS] }, () => {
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

  test("walk:K11-landscape: KI-tty beside the story at 1280 x 800", async ({ page, walk }, info) => {
    test.skip(info.project.name !== "tablet-landscape", "1280 x 800");
    await walk.open("apples");
    const story = await box(page, ".pl-story");
    const kitty = await box(page, ".pl-kitty-col");
    expect(kitty.x + kitty.width).toBeLessThanOrEqual(story.x + 0.5);
  });

  test("the other stories' first screens (a 1b baseline, annotations only)", async ({ page, walk }, info) => {
    test.skip(NOT_YET.length === 0, "every story is walked");
    test.skip(!MATRIX.layout.includes(info.project.name), "matrix");
    test.setTimeout(300_000);
    const tablet = TABLETS.includes(info.project.name);
    for (const id of NOT_YET) {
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
