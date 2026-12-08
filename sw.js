const CACHE = "nur-v684";
const PAGES = "nur-mushaf-pages-v1";
const CORE = [
  "./",
  "./index.html",
  "./logo-data.js",
  "./app.js",
  "./app-book.js",
  "./app-react.js",
  "./app-router.js",
  "./app-icons.js",
  "./app-quran.js",
  "./app-cert.js",
  "./app.css",
  "./app-AddStudent.js",
  "./app-QuranTool.js",
  "./app-AyatMp3.js",
  "./app-FollowBook.js",
  "./app-FollowUp.js",
  "./app-Games.js",
  "./app-Links.js",
  "./app-Tasmi.js",
  "./app-VideoMaker.js",
  "./app-quranData.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-512-maskable.png",
  "./apple-touch-icon.png",
  "./favicon-32.png",
  "./logo-hero.png",
  "./modules/enhance/students-cards.js",
  "./modules/enhance/route-aliases.js",
  "./modules/enhance/design-pass.css",
  "./modules/enhance/parity.css",
  "./modules/enhance/home-pro.js","./modules/enhance/home-v2.js","./modules/enhance/noor-head.js","./modules/enhance/students-group.js",
  "./modules/enhance/games-art.js",
  "./modules/enhance/fab-inline.js",
  "./modules/enhance/dates-ar.js",
  "./modules/enhance/digits-ar.js",
  "./modules/enhance/ui-guards.js",
  "./modules/enhance/images-lib.js",
  "./modules/enhance/academy-templates.js",
  "./modules/enhance/reports-dialog.js",
  "./modules/enhance/lessons-table.js",
  "./modules/enhance/subscriptions-table.js",
  "./modules/enhance/rankings.js",
  "./modules/enhance/students-table.js",
  "./modules/enhance/orig-click.js",
  "./modules/enhance/academy-form-fields.js",
  "./modules/enhance/academies-table.js",
  "./modules/enhance/entity-avatars.js",
  "./modules/enhance/quran-page.js",
  "./modules/enhance/attendance.js",
  "./modules/enhance/press-motion.js",
  "./modules/enhance/hash-tabs.js",
  "./modules/enhance/calendar-weekly.js",
  "./modules/enhance/lessons-actions.js",
  "./modules/enhance/lessons-teacher-col.js",
  "./modules/enhance/calendar-views.js",
  "./modules/enhance/search-and-new.js",
  "./modules/enhance/empty-state.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(
          CORE.map((url) =>
            fetch(url, { cache: "reload" }).then((res) => {
              if (res && res.ok) return cache.put(url, res);
              return null;
            })
          )
        )
      )
      .catch(() => null)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() =>
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
          clients.forEach((client) => {
            try {
              client.postMessage({ type: "nur-updated", cache: CACHE });
            } catch {
              /* تجاهل */
            }
          });
        })
      )
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      cache.put("./index.html", res.clone());
    }
    return res;
  } catch {
    const cached = (await cache.match("./index.html")) || (await cache.match("./"));
    if (cached && cached.status === 200) return cached;
    return new Response(
      `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>نور الدين</title>
       <body style="font-family:system-ui;padding:24px;text-align:center">
       <h2>لا يوجد اتصال بالإنترنت</h2>
       <p>افتح التطبيق مرة واحدة مع اتصال حتى يعمل بعدها بدون إنترنت.</p>
       <button onclick="location.reload()" style="padding:10px 18px;border-radius:10px;border:1px solid #C9A227;background:#C9A227;color:#fff">إعادة المحاولة</button>
       </body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  if (cached && cached.status === 200) return cached;
  const res = await network;
  if (res) return res;
  return new Response("", { status: 504 });
}

/* صور صفحات المصحف من jsDelivr: بتتحفظ أول ما تفتح، وتفضل شغالة بدون نت بعدها */
async function pageFirst(request) {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const res = await fetch(request);
    if (res && (res.ok || res.type === "opaque")) cache.put(request, res.clone());
    return res;
  } catch (e) {
    return new Response("", { status: 504 });
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "cdn.jsdelivr.net" && url.pathname.indexOf("madina_images") > -1) {
    event.respondWith(pageFirst(req));
    return;
  }
  if (url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }

  event.respondWith(staleWhileRevalidate(req));
});
