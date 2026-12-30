/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import type { UserConfig } from "vite";
import { contentData } from "./tools/content/vite-plugin.ts";

/**
 * The app's settings. Compiled content is served as /data/ (tools/content/vite-plugin.ts): a build
 * gets `folder`, the one its own compile just made (tools/content/site.ts passes it in code, so no
 * environment variable can point a build elsewhere); without it only the dev server works, from the
 * newest build/content/ folder.
 */
export function appConfig(content: { folder?: string } = {}): UserConfig {
  return {
    plugins: [react(), contentData(content)],
    optimizeDeps: {
      // Only the app's own entry; the default would also scan prototype/index.html.
      entries: ["index.html"],
    },
    server: {
      watch: { ignored: ["**/prototype/**"] },
    },
  };
}

// prototype/ is a frozen reference (plan 0001, decision D10): it is never scanned, bundled or tested.
export default defineConfig({
  ...appConfig(),
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["tests/unit/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "property",
          environment: "node",
          include: ["tests/property/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "compiler",
          environment: "node",
          include: ["tests/compiler/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "checks",
          environment: "node",
          include: ["tests/checks/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "component",
          environment: "jsdom",
          include: ["tests/component/**/*.test.tsx"],
          setupFiles: ["tests/setup/component.ts"],
        },
      },
      {
        extends: true,
        test: { name: "play", environment: "node", include: ["tests/play/**/*.test.ts"] },
      },
      {
        extends: true,
        test: { name: "kit", environment: "jsdom", include: ["tests/kit/**/*.test.tsx"], setupFiles: ["tests/setup/component.ts"] },
      },
    ],
  },
});
