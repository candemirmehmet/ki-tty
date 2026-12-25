// Helpers that several story check files in this folder use.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";
import { FREE, OPEN, expect, test } from "../fixtures.ts";
import type { Walk } from "../fixtures.ts";
import { overflows } from "../measure.ts";
import type { Box } from "../measure.ts";
import { STORIES } from "../stories.ts";
import type { StoryWalk } from "../stories.ts";

export function row(id: string): StoryWalk {
  const s = STORIES.find((x) => x.id === id);
  if (!s) throw new Error(`walk: no row for ${id}`);
  return s;
}

/** Runs on the named projects only. */
export function only(info: TestInfo, ...projects: string[]): void {
  test.skip(!projects.includes(info.project.name), "matrix");
}

/** Presses `target` once it is open (not aria-disabled); false when it stays locked for `ms`. */
export async function pressOpen(walk: Walk, target: Locator, ms = 20_000): Promise<boolean> {
  const ok = await expect(target).not.toHaveAttribute("aria-disabled", "true", { timeout: ms }).then(() => true, () => false);
  if (ok) await walk.press(target);
  return ok;
}

/** Presses help and returns the box of the hand's first ring, its 8 px pad taken off; null when no ring comes. */
export async function helpRing(page: Page, walk: Walk): Promise<Box | null> {
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(400);
  const ring = page.locator(".pl-guide .pl-guide-ring").first();
  if (!(await ring.waitFor({ timeout: 4000 }).then(() => true, () => false))) return null;
  return ring.evaluate((e) => {
    const st = (e as HTMLElement).style;
    return { x: parseFloat(st.left) + 8, y: parseFloat(st.top) + 8, w: parseFloat(st.width) - 16, h: parseFloat(st.height) - 16 };
  });
}

/** How a ring sits against the elements of `sel`: `is` when it is round one of them, `in` when inside one. */
export async function ringAgainst(page: Page, ring: Box, sel: string): Promise<{ is: boolean; in: boolean }> {
  return page.locator(sel).evaluateAll((els, b) => {
    const t = 3;
    let is = false;
    let inn = false;
    for (const e of els) {
      const r = e.getBoundingClientRect();
      const inside = b.x >= r.left - t && b.y >= r.top - t && b.x + b.w <= r.right + t && b.y + b.h <= r.bottom + t;
      inn ||= inside;
      is ||= inside && Math.abs(b.w - r.width) <= 2 * t && Math.abs(b.h - r.height) <= 2 * t;
    }
    return { is, in: inn };
  }, ring);
}

export const boxesOf = (page: Page, sel: string): Promise<Box[]> =>
  page.locator(sel).evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    }),
  );

/** The visible buttons of the story's action row (without those matching `skip`): on one row when some height crosses all of them; the row's width. */
export async function actionRow(page: Page, skip?: string): Promise<{ one: boolean; width: number; n: number }> {
  return page.locator(".pl-story .pl-actions").first().evaluate((row, sk) => {
    const bs = [...row.querySelectorAll("button")]
      .filter((b) => !sk || !b.matches(sk))
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    const top = Math.max(...bs.map((r) => r.top));
    const bottom = Math.min(...bs.map((r) => r.bottom));
    const left = Math.min(...bs.map((r) => r.left));
    const right = Math.max(...bs.map((r) => r.right));
    return { one: bs.length > 0 && top < bottom, width: Math.round(right - left), n: bs.length };
  }, skip);
}

/** No page scroll and no story scroll. */
export async function fits(walk: Walk, where: string): Promise<void> {
  const doc = await walk.scrollView("document");
  const story = await walk.scrollView(".pl-story");
  expect(overflows(doc), `${where}: the page scrolls ${JSON.stringify(doc)}`).toBe(false);
  expect(overflows(story), `${where}: the story scrolls ${JSON.stringify(story)}`).toBe(false);
}

export async function toPractice(walk: Walk): Promise<void> {
  await walk.goStep((await walk.stepsOfKind("practice"))[0] ?? (await walk.stepCount()) - 1);
}

