/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// prototype/ is a frozen reference (plan 0001, decision D10): it is never scanned, bundled or tested.
export default defineConfig({
  plugins: [react()],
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
          name: "component",
          environment: "jsdom",
          include: ["tests/component/**/*.test.tsx"],
          setupFiles: ["tests/setup/component.ts"],
        },
      },
    ],
  },
});
