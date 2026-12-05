import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Single-file build so dist/index.html opens straight from Finder in Chrome.
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
});
