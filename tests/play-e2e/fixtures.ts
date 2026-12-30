// The walk's fixture: a quiet page, a `walk` helper for the moves every spec makes, and a guard that fails a
// test on any console error or page error. A spec that throws on purpose starts its message with "walk:".
import { test as base, expect } from "@playwright/test";
import type { CDPSession, Locator, Page } from "@playwright/test";
import type { Box, ScrollView } from "./measure.ts";
import type { StepKind } from "../../src/play/kit/limits.ts";
import { KIT } from "../../src/play/kit/text.ts";
import INDEX_DE from "../../src/play/kit/voice-index-de.ts";
import INDEX_TR from "../../src/play/kit/voice-index-tr.ts";
import { quietBrowser } from "./quiet.ts";

export { expect } from "@playwright/test";

const NAMES = { de: "Deutsch", tr: "Türkçe" } as const;
const HTML_LANG = { de: "de-CH", tr: "tr" } as const;
/** The choices of a decision: its buttons, without the speakers beside the why cards. */
export const OPTION = "button:not(.pl-why-say):not([disabled])";
/** A piece she can take now, and a spot that takes one. */
export const FREE = ".pl-story .pl-piece:not(.pl-to-kitty):not([aria-disabled='true'])";
export const OPEN = ".pl-story .pl-spot[data-open='true']";
/** A decision; `optionsIn` takes the first visible one with two choices. */
const DECISION = "[data-decision]";
/** The hundred board's cells: a board of fixed places she taps, not a verdict whose order varies (times-board). */
export const BOARD = ".pl-hb-dec";

export interface Walk {
  open(id: string): Promise<void>;
  press(target: Locator): Promise<void>;
  stepCount(): Promise<number>;
  goStep(i: number): Promise<void>;
  /** The index of the step on screen (its dot has aria-current), or -1. */
  currentStep(): Promise<number>;
  /** Indices of the dots with `data-kind=kind` (KG3); [] when no step has that kind. */
  stepsOfKind(kind: StepKind): Promise<number[]>;
  /** The decide steps first, then the why steps, then every step: the first with a decision of two choices, or -1. */
  findDecisionStep(): Promise<number>;
  /** In practice: «Steiler» on first when `steep`, then «Nochmal» until `until()` holds or `rounds` are used. */
  seekRound(o: { steep: boolean; until: () => Promise<boolean>; rounds: number }): Promise<boolean>;
  decisionNames(): Promise<string[]>;
  decisionFills(): Promise<Map<string, string>>;
  setLang(lang: "de" | "tr"): Promise<void>;
  boxes(selector: string): Promise<{ name: string; box: Box }[]>;
  scrollView(selector: "document" | ".pl-story"): Promise<ScrollView>;
  heard(): Promise<string[]>;
  touchDrag(from: Box, to: Box, steps?: number): Promise<void>;
  touchTap(at: Box, jitterPx?: number): Promise<void>;
  /** One raw touch event at a point, for a drag held open across another move (a turn of the tablet). */
  touchAt(type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number): Promise<void>;
  /** The first step with a free piece and an open spot, or -1. */
  findDragStep(): Promise<number>;
  /** Lets errors matching `re` pass the guard: for the checks that make the app fail on purpose. */
  allowErrors(re: RegExp): void;
}

/** The decision's option buttons in DOM order, or none when no decision with two choices is on screen. */
function optionsIn(page: Page): Locator {
  return page.locator(`.pl-story ${DECISION}:visible:not(${BOARD})`).filter({ has: page.locator(OPTION).nth(1) }).first().locator(OPTION);
}

