// `npm run content`: compiles content/src/*.yaml into a new folder (ADR-0021). Runs with plain
// `node`, using Node's own TypeScript support.
//   --src <dir>   source directory (default content/src; missing means nothing to compile)
//   --out <dir>   a folder that must not exist yet (default: a new folder under build/content/)
//   --release     leave out draft modules; fail when no story module is left (plan 0001 decision D7)
//   --show <generator> --band <band> --seed <n>
//                 print that practice item in German and Turkish; writes nothing
import { parseArgs } from "node:util";
import { APP_NAME } from "../../src/app-info.ts";
import { runContent, runShow, showRequest } from "./cli.ts";

const usage = (message: string): never => {
  console.error(`${APP_NAME} content: ${message}`);
  process.exit(2);
};

let values: { src?: string; out?: string; release?: boolean; show?: string; band?: string; seed?: string } = {};
try {
  ({ values } = parseArgs({
    options: {
      src: { type: "string" },
      out: { type: "string" },
      release: { type: "boolean" },
      show: { type: "string" },
      band: { type: "string" },
      seed: { type: "string" },
    },
    strict: true,
    allowPositionals: false,
  }));
} catch (error) {
  usage((error as Error).message);
}

const { src, out } = values;
const show = showRequest(values);
if (typeof show === "string") usage(show);
const run = { ...(src === undefined ? {} : { src }), release: values.release ?? false };
if (show !== undefined && typeof show !== "string") {
  if (out !== undefined) console.error(`${APP_NAME} content: --show writes nothing; --out is not used`);
  if (!runShow(run, show).ok) process.exitCode = 1;
} else if (!runContent({ ...run, ...(out === undefined ? {} : { out }) }).ok) {
  process.exitCode = 1;
}
