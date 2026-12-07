// Task 0025 (review of task 0015): in a real browser every target of the frame is at least 48 by 48 px
// (ADR-0010) and reachable with Tab, with the settings popover open, outside and inside calm mode.
// Fix round 1: after calm mode goes off, by the switch or by the system setting, the chosen half of
// the DE|TR pill still shows its highlight (jsdom does not run the animation, so this is a browser test).
// The build has no ui module until task 0014 writes it, so /data/ is served from the compiled fixture
// ui module; nothing leaves the machine.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

const root = resolve(import.meta.dirname, "../..");

function compileFixtureUi(): string {
  const out = join(mkdtempSync(join(tmpdir(), "ki-tty-e2e-")), "out");
  const run = spawnSync(process.execPath, ["tools/content/compile.ts", "--src", "content/fixtures/ui", "--out", out], {
    cwd: root,
    encoding: "utf8",
  });
  if (run.status !== 0) throw new Error(`the fixture ui module did not compile: ${run.stderr}`);
  return out;
}

const content = compileFixtureUi();

async function openShell(page: Page): Promise<void> {
  await page.route("**/data/*", async (route) => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.slice("/data/".length));
    try {
      await route.fulfill({ status: 200, contentType: "application/json", body: readFileSync(join(content, name)) });
    } catch {
      await route.fulfill({ status: 404, body: "not found" });
    }
  });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Einstellungen" })).toBeVisible();
}

// The frame's targets with the popover open: both halves of the DE|TR pill, the gear and the switch.
async function targets(page: Page): Promise<Locator[]> {
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await expect(page.getByRole("switch")).toBeVisible();
  return [
    page.getByRole("button", { name: "Deutsch" }),
    page.getByRole("button", { name: "Türkçe" }),
    page.getByRole("button", { name: "Einstellungen" }),
    page.getByRole("switch"),
  ];
}

async function expectAtLeast48(target: Locator): Promise<void> {
  const box = await target.boundingBox();
  expect(box, `${target} has no box`).not.toBeNull();
  expect(box?.width, `${target} width`).toBeGreaterThanOrEqual(48);
  expect(box?.height, `${target} height`).toBeGreaterThanOrEqual(48);
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 1280, height: 600 },
  ]) {
    test(`every target is at least 48 by 48 px (${viewport.width}x${viewport.height}, ${reducedMotion})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion });
      await openShell(page);
      const all = await targets(page);
      // Let the popover's entrance finish: its scale would shrink the switch's box.
      await page.waitForTimeout(600);
      for (const target of all) await expectAtLeast48(target);
      // Every button and switch on the page, so a new one cannot slip past the list above.
      const count = await page.locator("button, [role=switch]").count();
      expect(count).toBe(all.length);
    });
  }

  test(`Tab reaches every target in order (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openShell(page);
    const order = await targets(page);
    // From the first target on, each Tab reaches the next one; nothing else sits between them.
    const [first, ...rest] = order;
    await first?.focus();
    for (const target of rest) {
      await page.keyboard.press("Tab");
      await expect(target).toBeFocused();
    }
  });
}

test("Escape closes the popover and focus is back on the gear", async ({ page }) => {
  await openShell(page);
  await targets(page);
  await page.getByRole("switch").focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Einstellungen" })).toBeFocused();
});

test("a click outside the popover closes it and focus is back on the gear", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openShell(page);
  await targets(page);
  await page.mouse.click(400, 500);
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Einstellungen" })).toBeFocused();
});

test("a click on the pill while the popover is open closes it and chooses the language", async ({ page }) => {
  await openShell(page);
  await targets(page);
  await page.getByRole("button", { name: "Türkçe" }).click();
  await expect(page.getByRole("switch")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Türkçe" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Türkçe" })).toBeFocused();
});

// Calm mode on, she chooses Turkish, calm mode off: the Turkish half shows its highlight, the German
// half shows none. Once by the switch, once by the system setting.
for (const how of ["switch", "system"] as const) {
  test(`after calm mode goes off (${how}) the chosen half still shows its highlight`, async ({ page }) => {
    // The gear by its class: its name follows the language, which changes in between.
    const toggleCalm = async (): Promise<void> => {
      await page.locator("button.gear").click();
      await page.getByRole("switch").click();
      await page.keyboard.press("Escape");
    };
    if (how === "system") await page.emulateMedia({ reducedMotion: "reduce" });
    await openShell(page);
    if (how === "switch") await toggleCalm();
    await expect(page.locator(".frame")).toHaveAttribute("data-calm", "true");
    const de = page.getByRole("button", { name: "Deutsch" });
    const tr = page.getByRole("button", { name: "Türkçe" });
    await tr.click();
    await expect(tr).toHaveAttribute("aria-pressed", "true");
    await expect(tr.locator("[data-highlight]")).toHaveCSS("opacity", "1");

    if (how === "switch") await toggleCalm();
    else await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator(".frame")).toHaveAttribute("data-calm", "false");
    await expect(tr.locator("[data-highlight]")).toHaveCount(1);
    await expect(tr.locator("[data-highlight]")).toHaveCSS("opacity", "1");
    await expect(de.locator("[data-highlight]")).toHaveCount(0);
  });
}
