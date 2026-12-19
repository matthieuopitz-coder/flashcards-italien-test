// Service worker de la version TEST.
// Réseau d'abord : chaque mise à jour poussée sur GitHub est visible tout de suite.
// Le cache ne sert qu'en secours hors ligne.
// Il ne supprime que ses propres caches ("flashcards-test-…"), jamais ceux de la vraie appli,
// qui est sur le même domaine.
const PREFIX = "flashcards-test-";
const CACHE = PREFIX + "v809";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./icon-192.png", "./icon-512.png",
  "./layer_fr.png", "./layer_it.png", "./layer_ar.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase, polices, etc. : non intercepté
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});
