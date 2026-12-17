// Portfolio Studio intentionally remains online-only for private data.
// Do not add dashboard, API, authentication, RSC or mutation requests to caches.
const OFFLINE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0a0a0a"><title>Studio is offline</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0a0a0a;color:#f5f5f5;font-family:Arial,sans-serif;min-height:100vh;display:grid;place-items:center;padding:24px}
main{max-width:440px;width:100%}.brand{font-size:48px;font-weight:700;letter-spacing:-5px}.brand span{color:#dc2626}h1{font-size:clamp(32px,8vw,48px);letter-spacing:-2px}p{color:#a3a3a3;line-height:1.6}a{display:inline-block;padding:14px 22px;background:#dc2626;color:#f5f5f5;border-radius:6px;text-decoration:none;font-weight:600}a:focus-visible{outline:3px solid #f5f5f5;outline-offset:4px}
@media(prefers-color-scheme:light){body{background:#f5f5f5;color:#0a0a0a}p{color:#626262}}
</style></head><body><main><div class="brand" aria-hidden="true">y<span>.</span></div><h1>You're offline.</h1><p>Reconnect to the internet to open your Studio. Your dashboard, messages and edits require a secure connection.</p><a href="/">Reconnect to Studio</a></main></body></html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // Only handle top-level Studio page navigation. All other requests use
  // the browser's normal network path; no Cache Storage is used at all.
  if (
    request.method !== "GET" ||
    request.mode !== "navigate" ||
    url.origin !== self.location.origin ||
    !["/", "/login", "/login/"].includes(url.pathname)
  ) return;

  event.respondWith(
    fetch(request, { cache: "no-store" }).catch(() =>
      new Response(OFFLINE, {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
        },
      }),
    ),
  );
});

// Only navigate to a known same-origin inbox URL; notification payload is generic.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin && "focus" in client) {
        await client.focus();
        client.postMessage({ type: "STUDIO_OPEN_INBOX" });
        return;
      }
    }
    await self.clients.openWindow("/?tab=inbox");
  })());
});

// Server-authenticated Web Push can wake the worker even with Studio closed.
self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    // Do not trust or display arbitrary payload content.
    await self.registration.showNotification("New portfolio inquiry", {
      body: "Open Studio to view your inbox.",
      icon: "/icons/studio-192.png",
      badge: "/icons/studio-192.png",
    });
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) client.postMessage({ type: "STUDIO_NEW_INQUIRY" });
  })());
});
