// The service worker's own walk (`npm run walk:offline`, task 0021): public/sw.js runs for real here, which the
// screen walk blocks. The spec serves dist/ itself, so it can go truly offline (the server stops) and swap in a
// second build on the same address. Run `npm run build` first. Chrome only: Playwright's WebKit runs no
// service worker of the page's own.
import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

if (!existsSync("dist/index.html")) throw new Error("Run npm run build first");

export default defineConfig({
  testDir: "tests/play-offline",
  workers: 1,
  forbidOnly: true,
  reporter: "list",
  timeout: 120_000,
  use: { serviceWorkers: "allow" },
  projects: [
    {
      name: "chrome",
      use: {
        channel: "chrome",
        viewport: { width: 1024, height: 768 },
        // Muted, and clips may start without a tap: the spec checks what plays, not the gate.
        launchOptions: { args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"] },
      },
    },
  ],
});
