'use strict';
// Bump this version for every published change to the app shell or WASM.
const VERSION = '1.0-rc.3';
const scope = new URL(self.registration.scope);
const PREFIX = 'icton-multi-preferansi:' + scope.href + ':';
const CACHE = PREFIX + VERSION;
const assets = ["index.html","online.html","engine.wasm","wasm_exec.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","cards/10_of_clubs.svg","cards/10_of_diamonds.svg","cards/10_of_hearts.svg","cards/10_of_spades.svg","cards/7_of_clubs.svg","cards/7_of_diamonds.svg","cards/7_of_hearts.svg","cards/7_of_spades.svg","cards/8_of_clubs.svg","cards/8_of_diamonds.svg","cards/8_of_hearts.svg","cards/8_of_spades.svg","cards/9_of_clubs.svg","cards/9_of_diamonds.svg","cards/9_of_hearts.svg","cards/9_of_spades.svg","cards/ace_of_clubs.svg","cards/ace_of_diamonds.svg","cards/ace_of_hearts.svg","cards/ace_of_spades.svg","cards/jack_of_clubs.svg","cards/jack_of_diamonds.svg","cards/jack_of_hearts.svg","cards/jack_of_spades.svg","cards/king_of_clubs.svg","cards/king_of_diamonds.svg","cards/king_of_hearts.svg","cards/king_of_spades.svg","cards/queen_of_clubs.svg","cards/queen_of_diamonds.svg","cards/queen_of_hearts.svg","cards/queen_of_spades.svg","assets/online-DaZ9ZTny.js"];
const urls = assets.map(path => new URL(path, scope).href);
const shell = urls[0];
const byPath = new Map(urls.map(url => [new URL(url).pathname, url]));

self.addEventListener('install', event => {
  // Cache the complete release together. A failed download leaves the existing worker intact.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

// Deliberately do not skipWaiting: the new release activates after all old
// game windows have closed. This avoids replacing an engine mid-session.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  let target;
  if (request.mode === 'navigate' &&
      (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname)) {
    target = shell;
  } else {
    target = byPath.get(url.pathname);
  }
  if (!target) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(target);
    if (response) return response;
    // Storage may be cleared by the user or browser. Fetch only the canonical
    // release resource; do not cache arbitrary requests or query strings.
    return fetch(target, {cache: 'reload'});
  })());
});
