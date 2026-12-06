// Gives the app the compiled content as /data/<file> (folders.ts has the folder rules).
// A build uses only the `folder` option, which tools/content/site.ts sets to the folder its own
// compile made, and fails without one; it never looks for a folder and reads no environment
// variable. The dev server serves the newest folder under build/content/.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";
import { CONTENT_ROOT, contentFilesOf, newestContentFolder } from "./folders.ts";

const URL_PREFIX = "/data/";

export function contentData(options: { root?: string; folder?: string } = {}): Plugin {
  const root = options.root ?? CONTENT_ROOT;
  let release = false;
  let building = false;
  let publicDir: string | false = false;
  let served: { folder: string; files: string[] } | undefined;

  return {
    name: "ki-tty-content-data",
    configResolved(config) {
      release = config.mode === "release";
      building = config.command === "build";
      publicDir = config.publicDir || false;
    },
    buildStart() {
      if (!building) return;
      // Compiled content used to live in public/data/; anything left there would be copied too.
      if (publicDir && existsSync(join(publicDir, "data"))) {
        throw new Error(`${join(publicDir, "data")} would be copied beside the compiled content; remove it`);
      }
      const given = options.folder;
      if (given === undefined || given === "") {
        throw new Error("a build needs the folder its own compile made; run npm run build or npm run build:release");
      }
      const folder = resolve(given);
      served = { folder, files: contentFilesOf(folder, { release }) };
    },
    generateBundle() {
      if (served === undefined) return;
      for (const file of served.files) {
        this.emitFile({ type: "asset", fileName: `data/${file}`, source: readFileSync(join(served.folder, file)) });
      }
    },
    configureServer(server) {
      // Looked up per request, so a new `npm run content` shows without restarting the dev server.
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0] ?? "";
        if (!url.startsWith(URL_PREFIX)) return next();
        try {
          // Inside the try: a malformed escape (/data/%) is a 404 like any other unknown name.
          const name = decodeURIComponent(url.slice(URL_PREFIX.length));
          const folder = newestContentFolder(root);
          if (!contentFilesOf(folder, { release: false }).includes(name)) throw new Error(`${name} is not compiled`);
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(readFileSync(join(folder, name)));
        } catch (error) {
          res.statusCode = 404;
          res.end((error as Error).message);
        }
      });
    },
  };
}
