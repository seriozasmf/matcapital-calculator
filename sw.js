"use strict";
const PREFIX = "matcapital:" + self.registration.scope + ":";
const CACHE = PREFIX + "9394dca55a07";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "pwa.js", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable.png"].map(path => new URL(path, self.registration.scope).href);
const HOME = new URL("./", self.registration.scope).href;
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(url => new Request(url, {cache: "reload"})))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && (url.pathname === new URL(HOME).pathname || url.pathname === new URL("index.html", HOME).pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(HOME)) || fetch(request)));
  } else if (ASSETS.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.href)) || fetch(request)));
  }
});
