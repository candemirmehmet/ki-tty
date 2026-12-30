// public/sw.js for real (task 0021, O3): a story opened online plays its recorded lines offline after a reload,
// and a tab left open across a deploy recovers when it asks for a chunk the new build no longer has (KR1).
import { createServer } from "node:http";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { readFile, readdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const DIST = join(process.cwd(), "dist");
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".mp3": "audio/mpeg",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain",
};

/**
 * dist/ as a static host. `swap()` turns it into a second deploy: every /assets/*.js gets a new name, and the
 * old names answer 404, as on a host that keeps only the newest build.
 */
async function host(): Promise<{ origin: string; swap(): void; stop(): Promise<void> }> {
  const entryHtml = await readFile(join(DIST, "index.html"), "utf8");
  const chunks = (await readdir(join(DIST, "assets"))).filter((f) => f.endsWith(".js"));
  const toNew = new Map(chunks.map((f) => [f, f.replace(/\.js$/, "-b.js")]));
  const toOld = new Map([...toNew].map(([o, n]) => [n, o]));
  let swapped = false;
  const rename = (text: string) => (swapped ? text.replace(/[\w-]+\.js/g, (m) => toNew.get(m) ?? m) : text);
  const server: Server = createServer((req, res) => {
    void (async () => {
      const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
      let file = path === "/" ? "/index.html" : path;
      if (swapped && file.startsWith("/assets/") && file.endsWith(".js")) {
        const old = toOld.get(file.slice("/assets/".length));
        if (!old) {
          res.writeHead(404).end();
          return;
        }
        file = `/assets/${old}`;
      }
      try {
        const type = TYPES[extname(file)] ?? "application/octet-stream";
        const raw = file === "/index.html" ? Buffer.from(entryHtml) : await readFile(join(DIST, file));
        const body = type.startsWith("text/") ? Buffer.from(rename(raw.toString("utf8"))) : raw;
        res.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }).end(body);
      } catch {
        res.writeHead(404).end();
      }
    })();
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const { port } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${port}`,
    swap() {
      swapped = true;
    },
    async stop() {
      if (!server.listening) return;
      server.closeAllConnections();
      await new Promise<void>((ok) => server.close(() => ok()));
    },
  };
}

/** Records each media element that starts playing, so the spec can tell a recording from the device voice. */
async function listenForClips(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __clips: string[]; __clipErrors: string[] };
    w.__clips = [];
    w.__clipErrors = [];
    // The app stays silent in a driven browser (speech.ts reads navigator.webdriver).
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      this.addEventListener("playing", () => w.__clips.push(this.currentSrc), { once: true });
      this.addEventListener("error", () => w.__clipErrors.push(this.currentSrc), { once: true });
      return play.call(this);
    };
  });
}

const clips = (page: Page) => page.evaluate(() => (window as unknown as { __clips: string[] }).__clips);
const clipErrors = (page: Page) => page.evaluate(() => (window as unknown as { __clipErrors: string[] }).__clipErrors);

/** Opens the story at `url`, or reloads the page when no address is given. */
async function openStory(page: Page, url?: string): Promise<void> {
  if (url) await page.goto(url);
  else await page.reload();
  const gate = page.locator(".pl-start button");
  await expect(page.locator(".pl-story")).toBeAttached({ timeout: 15_000 });
  if (await gate.isVisible()) await gate.click({ timeout: 3000 }).catch(() => {});
  await expect(page.locator(".pl-step-dot").first()).toBeVisible({ timeout: 15_000 });
}

async function controlled(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), { timeout: 15_000 }).toBe(true);
}

/** Waits until the worker's clip cache stops growing; returns its size. */
async function clipsKept(page: Page): Promise<number> {
  const count = () => page.evaluate(async () => (await (await caches.open("kitty-clips-1")).keys()).length);
  let last = -1;
  for (let i = 0; i < 60; i++) {
    const now = await count();
    if (now > 0 && now === last) return now;
    last = now;
    await page.waitForTimeout(1000);
  }
  return last;
}

test("offline: a story opened online opens again offline after a reload and plays its recorded lines", async ({ page }) => {
  const site = await host();
  try {
    await listenForClips(page);
    await openStory(page, `${site.origin}/#apples`);
    await expect.poll(async () => (await clips(page)).length, { timeout: 15_000 }).toBeGreaterThan(0);
    await controlled(page);
    expect(await clipsKept(page)).toBeGreaterThan(100);

    await site.stop();
    await openStory(page);
    await expect.poll(async () => (await clips(page)).length, { timeout: 15_000 }).toBeGreaterThan(0);
    expect((await clips(page)).filter((u) => !/\/audio\/kitty\/de\/[^/]+\.mp3\?v=/.test(u))).toEqual([]);
    expect(await clipErrors(page)).toEqual([]);
  } finally {
    await site.stop();
  }
});

test("deploy: a tab left open on the old build opens a story whose chunk the new build renamed", async ({ page }) => {
  const site = await host();
  try {
    await openStory(page, `${site.origin}/#apples`);
    await controlled(page);
    const before = await page.evaluate(() => caches.keys());

    site.swap();
    await page.evaluate(() => {
      location.hash = "#fish";
    });
    await expect(page.locator(".pl-step-dot").first()).toBeVisible({ timeout: 20_000 });
    expect(new URL(page.url()).hash).toBe("#fish");
    // The reload registered the new build's worker, which drops the old build's shell.
    await expect
      .poll(async () => (await page.evaluate(() => caches.keys())).filter((n) => n.startsWith("kitty-shell-")), { timeout: 20_000 })
      .not.toEqual(before.filter((n) => n.startsWith("kitty-shell-")));
  } finally {
    await site.stop();
  }
});
