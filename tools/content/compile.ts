// `npm run content`: compiles content/src/*.yaml into a new folder (ADR-0021). Runs with plain
// `node`, using Node's own TypeScript support.
//   --src <dir>   source directory (default content/src; missing means nothing to compile)
//   --out <dir>   a folder that must not exist yet (default: a new folder under build/content/)
//   --release     leave out draft modules; fail when none is left (plan 0001 decision D7)
import { parseArgs } from "node:util";
import { APP_NAME } from "../../src/app-info.ts";
import { runContent } from "./cli.ts";

let values: { src?: string; out?: string; release?: boolean };
try {
  ({ values } = parseArgs({
    options: { src: { type: "string" }, out: { type: "string" }, release: { type: "boolean" } },
    strict: true,
    allowPositionals: false,
  }));
} catch (error) {
  console.error(`${APP_NAME} content: ${(error as Error).message}`);
  process.exit(2);
}

const { src, out } = values;
if (!runContent({ ...(src === undefined ? {} : { src }), ...(out === undefined ? {} : { out }), release: values.release ?? false }).ok) {
  process.exitCode = 1;
}
