// The real content/src (ui.yaml and m1.yaml) compiled and loaded, for the component tests of task 0028.
// No child-facing text is written in those tests: every word comes from here.
import { join } from "node:path";
import type { Lang, Module } from "../../src/schemas/story.ts";
import { loadShellData } from "../../src/ui/data/load.ts";
import type { ShellData, UiLine } from "../../src/ui/data/load.ts";
import { compile, root } from "../compiler/helpers.ts";
import { fakeFetch, ORIGIN } from "./shell-fixture.ts";

export interface M1Content {
  readonly data: ShellData;
  readonly m1: Module;
  readonly requests: readonly unknown[];
  ui(name: UiLine, lang?: Lang): string;
}

export async function loadM1(): Promise<M1Content> {
  const result = compile(join(root, "content/src"));
  if (!result.ok) throw new Error(`content/src did not compile: ${JSON.stringify(result.diagnostics)}`);
  const fake = fakeFetch(result.out);
  const data = await loadShellData({ fetch: fake.fetch, origin: ORIGIN });
  const m1 = data.stories.find((story) => story.id === "m1");
  if (m1 === undefined) throw new Error("the module m1 was not loaded");
  return { data, m1, requests: fake.requests, ui: (name, lang = "de") => data.ui.text(name, lang) };
}

/** A seed source that hands out `seeds` in order and then keeps counting up from the last one. */
export function seedsFrom(seeds: readonly number[]): () => number {
  let next = 0;
  let last = seeds.at(-1) ?? 0;
  return () => {
    const seed = seeds[next++];
    if (seed !== undefined) return seed;
    last += 1;
    return last;
  };
}
