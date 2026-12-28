/* Bandit Translate - macht die Web-Version nach dem ersten Besuch offline nutzbar.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Bei jeder neuen Version die Nummer in CACHE erhöhen. */
const CACHE = "bandit-1.2.1";
const SHELL = ["./", "style.css", "engine.js", "phonetics.js", "sounds.js", "keyboard.js", "words.js", "app.js", "worker-translate.js", "worker-phonetics.js",
  "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/normen.png", "lizenzen.txt", "models/catalog.json",
  "vendor/bergamot-translator-worker.js", "vendor/bergamot-translator-worker.wasm",
  "vendor/espeak-ng.js", "vendor/espeak-ng.wasm"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("bandit-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  // Sprachpakete legt die App selbst in IndexedDB ab, hier geht es nur um die Programmdateien
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((hit) => hit || fetch(e.request)));
});