/** Every ring of the hand after a help press, the 8 px pad taken off: a move has two, from and to. */
export async function helpRings(page: Page, walk: Walk): Promise<Box[]> {
  await walk.press(page.locator(".pl-help"));
  await page.waitForTimeout(400);
  await page.locator(".pl-guide .pl-guide-ring").first().waitFor({ timeout: 4000 }).catch(() => {});
  return page.locator(".pl-guide .pl-guide-ring").evaluateAll((els) =>
    els.map((e) => {
      const st = (e as HTMLElement).style;
      return { x: parseFloat(st.left) + 8, y: parseFloat(st.top) + 8, w: parseFloat(st.width) - 16, h: parseFloat(st.height) - 16 };
    }),
  );
}

export const sameBox = (a: Box, b: Box, t = 3) => Math.abs(a.x - b.x) <= t && Math.abs(a.y - b.y) <= t && Math.abs(a.w - b.w) <= t && Math.abs(a.h - b.h) <= t;
export const overlapPx = (a: Box, b: Box) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;

export const knobOf = (page: Page) => page.locator(".pl-story .pl-clock-knob").first();
export const knobAt = async (page: Page): Promise<number> => Number(await knobOf(page).getAttribute("aria-valuenow"));

/** Turns the long hand by arrow keys on the knob until it reads `target`; returns where it stands. */
export async function keysTo(page: Page, target: number, tries = 40): Promise<number> {
  const knob = knobOf(page);
  for (let i = 0; i < tries; i++) {
    // The knob leaves when the hand lands on a phase's end (clock-duration's split): the key before it got there.
    if ((await knob.count()) === 0) return target;
    const v = await knobAt(page);
    if (v === target) return v;
    await expect(knob).not.toHaveAttribute("aria-disabled", "true", { timeout: 20_000 });
    await knob.focus();
    await page.keyboard.press(v < target ? "ArrowRight" : "ArrowLeft");
    await page.waitForTimeout(500);
  }
  return knobAt(page);
}

/** The place of the option named `name` in the decision on screen, with all option names. */
export async function placeOf(walk: Walk, name: RegExp): Promise<{ at: number; names: string[] }> {
  const names = await walk.decisionNames();
  return { at: names.findIndex((n) => name.test(n)), names };
}

// Not the hint: its line often names the button too («… dann Fertig.»).
export const actionsButton = (page: Page, name: string) =>
  page.locator(".pl-story .pl-actions").getByRole("button", { name }).and(page.locator(":not(.pl-hint)"));

/** Takes the first free piece and places it; a lone open spot takes it on the tap already. */
export async function placeFirst(page: Page, walk: Walk): Promise<void> {
  await walk.press(page.locator(FREE).first());
  await page.waitForTimeout(300);
  if ((await page.locator(OPEN).count()) > 0) await walk.press(page.locator(OPEN).first());
}

/** Projects whose pictures the reviewers read: the landscape design screens. */
const SHOT_PROJECTS: readonly string[] = ["chrome", "tablet-landscape"];

/**
 * Saves `<R2_SHOTS>/<id>/<project>-<name>.png` when R2_SHOTS names a folder and the project is chrome or
 * tablet-landscape; otherwise does nothing.
 */
export async function shot(page: Page, info: TestInfo, id: string, name: string): Promise<void> {
  const root = process.env.R2_SHOTS;
  if (!root || !SHOT_PROJECTS.includes(info.project.name)) return;
  const dir = join(root, id);
  mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: join(dir, `${info.project.name}-${name.replace(/[^\w.-]+/g, "_")}.png`) });
}

/** The story area (`.pl-story`) in CSS px, rounded. */
export async function storyArea(page: Page): Promise<{ w: number; h: number }> {
  const r = await page.locator(".pl-story").evaluate((e) => e.getBoundingClientRect());
  return { w: Math.round(r.width), h: Math.round(r.height) };
}
