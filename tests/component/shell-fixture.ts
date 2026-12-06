// Shared by the shell's component tests (task 0015): the fixture ui module compiled into a temporary
// folder, served as /data/<file> by a fake fetch that records every request.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { compile, root, srcFrom } from "../compiler/helpers.ts";

export const ORIGIN = "http://localhost:3000";

/** The fixture ui module compiled, with optional `[from, to]` edits to its source. */
export function compiledUi(edits: readonly (readonly [string, string])[] = []): string {
  const result = compile(edits.length === 0 ? join(root, "content/fixtures/ui") : srcFrom({ "ui/ui.yaml": edits }));
  if (!result.ok) throw new Error(`the ui fixture did not compile: ${JSON.stringify(result.diagnostics)}`);
  return result.out;
}

export interface FakeFetch {
  fetch: typeof fetch;
  requests: { url: string; init: RequestInit | undefined }[];
}

/** Serves `folder` as <origin>/data/; `change` rewrites a file's parsed JSON before it is served. */
export function fakeFetch(
  folder: string,
  change: Readonly<Record<string, (json: any) => unknown>> = {},
  origin: string = ORIGIN,
): FakeFetch {
  const requests: FakeFetch["requests"] = [];
  const fetchFake = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    requests.push({ url: url.href, init });
    if (url.origin !== origin || !url.pathname.startsWith("/data/")) throw new TypeError(`no such host or path: ${url.href}`);
    const name = decodeURIComponent(url.pathname.slice("/data/".length));
    let body: string;
    try {
      body = readFileSync(join(folder, name), "utf8");
    } catch {
      return new Response("not found", { status: 404 });
    }
    const edit = change[name];
    if (edit) body = JSON.stringify(edit(JSON.parse(body)));
    return new Response(body, { status: 200, headers: { "Content-Type": "application/json" } });
  };
  return { fetch: fetchFake as typeof fetch, requests };
}

/** A matchMedia stand-in for `prefers-reduced-motion: reduce`, switchable during a test. */
export function stubReducedMotion(reduce: boolean): { set: (value: boolean) => void } {
  let matches = reduce;
  const listeners = new Set<() => void>();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query === "(prefers-reduced-motion: reduce)" && matches;
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return {
    set(value) {
      matches = value;
      for (const listener of listeners) listener();
    },
  };
}