async function nameOf(el: Locator): Promise<string> {
  return el.evaluate((e) => (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim());
}

function makeWalk(page: Page, mobile: boolean, allowed: RegExp[]): Walk {
  let cdp: CDPSession | null = null;
  const touch = async (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) => {
    cdp ??= await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  };
  const mid = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  let tapStep = -1;

  const walk: Walk = {
    async open(id) {
      await page.goto(`/#${id}`);
      const gate = page.locator(".pl-start button");
      await expect(page.locator(".pl-story")).toBeAttached();
      // Playwright's WebKit reports the page as activated after goto, so there the gate closes by itself
      // after 600 ms (speech.ts onActivationSettled), possibly while the press is still waiting.
      if (await gate.isVisible()) await (mobile ? gate.tap({ timeout: 3000 }) : gate.click({ timeout: 3000 })).catch(() => {});
      await expect(page.locator(".pl-start")).toHaveCount(0, { timeout: 3000 });
      await expect(page.locator(".pl-story")).toBeVisible();
    },
    async press(target) {
      if (mobile) await target.tap();
      else await target.click();
    },
    stepCount: () => page.locator(".pl-step-dot").count(),
    async goStep(i) {
      await walk.press(page.locator(".pl-step-dot").nth(i));
      await page.waitForTimeout(800);
    },
    currentStep: () => page.locator(".pl-step-dot").evaluateAll((els) => els.findIndex((e) => e.getAttribute("aria-current") === "step")),
    stepsOfKind: (kind) =>
      page.locator(".pl-step-dot").evaluateAll((els, k) => els.flatMap((e, i) => (e.getAttribute("data-kind") === k ? [i] : [])), kind),
    async findDecisionStep() {
      const n = await walk.stepCount();
      const first = [...(await walk.stepsOfKind("decide")), ...(await walk.stepsOfKind("why"))];
      const order = [...new Set([...first, ...Array.from({ length: n }, (_, i) => i)])];
      for (const i of order) {
        await walk.goStep(i);
        // A decision may pop in after KI-tty's line, so each step gets a few seconds.
        const found = await expect
          .poll(() => optionsIn(page).count(), { timeout: 6000 })
          .toBeGreaterThanOrEqual(2)
          .then(() => true, () => false);
        if (found) return i;
      }
      return -1;
    },
    async seekRound({ steep, until, rounds }) {
      const bar = page.locator(".pl-practice");
      const steepBtn = bar.locator(".pl-steep");
      if (steep && (await steepBtn.getAttribute("aria-pressed")) !== "true") {
        await walk.press(steepBtn);
        await page.waitForTimeout(1500);
      }
      for (let r = 0; ; r++) {
        if (await until()) return true;
        if (r >= rounds) return false;
        await walk.press(bar.getByRole("button", { name: KIT.again.de, exact: true }));
        await page.waitForTimeout(1500);
      }
    },
    async decisionNames() {
      await expect.poll(() => optionsIn(page).count(), { timeout: 8000 }).toBeGreaterThanOrEqual(2);
      const out: string[] = [];
      for (const el of await optionsIn(page).all()) out.push(await nameOf(el));
      return out;
    },
    async decisionFills() {
      await expect.poll(() => optionsIn(page).count(), { timeout: 8000 }).toBeGreaterThanOrEqual(2);
      const out = new Map<string, string>();
      for (const el of await optionsIn(page).all()) out.set(await nameOf(el), await el.evaluate((e) => getComputedStyle(e).backgroundColor));
      return out;
    },
    async setLang(lang) {
      await walk.press(page.locator(".lang-pill").getByRole("button", { name: NAMES[lang], exact: true }));
      await expect(page.locator(".pl-frame")).toHaveAttribute("lang", HTML_LANG[lang]);
      await page.waitForTimeout(300);
    },
    async boxes(selector) {
      return page.locator(selector).evaluateAll((els) =>
        els.flatMap((e) => {
          const r = e.getBoundingClientRect();
          const s = getComputedStyle(e);
          if (r.width === 0 || r.height === 0 || s.visibility === "hidden" || s.display === "none") return [];
          if (e.closest("[aria-hidden='true'], [inert]")) return [];
          const label = (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
          const name = `${e.tagName.toLowerCase()}.${[...e.classList].join(".")} "${label}"`;
          return [{ name, box: { x: r.left, y: r.top, w: r.width, h: r.height } }];
        }),
      );
    },
    async scrollView(selector) {
      return page.evaluate((sel) => {
        const e = sel === "document" ? (document.scrollingElement ?? document.documentElement) : document.querySelector(sel);
        if (!e) throw new Error(`walk: no ${sel}`);
        return { scrollW: e.scrollWidth, scrollH: e.scrollHeight, clientW: e.clientWidth, clientH: e.clientHeight };
      }, selector);
    },
    heard: () => page.evaluate(() => [...(window.__walkHeard ?? [])]),
    async touchDrag(from, to, steps = 12) {
      const a = mid(from);
      const b = mid(to);
      await touch("touchStart", a.x, a.y);
      for (let i = 1; i <= steps; i++) {
        await touch("touchMove", a.x + ((b.x - a.x) * i) / steps, a.y + ((b.y - a.y) * i) / steps);
        await page.waitForTimeout(16);
      }
      await touch("touchEnd", b.x, b.y);
    },
    async touchTap(at, jitterPx = 0) {
      const a = mid(at);
      await touch("touchStart", a.x, a.y);
      if (jitterPx > 0) await touch("touchMove", a.x + jitterPx, a.y + jitterPx);
      await page.waitForTimeout(60);
      await touch("touchEnd", a.x + jitterPx, a.y + jitterPx);
    },
    touchAt: (type, x, y) => touch(type, x, y),
    async findDragStep() {
      const n = await walk.stepCount();
      const dragReady = (timeout: number) =>
        expect
          .poll(async () => (await walk.boxes(FREE).then((b) => b.filter((x) => x.box.y >= 0))).length > 0 && (await page.locator(OPEN).count()) > 0, { timeout })
          .toBe(true)
          .then(() => true, () => false);
      const tapThen = async (i: number) => {
        await walk.goStep(i);
        const tap = page.locator(".pl-story .pl-actions [data-guide='tap']").first();
        if (!(await tap.isVisible())) return false;
        await tap.click({ force: true });
        return dragReady(20_000);
      };
      // A second call in the same test (a fresh board) goes straight to the step the first one found.
      if (tapStep >= 0 && (await tapThen(tapStep))) return tapStep;
      for (let i = 0; i < n; i++) {
        await walk.goStep(i);
        if (await dragReady(8000)) return i;
      }
      // Second pass: a step may free its pieces only after a guided tap (sharing: «Zeig es mir» deals first).
      for (let i = 0; i < n; i++) {
        if (await tapThen(i)) return (tapStep = i);
      }
      return -1;
    },
    allowErrors(re) {
      allowed.push(re);
    },
  };
  return walk;
}

export const test = base.extend<{ walk: Walk }>({
  walk: async ({ page, isMobile }, use) => {
    const errors: string[] = [];
    const allowed: RegExp[] = [];
    const keep = (text: string) => {
      // WebKit prefixes the error's name ("Error: walk: ...").
      if (/^(\w+: )?walk:/.test(text) || allowed.some((re) => re.test(text))) return;
      errors.push(text);
    };
    page.on("console", (m) => {
      if (m.type() === "error") keep(m.location().url ? `${m.text()} at ${m.location().url}` : m.text());
    });
    // The driver's own hit-target throw (quiet.ts keeps it from the app); matched on the frame, not the message.
    page.on("pageerror", (e) => {
      if (!e.stack?.includes("expectHitTarget")) keep(e.message);
    });
    await page.addInitScript(quietBrowser);
    await use(makeWalk(page, isMobile, allowed));
    expect(errors, "console errors and page errors").toEqual([]);
  },
});

/**
 * The numbers on the board, sorted: what a round is made of, the same in either language. Read per text node:
 * joined text runs a caption into the next number differently per language ("Figur 1" + "4" against "4" + "2. şekil").
 */
export function boardNumbers(page: Page): Promise<string[]> {
  return page.locator(".pl-story").evaluate((root) => {
    const clone = root.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".pl-practice, .pl-bubble, [aria-hidden='true']").forEach((e) => e.remove());
    const out: string[] = [];
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(...((n.textContent ?? "").match(/\d+/g) ?? []));
    return out.sort();
  });
}

const CUE_TEXT = new Map<string, string>();
for (const [lang, index] of [["de", INDEX_DE], ["tr", INDEX_TR]] as const)
  for (const [text, entry] of Object.entries(index)) CUE_TEXT.set(`${lang}/${entry.split(" ")[0]}`, text);

/** The line a heard entry stands for: the text behind a recording's cue id, or the device voice's text. */
export function lineOf(entry: string): string {
  if (entry.startsWith("tts:")) return entry.slice(4);
  const m = /audio\/kitty\/(de|tr)\/(.+)\.mp3(\?v=\w+)?$/.exec(decodeURIComponent(entry));
  return (m && CUE_TEXT.get(`${m[1]}/${m[2]}`)) ?? entry;
}
