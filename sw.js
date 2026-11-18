// Offline support. Every release is one cache, named after its version and filled completely at install
// from the list in precache.json: if a single file fails, the install fails and the release in use
// stays. Requests are answered from that cache and never refreshed one by one; the version stamped
// below is the only update channel. A new release installs next to the running one and takes over when
// the pages of the old one are gone, or when a page asks for it ('activate') and then reloads. Only
// same-origin GET requests under this worker's own folder are handled; everything is addressed
// relative to that folder, so the app can live in any sub-folder.

// stamped by dev/gen-precache.mjs together with precache.json (the full file list)
const VERSION = 'a2d64ac303c0';
const PREFIX = 'tape-synth-';
const CACHE = PREFIX + VERSION;
const SCOPE = new URL('./', self.location.href).href;

const inScope = (url) => url.startsWith(SCOPE);
// a redirected response may not answer a navigation: keep a plain copy
const plain = async (res) => (res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);

/** Fetch one file past the HTTP cache and store it; throws when it is not there. */
async function store(cache, url) {
  const res = await fetch(url, { cache: 'no-cache', credentials: 'same-origin' });
  if (!res.ok || res.type !== 'basic') throw new Error(`${res.status} ${url}`);
  await cache.put(url, await plain(res));
}

async function precache() {
  const res = await fetch(new URL('precache.json', SCOPE).href, { cache: 'no-cache', credentials: 'same-origin' });
  if (!res.ok) throw new Error(`${res.status} precache.json`);
  const { version, files } = await res.json();
  // the list of another release (a deploy is under way): try again at the next visit
  if (version !== VERSION || !Array.isArray(files)) throw new Error(`precache.json is ${version}, worker is ${VERSION}`);
  const cache = await caches.open(CACHE);
  await Promise.all(files.map((f) => store(cache, new URL(f, SCOPE).href)));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try { await precache(); } catch (e) { await caches.delete(CACHE); throw e; }
    // nothing to wait for on the very first install
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // the pages of older releases are gone, or are about to reload
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => { if (event.data === 'activate') self.skipWaiting(); });

async function respond(req) {
  const cache = await caches.open(CACHE);
  // any address of the page itself (index.html, query strings) is the same document
  const cached = await cache.match(req.mode === 'navigate' ? SCOPE : req.url);
  return cached || fetch(req);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !inScope(req.url) || req.headers.has('range')) return;
  if (req.mode === 'navigate' && !/\/(index\.html)?$/.test(new URL(req.url).pathname)) return;
  event.respondWith(respond(req));
});
