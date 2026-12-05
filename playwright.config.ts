import { defineConfig } from "@playwright/test";

const port = 4317;

// Drives the installed Google Chrome (channel "chrome"), so no browser is downloaded (plan 0001, D9).
// The tests run against `vite preview` of a fresh build.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
