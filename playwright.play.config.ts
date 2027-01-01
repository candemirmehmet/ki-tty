// The automated screen walk (`npm run walk`): every story in tests/play-e2e/stories.ts in Chrome, WebKit (standing in for
// Safari), Edge when installed, and an Android-sized tablet both ways round. It walks a fresh build through
// `vite preview`; only the dev-warnings project uses the dev server, because DEV warnings and the crash probe
// exist only there. Run `npm run build` first: the walk never builds, so it checks exactly what was built.
import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (!existsSync("dist/index.html")) throw new Error("Run npm run build first");

// WALK_PORT picks the preview port so walks in several worktrees run side by side; the dev server takes the next one.
const PREVIEW = Number(process.env.WALK_PORT ?? 4320);
const DEV = PREVIEW + 1;

const EDGE_PATHS = [
  "/Applications/Microsoft Edge.app",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/opt/microsoft/msedge/msedge",
];

export function edgeInstalled(): boolean {
  return EDGE_PATHS.some((p) => existsSync(p));
}

const edge = edgeInstalled();
// The config is loaded by the runner and by every worker; the note is printed once, by the runner.
if (!edge && !process.env.TEST_WORKER_INDEX) console.log("msedge: not installed, skipped");

const MUTE = { args: ["--mute-audio"] };
const NOT_WARNINGS = /warnings\.spec/;
const tablet = {
  channel: "chrome",
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
  userAgent: devices["Galaxy Tab S4"].userAgent,
  launchOptions: MUTE,
} as const;

// WALK_BYPASS_LOCK=1 lets a second walk start its own servers (on another WALK_PORT) while one runs.
const LOCK = process.env.WALK_BYPASS_LOCK ? " --bypass-lock" : "";

export default defineConfig({
  testDir: "tests/play-e2e",
  fullyParallel: true,
  // 3 suits a laptop on battery; WALK_WORKERS raises it on AC (Task 1 run-on-AC rule).
  workers: Number(process.env.WALK_WORKERS ?? 3),
  forbidOnly: true,
  reporter: "list",
  // The service worker would answer from its cache across tests; the walk checks the network build (task 0021).
  use: { baseURL: `http://localhost:${PREVIEW}`, serviceWorkers: "block" },
  webServer: [
    { command: `npm run preview -- --port ${PREVIEW} --strictPort${LOCK}`, url: `http://localhost:${PREVIEW}`, reuseExistingServer: false, timeout: 120_000 },
    { command: `npx vite --port ${DEV} --strictPort${LOCK}`, url: `http://localhost:${DEV}`, reuseExistingServer: false, timeout: 120_000 },
  ],
  projects: [
    { name: "chrome", testIgnore: NOT_WARNINGS, use: { channel: "chrome", viewport: { width: 1024, height: 768 }, launchOptions: MUTE } },
    { name: "webkit", testIgnore: NOT_WARNINGS, use: { ...devices["Desktop Safari"], viewport: { width: 1024, height: 768 } } },
    ...(edge ? [{ name: "msedge", testIgnore: NOT_WARNINGS, use: { channel: "msedge", viewport: { width: 1024, height: 768 } } }] : []),
    { name: "tablet-upright", testIgnore: NOT_WARNINGS, use: { ...tablet, viewport: { width: 800, height: 1280 } } },
    { name: "tablet-landscape", testIgnore: NOT_WARNINGS, use: { ...tablet, viewport: { width: 1280, height: 800 } } },
    { name: "dev-warnings", testMatch: NOT_WARNINGS, use: { channel: "chrome", baseURL: `http://localhost:${DEV}`, viewport: { width: 1024, height: 768 }, launchOptions: MUTE } },
  ],
});
