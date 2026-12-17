import "./env.js";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { route } from "./router.js";
import { studioWebOrigin } from "./http.js";
import { checkDatabase, closeDatabase } from "./db.js";

const port = Number(process.env.PORT || 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Invalid PORT.");
await checkDatabase();
const server = createServer(
  { requestTimeout: 30_000, headersTimeout: 15_000, maxHeaderSize: 16_384 },
  async (incoming, outgoing) => {
    try {
      const headers = new Headers();
      for (const [key, value] of Object.entries(incoming.headers)) {
        if (value !== undefined)
          headers.set(key, Array.isArray(value) ? value.join("; ") : value);
      }
      // The socket address is authoritative unless a deployment explicitly trusts its proxy.
      if (process.env.TRUST_PROXY !== "true")
        headers.set(
          "x-forwarded-for",
          incoming.socket.remoteAddress || "unknown",
        );
      const method = incoming.method || "GET";
      const origin = headers.get("origin");
      const browserStudio = studioWebOrigin(origin);
      if (method === "OPTIONS" && browserStudio) {
        outgoing.writeHead(204, {
          "Access-Control-Allow-Origin": origin!,
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "authorization, content-type, x-portfolio-client",
          "Access-Control-Max-Age": "600",
          Vary: "Origin",
        });
        outgoing.end();
        return;
      }
      const request = new Request(
        new URL(incoming.url || "/", `http://localhost:${port}`),
        {
          method,
          headers,
          ...(method !== "GET" && method !== "HEAD"
            ? {
                body: Readable.toWeb(incoming) as ReadableStream<Uint8Array>,
                duplex: "half",
              }
            : {}),
        } as RequestInit,
      );
      const response = await route(request);
      outgoing.statusCode = response.status;
      response.headers.forEach((value, key) => {
        if (key !== "set-cookie") outgoing.setHeader(key, value);
      });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) outgoing.setHeader("Set-Cookie", cookies);
      outgoing.setHeader("Cache-Control", "no-store");
      outgoing.setHeader("X-Content-Type-Options", "nosniff");
      if (browserStudio) {
        outgoing.setHeader("Access-Control-Allow-Origin", origin!);
        outgoing.setHeader("Vary", "Origin");
      }
      outgoing.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      outgoing.writeHead(500, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      outgoing.end(
        JSON.stringify({ error: "The service is temporarily unavailable." }),
      );
    }
  },
);
server.listen(port, process.env.HOST || "0.0.0.0", () =>
  console.log(`Portfolio API ready on http://localhost:${port}`),
);
server.on("error", async (error) => {
  console.error("API server failed:", error.message);
  await closeDatabase();
  process.exit(1);
});
let stopping = false;
function shutdown() {
  if (stopping) return;
  stopping = true;
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
  setTimeout(() => {
    server.closeAllConnections();
    process.exit(1);
  }, 10_000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
