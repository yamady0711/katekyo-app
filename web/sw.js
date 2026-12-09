// アプリの画面ファイルだけをキャッシュする（AIとの通信はキャッシュしない）
// ファイルを更新したら VERSION を上げる（lib.js の APP_VERSION と version.json も同じ値に）
const VERSION = "2026-12-09q";
const SHELL = [
  "./", "index.html", "style.css", "app.js", "lib.js", "history.js", "quiz.js", "tools.js", "usage.js", "themes.js", "review.js", "schools.js", "graph.js", "figure.js", "trends.js", "profile.js", "data/kokugo.js", "data/shakai.js", "data/tokushu.js", "data/rika.js", "config.js", "manifest.json", "version.json",
  "sims/index.js", "sims/util.js", "sims/moon.js", "sims/sun.js", "sims/stars.js", "sims/cuboid.js", "sims/area.js", "sims/sector.js", "sims/revolve.js",
  "icons/icon-192.png", "icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// 同じサイトのファイルは「ネット優先、だめならキャッシュ」。更新がすぐ反映されるようにする
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    // cache: "no-cache"：GitHub Pages の10分キャッシュを使わず、毎回サーバーに新しいか確かめる
    fetch(e.request, { cache: "no-cache" })
      .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
