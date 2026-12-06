// `npm run build` (drafts included) and `npm run build:release` (`--release`): see site.ts.
import { parseArgs } from "node:util";
import { APP_NAME } from "../../src/app-info.ts";
import { buildSite } from "./site.ts";

let release = false;
try {
  release = parseArgs({ options: { release: { type: "boolean" } }, strict: true, allowPositionals: false }).values.release ?? false;
} catch (error) {
  console.error(`${APP_NAME} build: ${(error as Error).message}`);
  process.exit(2);
}

const result = await buildSite({ release });
if (!result.ok) {
  console.error(`${APP_NAME} build: ${result.message}`);
  process.exitCode = 1;
}
