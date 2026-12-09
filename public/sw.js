/*
 * CraftForum 的本地缓存。
 *
 * 贴图、方块图标、界面九宫格、字体、JS 在第一次访问后就留在浏览器里，
 * 断网或卡成 2G 的时候再打开，方块界面还是完整的。
 * 数据接口一律不拦——帖子、头像、经验都要新的，缓存了只会看到旧内容。
 */
const VERSION = "1";
const CACHE = `craftforum-${VERSION}`;
const STATIC_PREFIXES = ["/assets/", "/textures/", "/blocks/", "/ui/", "/icons/", "/fonts/", "/avatars/"];

/** 从首页 HTML 里把这一版真正用到的脚本、样式、字体、贴图找出来，成套缓存。 */
async function precacheShell(cache) {
  const urls = new Set(["/favicon.png", "/apple-touch-icon.png"]);
  try {
    const response = await fetch("/", { cache: "reload" });
    if (!response.ok) return;
    const html = await response.text();
    const attr = /(?:src|href)="(\/[^"?#]+)"/g;
    let match;
    while ((match = attr.exec(html))) {
      const path = match[1];
      if (STATIC_PREFIXES.some((prefix) => path.startsWith(prefix))) urls.add(path);
    }
    await cache.put(
      new Request("/"),
      new Response(html, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }),
    );
  } catch {
    // 装不上就算了，在线时照样能跑，下一次导航会把页面写进缓存。
  }
  // 单独 catch：少一张贴图不能拖累整批预缓存。
  await Promise.all([...urls].map((url) => cache.add(url).catch(() => {})));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(precacheShell)
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("craftforum-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isStaticAsset(url) {
  return url.origin === location.origin && STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

function store(request, response) {
  if (!response || !response.ok || response.type === "opaque") return;
  const copy = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // 接口永远走网络：帖子和头像都不能是旧的。
  if (url.pathname.startsWith("/api/")) return;

  // 页面走「先网络、后缓存」，部署了新版本立刻能看到。
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          store(request, response);
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || (await caches.match("/")) || Response.error();
        }),
    );
    return;
  }

  // 图片、字体、样式、脚本：先看本地，没有再去拿，拿到就存下来。
  if (isStaticAsset(url) || request.destination === "image" || request.destination === "font") {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          store(request, response);
          return response;
        });
      }),
    );
  }
});
