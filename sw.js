const CACHE_NAME = "mm-platform-pwa-v6";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./Essay_Lab_Platform.html",
  "./Millionaire_Game_Platform.html",
  "./Exam_Night_Emergency.html",
  "./Certificate_Studio.html",
  "./Smartboard_70inch_Prep_Interactive.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Never intercept GitHub API or GoatCounter analytics
  if (url.hostname.includes("api.github.com") || url.hostname.includes("goatcounter.com") || url.hostname.includes("zgo.at")) {
    return;
  }

  // Only cache same-origin platform assets & exams (Network-First so teacher updates show immediately!)
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
    );
  }
});
