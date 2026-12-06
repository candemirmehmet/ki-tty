/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { contentData } from "./tools/content/vite-plugin.ts";

// prototype/ is a frozen reference (plan 0001, decision D10): it is never scanned, bundled or tested.
export default defineConfig({
  // Compiled content as /data/, from the newest build/content/ folder (tools/content/vite-plugin.ts).
  plugins: [react(), contentData()],
  optimizeDeps: {
    // Only the app's own entry; the default would also scan prototype/index.html.
    entries: ["index.html"],
  },
  server: {
    watch: { ignored: ["**/prototype/**"] },
  },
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
          name: "component",
          environment: "jsdom",
          include: ["tests/component/**/*.test.tsx"],
          setupFiles: ["tests/setup/component.ts"],
        },
      },
    ],
  },
});
