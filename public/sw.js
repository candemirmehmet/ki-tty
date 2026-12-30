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
  if (req.mode === "navigate") event.respondWith(page(req, event));
  else if (path.startsWith("assets/")) event.respondWith(asset(req, event));
  else if (path.startsWith("audio/") && url.searchParams.has("v")) event.respondWith(clip(req, event));
});

/**
 * Stores a copy without holding up the answer: the network already answered, so a failed write (full quota,
 * blocked storage) costs only the offline copy, never the response she is waiting for.
 */
function keep(event, task) {
  const done = task().catch(() => {});
  if (event) event.waitUntil(done);
  return done;
}

/** The cache, or null when storage is blocked: the network answers alone then. */
async function open(name) {
  try {
    return await caches.open(name);
  } catch {
    return null;
  }
}

async function page(req, event) {
  try {
    const res = await fetch(req);
    // Only the page itself, as asked: a redirected answer served later to a navigation fails in Chrome.
    if (res.ok && !res.redirected && req.url === PAGE) {
      const copy = res.clone();
      keep(event, async () => (await caches.open(SHELL)).put(PAGE, copy));
    }
    return res;
  } catch (err) {
    const cache = await open(SHELL);
    const kept = cache && (await cache.match(PAGE));
    if (kept) return kept;
    throw err;
  }
}

async function asset(req, event) {
  const cache = await open(SHELL);
  const kept = cache && (await cache.match(req));
  if (kept) return kept;
  const res = await fetch(req);
  // A host's SPA fallback answers a gone chunk with index.html and 200: never keep that under a .js address.
  if (cache && res.ok && !isHtml(res)) {
    const copy = res.clone();
    keep(event, () => cache.put(req, copy));
  }
  return res;
}

function isHtml(res) {
  return (res.headers.get("Content-Type") || "").toLowerCase().startsWith("text/html");
}

/** A clip from the cache, else from the network (whole file, stored). A range request gets its slice (Safari needs 206). */
async function clip(req, event) {
  const cache = await open(CLIPS);
  const res = (cache && (await cache.match(req.url))) || (await fetchClip(req.url, event));
  return res.ok ? ranged(req, res) : res;
}

/** The network's answer; a real clip is also stored (best effort, never failing the answer). */
async function fetchClip(address, event) {
  const res = await fetch(address);
  // Only a real clip: an HTML fallback kept cache first would mute this line for good.
  if (res.status === 200 && (res.headers.get("Content-Type") || "").toLowerCase().startsWith("audio/")) {
    const copy = res.clone();
    const stored = keep(event, async () => {
      const cache = await caches.open(CLIPS);
      await cache.put(address, copy);
      // The same file under an older signature is a replaced recording.
      const older = await cache.keys(address, { ignoreSearch: true });
      await Promise.all(older.filter((r) => r.url !== address).map((r) => cache.delete(r)));
    });
    // A story's list (no fetch event) waits for the write, so only four clips load at a time.
    if (!event) await stored;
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

/**
 * "clips": a story opened, keep its clips, a few at a time so her first line is not stuck behind them.
 * "assets": the files the page loaded before this worker took control (first visit), which never passed through it.
 */
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || !Array.isArray(data.urls)) return;
  const urls = data.urls
    .filter((u) => typeof u === "string")
    .map((u) => new URL(u, SCOPE))
    .filter((u) => u.href.startsWith(SCOPE));
  if (data.type === "clips") event.waitUntil(keepClips(urls.filter((u) => u.searchParams.has("v")).map((u) => u.href)));
  else if (data.type === "assets") event.waitUntil(keepAssets(urls.filter((u) => u.href.startsWith(`${SCOPE}assets/`)).map((u) => u.href)));
});

async function keepAssets(urls) {
  const cache = await open(SHELL);
  if (!cache) return;
  await Promise.all(
    urls.map(async (u) => {
      if (await cache.match(u)) return;
      const res = await fetch(u).catch(() => null);
      if (res && res.ok && !isHtml(res)) await cache.put(u, res).catch(() => {});
    }),
  );
}

async function keepClips(urls) {
  const cache = await open(CLIPS);
  if (!cache) return;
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
