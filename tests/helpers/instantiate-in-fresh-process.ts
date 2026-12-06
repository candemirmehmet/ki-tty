// Run by tests/unit/instantiate-fresh-process.test.ts with plain `node`, outside vitest:
//   node tests/helpers/instantiate-in-fresh-process.ts <fixture> <band> <seed>...
// Prints the items as JSON, one per seed, so the test can compare them with its own.
import { instantiate } from "../../src/practice/index.ts";
import { Level } from "../../src/schemas/story.ts";
import { practiceFixture } from "./practice-fixtures.ts";

const [fixture, band, ...seeds] = process.argv.slice(2);
if (fixture === undefined || band === undefined) throw new Error("usage: <fixture> <band> <seed>...");
const entry = practiceFixture(fixture);
const level = Level.parse(band);
process.stdout.write(JSON.stringify(seeds.map((seed) => instantiate(entry, level, Number(seed)))));
