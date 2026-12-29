// KI-tty's service worker, hand-written (docs/tasks/0021-offline.md). Registered by src/play/kit/offline.ts in
// production builds only, as sw.js?build=<entry chunk name>.
// - App shell: index.html and the hashed /assets/ files. Navigation is network first (a new deploy shows at
//   once), the cached page when offline. Assets are cache first: their names carry a content hash.
// - Clips: /audio/ files asked for with ?v=<signature> are cache first, keyed by the full address, so a new
//   recording (new signature) is a new entry and the old one is dropped when the new one is stored. An
//   address without ?v= is never cached. When a story opens the page sends its clip list ("clips").
const BUILD = new URL(self.location.href).searchParams.get("build") || "none";
const SHELL = `kitty-shell-${BUILD}`;
const CLIPS = "kitty-clips-1";
const SCOPE = self.registration.scope;
const PAGE = SCOPE; // the app's one page; hash routes all ask for it

self.addEventListener("install", (event) => {
  event.waitUntil(cacheShell().finally(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith("kitty-shell-") && n !== SHELL).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

/** The page and the files it names (entry chunk, stylesheet). Story chunks are cached as they load. */
async function cacheShell() {
  try {
    const cache = await caches.open(SHELL);
    const res = await fetch(PAGE, { cache: "no-cache" });
    if (!res.ok) return;
    const html = await res.clone().text();
    await cache.put(PAGE, res);
    const files = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], SCOPE).href);
    await Promise.all(files.map((f) => cache.add(f).catch(() => {})));
  } catch {
    // Offline during install: the shell fills as the page loads its files.
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !req.url.startsWith(SCOPE)) return;
  const path = url.pathname.slice(new URL(SCOPE).pathname.length);
  if (req.mode === "navigate") event.respondWith(page(req));
  else if (path.startsWith("assets/")) event.respondWith(asset(req));
  else if (path.startsWith("audio/") && url.searchParams.has("v")) event.respondWith(clip(req));
});

async function page(req) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(req);
    if (res.ok) await cache.put(PAGE, res.clone());
    return res;
  } catch (err) {
    const kept = await cache.match(PAGE);
    if (kept) return kept;
    throw err;
  }
}

async function asset(req) {
  const cache = await caches.open(SHELL);
  const kept = await cache.match(req);
  if (kept) return kept;
  const res = await fetch(req);
  // A host's SPA fallback answers a gone chunk with index.html and 200: never keep that under a .js address.
  if (res.ok && !isHtml(res)) await cache.put(req, res.clone());
  return res;
}

function isHtml(res) {
  return (res.headers.get("Content-Type") || "").toLowerCase().startsWith("text/html");
}

/** A clip from the cache, else from the network (whole file, stored). A range request gets its slice (Safari needs 206). */
async function clip(req) {
  const res = (await caches.open(CLIPS).then((c) => c.match(req.url))) || (await fetchClip(req.url));
  return res.ok ? ranged(req, res) : res;
}

async function fetchClip(address) {
  const res = await fetch(address);
  // Only a real clip: an HTML fallback kept cache first would mute this line for good.
  if (res.status === 200 && (res.headers.get("Content-Type") || "").toLowerCase().startsWith("audio/")) {
    const cache = await caches.open(CLIPS);
    await cache.put(address, res.clone());
    // The same file under an older signature is a replaced recording.
    const older = await cache.keys(address, { ignoreSearch: true });
    await Promise.all(older.filter((r) => r.url !== address).map((r) => cache.delete(r)));
  }
  return res;
}

async function ranged(req, res) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
  if (!range) return res;
  const body = await res.arrayBuffer();
  const size = body.byteLength;
  const start = range[1] === "" ? Math.max(0, size - Number(range[2])) : Number(range[1]);
  const end = range[1] === "" || range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

/** A story opened: keep its clips, a few at a time so her first line is not stuck behind them. */
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "clips" || !Array.isArray(data.urls)) return;
  const urls = data.urls
    .filter((u) => typeof u === "string")
    .map((u) => new URL(u, SCOPE))
    .filter((u) => u.href.startsWith(SCOPE) && u.searchParams.has("v"))
    .map((u) => u.href);
  event.waitUntil(keepClips(urls));
});

async function keepClips(urls) {
  const cache = await caches.open(CLIPS);
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const u = urls[next++];
      if (await cache.match(u)) continue;
      await fetchClip(u).catch(() => {});
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}
