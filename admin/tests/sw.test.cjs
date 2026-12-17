const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

function worker(network) {
  const listeners = new Map();
  const self = {
    location: { origin: "https://studio.example" },
    addEventListener: (name, handler) => listeners.set(name, handler),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  };
  const code = fs.readFileSync(path.join(__dirname, "../public/sw.js"), "utf8");
  // Deliberately omit Cache Storage; the worker must never read or write it.
  vm.runInNewContext(code, { self, fetch: network, URL, Response });
  return (request) => {
    let response;
    listeners.get("fetch")({ request, respondWith(promise) { response = promise; } });
    return response;
  };
}
const nav = (pathname = "/") => ({
  url: "https://studio.example" + pathname, method: "GET", mode: "navigate",
});
test("dashboard navigation remains network-only", async () => {
  const original = new Response("server response");
  const handle = worker((request, options) => {
    assert.equal(request.url, "https://studio.example/");
    assert.equal(options.cache, "no-store");
    return Promise.resolve(original);
  });
  assert.equal(await handle(nav()), original);
});
test("offline navigation returns generic no-store screen", async () => {
  const handle = worker(() => Promise.reject(new Error("offline")));
  const response = await handle(nav("/login"));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const html = await response.text();
  assert.match(html, /You're offline/);
  assert.match(html, /Reconnect to Studio/);
});
test("API calls, RSC, writes, assets and other origins are untouched", () => {
  const handle = worker(() => assert.fail("network should be left to browser"));
  for (const request of [
    nav("/api/messages"), nav("/manifest.webmanifest"),
    { ...nav(), mode: "cors" },
    { ...nav("/api/content"), method: "POST" },
    { ...nav("/login"), method: "POST" },
    { ...nav(), url: "https://external.example/" },
    { ...nav("/_next/static/chunk.js"), mode: "no-cors" },
  ]) assert.equal(handle(request), undefined);
});
test("HTTP server errors stay intact rather than serving possibly stale data", async () => {
  const original = new Response("Unavailable", { status: 503 });
  assert.equal(await worker(() => Promise.resolve(original))(nav()), original);
});
